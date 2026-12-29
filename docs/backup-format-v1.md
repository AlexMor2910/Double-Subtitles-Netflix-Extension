# LinguaScope personal learning backup · version 1

This is the authoritative v1 data contract. Only vocabulary snapshots and their persisted FSRS state belong here. The file is local, manually initiated, uncompressed and **readable plaintext**. Treat the entire file as private. No dictionary packs, indexes, subtitle or acquisition data, viewing history, session statistics, dashboard preferences, appearance, widget position, authentication data, identifiers of a device, browser profile, account or installation, or analytics.

## Complete synthetic example

Every key shown is required. A scheduled review also requires memory as described below. Formatting here is for reading. Reproduce with createBackup(await mixed(1), createdAt) using tests/backupFixtures.ts. tests/backupFormat.test.ts parses this example and compares its digest and content.

```json
{
  "format": "linguascope-backup",
  "formatVersion": 1,
  "createdAt": "2026-12-27T18:00:00.000Z",
  "compatibility": {
    "databaseVersion": 2,
    "vocabularySchemaVersion": 1,
    "reviewSchemaVersion": 1,
    "scheduler": {
      "algorithm": "FSRS-6",
      "library": "ts-fsrs",
      "version": "5.4.2",
      "configuration": "FSRS-6.0/ts-fsrs@5.4.2/defaults-v1"
    }
  },
  "payload": {
    "entries": [
      {
        "schema": 1,
        "id": "a0000000-0000-4000-8000-000000000000",
        "identity": "29289c24d03e8773b0246add08169d11f34f16d99b9c61da5b5ab8db9282926f",
        "language": "de",
        "version": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        "encountered": "Ähre",
        "created": 1795716000000,
        "updated": 1795716000000,
        "lemma": "Ähre",
        "pos": "noun",
        "source": "https://en.wiktionary.org/wiki/Ähre",
        "senses": [
          {
            "tags": [],
            "definitions": [
              "Example 0"
            ],
            "translations": []
          }
        ],
        "tags": [],
        "analyses": [],
        "translations": [],
        "attribution": "English Wiktionary contributors via Kaikki/Wiktextract",
        "license": "https://creativecommons.org/licenses/by-sa/4.0/"
      }
    ],
    "reviews": [
      {
        "schema": 1,
        "id": "a0000000-0000-4000-8000-000000000000",
        "language": "de",
        "revision": 0,
        "bucket": 2,
        "at": 1795716000000,
        "scheduler": "FSRS-6.0/ts-fsrs@5.4.2/defaults-v1"
      }
    ]
  },
  "integrity": {
    "algorithm": "SHA-256",
    "digest": "20df27a35e704ee96323d7ea139d94a365da1440d4caf23464ad68c5c4f8e835"
  }
}
```

## Envelope and compatibility

The owner authorized a physical IndexedDB v3 upgrade for local coordination in M19.4. The portable database schema remains **2** for entries and reviews. This field is independent of the physical open version. Reject a file declaring databaseVersion 3. The local recoveryMeta store and its instance, generation and change values are excluded from payloads, summaries and digest scope. Never import, reset or derive them from an artifact. Existing v1 files and digest vectors remain valid without conversion.

| Field | Accepted value | Other values |
| --- | --- | --- |
| format | linguascope-backup | Reject as format |
| formatVersion | Number 1 | Reject as version |
| createdAt | UTC YYYY-MM-DDTHH:mm:ss.sssZ, four-digit year, round trips exactly through Date.toISOString | Reject as metadata |
| compatibility.databaseVersion | 2 | Reject as schema |
| compatibility.vocabularySchemaVersion and every entry.schema | 1 | Reject as schema |
| compatibility.reviewSchemaVersion and every review.schema | 1 | Reject as schema |
| compatibility.scheduler.algorithm, library, version | FSRS-6, ts-fsrs, 5.4.2 respectively | Reject as scheduler |
| compatibility.scheduler.configuration and every review.scheduler | FSRS-6.0/ts-fsrs@5.4.2/defaults-v1 | Reject as scheduler |
| payload.entries, payload.reviews | Arrays of the records below | Reject as payload or record error |
| integrity.algorithm | SHA-256 | Reject as integrity |
| integrity.digest | Exactly 64 lowercase hexadecimal characters | Reject as integrity |

The additional configuration field binds the existing persisted scheduler identifier to 90% retention, the pinned 21 default weights, learning at 1 and 10 minutes, relearning at 10 minutes, maximum 36,500 days, fuzzing off and no personalization. This is an identifier, never a set of instructions to configure the application. Changes require explicit compatibility review. Backup version, database version, both row schemas and scheduler versions are independent. No extension release version is needed. The creation time is informational for chronology, protected for integrity and allowed to be ahead of the local clock. Reject unknown versions until a separately tested reader or migration exists. Never infer version compatibility or upgrade records during validation.

## Records

All objects have closed key sets at every depth. No extension fields. Record times are unchanged UTC epoch milliseconds represented as numbers. Neither type has an inferred event history.

### entries

