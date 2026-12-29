# M19.4 · Recovery acceptance

> [M19.6 decision](milestone-19.6.md#conflict-decision) supersedes earlier collision guidance. The owner selected A. Any UUID assigned to another lexical identity blocks the entire safe merge, including independent additions. Historical evidence follows.

**Provisionally accepted by explicit owner confirmation.** Only [M19.5](milestone-19.5.md) is authorized next. The owner authorized v3 and the approved skip-and-report policy. [Implementation and evidence](milestone-19.4.md)

| Engineering criterion | Evidence |
| --- | --- |
| Read-only validation, capacity and conflict counts | backupRecovery.test.ts |
| v3 migration, rollback, counters and stale-operation protection | learningMigration.test.ts and existing review and vocabulary regression tests |
| Actual merge and replacement, ABA regression, delayed writes, authorization, rollback and verification | backupExecution.test.ts |
| Portable v1, exporter and independent synthetic File | Format, export, inspection and recovery suites. Download activation is simulated |
| Scale and offline results | [Measurements and verification](milestone-19.4.md#measurements) |

## V1 owner checklist after M21

Keep [V01–V19](milestone-18.5-acceptance.md), [B01–B07](milestone-19.1-acceptance.md), [E01–E06](milestone-19.2-acceptance.md) and [I01–I06](milestone-19.3-acceptance.md) deferred. Keep R01–R09 deferred too. R10 and R11 extend those 47 items to 49 before deduplication. M18.1 manual acceptance remains unchanged. No V1 checks have run. Use isolated populated test profiles and synthetic artifacts for destructive, concurrency and failure cases. Keep private content, digests and files out of reports.

| ID | Owner scenario when implemented | Overlap | Status |
| --- | --- | --- | --- |
| R01 | Merge new, identical and conflicting pairs including crossed owners. Compare counts and unchanged schedules. Repeat for idempotence. | B04, B05, I02 | Deferred |
| R02 | Verify explicit advanced replacement including empty incoming records, destructive counts and exact restored data with absent packs. | B04, B05, E01 | Deferred |
| R03 | Reopen the actual safety file independently. Try cancellation, wrong and corrupted files, missing possession and failure to save. Require fresh explicit confirmation. | E02, E03, I01–I03 | Deferred |
| R04 | Change either store after planning, including a same-count rating and reversal. Reject stale evidence and confirmation without replay. | B06, E04, I04 | Deferred |
| R05 | Use concurrent windows and repeated recoveries with identical and divergent revisions, pending ratings, deletes and saves. Reject old requests and allow fresh previews. | V13, B06 | Deferred |
| R06 | Safely exercise abort and retry, interrupted connections and later changes during verification. Distinguish rollback, committed and uncertain outcomes. | V14, B06, E05 | Deferred |
| R07 | Reopen and restart. Verify vocabulary, queue, language filters, exact scheduling, generation isolation and unrelated packs and settings. | V18, B04 | Deferred |
| R08 | Evaluate large profile responsiveness, transient memory and release during planning, safety, commit and verification. | V19, E06, I06 | Deferred |
| R09 | Check M19.5 keyboard and screen reader confirmation, destructive warnings, focus, progress, stale selections and error recovery. | V15, B07, I05 | Deferred |
| R10 | In isolated copies with portable backups, test empty, v1 and populated v2 upgrades, blocked pages, reload and retry, preservation of indexes and rows, and older-build refusal with no downgrade or reset. | B02, R07 | Deferred |
| R11 | Verify pending save tickets across worker restart, delayed UI actions across generation changes, instance recreation in a disposable profile, explicit safety possession and accessible recovery result announcements after restart. | V13, I04, R03, R05, R07, R09 | Deferred |

Owner decision · Provisionally accepted. All eleven owner checks remain deferred.
