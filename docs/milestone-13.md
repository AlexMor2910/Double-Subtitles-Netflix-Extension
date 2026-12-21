# M13 · Local vocabulary

**M13 accepted and completed by user decision.** Unreported manual results remain unverified. See the [quick start and 52 checks](milestone-13-acceptance.md). M12.5 was accepted at 3,000 targets per language. See the [accepted statistics and limitations](milestone-12.5.md). This report describes M13 historically. [M14](milestone-14.md) upgrades the personal database to version 2 while preserving version 1 lexical snapshots. M14 awaits user verification, M15 remains removed and M16 is pending.

## Saving and identity

Only the installed provider attaches actions to dictionary sections with English definitions and a part of speech. Selecting a lower subtitle word performs a lookup and checks saved status. Press **Save vocabulary** in one section to keep that interpretation and all its lexical senses. A multi-sense record is one item. Distinct dictionary records with different glosses or grammatical tags have separate controls. For example, saving ir from fui leaves ser available. The control moves from Checking to Save vocabulary, Saving and Saved. Status and write errors have separate retries. An aria-live status, visible focus and native buttons preserve keyboard use. Save leaves the existing nonmodal panel and playback state alone. No upper-track or synthetic preview action.

The source record ID is a digest of the extracted record excluding the source filename. It is deterministic for equivalent data but can change when a form table changes. The pack version is a manifest digest. Both locate or verify a result during a request. Neither is the personal ID.

Each explicit creation gets a random application UUID. A separate unique identity is SHA-256 of the JSON tuple of actual installed language, NFC lemma, part of speech, sorted lexical tags and sorted sense signatures. Each signature contains sorted NFC English definitions and sorted sense tags. Preserve case and accents. Ignore inflection tables, encountered spelling, order, translations, pack version and lookup-specific grammar. Thus gegangen, ging and geht for the same gehen record share one item. Duplicate saves return the original UUID, spelling, snapshot and dates unchanged. Removing and saving again creates a new UUID.

Changes to glosses or tags can yield a new identity. Records indistinguishable in the canonical fields, including differences confined to translations or form tables, share an identity. The packs provide no permanent cross-edition etymology IDs. Existing snapshots never silently change.

## Architecture and boundaries

The content provider sends a validated single-word lookup, the pack digest and the selected record digest with either vocabulary.status or vocabulary.save. The worker checks the extension ID, top frame, tab and build-specific URL, exact message shape, canonical locale, one segmented word up to 128 characters, optional initial-position flag and two 64-character hex digests. It resolves the current dictionary result again and checks the pack version and candidate before proceeding. The existing short version-aware memory cache is eligible. No supplied gloss or personal ID is accepted. The reply carries a saved boolean or failure. Content has no vocabulary list or deletion endpoint.

The status check reads one unique index key. Each control discards late responses on selection changes and unmount. Focus and subsequent lookups refresh state without polling. Two windows that stay visible without changing focus can temporarily show different state. Refocus or reopen the selection. Options reloads on focus and offers Refresh. The worker holds no authoritative vocabulary state. Interrupted client replies can be reconciled with a fresh status check.

The extension origin owns IndexedDB **personal-vocabulary**, version 1. Its **entries** store uses UUID key path id and unique index identity. Separate lifecycle from the dictionary database avoids changing existing stores or extending dictionary cleanup. Settings still use extension storage. Opening a short connection for each operation also works after a worker restart. Read-check-add occurs in one readwrite transaction serialized across connections. Only transaction completion confirms success. Removal validates and deletes the selected UUID after confirmation. An old options row cannot delete a newly recreated item. Existing dictionary installation, recovery, replacement and removal have no access path to this store.

### Snapshot schema 1

| Field | Meaning |
|---|---|
| schema, id, identity | Schema version, permanent creation UUID and lexical duplicate key |
| language, lemma, pos, encountered | Verified installed language, canonical spelling, part of speech and first explicitly selected form |
| senses, translations | English definitions, sense tags, explicit sense and entry translations |
| tags, analyses | Lexical grammar and available evidence for the selected form |
| source, attribution, license, version | English Wiktionary article, Kaikki/Wiktextract credit, CC BY-SA 4.0 URL and dictionary manifest digest |
| created, updated | Epoch milliseconds. Equal in this immutable version |

Only projected data is saved. No full form tables, cue text, documents, episode identifiers, playback times, viewing URLs, credentials, unsaved words, passive histories, telemetry or external synchronization. Local profile access still grants access to this data. Clearing extension data or uninstalling can lose it. Public redistribution clearance remains unresolved.

Version 1 initializes only a new database. Newer database versions fail closed. Unsupported or malformed rows surface an error without resetting the collection. On blocked or failed operations close other extension pages, check storage space and version, then refresh or retry. Refresh after a stale dictionary selection. Future migrations should increment the database version, migrate and validate records in the upgrade transaction, preserve UUIDs, handle identity collisions explicitly and abort on failure. A future review store can reference id and handle removal by that ID. No scheduling or review fields exist.

## Management and performance

Options loads snapshots locally, searches NFC case-insensitively by lemma or first spelling, filters by installed language code retained at save time and sorts by newest, oldest or alphabetical. It renders 50 entries initially and another 50 per Show more. Entry details expose the full snapshot contents relevant to the reader. The options page currently reads all rows on refresh, so cost grows with the total size of saved definitions. No collection is loaded into playback tabs.

Windows, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4. Run from PowerShell with `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/vocabulary.bench.ts`. One in-memory collection seeded incrementally with three language codes, single-sense synthetic snapshots and one analysis each. Median milliseconds over 11 repetitions per size. Save measures a prepared snapshot including validation and commit, excluding lexical hashing. Duplicate and find include a fresh connection. List includes cloning and validation. Search and filtering include date sort on loaded rows. Bytes are UTF-8 JSON estimates excluding database and index overhead.

|Entries|Save|Duplicate|Find|List|Search|Filter|Remove|JSON bytes|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|100|0.681|0.531|0.397|8.603|0.184|0.050|1.491|70,771|
|1,000|1.239|1.209|0.963|113.966|1.610|0.580|4.475|710,671|
|5,000|2.456|2.577|2.521|378.960|5.818|3.556|15.620|3,566,671|

List retrieval dominates this simulation. Larger real glosses can increase cost. These numbers do not measure browser disk, rendering, service-worker startup or messaging.

## Verification record

Baseline master four commits ahead, existing uncommitted work retained. First baseline run had 153 passes and one five-second overlay customization timeout. All five tests in that file passed on an isolated retry. Python 12 passed, TypeScript and all four builds passed.

Final automated results for the implementation include 167 passing Vitest tests across 21 files and 12 Python dictionary tests. Coverage includes simulated storage aborts, duplicates, concurrent saves, stale UI responses, unsupported schemas, no storage, removal errors, actual local German dictionary fixtures through simulated replacement and recovery, identity and management filters. The real-pack integration test requires the local de.dict and de-pilot.dict files and skips without them. No manual result is inferred.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
Push-Location scripts/dictionaries
python -B -m unittest discover
Pop-Location
```

All passed in final verification. Git reported line-ending warnings only. Static inspection confirmed storage only, no new host permissions, ordinary builds limited to loopback test pages, experimental Edge restricted to www.netflix.com/watch/*, and no raw packs or benchmark fixtures in the outputs. The synthetic dictionary marker appears only in the standalone preview. Browser restart, worker suspension, actual simultaneous tab behavior, native controls, accessibility, layout, fullscreen and playback remain pending user verification.
