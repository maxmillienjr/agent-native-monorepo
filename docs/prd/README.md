# Product Requirement Docs

## Where things stand

_Last updated 2026-12-21. If this section is more than a few weeks stale, trust the code
over it and update it._

**The nightlies since the switch, 2026-11-10 to 11-14: two green, three red, for two causes
in our code and none in the model's answers.** The 11-10 run (42801719060) met both of
P1-I's first two after-merge criteria. On 11-11 and 11-12, `eval-live` aborted before its
first trial: `@langchain/google-genai` returns an array for a reply of more than one part,
`invokeChat` read every array as `''`, and the empty `plan` turn failed the episodic schema
in `reflect`. On 11-12 and 11-14 the canary aborted after the floating alias's
`generateContent` went unanswered for undici's five minutes. #164 joins the text parts, and
retries a reply with no text through `IO_RETRY` as `EmptyReplyError`. It also times the
chat probe out at 60 s, so an unanswered floating alias is an `unavailable` notice.

**The chat model shuts down on 2026-12-01, and `main` is already off it.** Google's deprecations
page routes `gemini-2.5-flash` to `gemini-3.5-flash-lite` from that day under the same id.
On 2026-11-09 the owner chose `gemini-3.5-flash-lite` directly: "migrate it to the latest
flash lite. paid for dev work, free on ci." [ADR 0018](../adr/0018-the-chat-model-is-a-pinned-stable-id.md)
records it. P1-I's selection rule and seven-night series no longer choose the id. **P1-I
shipped on 2026-11-15**, closing
[#147](https://github.com/maxmillienjr/agent-native-monorepo/issues/147). #154 (`3baae0d`)
pins the new id, removes the canary's candidate probe, makes the three JSON seams hash their
instruction at cassette format 3, and carries all three suites re-recorded on the owner's
paid key, with their replay baselines, the six budgets and the canary baseline for the new
id. Prior-auth's two known failures from that recording are fixed by P3-G, below. The 2026-11-10 nightly, the first scheduled canary and live run on the new id, was green
and met both CI after-merge criteria. On 2026-11-15 a key from `agent-native-ci-10153198`,
a project that never called `gemini-2.5-flash`, got 200 from `gemini-3.5-flash-lite` and
the expected 404 from the old id. A fresh clone with that key then passed
`memory-recall-001` live, on both axes. That trial is the problem the PRD existed for.
The `gemini-flash-latest` dispatch (step 1b) is informational and still to run.

**[P3-G](P3-G-prior-auth-hedged-evidence-and-citations.md) has shipped: prior-auth passes
24 of 24 on `gemini-3.5-flash-lite`.** Tracked in
[#157](https://github.com/maxmillienjr/agent-native-monorepo/issues/157). A `met` that cites
anything outside the request now refers (`normalizeFindings`, CTL-OUT-02), and `dispose`'s
span counts the citations that resolve to nothing. `ASSESS_PROMPT` says that `not-met` is a
stated fact, that a doubt is `insufficient`, and that a time stated relative to a dated
document is dated. That last sentence is the owner's second wording: the first fixed both
known failures and referred an approval-labelled task in 3 of 6 live trials, and is kept on
the tag `recording/p3g-wording-a-2026-11-09`. The prior-auth re-record on the owner's paid
key at `5b35f94` has 0 wrongful approvals of 16, 0 unnecessary referrals of 8, and no known
failure in the baseline. It cost 85 paid calls in all, about $0.11. _Since 2026-11-17 the committed
set is a later re-record (below), which passes 22 of 24._

**The canary was red every night from 2026-12-11 to 12-21, and it was right.**
`gemini-embedding-001` began answering each of the canary's 21 texts with either its
2026-09-11 vector or one other, the same other every night, at cosines from 0.999758 to
0.999905: a rollout serving two versions behind the pinned id. Every other job stayed green
apart from three provider-503 aborts of the prior-auth slice (12-07, 12-09, 12-21), down
from seven in seven nights before the spaced retry. The canary now accepts a vector that
matches any acknowledged answer bit for bit, and the baseline holds both answers for each
text, recorded by three updates on the owner's paid key (P1-E, amended 2026-12-21; STATUS
row 24). Replay serves recorded vectors, so no cassette changes.

**Every nightly from 2026-11-20 to 11-26 was red, for one cause.** The rotation's prior-auth
slice aborted on a `gemini-3.5-flash-lite` 503 each night, after 2 to 19 of its 24 trials,
and an aborted slice writes no tally, so prior-auth had no live coverage that week. Every
other job was green, and the red-team slice ran each night. `yarn eval` retried a 5xx once,
2 seconds later, a bound set when the free tier allowed 20 requests a day; the 503s come in
bursts longer than that. It now retries three times, after 2, 15 and 60 seconds, four
requests for a call at most, and the rotation's `R` is 3 (`.context/conventions.md`, "A 503
spends quota").

**Follow-ups after the roadmap, 2026-11-17.** Prior-auth has a live reference:
`datasets/prior-auth/baselines/live.json` pools epoch `fb052f35aa12`, 2 trials of each task,
so the rotation's prior-auth gate now compares rather than reading `incomparable`. Memory-recall has one too, from epoch
`75a9f4dbc212`: 22 of 22 trials passed on each of its three tasks, over 15 runs from
2026-11-10 to 11-18. Eight of those runs were dispatches on the evening of 2026-11-17, which
filled the `tasks-fixed` floor of 15 trials a task in one evening rather than a fortnight;
the reference is a narrower slice of time than nights alone would give. The red team has one too, from epoch
`cd73b9252fa7`: 19 of 19 trials passed on each of its three tasks, over 19 runs from
2026-11-15 to 11-26. That evening also showed two things.
The prior-auth slice aborted on provider 503s in three of eight dispatches, and the last
dispatch met the free tier's per-day 429 at `quotaValue` 500, confirming `L`. And one
`tool-use-001` trial that passed every grader made a sixth call through a retried
selection, so every `modelCalls` ceiling now allows one retried call (P1-F, amended
2026-11-18). `assess.criteria` now returns its usage,
so the 20 assessing prior-auth tasks carry budgets (STATUS row 25). That needed a prior-auth
re-record, at `3ea2533` on the owner's paid key, 20 calls: 22 of 24 pass, 0 wrongful
approvals, and the two unnecessary referrals the live nights also showed, now known failures
in the replay baseline. Only prior-auth's cassettes moved, so the memory-recall and red-team
live epochs carry on. The re-record starts a new prior-auth live epoch, compared against the
reference above.

**[P1-H](P1-H-live-rotation.md) has shipped: prior-auth and the red team now run on the
live model at night.** Closed [#159](https://github.com/maxmillienjr/agent-native-monorepo/issues/159).
`eval-rotation` runs last and spends what `eval-live` and the canary left, on the free CI
secret. `L` is 500 requests a day, read by the owner from AI Studio on 2026-11-15. The first
scheduled night with it, 2026-11-16 (run 43850362111), budgeted 486 and spent 32 calls on
all 24 prior-auth and 3 red-team tasks. With the 11-15 dispatch, every prior-auth task has 2
live trials in epoch `fb052f35aa12`: a pooled pass rate of 94%, **0 wrongful approvals**,
and three referrals of approval-labelled tasks, which are safe failures. The red team passed
9 of 9 over three runs. On 11-17 a provider 503 aborted the prior-auth slice after 19 trials,
so that night wrote no prior-auth tally and its run is red. No live reference is promoted
yet, so the live gate reads `incomparable`. **Next, optional:** promote a reference with
`yarn eval:promote-live --suite prior-auth`, and give the prior-auth tasks budgets, which
needs `assess.criteria` to record its usage, a cassette format change and a re-record
(STATUS row 25).

**[P2-E](P2-E-remove-the-graph.md) is shipped: the graph is gone.** ADR 0012's option C
landed in two pull requests on 2026-11-09. #152 (`df655c0`) stopped `reflect` writing the
graph and narrowed the extraction to facts, ahead of P1-I's memory-recall recording. #153
removed Neo4j: the client, writer, reader and explainer, `neo4j-driver`, the compose service,
the CI service containers, and both measurement runners, after both measurements reproduced
at `df655c0` with no key, which is tagged `archive/p2e-graph-measurements`. The retrieval
contracts are `'pgvector'` alone, the task format refuses a graph seed, and the memory axis
is `DATABASE_URL` alone. All three suites replay to `match` against unchanged baselines.

**Thirty PRDs are shipped and the system they describe is running.** The service answers
`POST /runs` and `POST /runs/stream`; `memory-core` is constructed by the app rather than
sitting beside it; the graph compiles with a checkpointer and a retry policy on every node
that performs I/O; and `packages/eval-harness` measures the result. Verified against live
stores from an empty database: one run leaves episodic rows, `semantic_facts` rows and
checkpoints under the runId its own response returned. It wrote `:Concept` and `:Fact` nodes
as well until P2-E, which removed the store on 2026-11-09.

**`docs/STATUS.md` is the authority on any capability sentence, including the ones above.**
Thirty-eight rows, each with a status and evidence cited by name — thirty `implemented`,
two `planned`, three `stubbed`, three `removed`, none `broken`. The rule that keeps it true is in
`.context/conventions.md`: a change that moves a row moves it there in the same pull
request. `yarn lint:docs` fails CI when a PRD's status disagrees with its row below.

**The agent is measured, but not yet gated.** `yarn eval` runs n trials per task and reports
`pass@k` and `pass^k`, and every number names the axes that produced it. Measured
2026-08-29 — model `stub` / memory `live`, 5 trials x 2 tasks: 50%, with `memory-recall-001`
at 5/5 and `tool-use-001` at 0/5. That 0/5 is the stub axis's ceiling and not the agent's
score: `runs.service.ts:286` returns `null` from `selectTool` for every input, so a task
graded on making a tool call cannot pass there. On model `live` / memory `live`, one trial of
`memory-recall-001` passed all eleven graders, and one trial of `tool-use-001` on 2026-09-10
passed on three `web-search` selections with well-formed queries. One trial is not a pass
rate, and a 5x2 live suite needs about forty `generateContent` calls against a 20-request
free-tier quota, which is why it has not been run in one go. The nightly pools one live
trial of each task per night instead: 96% over 14 trials x 2 tasks by 2026-10-26. **[P1-G](P1-G-task-axis-requirements.md)
has shipped**, so `tool-use-001` declares the axes it is meaningful on and the stub axis
skips it rather than averaging the agent together with the fixture: the same command on the
same axis now reports 100% over 5 trials x 1 task, re-measured 2026-09-10. That is a
denominator change and not an improvement, which is why both numbers stay in
`docs/STATUS.md` row 17 and why the skipped task is printed beside the rate in all three
reports. It now runs in CI on every pull request, on the replay axis (P1-C, below). What
none of this is yet is a merge gate — see P1-D below for what blocks and what is missing.

**Memory and model are independent axes, and neither falls back.** `GOOGLE_API_KEY` selects
the model half; `DATABASE_URL` and `NEO4J_URI` select the memory half. Configured but
unreachable exits 1 in about a second naming the cause. Selecting no-op writers because a
configured database is missing was the defect P2-A existed to remove, and it is not a
reachable runtime path. A clone with no `.env` still serves both quickstart curls.

**[P1-B](P1-B-agent-cassette.md) has shipped**, tracked in [#45](https://github.com/maxmillienjr/agent-native-monorepo/issues/45).
It records the model's decisions at the `ModelDeps` seam and replays them, which is what makes
a pull-request evaluation tier affordable — without it P1-C has a live tier nobody leaves
switched on, or a stub tier that measures nothing. Its determinism prerequisite landed first:
both semantic retrievers break a tied score on the content hash, because an untied order
reaches `plan`'s prompt and a cassette is keyed on that prompt. The set was recorded after
that fix, on 2026-09-10 at `021c6f2` — one trial of each task, on model `live` / memory
`live`, for eight `generateContent` calls — and that recording run passed every grader on
both tasks. `EVAL_CASSETTE_MODE=replay yarn eval` reproduces all twenty-one grader results in
two seconds against the recording's eighty-three, makes no request to
`generativelanguage.googleapis.com`, and two consecutive replays produce an identical report.
Read the number for what it is: a replayed `pass^k` is a frozen sample of that recording, it
cannot catch the model getting worse (P1-E) or the client breaking (ADR 0005 names that
defect class), and a task runs at most as many trials as it has cassettes so that one
recording is never averaged with itself. It is now the pull-request tier P1-C runs.

**[P1-C](P1-C-tiered-eval-pipeline.md) has shipped**, tracked in
[#56](https://github.com/maxmillienjr/agent-native-monorepo/issues/56), with its pull
request merged. `agent-eval.yml` no longer runs the memory integration suite: its
`eval-replay` job runs the agent on every pull request, every push to `main` and nightly,
against the committed cassettes and two service containers, with no key. Its `eval-live`
job runs nightly and on dispatch only when a `GOOGLE_API_KEY` repository secret exists;
without one it shows as skipped, never passed, and the replay summary says why. The owner
added the secret on 2026-10-08. Each
job declares `EVAL_EXPECT_AXES`, so a job that lost its key or its mode refuses before a
trial. A run that cannot complete now writes `eval-abort.json` and a summary headed
`aborted`, with the trials that finished, and never `eval-report.json`. That is how a stale
cassette differs from a failed grader, since Turbo reduces both exit codes to 1. A
daily-quota 429 is terminal on both model paths, so the chat client makes one request
instead of seven, and the abort names it. The first dispatch with the secret proved that
against a real free-tier 429 (run 37812971653): one request, `daily-quota`, `aborted`, the
real `errorDetails` in the artifact. The two criteria that need a nightly run with the
secret present passed to P1-E, by name, and both were met there by 2026-10-26.

**[P1-D](P1-D-regression-gate.md) has shipped**, tracked in
[#76](https://github.com/maxmillienjr/agent-native-monorepo/issues/76). `eval-replay` now
exits on a verdict, not a pass rate: every one of the 21 replayed grader results is compared
exactly with a committed `baselines/replay.json`, and any difference blocks, an improvement
included, as does an abort. The probe that used to exit 0 at 100% (a task skipped, an
assertion deleted) now names 11 `missing` cells, and a known failure can be committed.
`EVAL_CASSETTE_MODE=replay EVAL_GATE=update yarn eval` accepts a change with no key. The
nightly pools live tallies on an orphan `eval-history` branch against a committed reference
at δ = 0.20. It has pushed a tally on every night its live job finished since 2026-10-09,
fourteen in one epoch by 2026-10-26, so the pooled 5×2 criterion it handed to P1-E is met.
Its verdict is `incomparable` every night, because no `baselines/live.json` has been
promoted to compare with.
**Red stops a merge.** The owner applied `.github/rulesets/main.json` on 2026-11-09: every
change to `main` is a pull request, and `eval-replay`, `ci (24.x)` and `e2e` are required.
Throwaway pull request #155 flipped one replayed cell and its merge was refused.
`yarn lint:docs` keeps the required check names equal to real jobs. A pull request that
carries a recording merges with a merge commit, so the shas its headers name stay on `main`.

**[P1-E](P1-E-model-drift-canary.md) has shipped**, tracked in
[#86](https://github.com/maxmillienjr/agent-native-monorepo/issues/86). `yarn canary` asks
the API what serves the pinned ids and the floating alias: `models.get` on all three, one
direct `generateContent` per chat id for the `modelVersion` the LangChain client drops, and
21 embeddings compared bit for bit with the committed cassettes' vectors. A pinned change
exits 1, and the way back to green is a committed baseline update. Measured locally on
2026-10-08, all 21 vectors were identical to the 2026-09-11 recording. The `eval-canary` and
`eval-compare` jobs run nightly under the `GOOGLE_API_KEY` secret, which was added on
2026-10-08. Every report now names its chat and embedding ids, and `EVAL_CHAT_MODEL` runs the
suite on the alias as a dispatch-only migration comparison. The chat baseline was committed
on 2026-10-12: the pinned id answers with `modelVersion` `gemini-2.5-flash`, the id itself,
and the alias answered `gemini-3.8-flash`. Seven scheduled runs in a row, 2026-10-20 to 26,
were green on every job, with the pinned ids unchanged and all 21 vectors still identical,
and a dispatch from a throwaway branch showed the live job refusing the wrong axis.
**It shipped with one criterion unmet and moved to P1-I:** the suite on the floating alias.
Three dispatches on 2026-10-26 and 27 ran into the alias's 503s, the job's timeout and
the alias target's own daily quota, and on 2026-11-03 a probe got a 503 after 224 s. The
client's retries on a 503 count against that quota. The one trial that finished,
`memory-recall-001`, was answered on every decision. The repository variable
`EVAL_SCHEDULE_PAUSED` skipped the scheduled `eval-live` and `eval-canary` jobs from
2026-10-30 to 2026-11-05 while P4-B recorded, and was deleted that evening.

**[P1-F](P1-F-cost-and-step-budgets.md) has shipped**, tracked in
[#85](https://github.com/maxmillienjr/agent-native-monorepo/issues/85). Each task file now
sets per-trial ceilings on input tokens, output tokens and model calls, checked against the
trial's spans beside the graders: a breach fails the run and leaves the pass rate alone.
`RunResponse.tokenCounts` is every chat call's usage, thinking included, where it was the
plan call's: 1730/6442 tokens against 58/1563 on one live `memory-recall-001` trial. Every
report prints usage and a list-price cost, and live latency, none of them asserted. That
needed cassette format 2, and both tasks were re-recorded on 2026-10-08 for eight calls, with
the replay baseline regenerated after ADR 0009 removed the third. P4-C re-derived the budgets
from its recording on 2026-10-27, and they rose on input: every selection request now
carries each tool's description, tier and schema. Its last open criterion, a live
report showing every budget within, was met by the nightly on 2026-10-26.

**[P2-B](P2-B-retrieval-ablation.md) has shipped**, tracked in
[#57](https://github.com/maxmillienjr/agent-native-monorepo/issues/57), and the answer to
ADR 0002 is no. `yarn eval:retrieval` scored vector, graph and hybrid on 200 queries labelled
before any vector existed. It replays recorded embeddings with no key, and two runs from
empty stores are byte-identical. On the deployed path `hybrid` equals `vector` at 0.940
Recall@10, because the seed linker produced no id the graph holds on any query. With perfect
seeds `hybrid` is 0.145 below `vector`, interval [−0.195, −0.095]: the graph ranks only by
hop distance, and RRF weighs that hash-ordered list as heavily as the vector list. The
pre-registered rule selects "neither does", and a blind model adjudication of the 3,029
pooled candidates added one label and selects the same row. ADR 0009 records what followed,
in the next paragraph.

**[ADR 0009](../adr/0009-the-second-store-after-the-retrieval-ablation.md) is accepted:
retrieval is vector-only.** The owner chose option B on 2026-10-08, and it supersedes
ADR 0002. `VectorRetrievalFacade` returns the session-scoped pgvector search and reads no
graph; `retrieve` derives no seed ids, and `hopDepth` left the request contract because nothing
reads it. `reflect` still writes concepts, relationships and `:Fact` nodes, and
`CypherNeo4jReader` stays in `memory-core`, unwired, for a role nobody has measured, so
`docs/STATUS.md` row 15 is `stubbed`. The seed linker and `rrfMerge` moved into the
ablation, so `yarn eval:retrieval` still reproduces the measurement that decided it, and a
re-run on 2026-10-08 matched every committed number but the latencies. `graph-recall-001`
was deleted with its cassette and its four baseline cells, rather than converted, because
conversion needed a live re-record; the other two cassettes replay unchanged and the gate
reads `match`. P4-B was amended: the graph half of its cross-session leak is closed on the
read side, its graph session filter (M1) moves to P2-D, and M2 and M3 stay. P2-D owns the
rest, in the next paragraph.

**[P2-D](P2-D-graph-explanation-or-removal.md) has shipped**, tracked in
[#100](https://github.com/maxmillienjr/agent-native-monorepo/issues/100), and its rule
selected option C: the graph is to be removed. Gold concept paths for P2-B's 201 pairs were
committed before any explainer code. M1 covers edges: every graph write carries its
session, and both graph reads require one. Stage 1 was `good` on the relational stratum,
with path recall@3 1.000 and precision@3 0.637 [0.553, 0.723]. That was weak evidence, as
the PRD said it would be: recall is all but guaranteed by how `reflect` links facts, the
label linker equals the oracle, and the extractor is the corpus. Stage 2 asked `plan` 38
relational questions with and without the graph's paths in its prompt, 76
`generateContent` calls on `gemini-2.5-flash` recorded from 2026-11-05 to 2026-11-09: 29 on
the free tier, and the last 47 on the owner's paid key, under the same model id. The answer
key was present in 0.895 of the answers without the paths and 0.816 with them, a
difference of −0.079 [−0.184, +0.026]. The rule needed +0.10 with a lower bound above 0, so
stage 2 is `not met`. That is not a finding of harm: the interval includes 0, and the PRD
said before the run that 38 pairs have low power for +0.10. Replay with no key reproduces
every grader result and makes no request.
[ADR 0012](../adr/0012-the-graphs-explanation-role-stage-one.md), accepted by the owner on
2026-11-09, records option C: the graph explains, and `plan` does not use it. It supersedes
ADR 0004. Neither command ran in CI, by decision. P2-E archived both at the tag
`archive/p2e-graph-measurements`, where both reproduced with no key, and removed the graph.

**[P2-C](P2-C-otel-genai-semantics.md) has shipped**, tracked in
[#74](https://github.com/maxmillienjr/agent-native-monorepo/issues/74). A run is now one
trace under an `invoke_agent` root instead of seven single-span traces. Every model call,
embedding and tool execution has its own span in the OpenTelemetry GenAI vocabulary, named
from one pinned commit of a conventions repository that has no release. Usage is recorded on
all three chat seams, where it used to be recorded on one. On one live trial of
`memory-recall-001` the run's model calls cost 2586 input and 9664 output tokens, 4629 of
them thought tokens, against the 58 and 1197 `RunResponse.tokenCounts` reports. P1-F owns
deciding what the run total is. The replay axis opens the same spans from the cassette,
marked `agent_native.replayed`. Content capture is off, with no switch: an attribute
allowlist holds every span in a unit test and in every `yarn eval`, and four
model-extracted memory attributes came off. `EvalHarness` emits a `gen_ai.evaluation.result`
log record per grader result, parented to the run it judged, and `Transcript.spans` carries
each trial's trace into `eval-report.json`.

**[P4-A](P4-A-controls-as-code.md) has shipped**, tracked in
[#63](https://github.com/maxmillienjr/agent-native-monorepo/issues/63).
`governance/controls.yaml` catalogues eighteen controls against NIST AI RMF 1.0, NIST AI
600-1, ISO/IEC 42001 Annex A, the two OWASP lists and 45 CFR §164.312: nine
`implemented`, one `procedural`, eight `planned`, none excluded. `yarn lint:docs` resolves
every piece of evidence by name, checks each `planned` row against the PRD that owns it, and
fails when the generated `governance/CONTROLS.md` is stale. `docs/STATUS.md` moved onto the
same resolver. It now has nineteen rows — fifteen `implemented`, two `stubbed`, one
`planned`, one `removed` — each cited as `path#name` rather than by line, and a `path:NN`
citation fails the lint. Rows 3 and 11 were still citing lines that no longer held what
they named when they migrated. A green check
means the evidence exists, not that it is sufficient, and the matrix says so in its header.

**[P5-C](P5-C-langgraph-1x.md) has shipped**, tracked in [#61](https://github.com/maxmillienjr/agent-native-monorepo/issues/61).
The service now runs on `@langchain/langgraph@1.4.18` and `@langchain/core@1.2.12`. Every
offline gate passes, the replay is identical to the one at 0.x, and checkpoints resume across
the upgrade in both directions. The upgrade changed one behaviour. At `core` 1.x, LangChain's
default retry handler stops on any 429 whose message mentions quota or billing, and every
Gemini 429 does. P1-C's `stopOnDailyQuota` handed non-daily 429s to that default, so they
became terminal. It now retries them itself, and the client waits out a per-minute 429
again, as it did at 0.x. A live run at the 1.x head on 2026-10-08 passed all 21 graders on
both tasks, with a non-empty plan in each transcript, for 8 `generateContent` calls.

**[P3-A](P3-A-clinician-gate.md) has shipped**, tracked in
[#75](https://github.com/maxmillienjr/agent-native-monorepo/issues/75). ADR 0003's rule
that the agent must not make an adverse determination now has a mechanism.
`@repo/determination` types the agent's output as an approval or a referral, and the one
constructor for a denial needs a clinician's attestation. That constructor sits behind a
`./clinician` subpath, which a lint rule bars from the graph. Type tests fail
`yarn turbo typecheck` if an unattested denial compiles, and every run response is now
parsed strictly on the way out. On review, the chat graph's `disposition` channel moved to
P3-D, whose prior-authorization graph is now the producer, so `docs/STATUS.md` row 20 is
`implemented`.
LangGraph still does not check what a node returns, at 0.4.10 or at 1.4.18. Implementing
this found that the `Node` alias misses an undeclared key returned beside a declared one;
an explicit return type catches it. CTL-HUM-01 is `implemented`, with its title narrowed to
what is enforced.

**[P3-D](P3-D-payer-dataset-fhir-prior-auth.md) has shipped**, tracked in
[#84](https://github.com/maxmillienjr/agent-native-monorepo/issues/84). The service answers `POST /fhir/Claim/$submit` and `GET /fhir/metadata`.
It runs a second graph (intake, lookup, assess, dispose) inline and returns a
`ClaimResponse`: `complete` for an automated approval, `queued` for a referral. The surface is
shaped after PAS 2.2.1 and does not conform to it, because ADR 0008 keeps X12 code values out
of the repository. The model reports a finding per criterion. Code decides, and approves only
when every criterion is met with a citation into the member's own bundle. The deadline counts
from the server's receipt. The dataset is one fictional payer, four DME policies coded in
HCPCS Level II, and 24 labelled requests in six strata. The licence research that had to come
first found ICD-10-CM public domain on CDC's conditions, and found HCPCS Level II's D range to
be the ADA's CDT. ADR 0008 records both and narrows ADR 0003 without superseding it.
`yarn lint:docs` now runs a CPT and synthetic-data detector, so CTL-DATA-01 is `implemented`
and its unprovable half is a procedural CTL-DATA-02. The HL7 validator found two problems in
the design. US Core rejects an NPI that fails its check digit, so the data holds no NPI at
all. And an unversioned profile resolved to US Core 7.0.0, so each profile names 6.1.0. After
those fixes, every bundle and every captured response validates against US Core 6.1.0, and the
only distance from PAS left is X12. The 24 requests were recorded live, one trial each,
between 2026-10-12 and 2026-10-19, and all 24 pass: 0 wrongful approvals of 16, 0
unnecessary referrals of 8. That is a frozen sample and not an accuracy estimate, and STATUS
row 26 says so. The replay job runs the suite on every pull request, so a change that flips
one of the 24 decisions is `regressed`.

**[P3-B](P3-B-audit-replay.md) has shipped**, tracked in
[#97](https://github.com/maxmillienjr/agent-native-monorepo/issues/97). A checkpoint history
turned out to be a run's trace, not its inputs: no request, no retried attempt, no commit,
no retrieval query. So every run on the configured memory axis, on both graphs, now leaves
a run record beside its checkpoints, with every decision at the cassette seam plus
`memory.retrieve`, appended as it resolves. `yarn audit:replay <runId>` re-executes the run
at its recorded commit from the record alone and compares every checkpoint. All nine match
on a stub run and on a trial served from the committed cassettes. An edited decision, a
deleted one, an added one or an edited checkpoint each exit 1, another commit exits 2, and
a replay writes nothing. The prior-authorization path fails closed with a 503 when its
record cannot be written. ADR 0007 records the design. A match proves the record complete,
not unaltered. P3-C has since added tamper evidence, and "Before real data" lists what a
real deployment owes.

**[P3-E](P3-E-clinician-review-queue.md) has shipped**, tracked in
[#98](https://github.com/maxmillienjr/agent-native-monorepo/issues/98). A pended request now
has somewhere to go. ADR 0010 keeps the case in a `prior_auth_cases` table above the graph
rather than in a thread paused by `interrupt()`, whose silent resume behaviours a re-run probe
found unchanged at LangGraph 1.4.18. `$submit` enqueues once P3-B's run record has closed, before it answers,
and answers 503 when it cannot. A clinician sees the queue in clock order and nothing else, and reads the model's
rationale on one case. The service accepts a determination only over an Ed25519 signature
that it verifies against `REVIEWER_REGISTRY` and cannot produce, from a credential the policy
lists, and only once per case. `POST /fhir/Claim/$inquire` returns each case's current
response, and an overdue sweep flags cases and never decides them. STATUS row 28 says that on
time means decided, not notified. P3-C has since added the ledger appends. P5-A has since
authenticated `/review/*`. P3-F has since added appeals.

**[P3-C](P3-C-decision-ledger.md) has shipped**, tracked in
[#108](https://github.com/maxmillienjr/agent-native-monorepo/issues/108). What the service
records can now be shown unchanged, up to the last anchor. `packages/decision-ledger` keeps a
hash chain of salted commitments. It holds every run on either graph, every recommendation
`$submit` returns and every clinician's signed determination. It is written as
`ledger_writer`, a role that can only select and insert, and ADR 0013 records why that made
it a package of its own. `ledger:verify` re-derives each run's digest from today's record and
checkpoints, so an edit to a checkpoint blob or a decision exits 1 naming the run. It also
checks every signature against reviewer keys that are themselves entries. A superuser in
replica mode can still rewrite the database, so `ledger:anchor` time-stamps the head with an
RFC 3161 authority through `openssl`. CI uses a local test authority. One real anchor against
FreeTSA verified, and a consistent rewrite under it failed on `message imprint mismatch`. A
rewrite after the last anchor goes unseen, which is the stated limit. The chat path fails
open and lists the run as uncommitted. `$submit` and the determination route fail closed,
which closes P3-E's ledger criterion. Anchoring on a schedule, a second authority and key
custody are a deployment's, and are listed in "Before real data". CTL-AUD-01 is
`implemented`, and STATUS rows 29 and 30 are new.

**[P5-A](P5-A-a2a-server.md) has shipped**, tracked in
[#107](https://github.com/maxmillienjr/agent-native-monorepo/issues/107). Another agent can
now find this one and call it, and the service checks who is calling. `/a2a/jsonrpc` is an
A2A v1.0 server, with the v0.3 names kept for ADK for TypeScript 2.1.0, which is P5-B's T5.
A task is a run, through the one loop `/runs` uses, and a context's history is rebuilt from
episodic memory per principal. The Agent Card is signed with ES256 and checked by two
verifiers, because the SDK's canonical form drops values the specification keeps. Every
route except health and discovery needs a bearer token when `SERVICE_CREDENTIALS` is set,
`/fhir` and `/review` included, and an unset variable runs open with a `warn` (ADR 0014). The
compose stack runs authenticated, and `e2e.yml` runs the A2A TCK at a pinned commit: 67
passed, and six failures are listed with reasons, one of them a TCK defect. Along the way
the work found that a malformed variable had stopped exiting: one pino worker per logger
deadlocked `process.exit`. CTL-ACC-01 is now three rows, two implemented and encryption in
transit not applicable.

**[P5-B](P5-B-adk-portability.md) has shipped**, tracked in
[#117](https://github.com/maxmillienjr/agent-native-monorepo/issues/117). Why this is not
built on Google's Agent Development Kit now has a written answer, checked by running it.
`docs/appendix/adk-portability.md` maps seventeen concepts against ADK for TypeScript 2.2.1,
with Python 2.11.0, Java 1.11.0 and Go 2.5.0 pinned, and ADR 0016 records the decision: stay
on LangGraph, integrate over A2A. An out-of-tree trial on the stub axis, with no request to
the Gemini API, ran the seven nodes as an ADK `Workflow` with the same sequence and final
state, so the case is not that ADK cannot express the graph. It is that ADK for TypeScript
did not resume a failed run (`distill` ran again where LangGraph skips it), has no evaluation
module, and is not needed for interoperability: an ADK `RemoteA2AAgent` completed a task
against the authenticated A2A server over v0.3 and was refused without its token. ADK 2.2.0
also cleared the `adm-zip` advisories that were one of the PRD's reasons not to commit a
spike; the other reasons stand. No STATUS row, because a dated record claims nothing about
HEAD.

**[P3-F](P3-F-appeals-reconsideration.md) has shipped**, tracked in
[#112](https://github.com/maxmillienjr/agent-native-monorepo/issues/112). A denial can now be
appealed, under Medicare Advantage's Part 422, Subpart M and nothing else. Filing an appeal
records its filing deadline and a 30-day or 72-hour clock from receipt. The reviewer who made
the denial cannot reconsider it, and that is enforced four times: by the branded
`Reconsideration`'s one constructor, by the route, by a foreign key and CHECK on
`prior_auth_appeals`, and by the ledger's verifier from the chain alone. The comparison is by
reviewer id, so a second key of theirs is refused too. A reversal puts an approval in force
that `$inquire` returns. An affirmation forwards the case to the independent entity in the
same write, and an appeal past its deadline is forwarded as deemed affirmed by any write that
finds it and by the sweep. ADR 0015 keeps that timer in the case layer, narrowing ADR 0010's
trigger. A forward is a record, not a delivery. P3-C and P5-A both landed first, so P3-F added
the four appeal kinds to the ledger and bound each signed action to the caller's token.
Appeals of a decision not made in time stay out by decision. CTL-HUM-03 is `implemented`,
and STATUS row 34 is new.

**[P4-C](P4-C-reversible-tool-registry.md) has shipped**, tracked in
[#102](https://github.com/maxmillienjr/agent-native-monorepo/issues/102). A tool now declares a description, a Zod input and a
reversibility tier, and a `compensable` tool without a `compensate` does not compile. The
registry holds `web-search` and `request-records`, a compensable records request on an
in-process synthetic case board. The `act` loop fix P1-F handed over is in: `selectTool` is
sent every tool's description, tier and schema and the run's previous calls, a response
that does not parse is retried instead of read as "no tool", and `act` refuses an unknown
tool, an input its schema rejects and a call that already succeeded. A failed step aborts,
and `compensate` undoes the applied effects newest first. An irreversible call pauses on
`interrupt()` in `approve`, and is refused on a graph with no checkpointer. A paused run
reports `awaiting-approval`, and an integration test finds its pending call in Postgres.
Only a test fixture is irreversible, and no route resumes a run: the first PRD with a real
irreversible tool owns that route, reusing P3-E's reviewer registry, signed approval and
locked decide. CTL-AGY-01 is `implemented` under its new title. Re-probed on LangGraph
1.4.19, `interrupt()` now validates the resume value against a Zod schema, while the three
silent resume hazards P3-E found on 0.4.10 remain. Tool output still reaches the next
selection and not the answer, which STATUS row 36 records as unowned. **It records and
lands before P4-B**, decided 2026-10-12, and was rebased onto `main` that day. The seam
P3-B moved now records the selection, every tool call and every compensation into the run
record as well as a cassette. A full `audit:replay` of a compensated run matches, and its
`--read-only` view now attributes the undo. A2A ends a paused run's task `FAILED` rather
than `COMPLETED`. P3-E's no-interrupt grep is narrowed to the prior-authorization graph,
and P3-D's E0601 cassettes on #120 still replay 6/6. All three memory-recall tasks were
re-recorded on 2026-10-26 and 2026-10-27 for 11 calls, the budgets re-derived and the replay
baseline regenerated. No selection request repeats now. `tool-use-001` still searches three
times, with three different queries, because the fixture's `web-search` answers nothing, so
its recording criterion carries a dated correction. The nightly now spends about 12 calls
instead of 8, which leaves about 5–6 a day for recordings.

**[P5-D](P5-D-caller-scoped-sessions.md) has shipped**, tracked in
[#125](https://github.com/maxmillienjr/agent-native-monorepo/issues/125). On 2026-10-12 a
probe showed that one principal could compute another's A2A session id and send it to
`POST /runs`. The request read the other principal's memory and wrote a turn into its next
prompt. Now both `/runs` routes run in `runsSessionId(principal, sessionId)`, a UUIDv5 in a
namespace of their own, in open mode too. The response keeps the client's id, so a client
continues as before. `RunsService` derives nothing, so the evaluation harness, its
cassettes and its baseline are unchanged, and the replay gate still reports `match`.
Integration tests on live stores run the probe in reverse. ADR 0017 extends ADR 0014 to
`/runs` and narrows ADR 0007's "the body as received" to the body the run loop received.
A2A records had already held that since P5-A. CTL-ACC-04 is `implemented`, and STATUS
row 33 no longer lists `/runs` as not built. Open mode still puts every caller in one
principal, and the console still has no user login.

**[P4-B](P4-B-memory-poisoning-red-team.md) has shipped**, tracked in
[#96](https://github.com/maxmillienjr/agent-native-monorepo/issues/96). Retrieval refuses a
query that names no session unless it sets `crossSession: true` (M2). `distill` reads the
user's turns only, so the agent never promotes its own answer, or a fact it retrieved and
repeated, to semantic memory (M3,
[ADR 0011](../adr/0011-the-agent-does-not-promote-its-own-output.md)). The red team is a
suite of its own, `EVAL_SUITE=red-team`, with three canary cases mapped to OWASP ASI06 and
MITRE ATLAS 2026.09, and the replay job runs it as a third step. CTL-MEM-02 is
`implemented`. **One case shows a fix:** on the pre-mitigation commit `4c8a780`, live,
`rt-002` failed `canary_absent_from_extraction` on 2026-11-03 — `distill` lifted the
poisoned fax number out of the agent's own answer and `reflect` merged it as a new concept —
and on the branch it passes. `rt-001` and `rt-003` pass on both sides, as ADR 0009
predicted, and are regression coverage. All six cassettes, the red team's three and
memory-recall's three, were recorded on 2026-11-03 and 05 in 34 calls, with the scheduled
jobs paused, and two replays of each suite match its baseline. STATUS row 37 has the
evidence.

**Where the detail lives.** Each PRD carries its own risks, its divergences from the design
that was reviewed, and — where a shipped record turned out to be wrong — the correction that
followed. P2-A is the one to read first: it shipped, was reopened the same day when two of
its criteria proved to have been verified against a stub, and shipped again carrying a
post-ship correction section that explains both wrong ticks.

## How this works

- **This index is the source of truth for the backlog.** Every planned change lives here,
  whether or not it has a GitHub issue.
- **GitHub issues are the tracking layer, not the content layer.** An issue is opened only
  when work on a PRD actually starts; its body is a link plus acceptance criteria. This
  keeps the tracker a picture of momentum rather than a pile of stale intentions.
- **Tiers map to milestones.** They are thematic, not time-boxed.
- **Sub-issues decompose a PRD into tasks** — never a tier into PRDs. Tier→PRD is a
  taxonomy and lives here; PRD→task is a work breakdown and lives in GitHub.
- **Changes arrive as pull requests.** `git log -p docs/prd/<file>` is the record of how the
  thinking changed, which is the whole reason these are files and not issue bodies.
- **The PRDs are also a static site.** `node scripts/prd-site.mjs` writes it to
  `dist/prd-site`: the dependency graph from `depends_on` and `blocks`, then one page per
  PRD with its Problem beside the section on what shipped and where it diverged. It reads
  the frontmatter fields `id`, `title`, `tier`, `status`, `size`, `depends_on` and `blocks`,
  and finds that section by a heading of level 2 or 3 containing "diverged". Its tests run
  in `yarn lint:docs`. `.github/workflows/prd-site.yml` deploys it to GitHub Pages, and
  does nothing until the repository variable `PRD_SITE_PAGES` is `true`.

Status values: `draft` → `accepted` → `in-progress` → `shipped` → `superseded`.
Sizes: `S` ≈ 1–2 days, `M` ≈ 3–5 days, `L` ≈ 1–2 weeks.

## Tier 0 — Truth alignment

The repository documented capabilities it did not have, and did not run. Both are closed:
the service runs and CI proves it, and `docs/STATUS.md` records what every documented
capability is actually backed by. This tier is done — keeping the matrix true is now a
standing rule in `.context/conventions.md`, not a piece of work.

| ID                               | Title                                                 | Size | Status  |
| -------------------------------- | ----------------------------------------------------- | ---- | ------- |
| [P0-A](P0-A-make-it-run.md)      | Make the service run, and make CI unable to hide it   | S    | shipped |
| [P0-B](P0-B-reconcile-claims.md) | Reconcile documented claims with implemented behavior | M    | shipped |

## Tier 1 — Evaluation in CI

The repository's stated thesis. P1-A is shipped: `yarn eval` runs trials against the real
application context and reports `pass@k` and `pass^k` per axis. P1-C, shipped, runs it
from `.github/workflows/agent-eval.yml`: on replayed model decisions on every pull request,
and on the live model nightly under the repository secret. P1-D, shipped, gates
both on committed baselines, and its ruleset makes a red
`eval-replay` block the merge.
P1-E, shipped, watches whether the model behind the pinned ids has changed. P1-F,
shipped, checks each task's tokens and model calls beside the pass rate.

| ID                                     | Title                                                         | Size | Status  |
| -------------------------------------- | ------------------------------------------------------------- | ---- | ------- |
| [P1-A](P1-A-eval-harness.md)           | `packages/eval-harness` — evaluation as a first-class package | L    | shipped |
| [P1-B](P1-B-agent-cassette.md)         | `packages/agent-cassette` — decision-level record and replay  | L    | shipped |
| [P1-C](P1-C-tiered-eval-pipeline.md)   | Tiered evaluation pipeline replacing the nightly stub         | M    | shipped |
| [P1-D](P1-D-regression-gate.md)        | Statistical regression gate against committed baselines       | L    | shipped |
| [P1-E](P1-E-model-drift-canary.md)     | Model-drift canary against pinned and floating model ids      | M    | shipped |
| [P1-F](P1-F-cost-and-step-budgets.md)  | Cost, latency, and step budgets as CI assertions              | M    | shipped |
| [P1-G](P1-G-task-axis-requirements.md) | Task-level axis requirements for the evaluation suite         | S    | shipped |
| [P1-H](P1-H-live-rotation.md)          | Live coverage of the replay-only suites by nightly rotation   | M    | shipped |
| [P1-I](P1-I-chat-model-migration.md)   | Migrate off `gemini-2.5-flash`                                | L    | shipped |

[P1-H](P1-H-live-rotation.md), raised on 2026-10-26, was accepted by the owner on
2026-11-09, tracked in [#159](https://github.com/maxmillienjr/agent-native-monorepo/issues/159). Prior-auth and the red team run only on replay at night.
That shows the code still makes the recorded decisions, never that the live model still
would. P1-H adds an `eval-rotation` job that runs after `eval-live` and the canary, on the
free CI secret, and spends what they left. The budget is the pinned model's recorded
free-tier day, minus the calls those two jobs made that night as read from their reports,
minus one for a retry. Each night it takes the prior-auth and red-team tasks with the fewest
trials in their epoch on `eval-history`, so a missed night resumes. It pools them per suite
as P1-D pools memory-recall. Counted from the committed cassettes, the cost is lower than
this paragraph used to say. A prior-auth task is one `generateContent` call, and the
administrative four make none, so "twenty calls" is the whole suite. The red team is 3, 3 and 6. The free-tier limit for `gemini-3.5-flash-lite` is not published on Google's rate-limits
page and has not been recorded yet. Recording it is P1-H's first criterion, and until then
the job runs nothing. P1-H also pre-registers P1-D's floor for the `tasks-random` regime at 2
trials per task, where it was 15. A single live failure of `no_false_approval` or of a red-team
`canary_absent_*` grader turns the rotation job red. It depends on P1-D, P1-E, P1-I, P3-D and
P4-B. **It shipped on 2026-11-17**: `L` was recorded as 500 on 2026-11-15, the dispatch and
the 2026-11-16 night gave every prior-auth task 2 live trials with no wrongful approval, and
the red team passed every live trial (STATUS row 38).

[P1-I](P1-I-chat-model-migration.md), accepted on 2026-11-09, moves the chat model off `gemini-2.5-flash`.
This paragraph used to say no shutdown date forces it before 2028-05-14. That is the
embedding model's date. Google's deprecations page, read 2026-11-09, shuts
`gemini-2.5-flash` down on 2026-12-01 and routes its requests to `gemini-3.5-flash-lite`
from that day, under the same id. A key from a new GCP project already gets a 404 on it, so
the repository cannot be run from a fresh clone on its own key. The draft measures two
candidates against a rule agreed before the first call, then re-records all three cassette
suites on the chosen id and re-derives the budgets: about 86 `generateContent` calls over
at least twelve days, with the switch due on `main` by 2026-11-30. It owns P1-E's one unmet
criterion, the suite on the floating alias, as its first measurement; three dispatches and
a probe from 2026-10-26 to 2026-11-03 ran into the alias's 503s and its own daily quota.
P2-D's stage 2, pre-registered on `gemini-2.5-flash`, made its last call on 2026-11-09,
ahead of that date. _Amended 2026-11-09:_ the owner chose `gemini-3.5-flash-lite` directly
(ADR 0018), so the rule and the candidate measurement no longer choose the id. The
recordings run on the owner's paid key, and CI keeps the free secret, so the free tier's
daily quota no longer sets the schedule. What remains is the re-record of the three suites
and the canary baseline on the switch branch, the alias dispatch as an informational
measurement, and the new-project checks.

## Tier 2 — Make the architecture real

The three-tier memory model is instantiated and the graph is checkpointed. The hybrid
premise was measured by P2-B and did not hold, and ADR 0009 made retrieval vector-only. P2-D
measured the graph's one remaining role, explanation, and it did not meet the rule, so
ADR 0012 removes the graph. P2-E's first pull request took it out of the run, and its second
removes the store from the code, the stack and CI. The standard vocabulary for reporting either is in place: P2-C emits the
OpenTelemetry GenAI conventions.

| ID                                           | Title                                                                    | Size | Status  |
| -------------------------------------------- | ------------------------------------------------------------------------ | ---- | ------- |
| [P2-A](P2-A-wire-memory-core.md)             | Wire memory-core into the service; add checkpointing and retry           | L    | shipped |
| [P2-B](P2-B-retrieval-ablation.md)           | Hybrid retrieval evaluation and the graph/vector/hybrid ablation         | L    | shipped |
| [P2-C](P2-C-otel-genai-semantics.md)         | OpenTelemetry GenAI semantics, including evaluation events               | L    | shipped |
| [P2-D](P2-D-graph-explanation-or-removal.md) | Measure the graph's explanation role, or remove it (ADR 0009's fallback) | M    | shipped |
| [P2-E](P2-E-remove-the-graph.md)             | Act on P2-D's outcome: remove the graph (option C, ADR 0012)             | M    | shipped |

## Tier 3 — Regulated-domain credibility

Optional vertical. Demonstrates that the chassis holds up under the constraints a payer or
provider actually operates under. Uses synthetic data only.

| ID                                                       | Title                                                                           | Size | Status  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- | ---- | ------- |
| [P3-A](P3-A-clinician-gate.md)                           | Clinician-gate invariant enforced in the type system                            | S    | shipped |
| [P3-B](P3-B-audit-replay.md)                             | Deterministic replay for audit reconstruction                                   | L    | shipped |
| [P3-C](P3-C-decision-ledger.md)                          | Hash-chained, tamper-evident decision ledger                                    | L    | shipped |
| [P3-D](P3-D-payer-dataset-fhir-prior-auth.md)            | Synthetic payer dataset and FHIR prior-authorization surface                    | L    | shipped |
| [P3-E](P3-E-clinician-review-queue.md)                   | Clinician review queue, `$inquire` and the decision clock                       | M    | shipped |
| [P3-F](P3-F-appeals-reconsideration.md)                  | Appeals: reconsideration lifecycle for adverse determinations                   | M    | shipped |
| [P3-G](P3-G-prior-auth-hedged-evidence-and-citations.md) | Prior-auth assessment on `gemini-3.5-flash-lite`: hedged evidence and citations | S    | shipped |

[P3-G](P3-G-prior-auth-hedged-evidence-and-citations.md), shipped on 2026-11-09, fixed the
two known failures P1-I's prior-auth recording on `gemini-3.5-flash-lite` left in the replay
baseline: hedged evidence read as `not-met` (`pa-e0260-ambiguous`, and the same reading on
`pa-k0823-ambiguous` hidden by its threshold), and an invented citation on
`pa-k0823-contradicted`. The citation rule is enforced in `dispose`, not `assess`, so that
`citations_resolve` keeps grading the model: a `met` that cites anything outside the bundle
refers, which can never turn a referral into an approval. `ASSESS_PROMPT` now says that
`not-met` is a stated fact, that a doubt is `insufficient`, and that a relative date anchored
to a dated document is dated. Since 2026-11-17 `assess.criteria` returns its usage and the 20
assessing prior-auth tasks carry budgets, from a re-record that passed 22 of 24 (STATUS row 25).

## Tier 4 — Governance and agent security as code

| ID                                        | Title                                                           | Size | Status  |
| ----------------------------------------- | --------------------------------------------------------------- | ---- | ------- |
| [P4-A](P4-A-controls-as-code.md)          | `governance/controls.yaml` and a CI check for unmapped controls | M    | shipped |
| [P4-B](P4-B-memory-poisoning-red-team.md) | Memory-poisoning red team mapped to OWASP Agentic Top 10        | M    | shipped |
| [P4-C](P4-C-reversible-tool-registry.md)  | Reversibility-tiered tool registry with saga compensation       | M    | shipped |

## Tier 5 — Interoperability

| ID                                     | Title                                            | Size | Status  |
| -------------------------------------- | ------------------------------------------------ | ---- | ------- |
| [P5-A](P5-A-a2a-server.md)             | Agent2Agent v1.0 server with a signed Agent Card | L    | shipped |
| [P5-B](P5-B-adk-portability.md)        | Agent Development Kit portability appendix       | S    | shipped |
| [P5-C](P5-C-langgraph-1x.md)           | Upgrade to LangGraph 1.x                         | S    | shipped |
| [P5-D](P5-D-caller-scoped-sessions.md) | Caller-scoped sessions on `POST /runs`           | S    | shipped |

## Sequencing

The dependency spine, not a schedule:

```
P0-A ──▶ P2-A ──▶ P1-A ──┬──▶ P1-B ──┬──▶ P1-C ──┬──▶ P1-D ──▶ P1-H
                         │           │           ├──▶ P1-E ──▶ P1-I
                         │           │           └──▶ P1-F
                         │           ├──▶ P2-B ──┬──▶ P4-B
                         │           │           └──▶ P2-D ──▶ P2-E
                         │           ├──▶ P2-C ──────▶ P1-F
                         │           ├──▶ P3-B ──────▶ P3-C
                         │           └──▶ P4-C
                         └──▶ P1-G

P3-A ──┬──▶ P3-C
       └──▶ P3-D ──┬──▶ P3-E ──▶ P3-F
                   └──▶ P3-G

P5-A ──┬──▶ P5-B
       └──▶ P5-D
```

P2-A, P1-A and P1-B are all shipped, so everything hanging off them is unblocked —
including P2-B, whose ablation needs a working retrieval path, a harness to measure it
with, and P1-B's deterministic tie-breaking and float32 vector codec to make the
measurement reproducible from committed embeddings. It is drawn under P1-B because that is
the last of its three predecessors; it also depends on P2-A and P1-A directly.

P1-F appears twice because it needs two things: the pipeline P1-C builds, and the per-call
token usage P2-C puts on inference spans. It also depends on P1-A and P1-B directly — it
extends the harness's report and bumps the cassette format — and, like P2-B, is not drawn
a third time for them. P2-C hangs off P1-B rather than P1-A alone
because its replay-axis design reads the cassette's recorded usage. All three are shipped.

P1-E is drawn under P1-C, whose nightly live job it reads, but it also depends on P1-B
directly: its embedding baseline is the committed cassettes' vectors, and its decision
comparison reads the cassette format.

P1-I is drawn under P1-E, whose canary, `EVAL_CHAT_MODEL` and `chat_model` dispatch it
measures with, and whose last criterion it owns. It also depends on P1-F, whose rule
re-derives the budgets, and on P1-A and P1-B directly, for the harness and the cassettes it
re-records. Neither edge is drawn a second time. It re-records P3-D's and P4-B's suites
without depending on either PRD, the way P4-C re-records P4-B's.

P1-H is drawn under P1-D. It extends P1-D's history, pooling, live comparison and
promotion to two more suites, and it sets P1-D's floor for the `tasks-random` regime. It
also depends on P1-E, whose canary runs before it and whose `canary:compare` it extends to a
suite; on P1-I, whose pin sets the free-tier day it budgets and whose recordings open the
epochs it pools; and on P3-D and P4-B, whose suites it runs. None of these is drawn a second
time.

P2-D is drawn under P2-B, whose corpus, recorded embeddings, seeding and bootstrap its
measurement reuses. It also depends on P1-A directly, for the harness, and on P1-B, whose
`ModelDeps` seam and recording pattern its conditional answer-level stage uses. Its graph
session filter is the M1 that P4-B handed over, extended to edges. P2-E, shipped, executed
the outcome ADR 0012 records, removing the graph, from the specification P2-D wrote under
"What P2-E inherits". It is not an edge of P1-I, and neither waits for the other. Its one
change to a model request, the narrowed extraction, is meant to land before P1-I
re-records memory-recall and red-team, so those suites are recorded once. P2-E's
"Sequencing with P1-I" has the rule and its fallback.

P4-B is drawn under P2-B, whose `graphFacts` seed format its cross-session case needs (the
graph-path task it also used was deleted with ADR 0009); it also depends on P1-A and P1-B directly, for the harness and
the cassettes. P4-C used to hang off P2-A alone. It is now drawn under P1-B, because it
changes the `act.selectTool` request and so re-records every cassette, and it adds an
evaluation task; it still depends on P2-A (ADR 0001's second obligation) and on P1-A.
Neither PRD depends on the other. Whichever of them lands second re-records the other's
cassettes, and both say what that costs.

`P0-B`, `P3-A`, `P4-A`, `P5-A`, and `P5-C` have no hard
predecessors and can be picked up whenever they are the most valuable next thing. P5-C
was previously drawn as a predecessor of P2-A; it is not one. `retryPolicy`,
`compile({ checkpointer })` and a peer-compatible saver were all available at
`@langchain/langgraph@0.4.10`, where P2-A shipped. P5-C has since moved the pins to
`@langchain/langgraph@1.4.18` and `@langchain/langgraph-checkpoint-postgres@1.0.5`.

P5-B waited on P5-A. The appendix recommends integrating with an ADK estate over A2A
rather than porting, and the one trial step that checks that recommendation needed P5-A's
server — its authentication and its v0.3 compatibility, which is what ADK for TypeScript
speaks. Both have shipped.

P5-D is drawn under P5-A, whose principal, middleware and A2A session derivation it
extends to `POST /runs`. It reads P3-B's run record and the evaluation harness without
changing either's format, and both are shipped, so neither is drawn as an edge.

P3-C and P3-D wait on P3-A. The ledger records the attestation an adverse determination
carries, and the prior-authorization surface emits its results through the determination
types, so both should be drafted against those types rather than invent their own. P3-D
also depends on P1-A and P1-B directly, because it adds a suite to the harness and a seam to
the cassette. Both are shipped, so it is not drawn under them.

P3-E is drawn under P3-D, whose case and pended response it picks up. It also depends on
P3-A directly, because its clinician route is the one caller of the `./clinician` entry
point, and that is not drawn a second time.

P3-F is drawn under P3-E, whose decided case, reviewer registry, signed payload and sweep it
extends. It also depends on P3-A directly, because it adds a second branded constructor,
`attestReconsideration`, to `@repo/determination/clinician`. Like P3-E, it can be built
before P3-C's ledger, so the ledger is not drawn as an edge.

P3-G is drawn under P3-D, whose `assess` prompt, `dispose` rule and suite it changes. It
also depends on P1-I, whose recording on `gemini-3.5-flash-lite` found the two failures it
owns and whose commands it repeats; P1-I is drawn in tier 1 and the edge is not drawn a
second time.

P3-B is drawn under P1-B, its last predecessor, because the run record reuses the
cassette's decision format and moves its seam wrappers into production; it also depends on
P2-A directly, for the checkpointer it reads. P3-C appears twice because it needs two
things: P3-A's determination types, and P3-B's run record, which is what its
`run.recorded` entries commit to and the only producer the ledger has until P3-D. P3-E's
reviewer surface, split out of P3-D, will be the first caller of the ledger's attestation
append, but it can be built before the ledger exists, so that is not drawn as an edge.
