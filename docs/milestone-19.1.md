# M19.1 · Backup format and data contract

> [M19.6 decision](milestone-19.6.md#conflict-decision) supersedes earlier collision guidance. The owner selected A. Any UUID assigned to another lexical identity blocks the entire safe merge, including independent additions. Historical evidence follows.

**Provisionally accepted by explicit owner confirmation.** [Specification](backup-format-v1.md) · [Acceptance checklist](milestone-19.1-acceptance.md) · [Roadmap](../README.md#quick-access-and-roadmap)

## Scope and assessment

Supplied data only. No personal database access, export engine, download, raw file import, recovery, settings, automation or UI. At assessment master and local origin/master were 86c97f1. Six modified and six untracked files contained existing M18 work. No staging, reset, update or fetch. The owner provisionally accepted M18.5 and closed M18 provisionally. M18.1 keeps all 17 manual passes. The 19 combined deferred checks remain pending and TD-01 remains open.

Inspected M14 persistence, M16 security, M17 pack lifecycle, M18 verification and handoff, scripts, configuration, lockfile and tests. The fresh pre-edit baseline included all existing uncommitted work. Vitest uses jsdom and Node overrides, including isolated fake-indexeddb cases. New contract tests use Node and Web Crypto without a database. Existing pack tests use isolated test storage.

## Model and design

vocabularyStore.ts opens personal-vocabulary version 2. The v1 upgrade validates each entry and creates a new review in the same transaction. Saving and deleting maintain both stores atomically. Both use id as key, entries has unique identity, and reviews indexes bucket/at and language/bucket/at. A read returning successfully waits for transaction completion. Dictionary data lives separately. Session counts are in memory and excluded.

vocabularyRequest.ts uses the selected dictionary record. vocabulary.snapshot materializes all persisted arrays, even though some candidate properties are optional. Schema 1 uses strings, numbers, arrays, objects and nullable translation senses. A review has no invented creation or update fields. Its optional memory is absent until scheduling starts. Stored dates are integer numbers. The scheduler adapter alone creates Dates during review, outside this contract.

- src/services/backupFormat.ts defines BackupPayload and BackupV1 using the current record types. The typed output requires the arrays enforced at runtime. The envelope adds the existing scheduler configuration identifier to the proposed fields. No release version, profile or extension identity is included.
- src/services/backupJSON.ts defines BackupError, limits, the bounded canonical encoder and Web Crypto SHA-256. The existing dictionary hash verifies original blob bytes and decodes a pack block. It does not implement canonical object serialization. This small separate encoder handles sorted key emission directly, including numeric-looking names, and rejects unsupported data before JSON can omit it.
- inspectEnvelope uses the encoder and parses only its own output into a detached copy before any await. This prevents changes during digest and lexical work. validateBackup checks the envelope, digest, exact row shapes, authoritative validation, pair invariants and derived identity, in that order. createBackup uses the same checks on a new envelope, reserving all 64 digest characters for the size check before hashing. It sorts only detached top-level record arrays. Verification never reorders supplied data. SHA-256 covers every field except the digest. No arbitrary algorithm selection.
- validateSaved checks vocabulary, lexicalIdentity verifies the original derivation, and checked validates review persistence without generating any previews. The backup-specific restrictions are closed shapes, current dictionary languages de/es/en, exact metadata, one-to-one pairing, language agreement and the initial at/created relationship. Map and Set passes are linear in record count under ordinary lookup costs. Identity checks run sequentially, avoiding a large pending digest queue.
- The last valid TD-01 record survives validation despite a failing future preview. Stored intervals beyond the existing ceiling remain invalid. No scheduler, preview-age, eligibility, ordering, rating or schema code changed. The existing characterization test remains intact.

## Resource rationale

The dictionary path caps serialized candidates at 131072 units and pack blocks at 262144 bytes. The persisted vocabulary validator caps a row at 140000 UTF-16 units and encountered text at 128. A backup preserves the saved row contract instead of inheriting block limits. The 140000-unit string guard cannot exclude a field within a valid row. Each nonblank string in an array costs at least four compact JSON units including separators, so 65536 nested elements exceed what a legitimate row could contain. The current largest record has 17 keys, and even deeply nested translation tags fit at depth 10 with root at zero. The 32-key cap provides headroom for shape rejection.

The 10,000-pair workload used about 9.08 MB. At its average density 65536 pairs use about 59.5 MB. A 64 MiB ceiling allows that density and over seven times the measured 10,000-pair bytes. Four million visited values allow about 61 per pair at the count ceiling versus roughly 38 in these fixtures, while bounding dense small-value structures. This is a defensive v1 envelope, not a quota on learning. The database itself has no matching aggregate limit. Larger or richer collections can reach a guard first. No supported fixture exceeded a guard. No owner dataset size was assumed or inspected. An oversized collection must fail visibly as a whole. Seek guidance if a legitimate workload exceeds the limits, never trim it. canonicalJSON accepts a smaller byte budget for callers or tests but cannot raise the ceiling.

The canonicalizer, input graph, detached snapshot, encoding and digest buffers consume more than the file size. The traversal guard does not protect a parser that has already materialized raw input. Raw decoding, duplicate keys, numeric precision, pre-read length, parse memory and hostile file handling remain M19.3 concerns.

## Synthetic measurements

Windows x64, Node 24.5.0, Vitest 5.1.2, ts-fsrs 5.4.2. Reproduce from the root with `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/backup.bench.ts`. Standalone Node benchmark, no database, disk export or browser. tests/backupFixtures.ts cycles German, Spanish and English, one short definition per entry, distinct identities and deterministic UUIDs and dates. Equal quarters are new, learning, review and relearning. Fixture preparation uses the scheduler outside timed validation. One warm-up then three measurements per tier with performance.now. No timing assertions. The benchmark preceded the final stricter output type and optional smaller byte-budget check. Default size and encoding rules are unchanged.

| Pairs | UTF-8 bytes | Canonical ms | Digest ms | Envelope ms | Records ms | Identities ms | Pairing ms | Full validation ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 91042 | 4.20 | 0.73 | 5.26 | 3.94 | 14.79 | 0.16 | 28.90 |
| 1000 | 907342 | 62.26 | 10.56 | 72.61 | 70.92 | 142.65 | 0.98 | 478.09 |
| 5000 | 4539345 | 380.62 | 38.97 | 379.78 | 340.37 | 679.25 | 6.05 | 2448.96 |
| 10000 | 9079342 | 619.06 | 82.41 | 751.23 | 646.53 | 1208.52 | 12.74 | 3431.73 |

Medians only. Full validation ranges were 24–30, 389–517, 1682–2536 and 3306–3445 ms respectively. Envelope includes bounded encoding and copy, records includes shapes and saved-state validation, digest includes UTF-8 conversion of prepared protected text, and identities includes lexical hashing. Individual measurements overlap and cannot be summed. Identity recomputation and encoding deserve attention in later browser work. No browser memory, export or recovery performance inference.

## Approved recovery direction

Manual, local plaintext JSON with no compression or encryption. The later dedicated Backup & recovery tab belongs to M19.5. SHA-256 detects accidental corruption only. Anyone can recompute it. Do not expose payloads, semantic details or UUID collections in diagnostics. No remote service, new permission, external dependency or network call.

Default safe merge keeps current pairs and learning progress on identity overlap and imports missing valid pairs. Reject ambiguous UUID collisions without remapping. Never combine individual FSRS fields or choose by timestamp alone. Advanced complete replacement requires explicit confirmation, a mandatory usable safety backup of the existing data, revalidation against concurrent changes and atomic replacement of both stores preserving backed-up UUIDs, revisions and states. These protections include empty replacements. Initiating a browser download cannot establish that the user has a durable usable file.

A restored revision can equal that of an already displayed card with different underlying state. M19.4 must address stale submissions at transaction time without altering restored records. Existing revision equality alone is insufficient across replacement. No restoration epoch, lock, merge, recovery transaction or safety-backup workflow was added.

## M19.2 handoff

Read both stores in one consistent readonly transaction and await its completion before calling createBackup({ entries, reviews }, createdAt). Never hold the transaction open for hashing. Supply the canonical UTC instant. Use canonicalJSON on the returned BackupV1 for final UTF-8 serialization. Surface BackupError.code and optional index without logging personal data. Do not continue on any failure. The specification defines exact compatibility, ordering, hash and limits. The synthetic fixtures and independent example are regression references. validateBackup is for already parsed data. verifyIntegrity and individual benchmark phases do not replace full validation. Snapshot retrieval and any later download handling remain unimplemented.

## Verification

| Check | Fresh baseline | Final |
| --- | --- | --- |
| npm.cmd test | 307 in 31 files | 321 in 32 files |
| Python dictionary discovery | 12 | 12 |
| Node dictionary verify.ts | 5 | 5 |
| Total passing | 324 | 338 |
| Extension vue-tsc and isolated dictionary tsc | Passed | Passed |
| Chrome, Edge, experimental Edge Netflix, standalone preview | Four passed | Four passed |
| git diff --check | Passed | Passed |

Run the existing [engineering commands](milestone-18.5.md#engineering-results) and `npm.cmd test -- tests/backupFormat.test.ts`. Focused development run passed 13 cases and the final run passed 14 including exact UTF-8 budgeting. All 14 are new. No existing assertions changed. One separate benchmark case covers four tiers and is excluded from totals. The documented single-pair digest was independently computed with Node crypto and verified through the production Web Crypto path. No intermediate test, type-check or build failures. Existing line-ending notices were non-blocking.

Compared the complete raw bytes via Base64 for each fresh .output manifest against the final builds. Chrome, Edge and experimental Edge Netflix matched individually. Permissions, host access, content scripts, identity configuration, metadata, Options, popup and commands are unchanged. Existing persistence, migrations, packs, review lifecycle, concurrent writes, session controls and TD-01 tests all ran. No online dependency audit, browser, profile access or real backup. Builds do not exercise a user-facing backup path.

## Changed files

- Added src/services/backupFormat.ts and src/services/backupJSON.ts.
- Added tests/backupFixtures.ts, tests/backupFormat.test.ts and scripts/backup.bench.ts.
- Added docs/backup-format-v1.md, docs/milestone-19.1.md and docs/milestone-19.1-acceptance.md.
- Updated README.md, docs/milestone-18.md, docs/milestone-18.5.md and docs/milestone-18.5-acceptance.md. The latter three were already untracked at baseline.
