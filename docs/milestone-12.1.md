# Milestone 12.1 — Dictionary feasibility

**Decision: proceed to design review with English-edition Wiktextract as the primary source.** A small offline research implementation works. Display English glosses first. Structured direct English translations were absent from this sample. Treat production pack release, full-language capacity and MV3 latency as open gates.

The study was conducted December 15, 2026 in Mexico City (December 16 UTC for the file downloads). This is a developer experiment. It adds no extension entrypoint or user feature. No playback material was collected. The 28 earlier manual passes belong to Milestone 10 only.

## Scope and integration boundary

The existing `SubtitleProvider` discovers and loads tracks. `AvailableSubtitleTrack.languageCode` supplies selected provider metadata through `useLocalSubtitleTracks`. Manual files get the root language from `TTMLParser`, defaulting to `und`. The overlay iterates primary then secondary, suppressing empty cues. In a future integration, bind the dictionary to **slot 1 (zero-based)**, even when it is the only visible line. Never infer the slot from DOM order. Read the loaded lower track's language again after swaps. Ignore the upper track, player audio, page locale and title. Leave upper text inert.

A separate provider takes only one original word and source tag, with target fixed to English. Return original words, inflected spellings and lemmas plus English data and qualified grammatical labels. No automatic translation, contextual selection, phrases, audio, vocabulary state or online fallback. The caller should abort and discard stale results when selection, cue, content epoch or overlay lifetime changes. Stay inside the current closed shadow host. Preserve the existing playback and acquisition lifecycles. `linguaScopeAppearance` is versioned, validated, debounced extension-local UI state and should never contain dictionary data.

## Source review

Official pages reviewed for this study on December 15 local time. Dataset sizes are publisher figures for the versions observed, except the measured sample below. Live URLs can change.