- schema, id (UUID v4), identity and version (each 64 lowercase hex digits for lexical identity and source pack version respectively), language (de, es or en), lemma, encountered, pos, source, attribution, license, created, updated, tags, analyses, senses and translations. The source starts with https://en.wiktionary.org/wiki/ and is handled only as text. Entry text fields must be nonblank. Encountered spelling has at most 128 UTF-16 units, without whitespace or control characters. Creation and update must be equal safe integers, as in validateSaved. The contract does not add an eligibility or wall-clock test.
- tags and analyses are arrays of nonblank strings. Every sense contains exactly definitions (array of nonblank strings), tags (same string-array rule) and translations. At least one sense must have a definition. Every translation at either level contains word (nonblank), tags and sense (string or null). The snapshot writer always materializes analyses and translations, even when absent in source candidates. Empty arrays are valid. Missing persisted arrays are invalid.
- Verify identity with vocabulary.lexicalIdentity on the saved fields. It hashes JSON of language, NFC lemma, POS, sorted NFC tags and sorted sense keys. Each sense key encodes sorted NFC definitions and tags. This computation preserves case and accent distinctions. Encountered inflections, pack version, order and translation text do not determine identity. Preserve original strings and ordering in the actual backup. No installed pack is required.

### reviews

- schema, scheduler, id and language as above. revision is a nonnegative safe integer. at is a nonnegative safe integer up to 8640000000000000. bucket and at are persisted index values. Preserve them.
- New records have revision 0, bucket 2 and at equal to the associated entry creation time. Omit memory entirely. Explicit null and undefined are invalid.
- Scheduled records have positive revision, due time at and required memory. It contains exactly state (1 Learning, 2 Review or 3 Relearning), stability (positive finite), difficulty (finite 1 through 10), elapsed_days, scheduled_days, learning_steps, reps, lapses and last_review. Counters are nonnegative safe integers. reps equals revision and lapses cannot exceed reps. last_review is an epoch timestamp in the same range as at and strictly earlier. Review has bucket 1 and 1–36500 scheduled days. Learning and Relearning have bucket 0 and zero scheduled days. learning_steps is at most 1 for Learning and zero otherwise.
- Use review.checked for the authoritative constraints. Preserve valid future-due and extreme states even when a later preview may fail under TD-01. Never compute the next schedule or derive a replacement time.

### Pairing

UUIDs are exact stored strings, matching IndexedDB key comparisons. Require one unique id per collection and one unique lexical identity per entries array. Require identical id sets and matching language for each pair. Both arrays may be empty. A missing or orphaned row, conflicting derived index or duplicate is an error. No UUID remapping, deduplication or reconstruction. An empty backup carries no authorization to erase records.

## Canonical bytes and integrity

Use backupJSON.canonicalJSON. The supported JSON model uses ordinary own enumerable string-keyed data properties, dense arrays, strings, finite ECMAScript numbers, booleans and null. Only values permitted at each schema position are valid. Preserve null translation senses and optional memory omission. Reject unsupported instances including Dates, accessors, hidden or symbol properties, non-finite numbers, BigInt, functions, symbols, undefined, sparse arrays, cycles and prototype-related keys. Input is inert data, not executable JavaScript or proxy objects.

1. During construction sort detached entries and reviews independently by ascending id using UTF-16 code-unit comparison. Verification preserves the received order. A different order needs a different digest. No other arrays are sorted.
2. Sort each object's names by ascending UTF-16 code units, including numeric-looking names. Write quoted names and strings with ECMAScript JSON.stringify escaping. Use compact JSON punctuation without whitespace. Emit finite numbers using ECMAScript JSON.stringify except negative zero is written as -0 for exact round trips. Emit true, false and null literally. No Unicode normalization. This is an application-specific contract.
3. For hashing omit only the digest member from integrity. Keep integrity.algorithm and every other field, including all compatibility information. Encode the canonical text with UTF-8 TextEncoder, without a BOM. Hash with Web Crypto SHA-256 and render two lowercase hexadecimal digits per byte. Serialize the final envelope with canonicalJSON, including the digest.
4. Validate bounded data, exact envelope and compatibility first. Compare the digest, then check record shapes and values, relationships and recomputed lexical identities. Only validateBackup returns fully validated imported data. verifyIntegrity alone can accept a correctly hashed invalid record. Neither operation repairs input.

An unkeyed hash detects accidental corruption of protected content. Anyone able to change the data can also recompute it. No signature, authenticity, encryption or confidentiality is provided. Never execute text or follow embedded URLs.

## Resource limits and errors

- Maximum canonical envelope size including digest is 64 MiB (67108864 UTF-8 bytes). The [inspection boundary](milestone-19.3.md) independently rejects larger raw files before reading, including whitespace. Maximum 65536 records per collection and 65536 elements per nested array. Maximum depth 10 (root 0), 4000000 visited JSON values including containers, 32 keys per object, 140000 UTF-16 units per string and the existing 140000-unit JSON.stringify limit for each entire vocabulary row. See [measurement rationale](milestone-19.1.md). Limits are independent, and the first one reached applies.
- Canonicalization charges compact code units during traversal, checks UTF-8 when needed, bounds recursion and rejects oversize arrays before traversal. The original object, key lists, serialized text, detached parsed copy, maps and UTF-8 buffers may coexist. These limits do not bound allocations that occurred before the call. M19.3 requires strict UTF-8 without a leading BOM and checks nesting, duplicate decoded names and numeric tokens before information is discarded. Whitespace changes alone do not affect the digest. Standard JSON.parse alone cannot detect duplicate names or recover original numeric tokens.
- Fail fast with one BackupError carrying code and optionally a zero-based record index. No personal values or raw underlying errors. format, version, metadata, schema, scheduler and payload classify incompatible or malformed envelope sections. entry and review classify record failures. duplicate-entry, duplicate-review, duplicate-identity, orphan, missing-review and association classify relationships. integrity means malformed digest or algorithm, mismatch means protected content differs, value means unsupported representation and limit means a traversal or size budget was exceeded. crypto-unavailable means operational failure, including an unavailable or failing digest provider. It does not diagnose corruption.
