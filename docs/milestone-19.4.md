# M19.4 · Transactional database recovery

> [M19.6 decision](milestone-19.6.md#conflict-decision) supersedes earlier collision guidance. The owner selected A. Any UUID assigned to another lexical identity blocks the entire safe merge, including independent additions. Historical evidence follows.

**Provisionally accepted by explicit owner confirmation.** Only [M19.5](milestone-19.5.md) is authorized next. [Checklist](milestone-19.4-acceptance.md) · [Roadmap](../README.md#quick-access-and-roadmap) · [Portable contract](backup-format-v1.md)

The owner explicitly authorized physical IndexedDB v3, one additional recoveryMeta store, durable instance, generation and change metadata, transactional freshness checks for rating and vocabulary mutations, and preservation of portable backup v1 compatibility with coordination metadata excluded. The owner approved default skip-and-report merge and a separately confirmed advanced replacement. M19.3 remains provisionally accepted. No permission for real data operations, M19.5 UI, scheduler changes or unrelated schema work is implied.

## Storage and upgrade

personal-vocabulary now opens physicalVersion 3. Existing entries and reviews use id, with unique identity and unchanged queue [bucket, at] and language [language, bucket, at] indexes. The sole addition is recoveryMeta, an out-of-line key store without indexes. Its one row keyed by "state" contains a cryptographically random UUID v4 instance, generation 0 and change 0 at database creation or upgrade. Metadata must have exactly three fields with a valid instance and nonnegative safe integer counters, generation at most change. Missing, malformed or extra coordination records stop access. No lazy repair. Reject a mutation if incrementing would overflow. No automatic reset or wrapping.

- Fresh creation builds the two learning stores and metadata together. Version 1 upgrades validate each legacy entry and seed new reviews with the existing migration. Metadata creation and migration share the same versionchange transaction.
- Version 2 upgrades add only metadata. No rewrite of IDs, vocabulary, reviews, index keys or scheduling. Failed upgrades abort. A blocked request reports close/retry and aborts if the upgrade later becomes available. Short-lived connections close on versionchange.
- Retain independently usable portable backups before upgrading where available. Close old contexts and reload. A build requesting physical v2 after upgrade can receive VersionError. No downgrade, deletion fallback or automatic reinitialization of corrupt v3. A separately recreated database has a new instance.

portableDatabaseVersion remains 2 for the v1 pair schema. The exporter explicitly selects the payload from its coordinated snapshot. No counters or instance in backup content, digest or summaries. Version 3 in a file still fails as schema. Existing v1 vectors and full export/inspection comparisons protect canonical ordering, signed zero, Unicode, optional memory, timestamps, revisions and all FSRS fields. No schedule calculation during recovery. TD-01 remains separately open before V1 closure. The 23,933 and 36,500 day states are preserved and 36,501 remains invalid.

## Mutation inventory and ABA invariant

All production learning operations use the three-store transaction helper. Metadata is read inside that transaction. Each successful logical mutation advances change exactly once, including a paired insertion or removal, a rating and a recovery of any size. Duplicated saves, absent deletes and actual recovery no-ops write nothing. Only recovery with real writes increments generation, including an insertion-only merge. Counters share the same commit or abort as the rows.

- queue returns a frozen issued intent on the item read with its entry and review. Review.vue keeps that intent on the displayed card, including interval refresh. rate receives it before the optional test clock and checks it inside the write transaction. Revision, language, due eligibility, grade and preview age 0–30,000 ms inclusive still apply. Rejection leaves session totals unchanged and instructs reload. Component generation still filters late UI results.
- Vocabulary.vue obtains vocabularyView with rows and one intent from the same snapshot. removeSaved requires the original view intent and deletes both rows together.
- SaveVocabulary checks status before enabling save. installedDictionary stores a per-candidate opaque UUID ticket. The background worker obtains an intent before status lookup, binds it to the record, pack, query and tab, and uses that original intent through subsequent lookup, snapshot hashing and saveEntry. Exact sender and message validation rejects missing or malformed save tickets. Up to 512 tickets live in the worker only. Successful save consumes its ticket. Restart or eviction requires a new selection or status check. No refreshing on a delayed save. Ordinary inserts allocate a fresh UUID at persistence, so an arbitrary old draft cannot resurrect a deleted ID. Existing identities return their stored pair unchanged. Only recovery can import an old UUID.
- The issued-token WeakSet rejects copies and fabricated objects within each context. Durable equality of instance and generation inside the transaction is decisive across contexts. Ordinary operations intentionally ignore change so unrelated writes do not invalidate cards. Recovery requires the instance and both counters and exact current data. No broadcast, timer or advisory lock establishes freshness.

The previous v2 tests proved that the same revision and even identical rows can recur after deletion. The old preview must now fail. Two fixture-level tests exercise the durable generation gate before enabling recovery. Four real service cases exercise both identical and divergent same-revision target cards under replacement and merge resurrection. Replacement also changes a different pair so the identical target case is an actual replacement. Transactions overlapping all three stores serialize. An earlier committed rating advances the change counter and invalidates recovery. A later rating from the old card sees a different generation. This applies equally to deletes and saves. A fresh queue read works. A true no-op performs no clear or reinsertion, so no incarnation changes.

## Planning and counts

The service validates and detaches the incoming envelope before asynchronous hashing can race caller edits. readBackupSnapshot reads metadata and counts both stores before getAll in a single readonly transaction. createBackup validates the complete current state outside that transaction. Opening may perform the authorized upgrade. No planning write occurs after opening. The state digest is SHA-256 of canonical payload sorted by UUID code units, independent of backup creation time. Exact canonical text is also retained for transaction comparison.

| Incoming relationship | Primary class | Merge projection |
| --- | --- | --- |
| Neither UUID nor identity exists | new | Insert the pair |
| Same UUID and identity, exact vocabulary and review | identical | Skip |
| Same UUID, different identity | conflicting | Preserve current, report uuid |
| Same identity, different UUID | conflicting | Preserve current, report identity |
| UUID and identity point to two different owners | conflicting | Report uuid, identity and crossed once each |
| Same UUID and identity, different entry or schedule | conflicting | Report vocabulary and/or review |

Each incoming pair contributes once to identical, new or conflicting. Reasons overlap. Same lemma with distinct senses can have a distinct identity. There is no timestamp preference, repair, blending, remapping or inference from display text. For example, a crossed pair plus an independent new pair gives one conflict and one projected merge insertion.

Counts are projections. Merge retains every current pair and inserts only new ones. Replacement compares UUID sets. Identical pairs are retained, incoming-only IDs inserted, current-only IDs removed, and shared IDs with any difference changed. An identity moved to another UUID therefore entails removal and insertion if neither ID otherwise overlaps. final = current + inserted − removed. noOp means all three of inserted, removed and changed are zero. Empty replacement against populated data requires full safeguards. An empty merge is a no-op.

## Service API and M19.5 handoff

Use createRecoveryPreview() from src/services/backupRecovery.ts. Keep returned objects unproxied and private to the selection. Invoke the following actions separately and await each one. This service enforces ordering and references. Only the future UI can collect a human gesture.

1. Call inspectBackup(selectedFile). Warn that files contain readable private plaintext and an unkeyed checksum cannot authenticate origin. Then service.plan(inspection.backup, policy) with 'merge' by default or explicitly selected 'replace'. Display the policy, all counts and overlapping conflict reasons. The frozen plan has executable false. It never authorizes a write.
2. Merge requires service.confirmMerge(plan) after a distinct user confirmation. No safety file is mandatory for merge.
3. Replacement requires service.prepareSafety(plan). It runs the real exporter, inspects its Blob and verifies the digest and current payload identity. Only bytes, digest and creation timestamp are returned. A separate owner action invokes service.requestSafetyDownload(plan). This method now returns a Promise so it can recheck durable metadata before dispatch. If activation is lost or the download fails, stop and let the user retry from a new plan. Browser activation and durable file creation have not been verified.
4. Require independent file selection. Call service.reopenSafety(plan, file) with that File. It goes through the same bounded inspector and must match both expected digest and current state. The canonical contract permits harmless reformatting. Never trust filename, a caller digest or a download request. The private artifact is released after a match. No code can distinguish a programmatically created File from a genuine reopened file. Reopening and explicit possession are evidence, without proof of physical durability or location.
5. On explicit possession acknowledgement call service.confirmPossession(plan, receipt) with the exact service-issued receipt. This re-reads and validates the complete current state. After a separate stronger destructive confirmation showing removed, changed and final counts, call service.confirmReplacement(plan, receipt). Empty replacement requires the same safeguards. A new safety preparation supersedes old receipts.
6. Call service.execute(authorization, onStage?) only with the opaque object returned by the relevant confirmation. The private session binds the incoming digest, exact write set, policy, counts, durable state and necessary receipt. A fabricated or copied object fails. Execution consumes authorization before opening the transaction. No retry or automatic action on selection, download, reopening, possession or startup. After a failure inspect current data and plan again. Keep the separately saved safety file available.
7. Call service.dispose() on departure. Supersede a plan on reselection and ignore results from inactive selections. Refresh vocabulary and review views after commit. Late callbacks cannot make an old card valid. Dispose invalidates pending work up to the write boundary. It cannot cancel work already submitted or undo a commit. Always handle a late committed or unknown result safely.

The service has one operation at a time. Separate instances coordinate through IDB. The ten-minute lifetime starts when the plan is ready, with a timer and monotonic deadline checks including the final write boundary. No persistent snapshot or capability. All imported rows are detached by validateBackup before the first await. The service retains only private validated references and never passes them to observers or callers. Neither plan nor receipt exposes these objects. This ownership protects them from caller mutation without repeating asynchronous validation during writes. The returned plan, counts, reasons, receipt and authorization are frozen. Callbacks receive only revalidating, applying, committed and verifying as reached. Throws and rejected observers are isolated. Keep observers short. No percentage or progress timer.

## Atomic execution and outcomes

The transaction helper installs complete and abort handlers before requests, waits for the terminal event even after action rejection, and closes its connection in finally. Issued intents are validated inside this scope. A failed action attempts abort. If completion instead wins despite the failure, report unknown rather than asserting rollback. If the context itself disappears, no promise result can be guaranteed. Reinspect after reopening.

Before execution the service checks write and projected pair counts, and computes expected canonical rows in primary-key order. In one readwrite transaction it rereads metadata, both counts and both stores and compares exact canonical text with the validated before-state. IDB returns the same string primary-key ordering used by the canonical state comparison. The transaction checks the deadline again before scheduling writes. Only IDB request promises and synchronous bounded comparisons run here. No Web Crypto, UI waits, file work, timers or network. Request continuations enqueue the next requests while the transaction is active. Merge issues add only for the approved additions. Replacement clears only entries and reviews and adds the original rows. All requests are queued together with the one metadata put. Request errors retain IDB default abort behavior. Synchronous exceptions also abort. No partial batches or independently committed clear.

| Service result | Meaning and handling |
| --- | --- |
| Rejected before commit | Invalid input, stale state or confirmation, database access error, exhausted counter, aborted transaction, quota or uniqueness failure. Correct the cause and plan afresh. |
| no-op | Exact state checked and transaction completed without writes. No generation change. |
| unknown | No trustworthy success outcome for the attempted action. Inspect current state. Never retry automatically. |
| committed / exact | Complete event observed, then a new readonly transaction found exact rows and metadata. |
| committed / superseded | Later change advanced in the same instance. No exact verification claim. |
| committed / recreated | Different database instance observed. Investigate before further action. |
| committed / mismatch or unavailable | Committed, but subsequent data or metadata differs unexpectedly or verification failed. Keep safety file, inspect and investigate. No rollback claim. |

RecoveryError codes distinguish incoming, current, limit, crypto-unavailable, database, aborted, policy, busy, stale-plan, safety-required, safety-mismatch, download, disposed, confirmation, exhausted, quota and constraint. Optional detail is a BackupError code. No raw errors, filenames, timestamps, linguistic data or UUID dumps in diagnostics. No automatic repair, compensating recovery or data transmission. IDB completion cannot guarantee survival of power loss, profile deletion or disk failure.

Maps keep matching linear on average plus sorting and serialization. V1 limits are unchanged. Both input and current snapshots are validated, and projected merge capacity is checked against the entire canonical envelope with a fixed-length digest. Raw and canonical limits remain independently 64 MiB, with 65,536 records or array elements, depth 10, four million values, 32 properties, 140,000 units per string or key and the existing numeric policy. Reject overflow without truncation. Raw bytes, full snapshots, canonical strings, safety artifact, crypto buffers, IDB clones and queued requests can coexist. File limits do not bound peak memory. Sorting, canonicalization and queuing many requests can block a browser thread. Real responsiveness remains for V1.

## Measurements

Ran `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/recovery.bench.ts` separately from all regression suites. Windows x64 10.0.26300, Core i5-12450H, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4 and ts-fsrs 5.4.2. Actual production transactions on independent fresh in-memory databases for each mode and repetition. DE/ES/EN, four scheduling states in equal proportions. Of n incoming pairs half match, a quarter differ in analyses and a quarter are new. A quarter of current rows are current-only. Merge inserts n/4 and leaves 1.25n pairs. Replacement writes n pairs. One warmup and three measured iterations per size, performance.now. Timings below are independent minimum/median/maximum milliseconds. Inputs, initial creation, seeding and reseeding excluded.

| Metric | 100 pairs | 1,000 | 5,000 | 10,000 |
| --- | ---: | ---: | ---: | ---: |
| Input bytes | 91305 | 909955 | 4551699 | 9105455 |
| Safety bytes | 91042 | 907342 | 4539345 | 9079342 |
| Merge plan | 53.66/63.66/94.73 | 556.39/559.96/594.34 | 2715.17/2766.30/2890.55 | 5198.94/5383.59/5667.66 |
| Confirm merge | 0.28/0.31/0.67 | 0.46/0.72/1.01 | 1.29/1.49/1.89 | 2.92/3.77/5.27 |
| Merge revalidation | 8.93/9.97/10.87 | 97.58/100.59/106.07 | 494.73/507.23/514.14 | 1013.25/1067.32/1114.43 |
| Merge write + commit | 2.86/3.43/4.09 | 40.65/41.51/45.62 | 251.78/276.52/285.91 | 516.31/523.53/563.78 |
| Merge verification | 6.76/7.00/7.24 | 67.03/76.05/79.54 | 378.57/390.64/391.05 | 734.36/738.94/785.23 |
| Replacement plan | 54.22/59.30/84.27 | 512.99/513.40/517.17 | 2421.96/2591.20/2610.69 | 5017.68/5041.07/5128.07 |
| Prepare and inspect | 62.55/67.03/76.23 | 533.34/559.06/583.59 | 2786.32/2882.10/2915.20 | 5588.64/5693.81/6209.86 |
| Simulate download and File | 0.44/0.44/0.81 | 1.21/1.22/1.34 | 4.30/5.40/6.33 | 9.47/9.92/11.15 |
| Reopen | 30.62/35.16/37.36 | 306.00/329.85/352.13 | 1550.33/1590.27/1595.28 | 3191.26/3206.61/3249.41 |
| Possession recheck | 25.21/26.82/27.02 | 228.52/230.66/271.94 | 1198.10/1216.75/1294.51 | 2422.62/2455.67/2465.00 |
| Confirm replacement | 0.15/0.15/0.16 | 0.12/0.16/0.94 | 0.12/0.18/0.19 | 0.10/0.15/0.18 |
| Replacement revalidation | 8.57/8.92/9.64 | 91.30/100.00/135.08 | 439.80/449.76/455.55 | 947.70/961.89/992.50 |
| Replacement write + commit | 9.04/11.49/26.64 | 141.30/142.46/151.52 | 900.92/912.61/922.68 | 2475.14/2495.97/2607.58 |
| Replacement verification | 5.43/5.55/6.07 | 58.05/60.97/63.52 | 285.38/306.41/312.59 | 605.83/607.17/630.01 |
| Combined elapsed | 272.23/300.77/380.78 | 2694.41/2729.61/2831.37 | 13621.66/13944.39/13956.19 | 28066.31/28579.70/28697.82 |
| Intent | 0.19/0.20/0.58 | 0.32/5.72/6.77 | 0.32/0.38/0.39 | 0.37/0.39/0.40 |
| Ordinary save | 0.52/0.54/0.92 | 0.58/0.59/1.05 | 0.64/0.68/0.79 | 0.71/0.75/1.02 |
| Ordinary delete | 0.78/0.94/1.45 | 3.77/5.48/6.31 | 13.78/15.15/24.71 | 33.35/40.35/42.02 |

Revalidation includes expected-state construction, connection, transaction reads and exact comparison until applying. Write plus commit includes request scheduling, actual writes and terminal completion. Verification includes the fresh snapshot and exact comparison. Combined elapsed covers both workflows, including all safety steps with a mocked download request and a synthetic File. Ordinary operation samples follow each completed run and include metadata work, without claiming an isolated counter-only cost. These are diagnostic costs, not thresholds. No workload failed. No memory or browser measurement. Largest completed tier 10,000 pairs, no maximum supported database size claim. Historical 22.37 s at that tier was preflight only. M19.6 remains separate.

## Verification

Fresh checkout master HEAD 86c97f1c27c874467d59edd0dae3001a32295201 matched local origin/master. Six modified and 32 untracked files, none staged. Reviewed instructions, Git and working diffs, npm scripts, lock and build configurations, authorized roadmap, earlier reports and checklists, v1 contract, learning data, worker messaging, Options, backup pipeline and the partial preflight. No dependency change, permission, new host, network, online audit, browser, personal profile, real download, manual acceptance, V1 or release activity.

Run from the repository root except where indicated. Baseline and final regression commands were identical. The focused set and benchmark are additional. Benchmark and suites ran separately.

```powershell
npm.cmd test
Push-Location scripts/dictionaries
python -B -m unittest discover
node --test verify.ts
../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts
Pop-Location
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
npm.cmd test -- tests/review.test.ts tests/reviewLifecycle.test.ts tests/reviewUI.test.ts tests/vocabulary.test.ts tests/vocabularyUI.test.ts tests/backupRecovery.test.ts tests/backupExport.test.ts tests/vocabularyPacks.test.js tests/pack-security.test.js tests/personal-security.test.js tests/learningMigration.test.ts tests/backupInspect.test.ts tests/backupParse.test.ts tests/backupFormat.test.ts tests/backupDownload.test.ts tests/backupExecution.test.ts
.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/recovery.bench.ts
```

| Check | Fresh baseline | Final |
| --- | --- | --- |
| Vitest | 381 in 37 files | 421 in 39 files |
| Python dictionary | 12 | 12 |
| Isolated Node dictionary | 5 | 5 |
| Total | 398 | 438 |
| Both TypeScript checks | Passed | Passed |
| Chrome, Edge, experimental Edge Netflix, standalone preview | Four passed | Four passed |
| git diff --check | Passed | Passed |

The final focused set covers 197 tests in 17 files, a subset of the 421. The prior 74 backup cases include two v2 defect characterizations. Those two expected-success cases were replaced by explicit rejection regressions. learningMigration.test.ts adds 14 cases, including both fixture-level regressions. backupExecution.test.ts adds 28, including the four real merge/replacement ABA variants, divergent FSRS reversal and fresh preview. Net +40. No other test removed or skipped. No benchmark, seeded parser corpus or repeated run is counted in the total.

Intermediate results and corrections

- First focused run had four UI assertions still expecting the old rating signature, an unintended metadata case in the two-store capacity matrix and a crypto-unavailability test disabling instance creation before testing export. Updated assertions and isolated the intended digest failure on initialized v3. The pre-write gate then passed 120 tests across 11 files.
- Next focused run passed 182 runtime cases but typechecking flagged a spy receiver typed unknown. Added an explicit IDBObjectStore type. Expanded the regression cases. The next full suite had three Options shell failures from its old listSaved mock. Updated the mock to return entries and the view intent, retaining navigation, filtering, pagination, loading and refresh assertions.
- Final raw generated manifest bytes matched the pre-edit Base64 capture for .output/chrome-mv3, .output/edge-mv3 and .output/netflix/edge-mv3, including permissions, hosts, identity, matches, metadata, popup, Options and commands. Existing Git line-ending warnings are informational.

The tests use isolated fake-indexeddb, separate connections and deterministic request hooks. Rollback faults include successful clear followed by abort, first entry, between learning stores, metadata update, successful final request before abort, unique-index collision and injected quota failure. Compared all records, index keys and counters after terminal abort. Fresh authorization succeeds after failure. Postcommit read failure, legitimate later save, instance recreation and uncoordinated drift exercise separate classifications. Unknown evidence is simulated at the transaction boundary. No test claims that a real crash, disk durability, user activation or cross-window UI behavior was demonstrated.

## Files and handoff

Production changes span vocabularyStore.ts, vocabularyRequest.ts, installedDictionary.ts, review.ts, background.ts, Review.vue, Vocabulary.vue, backupFormat.ts, backupExport.ts, backupPlanning.ts and backupRecovery.ts. The existing parser, download helper, inspector, dictionary data and FSRS configuration are unchanged. Adapted review, vocabulary, Options shell, security, pack integration, export and recovery fixtures and the review and vocabulary benchmarks. Added the two test files above and extended recovery.bench.ts. Updated README, the format specification and both M19.4 documents. No staging or history changes.

See [R01–R11](milestone-19.4-acceptance.md) for the owner-only checks, including the new upgrade and old-build scenarios. All 47 earlier items stay deferred, now 49 before deduplication. The owner subsequently authorized M19.5 UI. M19.6 closure remains separate.
