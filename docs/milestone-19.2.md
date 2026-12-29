# M19.2 · Database export engine

**Provisionally accepted by explicit owner confirmation. Only M19.3 is authorized.** [Owner checklist](milestone-19.2-acceptance.md) · [Authoritative format](backup-format-v1.md) · [Roadmap](../README.md#quick-access-and-roadmap)

## Scope and baseline

Prepare a local v1 JSON Blob from the two learning stores and separately allow an explicit download request. No user-facing integration, automatic action, file reader, restoration or safety authorization. Development and measurement used only synthetic data. The owner explicitly provisionally accepted M19.1. Its seven manual checks and the 19 consolidated M18 checks remain deferred.

Initial master HEAD 86c97f1 matched local origin/master. Six modified and 14 untracked files were retained, with nothing staged. Inspected project instructions, package scripts and build configurations, existing IndexedDB, review and backup services, fake-indexeddb tests, browser object URL usage, backup fixtures, benchmark and v1 specification. Existing local video helpers use object URL cleanup but there was no backup download abstraction. The fresh offline baseline preceded edits.

## Reading a consistent snapshot

The private readSnapshot helper in src/services/backupExport.ts calls vocabularyStore.transaction once in readonly mode. The existing opener targets personal-vocabulary version 2. The transaction spans entries and reviews, keyed by the same id. The unique identity and review queue and language indexes are unchanged. Both record schemas remain 1.

1. Await the two count requests in that transaction and compare each against backupLimits.records before either getAll. A limit failure rejects the action and the existing helper attempts to abort.
2. Read each complete object store by primary key with getAll. Compare each result length with its count. There is no search, paging, language, dictionary, eligibility or session dependency.
3. Only request promises belonging to the transaction are awaited inside the action. No callback to consumers during the transaction, timer, hashing, unrelated I/O or preparation work. The shared wrapper waits for the action and transaction completion and closes its connection in finally. Aborted completion after successful reads still rejects the export.
4. Capture one Date.now value immediately after successful return, convert to canonical UTC ISO text, and then pass the detached collections to createBackup. This identifies preparation time, not an exact database commit instant. No persisted timestamp changes.

The existing opener may create both stores on a fresh installation, or upgrade version 1 by validating existing entries and creating corresponding initial reviews. This is the existing version-change path, the only potential initialization write. An empty initialized collection and a successfully initialized new database produce valid zero-pair artifacts. The helper does not indicate which occurred. Blocked, incompatible or failed opening never falls back to empty data. No export-specific initialization, migration or repair.

Overlapping readwrite transactions on these stores serialize against the shared readonly transaction. The snapshot can precede or follow another commit. It cannot span two different transaction states. Later changes are absent. Other windows remain independent. The tests enqueue a writer after the first count and verify both the coherent earlier snapshot and the next export. Separate dictionary pack operations are irrelevant to retrieval. Actual browser scheduling and contention remain V1 questions.

## Service contract

Create one instance with createBackupExporter() and call its returned prepare(onStage?) function. It resolves to BackupArtifact, containing only blob, bytes, filename, entries and reviews counts, createdAt and digest. No second copy of JSON or parsed records is returned. Each invocation takes a fresh snapshot. A second request during one instance's preparation rejects with busy. Other instances have independent operations and can overlap. Release the artifact in the future UI when no longer needed.

| Indeterminate stage | Actual work |
| --- | --- |
| reading | Open, count, clone and await commit |
| constructing | createBackup performs v1 validation, identity checks, pairing, sorting, compatibility metadata and SHA-256 |
| serializing | canonicalJSON of the entire envelope, including the digest |
| preparing | UTF-8 Blob, size check and filename |
| ready | Complete in-memory artifact, no download |

The observer receives a stage string only. Exceptions and rejected observer promises are ignored. No fabricated percentages. There is no AbortSignal or simulated cancellation. Database failures reject and finally releases the guard. A disposed consumer must ignore a late result. Crypto already underway runs to completion. Preparation never initiates a download on its own.

### Error handling

BackupError codes and optional indexes pass through unchanged, including limit, entry, review, schema, scheduler, duplicate and relationship codes, and crypto-unavailable. See the [complete list](backup-format-v1.md#resource-limits-and-errors). ExportError.code distinguishes busy, connection (open or transaction setup), snapshot (missing store, read or count discrepancy), aborted (AbortError or failed completion after reads), construction (unexpected timestamp or envelope failure), serialization, artifact and download. If a request fails before the transaction abort event, the request failure can be reported first. Messages omit payloads and underlying exception details. Retry operational issues after resolving the cause. Do not retry unsupported data by silently changing it.

### Representation and resource use

M19.1 createBackup checks the detached v1 schema, validateSaved and checked rules, pair and identity consistency and deterministic UUID ordering. It reserves the complete digest width and protects metadata and data. A second full production validation pass is unnecessary. Tests independently parse, verifyIntegrity and validateBackup the actual Blob text. Existing authoritative semantics apply to Unicode, ordered senses, translations, new rows without memory, index fields and negative zero. There is no scheduler preview or clamping. The valid record associated with open TD-01 and a valid 36500-day interval export successfully. Excessive stored intervals are rejected.

Blob string parts encode compact canonical JSON as UTF-8 without a BOM, MIME application/json. Blob.size is the exact byte count. The complete canonical size check is backed by a final Blob.size check against backupLimits.bytes. A filename such as linguascope-backup-2026-12-27T18-00-00-456Z.json replaces colons and the fractional separator with hyphens. Milliseconds reduce collisions without guaranteeing uniqueness. Browser collision handling remains in control.

The 65536-record cap per store is enforced inside the snapshot. All other v1 guards, including 64 MiB, depth 10, four million visited values, 32 keys, 65536 array elements and 140000 string units, apply unchanged. Counts do not predict serialized bytes. Both getAll collections can consume substantial memory before full size validation. Detached validation copies, canonical text, hash input buffers and Blob storage can overlap. The ceiling is not a peak memory bound. Extremely large data may exhaust the runtime before a controlled rejection. No truncation, splitting or loss of optional content is permitted. Reassess rich datasets, excessive sizes and memory pressure in M19.6 and V1 before any separately approved limit change.

## Download request

Call requestBackupDownload(artifact) synchronously from an explicit Download backup action. Preparation may outlast transient user activation. The helper creates one local object URL, attaches a hidden temporary download anchor and invokes its click. The link is removed in finally. A failed creation or activation releases any created URL immediately. Successful requests retain their own URL for up to a scheduled 60 seconds or until pagehide, whichever cleanup runs first. Cleanup cancels the timer and removes the page listener. A component unmount alone does not revoke the URL prematurely. Browser throttling can delay a timer. The chosen grace period and page departure behavior need real-browser checks.

The only success result is requested. An artifact, an anchor activation, user-confirmed possession and independent reopening and verification are four different states. Neither anchor activation nor an earlier export proves a current usable safety backup. No browser permission, storage history, network, upload, telemetry, dependency or external asset. Only the two personal stores are included. Never log backup records or identifiers. The UI must explain that data is readable plaintext and SHA-256 detects corruption without authenticating the creator.

## Synthetic performance

Windows x64 10.0.26300, Node 24.5.0, fake-indexeddb 6.2.4, Vitest 5.1.2 and ts-fsrs 5.4.2. Run `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/backup.bench.ts`. A fresh in-memory IDBFactory per tier, deterministic mixed fixtures in German, Spanish and English, one short definition each and equal quarters of new, learning, review and relearning. Setup and insertion excluded. One warm-up plus three measured runs per tier with performance.now. Stage deltas and totals below are independent medians in milliseconds. The SHA column is a separate digest measurement on prepared protected text in the original contract benchmark, already represented within construction work. Do not add it again.

| Pairs | Bytes | Read | Construct | Serialize | Blob | Total | Separate SHA |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 91042 | 8.40 | 40.43 | 6.59 | 1.19 | 61.43 | 1.45 |
| 1000 | 907342 | 47.28 | 368.66 | 58.53 | 7.27 | 488.61 | 8.33 |
| 5000 | 4539345 | 279.32 | 1795.63 | 334.08 | 34.96 | 2479.26 | 23.36 |
| 10000 | 9079342 | 533.48 | 5536.83 | 769.56 | 79.55 | 6943.03 | 75.70 |

Total ranges were 50.56–71.17, 466.46–505.42, 2426.93–6489.32 and 6128.24–7228.92 ms. Construction dominates and the small samples show substantial variation. No peak memory profiling, disk measurement, browser download, upper-capacity claim or performance threshold.


## Verification

| Check | Fresh baseline | Final |
| --- | --- | --- |
| npm.cmd test | 321 in 32 files | 345 in 34 files |
| Python dictionary discovery | 12 | 12 |
| Isolated Node verify.ts | 5 | 5 |
| Passing total | 338 | 362 |
| Extension vue-tsc and isolated dictionary tsc | Both passed | Both passed |
| Chrome, Edge, experimental Edge Netflix, standalone preview | Four passed | Four passed |
| git diff --check | Passed | Passed |

Use the [engineering commands](milestone-18.5.md#engineering-results). Focused `npm.cmd test -- tests/backupFormat.test.ts tests/backupExport.test.ts tests/backupDownload.test.ts` passed all 38 cases. New cases comprise 19 Node export tests using isolated storage and five jsdom download tests with mocked URL and activation. Fourteen contract cases were reused. No previous tests changed. Both benchmark cases passed independently and are excluded from the totals. No intermediate engineering failures. Existing Git line-ending warnings were non-blocking.

The fresh and final Base64 representations of all three raw generated manifest files were identical by path. Permissions, host access, matches, identity settings, metadata, Options, popup and commands are unchanged. Existing review, persistence, migration, dictionary, v1 and TD-01 suites ran. No online audit, browser or real profile access. Service tests and builds cannot confirm actual downloads.

### Files

Added src/services/backupExport.ts, src/services/backupDownload.ts, tests/backupExport.test.ts, tests/backupDownload.test.ts, docs/milestone-19.2.md and docs/milestone-19.2-acceptance.md. Updated scripts/backup.bench.ts, README.md and both M19.1 documents. The v1 contract and all existing scheduling and persistence services were left unchanged.

## M19.3 engineering handoff

Use the explicit prepare result and the example in the [format specification](backup-format-v1.md) for inspection fixtures. The synthetic round trip in tests/backupExport.test.ts exercises the exact Blob, canonical text and v1 verifier. To independently verify a real file, the future inspection workflow must reopen the actual selected bytes rather than reusing the original Blob or trusting its name. Enforce a raw file size ceiling before reading, distinct from the 64 MiB canonical envelope guard even if numerically equal. Reject malformed UTF-8, specify BOM handling, bound parse complexity and nesting, detect duplicate object names before ordinary JSON parsing loses information, and handle unsafe numeric precision, nonfinite results and negative zero. Classify unsupported formats and apply validateBackup to the complete parsed input. A digest alone is insufficient. Keep inspection read-only. Consider conflicts against a consistent current snapshot separately. None of these production import steps is implemented here.

Safe merge must preserve existing pairs. Complete replacement requires explicit confirmation, a verified usable safety backup corresponding to the dataset being replaced, revalidation of current state, atomic changes to both stores and preservation of UUIDs and schedules. Changes since preparation can stale an artifact. Revision equality after restoration can also hide stale displayed review state. Address both risks in M19.4. No restoration mechanism, authorization or persistent synchronization has been added.
