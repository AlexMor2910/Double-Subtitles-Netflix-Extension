# M19.1 · Backup contract acceptance

**Provisionally accepted by explicit owner confirmation.** Decision accepted   Owner __________   Date __________

## Automated evidence

| Criterion | Evidence | Status |
| --- | --- | --- |
| Reproducible v1 example, empty payload and clock independence | backupFormat.test.ts checks the specification itself and a future creation time | Passed |
| Canonical UTF-8, order, escaping, Unicode, exact numbers and digest | Known vectors, independent hash, different indentation and keys, size boundary | Passed |
| Lossless persisted rows and isolation | Mixed languages, senses, translations, four states and caller mutation during validation | Passed |
| Strict envelope and record validation | Wrong versions, unknown fields, incompatible scheduler, invalid records with independently recomputed checksums | Passed |
| One-to-one pairs and duplicate detection | Duplicate IDs, identities, missing, orphaned and mismatched records | Passed |
| No automatic schedule changes | Last valid TD-01 state plus stored interval boundary and existing characterization | Passed |
| Failure classification and bounded traversal | Invalid types, cycles, accessors, prototypes, depth, collection and string limits, unavailable Web Crypto | Passed |
| Synthetic scale | Four tiers through 10,000 pairs, diagnostic only | Completed |
| Full offline regression | See [verification](milestone-19.1.md#verification) | Passed |

## Static inspection

- Confirmed against the v2 migration and transaction logic that both stores use the same id. Reviewed actual snapshot fields, scheduler metadata and indexes.
- No new database call, scheduler calculation, file handling, network operation, permission, dependency, settings field, tab or interface in the contract. No release, storage or scheduler changes.
- The [format specification](backup-format-v1.md) separates compatibility, checksum, semantics and privacy. Earlier manual outcomes and the [19 pending M18 checks](milestone-18.5-acceptance.md) are unchanged.

## Future manual work

No M19.1 user interface exists. Browser file handling is outside this submilestone. Carry these forward after later implementation to V1 after M21. Leave unavailable scenarios pending. Use isolated synthetic records for destructive or failure scenarios. Never include private backups or personal values in reports.

| ID | Future owner check | Status |
| --- | --- | --- |
| B01 | Check locally initiated export of an empty dataset and multilingual snapshots. Inspect consent and readable-plaintext warnings. | Deferred |
| B02 | Confirm usable file creation and independent reopening in compatible installations. Verify offline operation and cancellation. | Deferred |
| B03 | Check invalid, oversized, incompatible, duplicate-key, corrupted and correctly rehashed inconsistent input. No database changes during inspection. | Deferred |
| B04 | Compare snapshots, UUIDs and scheduling including future reviews after recovery and restart. Verify independence of installed packs. | Deferred |
| B05 | Check default safe merge, conflict reporting, complete replacement confirmation and independently usable safety backup, including empty replacement. | Deferred |
| B06 | Check interrupted recovery, concurrent changes and stale submissions across restoration using isolated fixtures. | Deferred |
| B07 | Check Options navigation, keyboard, screen reader, layout, zoom and performance at owner-chosen scale. | Deferred |

V1 owner __________   Date __________   Browser __________   Outstanding issues __________   Outcome __________
