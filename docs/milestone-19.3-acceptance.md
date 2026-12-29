# M19.3 inspection and validation acceptance

**Provisionally accepted by explicit owner confirmation.** Only M19.4 is authorized. I01–I06 remain deferred. [Implementation and verification](milestone-19.3.md) · [Roadmap](../README.md#quick-access-and-roadmap)

## Engineering evidence

| Criterion | Evidence | Status |
| --- | --- | --- |
| Read-only, detached result | Real synthetic exports, before/after store equality and open, transaction, preview, fetch, object URL and console spies | Passed |
| File boundary and lifecycle | Platform size and read seams, malformed bytes, File hints, stage order, failures, retry and concurrent ownership | Passed |
| Grammar and resource controls | Direct parser tests, decoded duplicates, prototype keys, seeded differential cases, real node and array limits | Passed |
| Compatibility, checksum and semantics | M19.1 cases plus byte-level tampering, rehashed defects, binary64 round trips and TD-01 | Passed |
| Scale | [Synthetic measurements](milestone-19.3.md#measurements) through 10,000 pairs | Completed |
| Offline regression | [Verification](milestone-19.3.md#verification) | Passed |

## Owner checks at V1 after M21

Keep [V01–V19](milestone-18.5-acceptance.md), [B01–B07](milestone-19.1-acceptance.md) and [E01–E06](milestone-19.2-acceptance.md) deferred. These 32 items plus the following six give 38 before deduplication. Use isolated synthetic files for failures. Never attach files, personal values, names or digests to reports.

| ID | Check after interface integration | Overlap | Status |
| --- | --- | --- | --- |
| I01 | Select a local file offline, cancel, retry and verify actual reading regardless of extension or MIME. Check no source or storage change. | B02, E02 | Deferred |
| I02 | Independently reopen a saved export, compare bytes, digest, counts and every field including Unicode, sense order, identities, UUIDs, timestamps, revisions, queue and FSRS memory, future due and absent memory. Include an empty export. | B01, B04, E03, V17 | Deferred |
| I03 | Check browser decoding of valid supplementary and combining text, malformed UTF-8 and BOM. Try duplicates, invalid numbers, incompatible, tampered and rehashed inconsistent files. No partial success or mutation. | B03, E05 | Deferred |
| I04 | Select again during work and leave or reopen the tab. Ignore stale progress, failures and results. Check retry after interrupted read or unavailable crypto and private diagnostics. | B06, E05, V12 | Deferred |
| I05 | Verify keyboard access, focus, screen reader announcements for progress and errors, readable summary and plaintext and authenticity warnings at zoom. | B07, E06, V15–V16 | Deferred |
| I06 | Assess large-file responsiveness and memory release at owner scale. Confirm oversized files with whitespace fail before reading. | B03, B07, E06, V19 | Deferred |

B05 and recovery-specific checks remain separate. No interface, browser checks, actual file durability or restoration assessed here.

Owner decision __________   Date __________   V1 browser and version __________   Outstanding issues __________
