import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGeminiEmbedder } from '../../agent/model/gemini-embedder.js';
import {
  DAILY_QUOTA_BODY,
  EMBEDDING,
  FLOATING,
  HIGH_DEMAND_BODY,
  PINNED,
  fakeFetch,
  healthyState,
  rawVector,
  testBaseline,
} from './fake-api.js';
import {
  ProbeTimeoutError,
  chatVerdict,
  metadataVerdict,
  probeChatVersion,
  probeEmbeddings,
  providerUnavailable,
  unavailableVerdict,
} from './probes.js';

/** Stubbed transport: `fetch` is replaced and no request leaves the process. */

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('probeChatVersion', () => {
  it('gives up after its timeout and throws ProbeTimeoutError, not a bare fetch failure', async () => {
    // A provider that accepted the request and never answered: the fetch
    // settles only when the probe's own signal aborts it.
    vi.stubGlobal(
      'fetch',
      (_input: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        }),
    );

    const call = probeChatVersion(FLOATING, 'fake-key', 20);

    await expect(call).rejects.toBeInstanceOf(ProbeTimeoutError);
    await expect(call).rejects.toThrow(
      `generateContent ${FLOATING} sent no response within 0.02 s`,
    );
  });

  it('makes exactly one request, to the id it is given, and returns modelVersion', async () => {
    const api = fakeFetch(healthyState());
    vi.stubGlobal('fetch', api.fetch);

    const observation = await probeChatVersion(FLOATING, 'fake-key');

    expect(api.requests).toEqual([`POST /v1beta/models/${FLOATING}:generateContent`]);
    expect(observation.modelVersion).toBe('gemini-3.5-flash');
    expect(observation.finishReason).toBe('MAX_TOKENS');
    expect(observation.usage?.totalTokenCount).toBe(67);
  });

  it('yields unobserved, never unchanged, for a response without modelVersion', async () => {
    const state = healthyState();
    state.modelVersion[PINNED] = undefined;
    vi.stubGlobal('fetch', fakeFetch(state).fetch);

    const observation = await probeChatVersion(PINNED, 'fake-key');
    expect(observation.modelVersion).toBeUndefined();

    // Whatever the baseline holds — including nothing — a missing field is
    // not a match.
    for (const baseline of ['gemini-3.5-flash-lite', undefined]) {
      expect(chatVerdict(observation, true, baseline).verdict).toBe('unobserved');
      expect(chatVerdict(observation, false, baseline).verdict).toBe('unobserved');
    }
  });

  it('reads a 404 as gone, and a string that differs as changed when pinned, moved when floating', () => {
    expect(chatVerdict({ id: PINNED, found: false }, true, 'x').verdict).toBe('gone');
    const observed = { id: PINNED, found: true, modelVersion: 'gemini-3.5-flash-lite-002' };
    expect(chatVerdict(observed, true, 'gemini-3.5-flash-lite').verdict).toBe('changed');
    expect(chatVerdict(observed, false, 'gemini-3.5-flash-lite').verdict).toBe('moved');
    expect(chatVerdict(observed, true, 'gemini-3.5-flash-lite-002').verdict).toBe('unchanged');
    // The first observation has nothing to match: red until a baseline is committed.
    expect(chatVerdict(observed, true, undefined).verdict).toBe('changed');
  });
});

describe('providerUnavailable', () => {
  it('reads a probe timeout as unavailable, with no status', () => {
    const unavailable = providerUnavailable(new ProbeTimeoutError(FLOATING, 60_000));
    expect(unavailable).toEqual({
      message: `generateContent ${FLOATING} sent no response within 60 s`,
    });
    const result = unavailableVerdict(FLOATING, 'gemini-3.5-flash', unavailable!);
    expect(result.status).toBeUndefined();
    expect(result.detail).toBe(`generateContent ${FLOATING} sent no response within 60 s`);
  });

  it("reads a 503 from the chat probe as the status and the provider's short message", async () => {
    const state = healthyState();
    state.failWith = { match: /:generateContent$/, status: 503, body: HIGH_DEMAND_BODY };
    vi.stubGlobal('fetch', fakeFetch(state).fetch);

    const error = await probeChatVersion(FLOATING, 'fake-key').catch((caught: unknown) => caught);

    expect(providerUnavailable(error)).toEqual({
      status: 503,
      message:
        'UNAVAILABLE: This model is currently experiencing high demand. Spikes in demand are ' +
        'usually temporary. Please try again later.',
    });
    const result = unavailableVerdict(FLOATING, 'gemini-3.5-flash', providerUnavailable(error)!);
    expect(result).toMatchObject({
      probe: 'chat-floating',
      pinned: false,
      verdict: 'unavailable',
      baseline: 'gemini-3.5-flash',
      observed: undefined,
      status: 503,
    });
    expect(result.detail).toMatch(/^generateContent answered 503: UNAVAILABLE: This model is/);
  });

  it('reads a non-JSON 500 by its text, and redacts a key the body echoes', async () => {
    const key = `AIza${'x'.repeat(35)}`;
    const state = healthyState();
    state.failWith = { match: /:generateContent$/, status: 500, body: `upstream ${key} reset` };
    vi.stubGlobal('fetch', fakeFetch(state).fetch);

    const error = await probeChatVersion(FLOATING, 'fake-key').catch((caught: unknown) => caught);
    const unavailable = providerUnavailable(error);

    expect(unavailable?.status).toBe(500);
    expect(unavailable?.message).not.toContain(key);
  });

  it("leaves a 429, an error without a status and the embedder's own short-vector 502 alone", async () => {
    const state = healthyState();
    state.failWith = { match: /:generateContent$/, status: 429, body: DAILY_QUOTA_BODY };
    vi.stubGlobal('fetch', fakeFetch(state).fetch);
    const rateLimited = await probeChatVersion(PINNED, 'fake-key').catch(
      (caught: unknown) => caught,
    );

    expect(providerUnavailable(rateLimited)).toBeUndefined();
    expect(providerUnavailable(new Error('generateContent x failed: 503 {}'))).toBeUndefined();
    const shortVector = Object.assign(new Error('embedContent returned 3 values, expected 768'), {
      name: 'EmbeddingRequestError',
      status: 502,
    });
    expect(providerUnavailable(shortVector)).toBeUndefined();
  });
});

