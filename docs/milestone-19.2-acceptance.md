# M19.2 · Database export engine acceptance

**Provisionally accepted by explicit owner confirmation. Only M19.3 is authorized.** E01–E06 remain deferred to V1.

## Automated evidence

| Criterion | Evidence | Status |
| --- | --- | --- |
| Complete, single readonly transaction | backupExport.test.ts checks both stores in one transaction, 56 pairs, no mutations, successful completion before crypto and exact store comparison | Passed |
| Failure is distinct from empty | Empty and fresh stores, v1 upgrade, missing store, failed opening, injected read failure, early abort and abort after two successful reads | Passed |
| Concurrency and retry | Separate synthetic save, remove and rate transactions queued after the first count, next export sees new state, per-instance busy and independent callers | Passed |
| Reuse v1 contract | Canonical parse and validation, digest, ordering, multilingual data, missing memory, negative zero, invalid rows, missing and orphaned pairs, TD-01 | Passed |
| Resource and operational failures | Count and final Blob size seams, contract traversal and UTF-8 limits, cryptography, serialization, artifact construction and retry | Passed |
| Lifecycle | Ordered stage names, observer isolation, no automatic object URL and fresh results | Passed |
| Request and cleanup | backupDownload.test.ts uses mocked URLs, anchor clicks, timer and pagehide. Covers repeated requests and creation and activation exceptions | Passed in simulation |
| Full offline checks | [Results and manifest comparison](milestone-19.2.md#verification) | Passed |
| Preparation scale | Synthetic IndexedDB through 10000 pairs, diagnostic timings only | Completed |

## Static inspection

The new modules are independent of Vue. No UI registration, startup action, additional permission, network, schema, scheduler, dictionary or persistent copy. Existing opening behavior can initialize or migrate personal-vocabulary. The export transaction is readonly. No user possession or browser download outcome can be inferred from a request.

## Owner browser checks for V1 after M21

Extend the [seven M19.1 requirements](milestone-19.1-acceptance.md) with these export-specific details once the interface exists. All original requirements remain deferred. Keep records, files, digests and personal content out of reports. Use isolated test profiles for faults and empty states. Never clear a real collection to create a test condition.

| ID | Owner check | Cross-reference | Status |
| --- | --- | --- | --- |
| E01 | Prepare from the populated owner profile and a separately initialized empty dataset. Check whole collection counts independent of page and filter, explicit plaintext warning, local initiation and no automatic download. | B01 | Deferred |
| E02 | Request a download from a separate explicit action after long preparation. Check actual file creation, cancellation, repeated same-name requests, browser collision handling and URL cleanup after consumption and page departure. | B02 | Deferred |
| E03 | Independently reopen the actual file and verify integrity, multilingual Unicode, sense order, attribution, identifiers, original timestamps, all scheduling fields and future reviews. Check the source is unchanged. | B02, B04 | Deferred |
| E04 | In separate contexts overlap preparation with saves, removal, ratings and pack changes. Verify a coherent before or after dataset and a fresh subsequent export. | B06 | Deferred |
| E05 | Exercise blocked access, interrupted requests and resource failure safely. Check actionable errors, no partial output and successful retry after resolution. | B03, B06 | Deferred |
| E06 | Check large-profile responsiveness, peak memory, post-download resource release and accessible stage feedback at owner-selected scale. | B07 | Deferred |

M19.4 and M19.5 must address B05 independently. No B05 approval can be inferred from E02. The 19 deferred M18 checks remain separate and unchanged.

V1 owner __________   Browser and version __________   Date __________   Outstanding issues __________   Outcome __________