| Source | Evidence, coverage and limitations | Decision |
| --- | --- | --- |
| [Kaikki English edition](https://kaikki.org/dictionary/) · [raw download index](https://kaikki.org/dictionary/rawdata.html) | English glosses for hundreds of languages. Usually refreshed at least weekly. October 1 dump listed at 24.8 GB JSONL or 2.9 GB gzip for all languages. The [German](https://kaikki.org/dictionary/German/), [Spanish](https://kaikki.org/dictionary/Spanish/) and [English](https://kaikki.org/dictionary/English/) postprocessed website exports listed 1.0, 1.0 and 3.2 GB respectively, deprecated. These are different products. No comparable per-language compressed figure verified. | Use raw **enwiktionary** records. The German edition would change the gloss language. Do not depend on the deprecated exports. |
| [Wiktextract](https://github.com/tatuylonen/wiktextract) | Extractor used by Kaikki, not an independent linguistic authority. Running it on a pinned English dump gives control over versioning, at higher CPU, disk, template and maintenance cost. Same source gaps and license. Output size depends on flags. | Prefer published raw records for now. Re-extract only when reproducibility or missing fields justify it. |
| [English Wiktionary](https://en.wiktionary.org/wiki/Wiktionary:Main_Page) | Editable, multilingual source with definitions, forms, usage labels and contributor histories. Community updates and variable templates. Live HTML or wiki markup requires more parsing and is unsuitable for offline requests. | Attribution and human review. |
| [FreeDict](https://freedict.org/) · [catalog](https://freedict.org/downloads/) | Pair-specific TEI can supply explicit translations. The [Spanish-English 0.3.1 TEI](https://raw.githubusercontent.com/freedict/fd-dictionaries/master/spa-eng/spa-eng.tei) includes translation citations and GPL-2.0-or-later terms. Catalog lists 4,502 headwords. [German-English releases](https://download.freedict.org/dictionaries/deu-eng/) are distinct. No verified parity for gender, tense, clitics, region labels or paradigms across pairs. | Optional translation supplement only after per-pair licensing, sense matching and coverage review. Keep separate. |
| [Open English Wordnet](https://en-word.net/) · [2026 release](https://github.com/globalwordnet/english-wordnet/releases/tag/2026-edition) | English POS, definitions and semantic groupings, CC BY 4.0 with attribution. Release provides compressed XML and JSON among other formats. English only for this comparison, no DE/ES inflection path. | Possible English supplement. Does not solve cross-language coverage. |

The secondary sources were reviewed at catalog or schema level, without bulk downloads. Compressed and expanded sizes, regular refresh intervals, completeness and grammar coverage for those alternatives were not independently measured. No combined distribution is proposed. No recurring service is required for normal lookup.

### Provenance and license decision

[Exact URL, UTC retrieval date, HTTP Last-Modified and SHA-256 for every file](../scripts/dictionaries/sources.json). All 60 raw per-word files reported October 31, 2026 as their modification date. The corresponding [German](https://kaikki.org/dictionary/German/meaning/g/ge/gegangen.html), [Spanish](https://kaikki.org/dictionary/Spanish/meaning/f/fu/fui.html) and [English](https://kaikki.org/dictionary/English/meaning/s/sa/saw.html) pages identified the October 1, 2026 English Wiktionary dump, extraction October 30, and revisions `19f9a30` and `6f96ddf`. These are page-level build references, not article revision IDs. Hashes identify the actual inputs. Credit Tatu Ylonen, *Wiktextract: Wiktionary as Machine-Readable Structured Data*, LREC 2022, pp. 1317–1325, and Kaikki.org.

- [Kaikki's data notice](https://kaikki.org/dictionary/) points to the Wiktionary licenses. [Wiktionary copyright guidance](https://en.wiktionary.org/wiki/Wiktionary:Copyrights), the [English edition](https://en.wiktionary.org/wiki/Wiktionary:Main_Page) and [Wikimedia Terms §7](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content) support using the CC BY-SA 4.0 route for eligible text. GFDL is the alternative where dual licensing applies. The [extractor's MIT license](https://github.com/tatuylonen/wiktextract/blob/master/LICENSE) covers software, with exceptions including test material. It grants no blanket MIT rights to dictionary text.
- **Data notice.** The [normalized excerpt](../scripts/dictionaries/examples.json), derived dictionary data and adapted lexical material in this report credit English Wiktionary contributors via Kaikki/Wiktextract. They are offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). LinguaScope selected records, omitted fields, normalized keys, organized relationships and summarized glosses. No endorsement implied. [Article URLs](../scripts/dictionaries/examples.json) identify contributor histories. For report rows, use the original word and lemma at `https://en.wiktionary.org/wiki/<percent-encoded spelling>`. The generated entries supply those links. No software license changed.
- [Legal code §§2–4](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en) permits copying, adaptation and redistribution subject to conditions. Conservatively release adapted packs under the same license, retain notices including prior modifications and disclaimers, mark changes, provide the license and source URLs, and avoid additional restrictions or effective DRM on the data. Consider applicable database rights. Keep data and software independently identified, licensed and replaceable. Separation alone is not a legal determination about a combined distribution.
- Wikimedia permits article links as an attribution path. Retain a pack-wide notice **and** per-entry article/history mapping, including linked lemmas. Provide accessible offline credits and a way to inspect sources. A generic dataset credit alone may lose attribution. Pin page revisions where available. Check imported text, third-party requirements, images, quotations, examples and media separately. Those extra fields are excluded here. Before production distribution review exceptions, store terms and attribution delivery. This study does not clear every article for release. Only five short example records are included outside ignored local output.

## Data model and processing

[Python pipeline](../scripts/dictionaries/prepare.py) · [TypeScript provider and types](../scripts/dictionaries/lookup.ts) · [normalized examples](../scripts/dictionaries/examples.json)

The raw data has multiple rows for the same spelling and POS. Each row has `word`, `lang_code`, `pos`, optional `forms`, and nested `senses`. Sense `glosses` can be hierarchical or a morphology note. `form_of` and `alt_of` can occur on individual senses. `forms[].form` may be an inflection, alternative, construction, template marker or derived word. Translation lists are directional. Across the English sample 8,181 entry-level translation items point outward, none explicitly to English. Never invert them or treat example translations, links, `extra` or short glosses as a direct translation.

1. Stream UTF-8 JSONL by line. Verify sidecar SHA-256, filter by requested source language, validate retained fields and count malformed rows. Deduplicate canonical raw JSON by SHA-256. A truncated digest identifies an entry within a release. Reject repeated IDs in the loader. The pilot accumulates retained output and IDs in memory. Full builds need disk-backed sorting or staged tables and bounded line reads before allocation.
2. Schema v1 stores language, target, source map, license, attribution and entries. Each entry retains original spelling, NFC key, POS, source, article, tags, lexical flag, independent senses and paradigm forms. IDs are version-local. Sense offsets preserve sense boundaries. Store each gloss path together, relationship notes separately and English-coded translations at their actual level, with labels. No inferred translation or free-form explanation. Missing fields stay empty or null.
3. A surface index stores separate exact entry matches and tagged form evidence. Keep case, number, person, mood, gender and regional labels at the level asserted. A bundled first/third person tag set expresses alternatives, not a new grammatical person. Filter out template rows, multiword constructions, diminutives and other unsupported forms. This filter and the grammar-count vocabulary are conservative heuristics. Store alternative spellings separately. Resolve explicit links one hop to **all** same-POS lexical records at the target key. Return unresolved evidence too. Homographs remain candidates. No recursive cycle on `read`. No guarantee that each sense of a candidate applies.
4. [Unicode NFC](https://www.unicode.org/reports/tr15/) is used for lookup while preserving original strings. No global lowercase, accent removal, transliteration or ß-to-ss rewrite. `Bank` and `bank` can differ. Decomposed `año` matches, `ano` does not alias it. Source-listed `gehn` can match `gehen`. Explicitly test locale-aware sentence-initial fallback later as a labelled, lower-priority option. Strict matching can miss capitalization variants today.
5. [Intl.Locale](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale) parses region-only variants such as de-DE, es-MX and en-US to the installed generic language. Explicit scripts or variants are not silently stripped. Region fallback does not assert local usage. For expansion map [BCP 47 ranges](https://www.rfc-editor.org/rfc/rfc4647) through a reviewed manifest of supported tags, scripts, aliases and Wiktionary codes. Some identifiers are not interchangeable. Return unsupported for missing language support or non-English target, missing for unknown keys, found with possibly incomplete evidence otherwise. The caller must reject missing metadata and `und` before querying.
6. For production use separate compact tables for strings, entry IDs, sense offsets, form-to-entry postings and source references. Carry provenance and sense-specific evidence through results. The research provider returns references to its in-memory records. A future message response should send bounded summaries and fetch further senses by ID, without discarding ambiguity.

## Linguistic audit

All 30 inputs matched exact headword records as written, with NFC only. **No row had an explicit direct English translation.** The last column gives representative English gloss meanings, paraphrased from direct or linked entries, and limitations. Use `node query.ts <code> <word>` for all retained senses, tags, evidence and attribution. E/C counts exact source rows and distinct lexical candidate IDs after merging exact, relationship and paradigm evidence. An arrow means the source links a form to a retrieved lemma. A standalone POS indicates a lexical reading. No ranking or contextual inference.

### German

| Input | E/C | Evidence | English gloss examples and caveats |
| --- | ---: | --- | --- |
| gearbeitet | 1/1 | verb → arbeiten, past participle | Work or perform a task. No contextual subject. |
| gegangen | 1/1 | verb → gehen, past participle | Go, walk or leave. |
| ging | 1/1 | verb → gehen, preterite singular first or third | Go or walk. Person remains open. |
| Häusern | 2/2 | noun → Haus, dative plural, also proper name | Houses or buildings versus a municipality. Preserve capital and umlaut. |
| Äpfel | 1/1 | noun → Apfel, masculine plural | Apples. Separate nominative, genitive and accusative analyses. |
| möchte | 1/1 | verb → mögen, subjunctive II singular first or third | Liking or modal use. No inferred sentence translation. |
| besser | 2/3 | adjective → gut, adverb via gut paradigm, verb → bessern | Comparative of good or well. Improve as first singular present or singular imperative. |
| Schloss | 1/1 | neuter strong noun, three senses | Lock, firing mechanism or palace. No automatic choice. |
| Bank | 2/2 | two feminine noun records | Bench, workbench, collection or financial institution. Spelling alone cannot choose. |
| Straße | 1/1 | feminine noun | Street or road, also figurative uses. Keep ß. |
| aufstehen | 1/1 | strong irregular intransitive verb | Rise or get up. Raw paradigm includes separated forms such as steht auf and participle aufgestanden. No reconstruction across tokens. |

### Spanish

| Input | E/C | Evidence | English gloss examples and caveats |
| --- | ---: | --- | --- |
| tuvimos | 1/1 | verb → tener, first plural preterite indicative | Have or possess. |
| fui | 1/2 | verb → ir and ser, first singular preterite indicative | Go or be. Both links in distinct senses. |
| fueron | 1/2 | verb → ir and ser, third plural preterite indicative | Go or be. No context-based preference. |
| hablando | 1/1 | verb → hablar, gerund | Talk or speak. |
| mejores | 2/2 | plural adjective → mejor, both genders, also verb → mejorar | Better or best, or improve in second singular present subjunctive. No inferred direct link to bueno. |
| casas | 2/3 | feminine plural noun → casa, also verb → casar, second singular present indicative | Houses, marry or match. Another casar record means overturn. POS matching alone cannot select a homograph. |
| niños | 1/1 | masculine plural noun → niño | Child or boy. No inferred group composition. |
| comiéndolo | 1/1 | verb → comer, gerund with lo | Eat. Accusative masculine singular third-person object tags describe the clitic. Success is from a stored record, no general clitic splitter. |
| banco | 2/2 | masculine noun, also verb → bancar first singular present indicative | Financial institution, bench, pew or school of fish. Verb senses include support, with regional qualifiers such as Rioplatense. |
| año | 1/1 | masculine noun | Year. Preserve ñ. No accent-insensitive fallback. |

### English

| Input | E/C | Evidence | English gloss examples and caveats |
| --- | ---: | --- | --- |
| went | 2/3 | verb → go past, also nonstandard participle, archaic → wend, obsolete noun | Movement or path. Keep usage labels. |
| running | 5/5 | verb → run, present participle and gerund, adjective, adverb, noun and preposition | Moving at a run, the activity, consecutively or approximately. |
| children | 1/2 | plural noun → child and childer | Young person. Second target includes a regional noun. No frequency ranking. |
| better | 6/9 | adjective, adverb → well, noun, verbs, spelling variant → bettor | Superior, recovered or improve. The combined adjective target “good and well” is unresolved. Separate good and well paradigms independently attest better. |
| saw | 4/4 | verb → see past and nonstandard participle, independent verb and two noun records | Perceive, cut, cutting tool or old speech sense. |
| read | 3/2 | verb, same-spelling past and participle → read, noun | Interpret writing or a reading. Spelling cannot choose tense. |
| mice | 2/2 | plural noun → mouse, independent verb | Rodents or be distracted. Verb sense lacks detailed grammar. |
| bank | 7/7 | four noun and three verb records | Financial institution, riverside, row, deal with a bank or tilt in a turn. |
| working | 3/3 | verb → work, present participle and gerund, noun and adjective | Activity, operation or functioning. |

## Sample quality

The 60 requested and supporting headwords form a deliberately enriched convenience sample. Supporting lemmas were selected for inspection, including alternatives found during the scan. They are inputs to the downloader only. The matcher has no word rules. These are not corpus recall, typical hit rates or estimates of full dictionary coverage.

| Language | Files | Raw / retained | Lexical records | Lemma keys | Surface keys | Senses | Forward / reverse inflections | Explicit alternate forms in paradigms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| de | 18 | 25 / 25 | 17 | 12 | 127 | 83 | 11 / 329 | 14 |
| es | 22 | 31 / 31 | 19 | 14 | 1,061 | 121 | 15 / 1,762 | 13 |
| en | 20 | 68 / 68 | 56 | 19 | 124 | 534 | 16 / 244 | 70 |

A lexical record has an independent reading. Lemma keys count distinct NFC lexical spellings per language, merging POS and homographs for that count only. Surface keys combine headwords and retained forms. Senses include relation notes. Forward counts are sense-level form_of edges, reverse counts are distinct tagged paradigm rows per lexical entry. They overlap and must not be summed as unique linguistic facts. The rule-based paradigm filter needs further precision checks.

| Language | English definition | Direct English translation | POS | Grammatical evidence | Exact queries with a definition after resolution | Multiple candidate IDs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| de | 17/25 (68.0%) | 0/25 | 25/25 | 24/25 (96.0%) | 11/11 | 3/11 |
| es | 19/31 (61.3%) | 0/31 | 31/31 | 29/31 (93.5%) | 10/10 | 5/10 |
| en | 56/68 (82.4%) | 0/68 | 68/68 | 56/68 (82.4%) | 9/9 | 9/9 |
| Total | 92/124 (74.2%) | 0/124 (0%) | 124/124 (100%) | 109/124 (87.9%) | 30/30 | 17/30 (56.7%) |

First four columns use retained rows including form-only records. Definition means at least one non-relational English-edition gloss. Grammar means at least one tag in the documented code sets MORPH or GRAMMAR on the row, a sense or retained paradigm. It does not imply complete morphology. Zero rejected, filtered, duplicate or structurally incomplete records here. Incomplete means absent POS, absent senses or a sense with neither definition nor link. Unresolved links are a separate issue. One requested surface had an unresolved link (better). Additional out-of-sample targets include Pferdeapfel, childe, rin and cee. Candidate multiplicity excludes ambiguity between senses of one entry such as Schloss.

## Performance measurements

Local Windows 10.0.26300, i5-12450H, 8,241,958,912 bytes reported RAM, Python 3.13.6, Node 24.5.0. Measurements from one run after extension builds finished. All sizes in bytes. Input excludes HTTP metadata. gzip level 9, mtime zero. Output includes provenance. Each language had 21 sequential perf_counter trials reading cached local files, checking digests, processing, serializing and writing JSON. Compression excluded. One separate tracemalloc build measures peak tracked Python allocations, excluding interpreter baseline, native allocations and OS cache. The extra build must produce identical bytes. Nearest-rank p95.

| Language | Raw | JSON | gzip | Peak Python | Median / p95 / max ms |
| --- | ---: | ---: | ---: | ---: | --- |
| de | 311168 | 60021 | 7827 | 649198 | 85.41 / 116.16 / 135.56 |
| es | 473213 | 284885 | 19702 | 2728451 | 159.99 / 191.00 / 240.84 |
| en | 2346731 | 130223 | 22383 | 2778664 | 342.71 / 476.61 / 585.79 |

[Node benchmark](../scripts/dictionaries/bench.ts) uses performance.now around awaited calls. Each fresh index trial opens, parses, validates and indexes all three uncompressed JSON files, then queries a different requested surface. The combined measurement uses paired timings. This is cold **index** initialization in one process with potential filesystem/JIT caching, not cold OS, extension startup or browser storage. Warm runs cycle over the queries, repeat the first query, or miss a synthetic key. In-process index only, no result memoization, IPC, UI, disk I/O for warm calls or network. Approximate retained JS heap delta for one index was 1,692,912 bytes between explicit GC calls. This is noisy and excludes process overhead.

| Operation | Trials | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Open and index | 30 | 25.2454 | 41.4025 | 47.2840 |
| First lookup after open | 30 | 0.2381 | 1.7750 | 3.4514 |
| Open plus first | 30 | 25.4544 | 41.7292 | 49.0590 |
| Warm mixed | 10000 | 0.0301 | 0.0505 | 3.9230 |
| Warm repeated | 10000 | 0.0263 | 0.0314 | 5.5258 |
| Unknown key | 10000 | 0.0253 | 0.0326 | 9.1370 |

The sample is comfortably inside the provisional 20 ms warm and 100 ms ordinary targets in this run. During concurrent builds, opening alone reached 132.24 ms p95. Neither full-scale performance nor a dedicated result-cache target has been verified. Spanish paradigms dominate key count while English translations dominate discarded content. Do not scale by a constant bytes-per-word ratio.

## Storage and distribution decision

[Chromium's storage guidance](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies) places web storage used by content scripts at the **host page origin**. That includes IndexedDB. Never import packs there. Extension pages and the extension worker share the extension origin. IndexedDB and Cache Storage are worker-accessible. [chrome.storage.local](https://developer.chrome.com/docs/extensions/reference/api/storage) has a standard 10 MB quota and no suitable word index. Keep it for preferences. Existing storage permission is sufficient for existing functionality. This study requested no new permission.

| Option | Size, start and query | Operational trade-offs |
| --- | --- | --- |
| One bundled JSON per language | Package carries all data, parse and index the selected file on each cold start, fast warm map, high peak heap | Simplest offline pilot, release needed to update. Avoid large imports into Vue or per-tab copies. |
| Bundled JSON shards | Package still carries all shards, load small routing manifest then only matching bucket and lemma shards. Bounded LRU reduces repeated reads. | Good first browser baseline. Hash NFC keys or balance prefixes, keep form postings and entry IDs together where possible. More requests and cross-shard joins. Keep resources extension-private. |
| Extension IndexedDB | Optional packs keep initial install small. Disk includes serialized entries, indexes and staging space. Lazy open, asynchronous keyed reads, low steady heap. | **Preferred full-pack candidate** in Edge and Chrome. Requires importer, quota checks, versioning, upgrades and recovery. Store entries and postings by pack version, language and key. No blanket quota exemption. |
| Cache Storage + shards | Store compressed responses per version, pay decompression and shard parse on cold access. No intrinsic lexical index. | Useful immutable staging or alternative to record import. Avoid retaining raw and indexed copies indefinitely. |
| SQLite WASM + OPFS | Adds engine bytes, initialization and WASM memory. Prebuilt indexed file could reduce import and join cost. | Defer until measured need. [SQLite persistence](https://sqlite.org/wasm/doc/trunk/persistence.md) has worker and VFS constraints. Test dedicated worker availability and locking. [MV3 CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy) requires explicit WASM allowance under the restrictive default. Bundle all code. No CSP change here. |

### Proposed browser path, not implemented

- Use a [WXT background entrypoint](https://wxt.dev/guide/essentials/entrypoints) for a Manifest V3 worker. Register [message listeners](https://developer.chrome.com/docs/extensions/develop/concepts/messaging) synchronously. Validate extension sender, allowed top frame, operation and bounded string inputs. No arbitrary URLs, database keys or code. Accept only an opaque request token, word and language. Drop expired replies and bound response size. Return plain text and structured data, never markup.
- Share the active pack across tabs through extension-origin IndexedDB. Cache only bounded immutable shards in memory. [Worker termination](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) can occur after 30 seconds idle. Reopen lazily and handle concurrent requests with a shared open promise. Never rely on globals for durable progress. Check [Edge support](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support) and test both browsers.
- Prefer an extension-owned import page for an explicit local file install. Check storage estimates, free space for old and staged versions, schema, language, publisher signatures, hashes and expansion bounds. Reject unknown versions, malformed strings, oversized records and executable content. Chunk transactions, checkpoint, switch the active manifest atomically, keep readers pinned, clean up after successful switch and support removal. Survive interrupted updates, quota denial or eviction with an explicit unavailable state. Never request unlimitedStorage by default.
- Future optional downloads need a separate permission, privacy, store and integrity review. No acquisition-host expansion. [Bundle code locally](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) and accept only validated inert pack data. Current network activity is limited to the standalone developer fetch script with fixed public examples. No selected-word service, analytics or lookup logs. CLI output is for these research examples only.

## Reproduction

Run in PowerShell from the repository root with the installed project dependencies, Python 3.13 and Node 24.5 or equivalent versions supporting direct TypeScript execution. No new libraries. Use npm ci only if setting up a fresh checkout. Developer download requests 60 named files totalling 3,131,112 raw bytes at this snapshot, capped at 5 MB per response. It skips existing files. The full multilingual dump is unnecessary.

```powershell
Set-Location scripts/dictionaries
$env:PYTHONUTF8 = '1'
python fetch.py
python prepare.py --runs 21 de es en
python snapshot.py
python -m unittest -v test_prepare
node --test verify.ts
../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts
node query.ts es-MX fui
node query.ts de-DE Häusern
node query.ts en saw
node query.ts es ano
node query.ts fr bank
node --expose-gc bench.ts
Set-Location ../..
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
```

After fetching, everything runs offline. [cases.json](../scripts/dictionaries/cases.json) specifies the Kaikki directory, queries and additional context spellings. For a new language add its directory and sample list there and pass the language code to prepare.py. The three-language tests and snapshot check intentionally target this study. Inputs are work/{code}/*.jsonl with adjacent .json sidecars. Outputs work/{code}.json, work/sources.json and work/examples.json are ignored. The latter is a structural excerpt with intentionally missing targets. The full generated sample packs support the tests. Keep cached inputs for exact reproduction. Retrieval dates change on fresh downloads. Identical inputs and metadata yield identical normalized bytes. The pinned hash check stops on source drift. Never silently update the reference manifest. Live per-word URLs may disappear or change. The named examples are not a bulk harvesting path.

## Decision gate and next steps

1. **English definitions:** useful in this bounded study including English-to-English. Not evidence of general vocabulary recall.
2. **Direct translation:** insufficient evidence for a translation-first experience. Label glosses accurately. An actual translation requirement would need supplemental data.
3. **Inflection:** productive with explicit sense and reverse paradigm evidence. No universal lemmatizer. Novel German compounds, separated prefixes, missing clitic combinations and irregular forms outside the pack can miss.
4. **Ambiguity:** preserve all candidates and usage qualifiers, including rare, historical and offensive labels. No sentence-based selection. Do not assume a raw combined target is a valid lemma.
5. **Licensing:** tractable for the attributed pilot. Full redistribution requires article exceptions, database and store review.
6. **Pack efficiency:** encouraging sample compression. Full indexed disk cost and update headroom remain unknown.
7. **Offline feasibility:** demonstrated in Node, plausible in Chromium, not browser-verified.
8. **Expansion:** the model is language-independent. Each language still needs code mapping, segmentation, script and morphology validation. Some will require specialized token boundaries or tag handling.
9. **Main risks:** biased samples, partial paradigms, wrong POS associations, sense overload, stale snapshots, attribution loss and startup or quota pressure.
10. **Proposed 12.2:** agree on the lower-slot single-word interaction contract, Unicode segmentation and offset tests, punctuation, apostrophes, hyphens, bidirectional text, keyboard accessibility, player event isolation, cancellation and missing/ambiguous result states. Define requirements for definition-first presentation and attribution. **Proposed 12.3:** build an isolated browser storage comparison with licensed single-language packs at increasing sizes. Compare shards vs IndexedDB on Chrome and Edge with the network disabled, including at least 30 worker restarts and 10,000 balanced hits, misses and repeated requests. Measure client-to-response median/p95/max, structured clone cost, import time, peak heap, disk amplification, contention across tabs, updates, interrupted transactions, rollback and eviction. Test 20/100 ms targets separately. Measure recall and false matches on independent licensed or synthetic examples before adoption. Neither stage was started.

## Verification and acceptance

Clean baseline on master, two commits ahead of origin. Before and after the research work, 91/91 Vitest tests across 12 files passed, along with TypeScript, both loopback builds, experimental Edge and preview. Generated manifests retained storage only, the original loopback or experimental watch matches and devtools.html, with no background worker. Three Python tests and five isolated Node tests passed. Separate strict TypeScript checking passed. The 60 source hashes matched. No new dependency, extension permission, production change or live playback test.

| Criteria | Verified outcome |
| --- | --- |
| M12.1-01 | Baseline and manifests inspected and verified. |
| M12.1-02–03 | Official references reviewed and 124 actual JSONL records processed. |
| M12.1-04 | License, attribution and remaining distribution questions documented. No production clearance claimed. |
| M12.1-05–07 | 11 German, 10 Spanish and 9 English surfaces evaluated individually. |
| M12.1-08–10 | Schema, reproducible Python preparation and isolated TypeScript provider exercised. |
| M12.1-11–12 | Inflection and ambiguity verified including fui, saw and unresolved evidence. |
| M12.1-13–16 | Sample statistics, alternative storage designs, local Node measurements and conditional architecture recommendation recorded. Browser performance remains open. |
| M12.1-17–18 | Regression pass, unchanged runtime, permissions and build separation verified. |
| M12.1-19–20 | Reproduction steps exercised locally, limitations and future decisions documented. |

**Status: research and proof of concept completed.** No approval for production distribution or performance is implied.
