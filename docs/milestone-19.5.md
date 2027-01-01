# M19.5 · Backup & recovery in Options

**Provisionally accepted by explicit owner decision.** The owner authorized [M19.6](milestone-19.6.md) and selected policy A. An ambiguous UUID blocks the entire merge. Historical results below predate reconciliation. [Consolidated owner checks](milestone-19.6-acceptance.md). [Owner checklist](milestone-19.5-acceptance.md) · [Roadmap](../README.md#quick-access-and-roadmap) · [v1 contract](backup-format-v1.md)

The owner provisionally accepted M19.4 and authorized this interface. The owner subsequently provisionally accepted M19.6 and provisionally closed M19. M18.1 remains manually accepted. TD-01 stays open and separate, including the existing long-interval characterization.

## Changes and ownership

- src/services/optionsSections.ts extends the Options list only. #backup follows the initial-fragment convention. Ordinary navigation changes local state. Unknown hashes still open Offline dictionaries. The original three shortcuts and popup allowlist are unchanged.
- entrypoints/options/Backup.vue uses the shared Options tokens and cards, wrapping navigation, native controls, a responsive definition list, warning text, live status and alerts. File names use bounded interpolation and bidirectional isolation. Focus follows the file summary, preview, step guidance, errors or settled result. No automatic focus on execution. No custom dialog, global keys or progress estimates.
- entrypoints/options/Options.vue owns execution and one dismissible result in memory. entrypoints/options/backupMessages.ts maps typed failures and service results without showing raw exceptions.
- tests/optionsShell.test.js adds #backup, the fourth label and a read-only count transaction stub to its existing store mock. tests/backupUI.test.js adds 20 cases. README and both M19.4 documents record the owner decision. This report and its checklist cover M19.5.

## State and safety

One readonly transaction counts entries and reviews independently on mount, idle focus and refresh. This can open or upgrade the database. Matching counts alone cannot detect malformed rows. Full validation belongs to export and planning. No polling. Physical v3 retains entries, reviews and recoveryMeta. Portable v1 keeps databaseVersion 2 and omits coordination. No migration, service, limits, scheduler, permission, network, dependency, dictionary or acquisition changes.

The exporter returned by createBackupExporter() prepares a new snapshot with reading, constructing, serializing, preparing and ready callbacks. A failed retry drops the old artifact. Only the separate download action calls requestBackupDownload synchronously before yielding. Object URLs keep the existing pagehide or scheduled 60-second cleanup. The artifact describes that snapshot only. Keep plaintext private and inspect the retained file independently.

Selecting a file clears prior inspection, plan, safety evidence and confirmation. The native input resets for reselection. Picker cancellation preserves the active selection. Inspect backup calls inspectBackup(file, onStage) with reading, decoding, parsing, validating and ready callbacks. The bounded parser and validator remain authoritative. Synchronous stages may coalesce before paint. Discarding an inspection ignores late results without interrupting synchronous work. The UI retains no history or persistent files.

Safe merge is the initial policy. A policy change disposes the session. createRecoveryPreview().plan(inspection.backup, policy) validates both sides and capacity. The frozen preview shows paired counts and overlapping reasons. Merge keeps existing UUID and identity owners, entries and schedules, including crossed or divergent conflicts. Only independent new pairs are added. Replacement restores exact incoming pairs. Changed counts compare shared IDs, removals are current-only IDs and insertions are incoming-only IDs. No timestamp preference or schedule calculation. Counts are projections. No-op plans still require confirmation and execution.

- Merge requires confirmMerge(plan), then a separate Apply merge action.
- Replacement requires prepareSafety(plan), requestSafetyDownload(plan), reopenSafety(plan, file), confirmPossession(plan, receipt), confirmReplacement(plan, receipt) and finally an explicit execution click. Empty and identical replacements use every step. The service exports, independently inspects and compares current state. The UI requires a second native picker. The receipt binds the digest and payload and is passed by identity. Reopening cannot prove storage location or physical durability.
- Safety dispatch awaits a readonly metadata check before clicking the temporary download anchor. Transient activation may expire during that wait. There is no reliable completion signal from the anchor. An exception invalidates the session. A silently blocked request cannot advance without a matching file. Cancel and start a new preview if no file arrives. No activation guarantee, permission addition, automatic retry or bypass. The existing API supports this fail-closed path. Actual activation is U06.

The synchronous busy guard and disabled fieldset prevent conflicting actions. Selection generation, service identity and disposal filter late work. Plan, receipt and authorization stay unproxied. The service owns the ten-minute deadline. An expired preview may remain visible until the next action rejects it. Failure discards authorization. Leaving before execution disposes the session. Execution hands the exact token and service to Options and calls execute once. The parent waits for settlement before disposal, suppresses duplicate execution and remounts the selected learning view with fresh reads. Switching sections cannot cancel a submitted write. Closing the entire page may lose the result. Inspect current data on return.

Other windows may display stale data. Service instance, generation, change and exact state checks remain decisive. Existing review intent, revision and inclusive 30,000 ms boundary, original delete intent and worker save tickets remain intact. Worker restart or eviction from the 512-ticket cache requires fresh status. No uncommitted rating is counted. FSRS-6 ts-fsrs 5.4.2, ordering, signed zero, Unicode, lexical identities, UUIDs, revisions and snapshots remain governed by the existing pipeline.

## Results

No-op means validated without changes. Committed/exact reports a verified commit. Superseded reports a later mutation, recreated a changed database instance, mismatch unexpected data and unavailable a failed verification. Each retains the committed classification. Unknown or an untyped execution failure reports uncertainty. Only execution's terminal aborted code receives rollback wording. Quota, constraint and other typed errors get specific or conservative advice. Keep any safety file, refresh and inspect before further action. No automatic recovery or compensating writes. No independent actual row totals are inferred from planned counts.

## Offline verification

Fresh master HEAD and local origin/master both 86c97f1c27c874467d59edd0dae3001a32295201. Baseline matched 20 modified, 34 untracked, none staged. Final 22 modified, 39 untracked, none staged, same refs. Existing work preserved. No fetch, installation, staging or history operations.

Used the [M19.4 verification commands](milestone-19.4.md#verification) for npm.cmd test, dictionary Python discovery and isolated Node verify.ts, dictionary strict tsc, npm.cmd run typecheck, build, build:edge, build:edge:netflix, build:preview and git diff --check. Captured each generated manifest as Base64 of raw bytes before edits and compared each path again after builds.

| Check | Fresh baseline | Final |
| --- | --- | --- |
| Vitest | 421 in 39 files | 442 in 40 files |
| Python | 12 | 12 |
| Isolated Node | 5 | 5 |
| Total | 438 | 459 |
| Both TypeScript checks | Passed | Passed |
| All four builds | Passed | Passed |
| git diff --check | Passed | Passed |

Focused verification passed 237 tests in 19 files, included in the full total. The historical M19.4 command names 16 files while its summary reports 197 tests in 17 files. Its count is consistent with also including the previous ten Options shell cases. No separate fresh baseline focused run is claimed.

```powershell
npm.cmd test -- tests/review.test.ts tests/reviewLifecycle.test.ts tests/reviewUI.test.ts tests/vocabulary.test.ts tests/vocabularyUI.test.ts tests/backupRecovery.test.ts tests/backupExport.test.ts tests/vocabularyPacks.test.js tests/pack-security.test.js tests/personal-security.test.js tests/learningMigration.test.ts tests/backupInspect.test.ts tests/backupParse.test.ts tests/backupFormat.test.ts tests/backupDownload.test.ts tests/backupExecution.test.ts tests/backupUI.test.js tests/optionsShell.test.js tests/optionsAccess.test.js
```

Chrome and Edge manifest SHA-256 D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1. Experimental Edge Netflix 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D. All three raw comparisons identical.

### Coverage and intermediate findings

- Vue and fake-indexeddb with Node File, Blob and Web Crypto exercise loading, empty, inconsistent and unavailable counts, retry, synchronous export dispatch, metadata, real roundtrip, escaped names, inspection cancellation, malformed, oversized, incompatible and rehashed orphan data. The dictionary startup and download boundary are simulated.
- Real service UI paths cover default merge, switching policies, duplicate execution clicks, no-op, concurrent invalidation, wrong safety file, rejected asynchronous dispatch, independent safety bytes, separate possession and confirmation, populated and empty replacement, tab disposal and refreshed learning views. Result mapping includes all verification classes, unknown and abort.
- Existing backupExport, backupDownload, backupInspect, backupParse and backupFormat cover stages, cleanup, resource bounds and compatibility. backupRecovery and backupExecution cover every conflict reason, capacity, invalid current data, fabricated evidence, expiry, replay, reversed mutations, terminal rollback, unknown and verification faults. learningMigration, review, vocabulary, lifecycle and worker suites retain migration, stale and fresh operations, ABA and TD-01 coverage.
- The first 16 UI cases stopped at the shared immediate loading assertion. Initialized the count status before the mount callback and all 16 passed. Four more cases brought that suite to 20. Static review found a shell encoding substitution in the last-result separator. Corrected it and repeated the Chrome build, typecheck and full Vitest run with four workers.

No service algorithm changed. Existing [synthetic workloads and measurements](milestone-19.4.md#measurements) remain historical. No benchmark rerun or separate UI latency measurement. No responsiveness, peak memory, accessibility conformance, real-profile migration, durable download or exhaustive security claim. No browser, manual checks, real data, Netflix or V1 activity. All 61 checks remain deferred to the owner after M21 and before conditional M22 and M23.
