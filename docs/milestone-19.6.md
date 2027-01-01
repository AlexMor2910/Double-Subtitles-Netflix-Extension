# M19.6 · Milestone-wide backup and recovery regression verification

**Owner provisionally accepted M19.6 and provisionally closed M19.** [Consolidated V1 checks](milestone-19.6-acceptance.md) · [Format](backup-format-v1.md) · [Roadmap](../README.md#quick-access-and-roadmap)

The owner provisionally accepted M19.5, authorized this verification and subsequently chose A explicitly. The original available evidence is [M19.1, Approved recovery direction](milestone-19.1.md#approved-recovery-direction) and the supplied historical specification. The repository report says to reject ambiguous UUID collisions without remapping. The supplied history specifies whole-merge rejection. No independent original owner transcript was required or reconstructed. Later [M19.3](milestone-19.3.md), [M19.4](milestone-19.4.md#planning-and-counts) and [M19.5](milestone-19.5.md#state-and-safety) described skipping conflicts. Their original results are historical. Read-only current database conflict preview, originally allocated to M19.3, shipped in M19.4. M19.3 inspected supplied bytes without database access.

## Conflict decision

**A selected by the owner during M19.6.** Before correction, backupPlanning.ts compare (UUID and owner maps, lines 49–94) counted ambiguous matches but used every independent addition. backupRecovery.ts authorize/execute accepted the plan. Backup.vue displayed additions and a confirmation even with crossed owners. The backupRecovery.test.ts case “classifies every collision once” expected 8 current + 1 insertion = 9. That projection now reads 8 retained, 0 inserted, 8 final. Its classifications, replacement expectations and read-only assertions remain. This is the only changed existing policy expectation.

Reproduction uses two current pairs A/x and B/y. Uppercase represents a UUID and lowercase a lexical identity. Incoming A/y crosses both owners, B/z reuses a UUID alone, C/x reuses an identity with a different unused UUID and D/w is independent. Both envelopes are internally unique. Of four incoming records, zero identical, one new and three conflicting. Reasons overlap at UUID 2, identity 2, crossed 1, vocabulary 0 and review 0. Five reasons describe three pairs.

| Observed run | Projected retained / inserted / changed / removed / final | Actual result | Generation / change |
| --- | --- | --- | --- |
| B, original implementation before correction | 2 / 1 / 0 / 0 / 3 | Committed exact A/x B/y D/w. Existing pairs preserved | 0 / 0 to 1 / 1 |
| A, owner-selected whole-merge block | 2 / 0 / 0 / 0 / 2 | No authorization transaction or writes. Exact A/x B/y preserved | 0 / 0 unchanged |
| Explicit replacement from A baseline | 0 / 2 / 2 / 0 / 4 | After all safety steps, exact A/y B/z C/x D/w | 0 / 0 to 1 / 1 |
| Identity-only C/x plus D/w | 2 / 1 / 0 / 0 / 3 | C/x skipped, D/w committed exact | 0 / 0 to 1 / 1 |

The read-only plan keeps all reasons and marks the merge blocked. It stages zero writes. Blocked differs from a legitimate no-op and cannot be authorized. confirmMerge rejects with RecoveryError uuid-collision before the metadata transaction. A plan copy or altered authorization cannot pass service identity checks. The UI displays the block and suppresses confirmation and execution, with no automatic policy switch. Crossed ownership and UUID-only ownership are also tested individually. Same identity with an unused UUID, identical pairs and divergent matching owners leave current data intact. With no ambiguous UUID, independent additions remain eligible. No remapping, timestamp winner, blending or schedule regeneration. Complete replacement remains a separate decision with full safety evidence, including empty and no-op replacements.

## Evidence matrix

Source numbers refer to [19.1](milestone-19.1.md), [19.2](milestone-19.2.md), [19.3](milestone-19.3.md), [19.4](milestone-19.4.md), [19.5](milestone-19.5.md) and this report (19.6). V1 references the consolidated checklist. Production service basenames resolve under src/services with .ts. Vue components and backupMessages.ts are in entrypoints/options. Test names are searchable case prefixes under tests. S means implemented and synthetically verified. I means implemented with static or partial evidence. D means deferred owner evidence. N/A denotes a process check without a runtime feature. No policy decision remains blocked. F, E, I, R, U and G are matrix prefixes independent of the historical checklist IDs. No measured coverage percentage.

| ID | Source section and requirement | Implementation | Test file and named case or audit | Result and remaining limit |
| --- | --- | --- | --- | --- |
| F01 | 19.1 Model and design, envelope and v1 compatibility | backupFormat inspectEnvelope, reviewState | backupFormat.test.ts “reproduces the complete documented example”, “rejects invalid shapes”, learningMigration.test.ts “upgrades v2” | S, C06 cross-installation |
| F02 | 19.1 Model and design, exact canonical bytes and integrity | backupJSON canonicalJSON, sha256 and backupFormat | backupFormat.test.ts “sorts detached rows”, “canonicalizes nested properties”, “detects changed records” | S, C06 retained files |
| F03 | 19.1 Records and pairing | vocabulary validateSaved/lexicalIdentity, review checked, backupFormat checkRecords/checkRelationships | backupFormat.test.ts “rejects inconsistent reviews”, “rejects duplicate keys”, backupInspect.test.ts “rejects correctly rehashed” | S, C07 malformed files |
| F04 | 19.1 Resource rationale, independent ceilings | backupJSON backupLimits, backupParse visit, backupInspect readFile | backupFormat.test.ts “counts canonical UTF-8”, backupInspect.test.ts “checks platform size”, backupParse.test.ts “counts containers”, “bounds each array” | S with size seams, C07/C17 |
| E01 | 19.2 Reading a consistent snapshot, whole collection and privacy | backupExport readBackupSnapshot and createBackupExporter | backupExport.test.ts “reads both complete stores”, “distinguishes an initialized empty snapshot”, backupInspect.test.ts “inspects an actual export” | S, C04/C06 |
| E02 | 19.2 Service contract, isolation, concurrency and failures | backupExport prepare, vocabularyStore transaction | backupExport.test.ts “isolates a concurrent”, “discards the whole snapshot”, “rejects duplicates per instance” | S, C04/C08 |
| E03 | 19.2 Download request, stages, bytes, MIME, filename, URL lifecycle | backupDownload requestBackupDownload, Backup.vue download | backupDownload.test.ts “requests each download synchronously”, “releases an outstanding URL”, backupUI.test.js “exports a real snapshot” | S simulated, D C05 activation and durability |
| I01 | 19.3 Byte and syntax boundary | backupInspect decode, backupParse parseBackup | backupInspect.test.ts “rejects BOMs”, “rejects nested duplicates”, backupParse.test.ts “matches native JSON”, “compares decoded own keys” | S, C07 |
| I02 | 19.3 Numbers | backupParse number | backupParse.test.ts “preserves signed zero”, backupInspect.test.ts “accepts canonical large binary64 stability” | S, C06/C07 |
| I03 | 19.3 Validation and errors, no database access | backupInspect inspectBackup, backupFormat validateBackup | backupInspect.test.ts “isolates observers”, “reports compatibility”, “inspects an actual export” | S, C07/C08 |
| R01 | 19.4 Storage and upgrade, physical v3 | vocabularyStore openVocabulary/context | learningMigration.test.ts “upgrades v1”, “upgrades v2”, “leaves invalid legacy”, “does not complete a blocked upgrade”, “aborts v2 metadata” | S, D C01 real migration |
| R02 | 19.4 Mutation inventory, counter integrity and recreation | vocabularyStore advance/requireIntent | learningMigration.test.ts “fails closed”, “rejects recreated instance”, backupExecution.test.ts “rejects counter overflow” | S, C12/C13 |
| R03 | 19.4 Mutation inventory, worker and save | entrypoints/background.ts, installedDictionary, vocabularyRequest vocabularyAction, vocabularyStore saveEntry | learningMigration.test.ts “holds the worker intent”, “evicts ticket 1”, vocabularyUI.test.ts “waits for persistence” | S module restart, C13 worker |
| R04 | 19.4 ABA invariant, deletion and review | Vocabulary.vue, Review.vue, vocabularyStore removeSaved, review queue/rate | backupExecution.test.ts “rejects old ratings”, “invalidates both generations”, learningMigration.test.ts “rejects recreated instance” | S, C12/C13 |
| R05 | 19.4 Planning and counts, validation and capacity | backupPlanning currentBackup/compare | backupRecovery.test.ts “rejects invalid current data”, “rejects combined resource overflow”, “detaches the inspected input” | S, C09 |
| R06 | 19.4 Service API, safety and receipt identity | backupRecovery prepareSafety/requestSafetyDownload/reopenSafety/confirmPossession | backupRecovery.test.ts “rejects malformed, mismatched”, backupExecution.test.ts “requires possession”, backupUI.test.js “guards replacement” | S, D C05/C10 actual possession |
| R07 | 19.4 Service API, capability lifetime and replay | backupRecovery check/run/authorize/execute | backupExecution.test.ts “rejects wrong policy”, “checks expiry”, “rejects reversed mutations”, backupRecovery.test.ts “expires and disposes” | S, C12 |
| R08 | 19.4 Atomic execution and outcomes, writes and no-op | backupRecovery execute, vocabularyStore transaction | backupExecution.test.ts “merges only new pairs”, “imports a complete v1 artifact”, backupRecovery.test.ts “checks full safety” | S, C09/C11 |
| R09 | 19.4 Atomic execution and outcomes, abort and unknown | vocabularyStore terminal handlers and UnknownCommit | backupExecution.test.ts “waits for terminal abort”, “reports unknown terminal evidence” | S fault injection, C15 real interruption |
| R10 | 19.4 Atomic execution and outcomes, exact, superseded, recreated, mismatch and unavailable | backupRecovery verify | backupExecution.test.ts “keeps committed status”, “serializes competing plans”, backupUI.test.js “reports committed” | S, C15/C16 |
| U01 | 19.5 Changes and ownership, routing | optionsSections, Options.vue, optionsAccess, entrypoints/popup/Popup.vue | optionsShell.test.js “initializes from”, optionsAccess.test.js “launches”, “responds to the validated widget” | S, C02 real shortcuts |
| U02 | 19.5 State and safety, dashboard and file selection | Backup.vue refresh/choose/inspect | backupUI.test.js “distinguishes unavailable”, “retries preparation”, “rejects oversized”, “discards pending inspection” | S, C04/C07/C08 |
| U03 | 19.5 State and safety, explicit steps | Backup.vue advance and change | backupUI.test.js “guards replacement”, “cancels on policy change”, “expires an authorized merge” | S, C09–C12 |
| U04 | 19.5 Results and lifecycle | Options.vue execute, backupMessages outcome/problem | backupUI.test.js “merges once across navigation”, “distinguishes unknown”, “ignores inspection” | S, C14–C16 |
| U05 | 19.5 Changes and ownership, accessibility | Backup.vue labels/live regions, options.css, src/ui-tokens.css | backupUI.test.js “announces private file limits”, optionsShell.test.js “keeps one current page”, CSS review | I, D C02/C03 browser keyboard, AT, layout |
| G01 | 19.6 Conflict decision, policy A | backupPlanning compare, backupRecovery authorize, Backup.vue and backupMessages | backupRecovery.test.ts “blocks all merge writes”, “isolates %s ownership”, backupUI.test.js “shows overlapping UUID reasons” | S, C09 |
| G02 | 19.6 Integrated lifecycle and scheduling | Backup.vue, backupExport, backupInspect, backupRecovery, review | backupUI.test.js “round trips all snapshot”, review.test.ts “accepts the exact 30 second boundary”, reviewLifecycle.test.ts “honors the %i cap” | S, C06/C11/V01–V19 |
| G03 | 19.6 TD-01 preservation | review checked/preview, backupFormat | backupInspect.test.ts “preserves TD-01”, reviewLifecycle.test.ts “keeps the previous valid state” | S preservation only, separate investigation |
| G04 | 19.6 Privacy and scope | backupFormat closed schema, backupExport payload selection, installedDictionary and build configs | backupInspect.test.ts “inspects an actual export”, personal-security.test.js “rejects malformed save”, raw manifest comparison | I and S, C04/C06, no network audit |
| G05 | 19.6 Scale and V1 consolidation | Existing scripts and checklist | backup.bench.ts “prepare export”, recovery.bench.ts “recovery preflight”, ID set audit | N/A runtime, S diagnostics, D C17 |

## Field, lifecycle and resource audit

The portable envelope stays linguascope-backup formatVersion 1 with databaseVersion 2, vocabularySchemaVersion and reviewSchemaVersion 1. FSRS-6 uses ts-fsrs 5.4.2 and FSRS-6.0/ts-fsrs@5.4.2/defaults-v1. An older v1 vector and a v2-to-v3 byte comparison exercise compatibility. Portable databaseVersion 3 is rejected. Only entries and reviews enter the closed payload. Coordination, dictionary packs, settings, credentials, subtitle captures and history are excluded. Hash input excludes only integrity.digest. It includes the algorithm and compatibility. Plaintext SHA-256 detects accidental changes and provides no authenticity or confidentiality.

Construction sorts each detached collection by UUID code units. Verification preserves received arrays. Object names use UTF-16 code-unit order. Negative zero, combining and supplementary text, sense/translation order, license, source, attribution, version, lexical identity, timestamps, revision, indexed bucket/at and all memory fields survive direct canonical payload comparison. Identity recomputation validates without rewriting saved text. Rehashed invalid associations, duplicates, missing or orphan rows, changed language, new-card time, invalid revision, queue, memory and timestamps fail closed. Numeric parsing rejects overflow, nonzero underflow, unsafe integer aliases and rounded fractional integers. Only canonical exporter spellings of large integral binary64 stability at the exact memory path are exempt. The existing minimum and maximum binary64 fixtures remain. No scheduling during inspection or restore.

Raw UTF-8 including whitespace and final canonical UTF-8 including digest each have an independent 67,108,864-byte limit. Blob size getter tests simulate exactly the raw ceiling (read attempted and short read detected) and one byte above (rejected before reading). Canonical tests use a reduced exact multibyte budget, one byte below and an invalid ceiling increase. No full 64 MiB allocation claimed. Array and collection maximum 65,536, root depth zero through ten, 4,000,000 values including containers but excluding keys, 32 own properties, 140,000 UTF-16 units per decoded key/string and numeric token. The vocabulary row also has a 140,000-unit JSON.stringify bound. Encountered spelling allows 128 units without whitespace or control characters. backupFormat.test.ts “keeps exact spelling” exercises both row and spelling boundaries. The parser corpus exercises actual structural ceilings, strict UTF-8, no BOM, malformed escapes and duplicate decoded keys in nested objects. Null-prototype parsing keeps special keys inert until canonical validation rejects them. No alternate parser.

The integrated Vue test uses actual storage and services with synthetic Node File, Blob and Web Crypto, simulated picker selection, intercepted download dispatch and stubbed dictionary startup. It exports eight DE/ES/EN pairs across all four scheduling states, independently inspects, clears only the synthetic fixture via safeguarded service replacement, then restores via the complete Vue flow into empty storage. Fresh exports are inspected before and after a real rating. Equality is over canonical payloads, independent of creation time. Mixed fixtures include absent memory, negative zero and stored 23,933 and 36,500 day intervals. Existing tests reject 36,501 and characterize the inherited extreme preview issue. No TD-01 adjustment. Another Vue test “rejects a displayed Vue rating” keeps an unchanged displayed row across a real insertion-only recovery, rejects its old intent without session progress and rates after queue reload.

## Mutation and safety inventory

| Caller and original evidence | Transaction and outcome |
| --- | --- |
| src/components/SaveVocabulary.vue and installedDictionary.ts request status, entrypoints/background.ts binds candidate, version, language, word, initial flag and tab. vocabularyRequest.ts captures intent before asynchronous lookup. | Worker memory holds up to 512 handles. Missing, wrong or evicted keys fail. Retry save does not acquire a new token. Explicit reselection or focus status refresh can obtain one. Successful save consumes the ticket. Module reload simulates restart. saveEntry checks original instance/generation, issues fresh UUID for a real insertion and adds a paired new review. Duplicate identity preserves existing data. |
| Vocabulary.vue obtains entries and intent together via vocabularyView. | removeSaved checks the original intent and removes both rows. An absent row makes no change. |
| Review.vue retains queue item intent through reveal and refresh. | review.rate verifies original intent, revision, language, grade and eligibility. The 0–30,000 ms window is inclusive. A late 30,001 ms attempt fails. UI increments session totals only after persistence. |
| Backup.vue uses createRecoveryPreview, Options.vue owns execute through settlement. | Original plan binds incoming digest, exact current state, instance, generation, change and private writes. Actual merge or replacement increments generation and change once each. A true no-op validates without clear, add, delete, put or increment. |

The scheduler retains request_retention 0.9, disabled fuzz and the existing FSRS defaults. All mutations overlap entries, reviews and recoveryMeta in one readwrite transaction. Ordinary mutations advance change once and ignore unrelated change increments for intent freshness. Recovery compares all three metadata fields and canonical current state so even reversal is stale. The sole state key has a v4 instance and safe nonnegative counters with generation at most change. Migration seeds v1 reviews atomically and only adds metadata to v2. Abort or blocked opening requires explicit retry. Versionchange closes connections. Old v2 access fails with VersionError. Retain an independently usable portable backup before upgrading where available. No downgrade, destructive reset or fallback.

Replacement uses plan, prepareSafety (actual exporter, inspection and state comparison), requestSafetyDownload (fresh metadata before dispatch), reopenSafety (separate File, digest and state), confirmPossession (exact receipt, full reread), confirmReplacement and execute. Merge uses confirmMerge and a separate Apply action. Both use single-use identity-bound objects, a ten-minute service deadline and no implicit retry. Expiration, disposal, supersession, policy or file change invalidates the relevant evidence. Preparing an artifact, requesting download, possession and physical durability are different. Only ordinary download invokes the anchor synchronously. A safety request may lose activation during metadata checking. The mocked dispatch tests check ordering and thrown failure. No evidence of an unavoidable design conflict. Keep C05 deferred and require a separate decision if real browser behavior requires redesign.

Before submitting writes the service checks counts and the deadline again. Only IDB request waits and synchronous checks occur inside the write transaction. Crypto, file reads, timers and human confirmation stay outside. Merge adds approved pairs only. Replacement clears just the two learning stores. Faults after clear, first entry, between stores, metadata, final request, uniqueness and quota compare rows, index keys and counters after terminal abort. Action rejection alone cannot establish rollback. The terminal event determines completion. UnknownCommit is simulated at the transaction seam, without a real crash.

| Evidence | Display and action |
| --- | --- |
| BackupError, ExportError, RecoveryError | Typed, sanitized diagnostics. Unavailable database, invalid current or incoming data, limits, quota, constraint, stale plan, mismatch, download and UUID block require resolution. No raw exception or record output. |
| Execution rejected with aborted | Only confirmed transaction abort receives rollback wording. Other rejected attempts use conservative advice and need new evidence. |
| Unknown or unexpected execution error | Completion uncertain. Inspect current data and keep the safety file. |
| No-op | Current data checked, no changes. |
| Committed exact | A new snapshot matched expected state and metadata. |
| Committed superseded or recreated | Later mutation or a different instance, respectively. Neither is called corruption or rollback. |
| Committed mismatch or unavailable | Unexpected difference or verification read failure. Commit still reported. Retain file and investigate. |

One transient shell result survives section navigation. Learning views remount after settlement. Closing the entire context can lose the result. Reinspect before further action. No persistent history or compensation. Static review confirms native labelled controls, radio group, non-destructive focus targets, status/alert copy, no invented percentages, existing palette, wrapping rules and reduced motion. Vue tests inspect DOM and event behavior. Layout, user activation, assistive announcements, crash durability, operating-system storage and real worker lifetime remain unverified.

## Synthetic scalability

Windows x64 10.0.26300, 12th Gen Intel Core i5-12450H, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4, ts-fsrs 5.4.2. Existing scripts ran serially, apart from regression suites, with no workload change. Each tier uses mixed DE/ES/EN records with one definition, deterministic IDs and equal new, learning, review and relearning groups. One warmup and three measured runs with performance.now. Each cell is **minimum / median / maximum** milliseconds unless labelled bytes. Stage and whole-run statistics are computed independently. Do not add stage medians.

### Contract

Standalone canonicalization, SHA-256 on prepared text, envelope detachment, record validation, pairing, identity and full validation. Input preparation excluded. These operations overlap work measured in the next tables.

| Stage (ms) | 100 | 1,000 | 5,000 | 10,000 |
| --- | ---: | ---: | ---: | ---: |
| Input bytes | 91042 | 907342 | 4539345 | 9079342 |
| canonical | 5.19/6.18/7.87 | 55.76/65.95/69.40 | 171.17/378.41/986.10 | 784.65/880.94/885.06 |
| digest | 0.83/1.09/1.30 | 7.73/9.13/11.42 | 42.00/85.25/144.22 | 82.28/90.14/106.27 |
| envelope | 6.36/7.69/11.36 | 71.94/81.25/87.04 | 293.07/433.19/1007.09 | 913.93/972.66/1014.52 |
| records | 8.72/8.75/9.20 | 73.47/89.30/100.08 | 246.86/389.90/712.80 | 797.07/819.31/831.31 |
| pairs | 0.15/0.25/0.26 | 0.47/1.07/2.16 | 4.13/6.68/21.45 | 17.80/17.99/20.28 |
| identities | 15.85/20.35/30.54 | 133.36/178.95/567.26 | 1699.70/2161.73/5790.15 | 2157.08/2420.17/3036.89 |
| validate | 36.42/46.43/68.21 | 294.30/330.40/383.54 | 4142.13/4460.90/7117.89 | 6861.74/7217.23/10259.98 |

Bounded adversarial rejection rows give case, bytes and times in the same order.

- reject depth 100000 0.77/1.01/1.53
- reject number 140002 34.28/39.70/41.43

### Export and inspection

Fresh in-memory database per tier with setup and seed excluded. Export reading includes the readonly snapshot, constructing includes validation and hashing, serializing is canonical output, preparing includes Blob creation. Inspection reads each resulting Blob and reports independent read, decode, parse and validate stages.

| Stage (ms) | 100 | 1,000 | 5,000 | 10,000 |
| --- | ---: | ---: | ---: | ---: |
| Input bytes | 91042 | 907342 | 4539345 | 9079342 |
| reading | 8.23/8.56/8.71 | 53.74/53.97/57.31 | 285.18/295.25/687.69 | 527.95/542.15/867.25 |
| constructing | 51.69/51.95/53.79 | 475.49/490.48/642.14 | 2563.06/2915.44/3560.95 | 4737.58/5008.90/6082.69 |
| serializing | 6.98/7.64/12.72 | 73.70/75.31/78.78 | 374.34/377.29/427.39 | 767.75/797.12/824.86 |
| preparing | 1.16/1.17/1.63 | 7.81/8.72/8.83 | 36.00/42.95/43.11 | 69.76/76.36/90.76 |
| total | 68.84/71.19/74.34 | 616.99/632.00/777.43 | 3265.76/3630.97/4712.07 | 6123.89/6452.50/7816.87 |
| inspect-reading | 0.38/0.49/0.59 | 2.59/2.75/3.35 | 7.28/10.72/11.12 | 22.46/24.63/24.85 |
| inspect-decoding | 0.52/0.59/1.10 | 3.98/5.43/5.62 | 21.85/23.38/24.82 | 45.05/53.67/72.21 |
| inspect-parsing | 22.93/25.08/46.54 | 210.78/213.92/223.20 | 1171.98/1234.85/1317.84 | 2320.10/2414.42/3144.96 |
| inspect-validating | 45.91/54.34/66.13 | 478.71/484.78/566.48 | 2087.88/3418.98/5656.91 | 5179.16/7171.88/9269.90 |
| inspect-total | 69.99/92.21/102.66 | 698.36/716.49/787.06 | 3295.44/4766.01/6926.35 | 7663.33/9568.16/12511.98 |

### Recovery

Fresh database per policy and repetition. Of n incoming pairs half match, a quarter differ in analyses and a quarter are new. A quarter of current pairs are current-only. No ambiguous UUIDs in this performance workload. Merge inserts n/4 and replacement removes and changes n/4 each. Combined time excludes initial setup and reseeding and includes both workflows, safety and simulated file handling. Revalidate covers expected-state construction and transactional checks, WriteCommit covers write scheduling through terminal completion, Verify includes the fresh postcommit read. The simulated File stage includes the metadata check and mocked dispatch. Intent, ordinary save and delete follow the combined timer and include coordination work. They do not isolate counter overhead.

| Stage (ms) | 100 | 1,000 | 5,000 | 10,000 |
| --- | ---: | ---: | ---: | ---: |
| Input bytes | 91305 | 909955 | 4551699 | 9105455 |
| Safety bytes | 91042 | 907342 | 4539345 | 9079342 |
| merge | 157.94/165.91/271.82 | 1296.42/1301.98/1306.52 | 5359.77/5366.69/5430.20 | 11854.24/14748.21/17232.99 |
| mergeConfirm | 0.62/0.93/0.99 | 0.52/1.16/1.46 | 2.37/2.83/4.02 | 11.29/15.83/19.21 |
| mergeRevalidate | 20.69/21.44/24.61 | 201.11/212.41/238.59 | 938.36/982.26/1143.95 | 2359.82/2662.24/2829.26 |
| mergeWriteCommit | 6.72/7.45/7.56 | 83.44/89.71/90.74 | 486.67/510.67/602.93 | 1069.42/1179.03/1402.62 |
| mergeVerify | 15.35/15.46/20.16 | 138.47/150.44/156.71 | 720.64/728.72/984.99 | 1584.28/1607.02/1873.86 |
| replacement | 120.92/121.40/321.53 | 1121.09/1130.29/1322.22 | 4492.37/4773.30/4942.80 | 10152.24/10607.42/14328.26 |
| prepareAndInspect | 134.69/146.25/187.46 | 1245.08/1362.96/1497.82 | 5597.46/6115.83/7122.73 | 12112.31/14683.91/21451.36 |
| simulateFile | 0.66/1.17/1.98 | 3.33/5.21/6.77 | 10.28/11.47/21.25 | 37.19/47.87/54.56 |
| reopen | 75.29/78.24/133.53 | 690.82/694.91/870.90 | 3056.17/3127.08/3533.63 | 7099.77/7618.46/11921.76 |
| recheck | 57.26/68.20/70.82 | 454.67/544.31/622.02 | 2349.66/2625.52/2859.10 | 2701.95/4302.72/7170.44 |
| replaceConfirm | 0.36/0.39/0.85 | 0.36/0.53/2.20 | 0.27/0.33/0.62 | 0.13/0.45/0.91 |
| replaceRevalidate | 18.38/19.28/23.40 | 173.20/204.44/229.95 | 879.65/960.22/1063.12 | 827.06/2029.46/2378.73 |
| replaceWriteCommit | 21.66/23.96/30.40 | 287.44/323.93/324.16 | 1752.74/2081.45/2191.19 | 3896.84/6510.97/8301.71 |
| replaceVerify | 13.72/13.83/23.20 | 112.88/123.37/125.22 | 577.22/606.70/693.99 | 1114.67/1693.49/1886.46 |
| total | 674.10/742.09/1030.38 | 6000.62/6142.51/6606.72 | 26536.67/27917.78/30256.87 | 60589.29/64150.52/88641.03 |
| intent | 0.53/0.60/0.80 | 0.58/0.82/10.85 | 0.58/0.65/0.80 | 0.93/1.21/1.89 |
| save | 1.28/1.57/1.75 | 1.07/1.65/1.73 | 1.19/1.42/1.55 | 1.14/3.12/11.45 |
| delete | 2.39/2.80/3.49 | 7.91/7.93/8.26 | 36.88/38.64/40.48 | 57.15/89.96/104.42 |

At 10,000 pairs export took 6.45250 s and inspection 9.568 s. Combined recovery took 64.151 s against the historical 28.580 s. Merge write/commit took 1179.03 ms versus 523.53 ms and replacement write/commit 6510.97 ms versus 2,495.97 ms. These are independent small samples. The difference cannot be attributed to a policy change from these runs. Repeated whole-payload validation, identity hashing, preparation, planning and transaction work are substantial. Revisit profiling only if separately authorized. Peak memory, per-stage heap and browser memory were unmeasured. The unchanged workloads do not sample them and a process snapshot cannot establish peak usage. Multiple buffers, snapshots, strings, database clones and queued requests can coexist. No speed threshold, maximum supported population, real profile or browser responsiveness claim.

## Repository and reproducibility

LinguaScope / Bilingual Subtitle Overlay, AlexMor2910/Double-Subtitles-Netflix-Extension. Fresh master HEAD and local origin/master 86c97f1c27c874467d59edd0dae3001a32295201. Baseline 22 modified and 39 untracked, zero staged. No remote operations, history edits, staging, installs or changes to dependencies. npm 11.4.2, Python 3.13.6, TypeScript 6.0.3 and WXT 0.21.5. Reviewed AGENTS.md, local scripts, configurations, service and caller code, tests and prior milestones. The only browser-related operations in tests are simulated. No browser launch, personal database, real download, live Netflix, external service, network audit, screenshot, calibration or manual testing.

Commands from the repository root. The first test command is the default baseline. The second repeats it with lower concurrency and is also the full final command. The focused command reuses the 19 files from M19.5. The 237 historical cases are a subset. The new focused total is also a subset. Benchmarks are independent.

```powershell
npm.cmd test
npm.cmd test -- --maxWorkers=2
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
npm.cmd test -- --maxWorkers=2 tests/review.test.ts tests/reviewLifecycle.test.ts tests/reviewUI.test.ts tests/vocabulary.test.ts tests/vocabularyUI.test.ts tests/backupRecovery.test.ts tests/backupExport.test.ts tests/vocabularyPacks.test.js tests/pack-security.test.js tests/personal-security.test.js tests/learningMigration.test.ts tests/backupInspect.test.ts tests/backupParse.test.ts tests/backupFormat.test.ts tests/backupDownload.test.ts tests/backupExecution.test.ts tests/backupUI.test.js tests/optionsShell.test.js tests/optionsAccess.test.js
.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/backup.bench.ts
.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/recovery.bench.ts
```

### Baseline failures and defect register

- **Baseline timing.** Default npm.cmd test exited 1. 439 passed, 3 failed in 40 files. All were 5,000 ms timeouts. personal-security.test.js “samples bounded parsing” took 7,228 ms, optionsShell.test.js “keeps saved-entry search” 5,343 ms and reviewLifecycle.test.ts “reviews mixed schedules” 5,447 ms. The unchanged pre-edit suite with two workers passed 442/442 in 40 files. No timeout or assertion relaxed. Parallel load sensitivity remains possible. The other baseline commands exited 0.
- **Policy discrepancy.** Reproduced B before correction with npm.cmd test -- tests/backupRecovery.test.ts -t "characterizes the M19.5". The first fixture attempt lacked a readBackupSnapshot import and failed before exercising the policy. After adding the import, one selected case passed against unchanged production. The final fixture tests A. The cause, limited change and comparisons are in Conflict decision above.
- **TD-01.** Inherited maximum interval behavior stays open and separate before V1 closure. No scheduling fix or parameter change.


## Final evidence and handoff

| Command group | Before edits | After edits |
| --- | --- | --- |
| Vitest | 439 passed, 3 timed out at default concurrency. Two-worker repeat passed 442/442 across 40 files | 457/457 across 40 files |
| Python dictionary | 12/12 | 12/12 |
| Node dictionary | 5/5 | 5/5 |
| Unique test total using green runs | 459 | 474 |
| Dictionary tsc and project vue-tsc | Both passed | Both passed |
| Chrome, Edge, experimental Edge Netflix and standalone preview | Four passed | Four passed |
| git diff --check | Passed | Passed |

All final commands above exited 0. Both benchmark commands exited 0 and completed every tier without a timeout or rerun. The focused suite passed 252/252 in 19 files using two workers, including the three timing-sensitive baseline cases. The intermediate two-worker subset of tests/backupUI.test.js, tests/backupRecovery.test.ts and tests/learningMigration.test.ts passed 64 in three files. Subsets, repeated runs, parser corpus and benchmark cases do not increase the total. No tests were removed. All 15 additions are in that focused set, consistent with 237 earlier cases. The 15 additions comprise six recovery cases, five UI cases, three migration/worker cases and one format case. Only the conflict projection identified above changed an existing expectation. No assertions or test timeouts were relaxed.

Captured Base64 directly from ReadAllBytes for each generated manifest before edits. Case-sensitive comparisons of each new Base64 representation against the corresponding original matched byte for byte. Paths are relative to .output.

| Target manifest | SHA-256 of both |
| --- | --- |
| chrome-mv3/manifest.json | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| edge-mv3/manifest.json | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| netflix/edge-mv3/manifest.json | 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D |

Ordinary builds retain localhost and 127.0.0.1 only. Experimental Edge retains https://www.netflix.com/watch/* only. Storage permission, extension identity and acquisition are unchanged. No new persistent fields, limits, schemas, formats, dependency changes, settings, dictionary data or tracking. No protected media or owner data accessed.

### Files attributable to M19.6

- Production policy correction only in src/services/backupPlanning.ts, src/services/backupRecovery.ts, entrypoints/options/Backup.vue and entrypoints/options/backupMessages.ts.
- Added regressions in tests/backupRecovery.test.ts, tests/backupUI.test.js, tests/learningMigration.test.ts and tests/backupFormat.test.ts.
- README.md, docs/milestone-19.1.md, docs/milestone-19.3.md and both implementation and acceptance documents for M19.4 and M19.5 carry status or reconciliation notes. Added docs/milestone-19.6.md and docs/milestone-19.6-acceptance.md. The earlier reports retain their historical results.

Final local master and origin/master remain at the original SHA. 22 modified, 41 untracked, none staged. Most affected paths were already untracked at baseline. The two new reports account for the increase. No commit or remote action.

### Owner decision

No unresolved synthetic recovery safety blocker identified. The [V1 checklist](milestone-19.6-acceptance.md) accounts for all 61 source IDs as 19 unchanged review checks and 17 consolidated backup workflows, 36 deferred. The ID audit compared retained review rows exactly, checked the 7/6/6/11/12 source sets and required every source to have a destination with no unknown IDs. M18.1 retains its 17 actual passes. No certification, real migration or physical file durability claim.

The owner approved the six-stage roadmap and subsequently provisionally accepted [M20.1](milestone-20.1.md). Genaro provisionally accepted [M20.2](milestone-20.2-acceptance.md), including variable generation time and scratch disk costs, and authorized [bounded German M20.3 investigation](milestone-20.3.md) through 20k only. The owner subsequently authorized [German 20k production](milestone-20.3-acceptance.md) up to 106,000,000 bytes. After provisional German acceptance the owner authorized [Spanish 20k local generation](milestone-20.4-acceptance.md) up to 153,000,000 bytes. The owner provisionally accepted M20.4 and authorized [M20.5 English investigation and subsequently 30k local production](milestone-20.5-acceptance.md). M20.5 was subsequently provisionally accepted and [M20.6 regression](milestone-20.6-acceptance.md) authorized. M20 closure and M21 planning await separate decisions. M21 adds Chinese, French and Russian with language, identity and filter audits. Owner-only V1 follows M21 before M22 and M23. TD-01 needs separate authorization before V1 closure. M22 is conditional DevTools-independent acquisition feasibility using authorized documented paths only. Retain current acquisition if infeasible. M23 YouTube integration remains independent of the M22 outcome and requires feasibility and authorization first. M11 remains deferred, M15 removed and M17.3 CSV intentionally skipped.