describe('metadataVerdict', () => {
  const baseline = { version: '001', displayName: 'Gemini 3.5 Flash Lite' };

  it('reads a 404 on a pinned id as gone, and a version that moved as changed', () => {
    expect(metadataVerdict(PINNED, true, baseline, 'not-found').verdict).toBe('gone');
    expect(metadataVerdict(PINNED, true, baseline, { ...baseline, version: '002' }).verdict).toBe(
      'changed',
    );
    expect(metadataVerdict(PINNED, true, baseline, baseline).verdict).toBe('unchanged');
    expect(metadataVerdict(FLOATING, false, baseline, { ...baseline, version: 'x' }).verdict).toBe(
      'moved',
    );
  });
});

describe('probeEmbeddings', () => {
  it('goes through createGeminiEmbedder and reports bit-identical vectors as unchanged', async () => {
    const api = fakeFetch(healthyState());
    vi.stubGlobal('fetch', api.fetch);
    const baseline = testBaseline().embedding;

    const result = await probeEmbeddings(createGeminiEmbedder('fake-key'), baseline);

    expect(result.verdict).toBe('unchanged');
    expect(result.observed).toBe('21 of 21 bit-identical');
    expect(result.baseline).toBe('2026-09-11');
    // The production embedder's request, once per baseline text, in order.
    expect(api.requests).toHaveLength(21);
    expect(new Set(api.requests)).toEqual(
      new Set([`POST /v1beta/models/${EMBEDDING}:embedContent`]),
    );
  });

  it('reports one differing component of one vector as changed, with its cosine', async () => {
    const state = healthyState();
    const nudged = rawVector('probe text 4');
    nudged[100] = nudged[100]! + 0.5;
    state.vectors['probe text 4'] = nudged;
    vi.stubGlobal('fetch', fakeFetch(state).fetch);

    const result = await probeEmbeddings(
      createGeminiEmbedder('fake-key'),
      testBaseline().embedding,
    );

    expect(result.verdict).toBe('changed');
    expect(result.observed).toBe('20 of 21 bit-identical');
    expect(result.detail).toMatch(
      /^1 of 21 vectors differ; min cosine 0\.99\d+ — #4 \(memory-recall-001\) 0\.99\d+$/,
    );
    expect(result.vectors).toHaveLength(21);
  });

  it('reads a vector that matches an acknowledged variant as unchanged, and a third as changed', async () => {
    // The serving of 2026-12-11 onward: each text answered by one of two known
    // vectors. A third is still a change.
    const state = healthyState();
    const second = rawVector('probe text 4');
    second[100] = second[100]! + 0.5;
    state.vectors['probe text 4'] = second;
    vi.stubGlobal('fetch', fakeFetch(state).fetch);
    const first = await probeEmbeddings(createGeminiEmbedder('fake-key'), testBaseline().embedding);
    const acknowledged = {
      ...testBaseline().embedding,
      probes: testBaseline().embedding.probes.map((probe, index) =>
        index === 4 ? { ...probe, variants: [first.vectors[4]!] } : probe,
      ),
    };

    const again = await probeEmbeddings(createGeminiEmbedder('fake-key'), acknowledged);
    expect(again.verdict).toBe('unchanged');
    expect(again.observed).toBe('21 of 21 bit-identical');

    const third = rawVector('probe text 4');
    third[200] = third[200]! + 0.5;
    state.vectors['probe text 4'] = third;
    const changed = await probeEmbeddings(createGeminiEmbedder('fake-key'), acknowledged);
    expect(changed.verdict).toBe('changed');
    expect(changed.observed).toBe('20 of 21 bit-identical');
  });
});
