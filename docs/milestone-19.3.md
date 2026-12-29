# M19.3 · Backup inspection and validation

> [M19.6 decision](milestone-19.6.md#conflict-decision) supersedes earlier collision guidance. The owner selected A. Any UUID assigned to another lexical identity blocks the entire safe merge, including independent additions. Historical evidence follows.

**Provisionally accepted by explicit owner confirmation.** [Checklist](milestone-19.3-acceptance.md) · [Roadmap](../README.md#quick-access-and-roadmap) · [Authoritative v1 contract](backup-format-v1.md)

The owner provisionally accepted M19.1 through M19.3 and authorized M19.4 only, including the skip-and-report safe merge policy. All 38 earlier manual checks remain deferred.

## Assessment

Before edits, inspected AGENTS.md, scripts, configurations, local Git refs, M19.1 and M19.2 reports and checklists, the specification, contract, export and download services, persisted vocabulary, review and transaction code, fixtures, tests and benchmark. Master HEAD and local origin/master both resolved to 86c97f1c27c874467d59edd0dae3001a32295201. Six modified and twenty untracked files, nothing staged. Preserved the existing work. Fresh offline builds and tests preceded edits. Captured raw manifests as Base64 keyed by path. No fetch or dependency changes.

## Service and ownership

Call `await inspectBackup(file, onStage?)` from src/services/backupInspect.ts with a platform Blob or File. The optional callback receives only reading, decoding, parsing, validating and ready, in order through the last attempted step. Throws and rejected promises are isolated. Observers run synchronously until they return, so keep them short. There are no percentages or artificial waits.

Success returns `{ backup, summary }`. The detached BackupV1 retains original incoming array order and persisted data. Summary contains format, formatVersion, createdAt, exact raw bytes, entries and reviews from validated array lengths, digest, compatible and integrityVerified true and authenticated false. It has no comparison against current data. The caller owns mutable results. Altering them invalidates any inference from the summary. Discard on selection change or disposal. No cached data, temporary files or handles. Each invocation reads afresh, including simultaneous calls. No busy lock or cancellation. Future UI must identify its active request and ignore stale progress, errors and completions. Multiple calls can multiply memory pressure.

The only production imports lead to parsing, the existing validator and JSON utilities. The review module constructs its existing scheduler at module load. Inspection uses checked and never schedules or previews. No call to vocabularyStore.open or transaction, even for a missing database that could otherwise be initialized or upgraded. No lookup, network, download, executable markup, telemetry, UI, permissions, database change or new dependency. Treat URLs and linguistic strings as private inert text throughout. Local manual backups remain uncompressed plaintext.

## Byte and syntax boundary

1. Use the platform Blob size getter and arrayBuffer method directly to avoid shadowed properties. Ignore filename, MIME, extension and modification time. Refuse empty and above 67,108,864 bytes before reading. Check returned byte length. No URLs, paths, archive parsing or transcoding. An empty dataset still has a complete envelope.
2. Decode UTF-8 with fatal errors and ignoreBOM true so a leading BOM remains visible and is explicitly rejected. No exporter emits one. Invalid continuations, overlong forms, truncated sequences and encoded surrogates fail. Other encodings get no fallback. BOM-less UTF-16/32 with NULs can fail as syntax. Bytes indistinguishable from UTF-8 are interpreted as UTF-8. Literal U+FFFD, supplementary text, combining sequences, embedded U+FEFF and escaped lone UTF-16 surrogates survive. No additional normalization.
3. src/services/backupParse.ts uses a forward recursive descent with a bounded path. Only space, tab, CR and LF separate JSON tokens. Require one complete value, strict literals, punctuation, escapes and number grammar. Reject comments, raw controls, trailing commas and trailing input. Count decoded UTF-16 units before slicing or decoding a string. Each Unicode escape contributes one unit. Only bounded escaped string literals use native JSON.parse here. No whole-document native parse before checking duplicates.
4. Each object has a null prototype. Check Object.hasOwn on each decoded name before its value. Escaped equivalents collide, different normalization forms stay distinct and sibling scopes are independent. Prototype-sensitive keys remain inert until canonicalJSON rejects them as value. Closed schemas reject other extras.
5. Reuse backupLimits inclusively. Root depth zero, maximum 10. Charge every value including containers once, excluding keys, up to 4,000,000. Check before descent, with at most 32 members per object, 65,536 elements per array including each record collection and 140,000 units per key or string. The existing validator also enforces the vocabulary row limit. Independently enforce canonical envelope size including digest at 64 MiB through validateBackup. Whitespace and escape overhead can make a differently formatted valid envelope too large for admission. Compact numbers can expand during canonicalization. Neither test substitutes for the other.

The scanner advances linearly with bounded recursion and expected constant-time own-property lookup. It stores the parsed tree plus bounded token temporaries and path. Validation adds canonical serialization, key and identity sorting, detached copies, maps and sequential per-entry hashing. Raw buffer, decoded string, tree, serialized strings, detached envelope and crypto buffers may coexist. Limits do not bound peak memory or guarantee success under memory pressure. Synchronous work can block the caller. No worker, immediate interruption or browser responsiveness guarantee.

## Numbers

Scan sign, integer with no extra leading zeros, optional fraction and optional signed exponent. Require digits after each decimal point and exponent marker. Use the existing 140,000-unit string budget per numeric token before conversion, far above any canonical binary64 spelling. Longer alternative spellings fail as limit. Saturate exponent magnitude at 140,001 because no admitted mantissa can cancel more places. Track nonzero digits, fractional digit count and trailing mantissa zeros in constant space.

Convert using ECMAScript Number. Reject nonfinite conversion and nonzero underflow to either zero. Preserve signed zero including -0.00e-100000. Accept rounded noninteger binary64 values including subnormals. If conversion yields an integer for a nonzero mantissa, require trailing zeros plus signed exponent at least equal to fractional digits. This rules out fractions rounding onto integers such as 1.00000000000000001. Safe integral exponent forms such as 10e-1 pass.

Reject unsafe integers, including rounded aliases. One necessary representation distinction follows from v1. Only payload.reviews[index].memory.stability permits positive finite binary64 without a safe-integer ceiling. For unsafe integer magnitude there require the exact ECMAScript String(value) spelling emitted by canonicalJSON. This retains even Number.MAX_VALUE while rejecting 9007199254740993 rounded to 9007199254740992. Equivalent noncanonical spellings at those magnitudes are conservatively refused. No arbitrary precision, BigInt or new FSRS range. Broader acceptance of ambiguous spellings would need owner review.

## Validation and errors

Call validateBackup once. Its canonical snapshot, compatibility checks, protected digest, persisted row validators, association checks and lexical hashes remain authoritative. Required values are linguascope-backup v1, database 2, both schemas 1, FSRS-6, ts-fsrs 5.4.2, FSRS-6.0/ts-fsrs@5.4.2/defaults-v1 and SHA-256. Omit only integrity.digest when hashing canonical UTF-8. Object order, legal whitespace and equivalent escapes do not affect integrity. Array order matters. A recomputed checksum cannot bypass semantics and gives no proof of origin. Preserve exact IDs, identity, snapshots, timestamps, revisions, queue fields, optional memory and future due dates. No repair. TD-01 remains open for separate authorization before V1 closure. Existing characterization unchanged. Inspection accepts the characterized 23,933-day state and 36,500 days and rejects 36,501.

All expected failures reject the whole operation with BackupError.code and at most a record index. No excerpts, member names, underlying exceptions, filenames or logs. Never continue with partial rows.

| Codes | Meaning and next action |
| --- | --- |
| empty, size, read | Empty or oversized raw input requires a different file. Reselect after resolving access or length failure. |
| encoding, syntax, duplicate-member, numeric, limit, value | Invalid bytes, grammar, repeated decoded key, unsafe conversion, resource ceiling or unsupported representation. Obtain a conforming export. |
| format, version, metadata, schema, scheduler, payload | Envelope shape or compatibility failure. Check reader and producer versions. No automatic migration. |
| integrity, mismatch | Invalid algorithm or digest shape, or protected content differs. Obtain an intact file. |
| entry, review, duplicate-entry, duplicate-review, duplicate-identity, orphan, missing-review, association | Invalid data or relationships. Preserve original files and investigate the source. |
| crypto-unavailable | Operational failure. Retry with working Web Crypto. No corruption diagnosis. |

## Measurements

Windows x64 10.0.26300, Core i5-12450H, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4 and ts-fsrs 5.4.2. Run `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/backup.bench.ts`. Retained the supplied-data contract and IndexedDB export measurements. The export workload now feeds every real exporter Blob directly into inspection and checks counts, bytes, digest and ready. A separate case measures rejection.

Fresh in-memory factory per tier, deterministic mixed German, Spanish and English rows with one short definition, equal quarters new, learning, review and relearning. Generation and insertion excluded. One warmup and three measured runs per tier using performance.now. Each cell gives minimum/median/maximum milliseconds independently, including stage callback overhead. Total spans invocation through promise resolution. Validation includes canonicalization, integrity, all records, relationships and identity hashing. Export is separate. Do not sum medians. The table shows the isolated export and inspection repeat with `-t "prepare export"` following all three successful benchmark cases.

| Pairs | Bytes | Export | Read | Decode | Parse | Validate | Inspection total |
| ---: | ---: | --- | --- | --- | --- | --- | --- |
| 100 | 91042 | 33.71/36.07/63.15 | 0.37/0.40/0.48 | 0.22/0.23/0.50 | 8.19/10.44/34.83 | 27.27/42.36/43.26 | 36.09/53.49/79.11 |
| 1000 | 907342 | 106.76/108.79/137.07 | 0.47/0.50/0.69 | 0.73/0.83/1.09 | 40.48/40.66/54.55 | 82.30/103.38/164.63 | 124.04/159.27/207.09 |
| 5000 | 4539345 | 927.59/2202.22/2575.52 | 5.11/5.86/7.83 | 13.45/18.19/24.05 | 560.25/836.19/930.88 | 1284.44/1915.21/2117.75 | 1864.03/2878.11/2977.28 |
| 10000 | 9079342 | 4657.65/4672.43/5027.37 | 11.81/12.63/21.19 | 44.35/44.97/46.69 | 1741.46/1835.95/1849.30 | 3457.82/3510.67/3807.55 | 5320.08/5349.99/5714.50 |

In the full three-case benchmark the inspection totals were 98.54/120.29/211.47, 549.99/564.55/585.44, 2898.47/3068.18/4315.60 and 6349.20/7367.04/73424.90 ms respectively. The final tier overlapped automated testing. The 73.4 s outlier includes a 67.3 s validation stage. No causal attribution or timing threshold. For comparison, the initial two-case run before adding the rejection benchmark measured inspection totals of 127.58/154.24/331.46, 533.56/609.99/629.02, 2732.37/2799.15/3690.33 and 5389.71/5447.15/5539.13 ms respectively. No workload blocked. The largest completed was 10,000 pairs. These diagnostics establish neither maximum supported size nor browser, disk or memory performance. No memory measurement. Recovery benchmarking belongs to M19.6 and responsiveness to V1.

Adversarial Blobs of 100,000 opening brackets and a 140,002-byte number with a long exponent failed as limit in 0.59/0.68/0.70 and 31.49/35.69/36.79 ms respectively, including read and decode.

## Verification

Use [engineering commands](milestone-18.5.md#engineering-results) and `npm.cmd test -- tests/backupInspect.test.ts tests/backupParse.test.ts tests/backupFormat.test.ts tests/backupDownload.test.ts tests/backupExport.test.ts`. Baseline and final tests are separate from benchmark cases.

| Offline check | Before | Final |
| --- | --- | --- |
| Vitest | 345 in 34 files | 363 in 36 files |
| Python dictionary | 12 | 12 |
| Isolated Node dictionary | 5 | 5 |
| Total | 362 | 380 |
| Focused backup subset | 38 existing | 56 |
| Extension vue-tsc and isolated dictionary tsc | Both passed | Both passed |
| Chrome, Edge, experimental Edge Netflix, standalone preview builds | Four passed | Four passed |
| git diff --check | Passed | Passed |

Seven new parser and eleven new inspection cases. No prior test changed, removed or skipped. Reused 14 format, 19 export and five simulated download cases. The parser differential corpus uses LCG seed 193, 512 valid documents and 1,024 deterministic invalid variants inside one test. Native parsing serves only as a grammar and value comparison. Separate cases cover duplicate keys, unsafe decimals, signed zero, escaped strings, depth, property, key, array and real four-million-value boundaries. The service tests use Node File, Blob, fatal decoding and Web Crypto. Empty and 56-pair exporter integrations use fake-indexeddb with a fixed clock, multiple senses, extreme stability values, signed zero, inert markup and Unicode. Compared complete rows before and after. Spies cover IndexedDB open and transactions, preview, fetch, URL creation and console log/error across success and failures. Missing crypto, failed reads and declared platform boundary sizes use controlled seams. The raw ceiling spy simulates whitespace overhead and admits equality to a deliberately short read. Canonical UTF-8 equality and overflow use the existing smaller budget. No full 64 MiB allocation or real saved file test.

All three generated manifest files matched their individual fresh raw byte captures, covering permissions, hosts, matches, identity, metadata, Options, popup and commands. No intermediate test, typecheck, build or benchmark failure. Existing Git line-ending warnings are informational. Initial Windows search globs were corrected by using explicit paths or rg filters. No browser, real profile, online audit, dictionary regeneration, distribution or V1 activity.

Added src/services/backupInspect.ts and backupParse.ts, tests/backupInspect.test.ts and backupParse.test.ts and both M19.3 documents. Extended BackupCode in backupJSON.ts and scripts/backup.bench.ts. Updated README, both M19.2 documents and the boundary wording in backup-format-v1.md. No contract, scheduler, schema, store, index or configuration change. Working tree remains unstaged with six modified and 26 untracked files including earlier work. No branch or history change.

## M19.4 handoff · design only

Revalidate the caller-owned backup with validateBackup and keep its detached result private through use, or establish demonstrable deep immutability. Obtain a fresh consistent two-store snapshot separately. Check current integrity and pair validity before planning. Distinguish new pairs, identical pairs, same UUID with different identity, same identity with different UUID, matching records with divergent snapshots or FSRS state, and invalid current data. Preserve existing pairs by default. Never silently overwrite schedules or infer conflicts from an incoming file alone. Conflict resolution and treatment of invalid current data need owner decisions.

Complete replacement requires explicit confirmation and an independently usable safety backup of the exact state to be replaced, including for an empty incoming collection. A download request cannot establish durability. An old verified artifact can be stale. Agree with the owner on acceptable evidence and how to bind it to current data. Complete asynchronous hashing outside live IDB transactions. Revalidate the exact current state inside the appropriate transaction boundary before committing, abort on drift and require fresh evidence. Replace both stores atomically with rollback on failure and preserve incoming UUIDs and scheduling. Restored revisions can collide with stale review submissions across contexts. Require owner approval for a protection design before implementation. No transaction, authorization, epoch, schema change or UI implemented.
