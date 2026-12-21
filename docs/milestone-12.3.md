# M12.3 · Offline dictionary integration

**Accepted by the user before M12.4.** The user observed a real definition for coffee and misses for other words. Pilot coverage may explain those misses, but other causes have not been excluded. Completing the [54 checks](milestone-12.3-acceptance.md) was waived. Earlier pending gates below are historical. No unperformed checks are counted as passes.

[Pack generation and format](../scripts/dictionaries/README.md) · [Original word audit](milestone-12.1.md#linguistic-audit).

## Using the extension

Build and load the appropriate unpacked directory below. Open extension Details → Extension options, choose a trusted .dict, click Install or replace and wait for Installed. Source details shows the manifest including attribution, provenance, versioned hashes and transformations. Remove deletes the selected language. Use the same profile and extension ID after restart. Load a Secondary track with reliable language metadata, enable interactive subtitles and select one lower word. The bundled extension contains no dictionary entries. The standalone preview remains synthetic.

| Command | Output | Scope |
| --- | --- | --- |
| npm.cmd run build | .output/chrome-mv3 | loopback only |
| npm.cmd run build:edge | .output/edge-mv3 | loopback only |
| npm.cmd run build:edge:netflix | .output/netflix/edge-mv3 | authorized watch pages only |
| npm.cmd run build:preview | dist | development preview |

## Design decision

Use IndexedDB at the extension origin with a WXT options page for imports and a Manifest V3 worker for reads. [Chrome storage and cookies](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies) explains why content-script IndexedDB would belong to the visited website. [Extension storage](https://developer.chrome.com/docs/extensions/reference/api/storage) has a default 10 MB local allowance and remains for appearance and interaction preferences. The separate browser-managed IndexedDB quota varies with environment and free space. Neither unlimitedStorage nor new host access was added. Clearing storage, profile loss, eviction or uninstall can require reimport.

[WXT entrypoints](https://wxt.dev/guide/essentials/entrypoints) generate options_ui and background.service_worker. The [message listener](https://developer.chrome.com/docs/extensions/develop/concepts/messaging) registers synchronously and returns true for an asynchronous response. The [worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) permits shutdown after 30 seconds of inactivity. Reopening needs no replay, network, cached selection or session state. A disconnected port produces unavailable. Retry by selecting again.

- One management writer at a time across tabs via Web Locks. Each validated batch adds records with primary key [manifest digest, entry ID]. IndexedDB builds a multiEntry index from unique [digest, NFC spelling] pairs for each spelling and retained form. No indexes supplied by a file are trusted. Duplicate IDs abort a batch. A single transaction publishes the language pointer and deletes the old generation after all checks pass. A failed staging run is discarded. Reopening options sweeps abandoned versions under the same lock. Large final deletions could delay readers. The free-space estimate is a lower bound. Keep both versions plus index headroom available.
- A read transaction pins the active version throughout exact, reverse-form and one-hop same-POS link lookups. Generic fallback applies only to a region on a bare language, after exact matching. No case folding, deaccenting or sense ranking. Independent lexical records stay separate, including homographs. Unresolved links remain labeled. A known language with no pack, unknown metadata, unsupported language, miss, failure, loading, cancellation and unavailability are distinct. Unknown metadata disables segmentation before lookup. Other languages become supported by installing compatible packs.
- The top-frame sender ID and URL must match the built environment. Only a single word of up to 128 UTF-16 units and a canonical language tag accompany the operation. No raw subtitle document or arbitrary database operation crosses this interface. Each reply goes to its own caller. M12.2 cancels at the consumer and checks selection identity. Already issued bounded IDB reads may finish. Queries read at most 64 rows plus an overflow sentinel, with a linked-key guard and a 131,072-unit serialized candidate limit. Excess gives a failure instead of a misleading partial answer.
- The worker never writes selections or results. No result cache, dictionary fetch, history, telemetry or HTML evaluation. Vue interpolates text. Source URLs are displayed as inert manifest text. The fixed license link is user-activated. No acquired subtitle data enters the importer. Existing track swaps, playback invalidation, episode changes and player disposal remain in the overlay. Closing the panel never orders playback to resume.

## Earlier working-tree measurements (December 16)

The following tables preserve prior observations. See the December 20 verification below for the current build and expanded evaluation.

### Evidence for the storage choice

The comparison uses identical pilot files in a temporary extension profile. Option A reads individual records by multiEntry index. Option B stores deterministic JSONL blocks and a surface-to-block directory in a second extension IndexedDB, with a two-block FIFO cache. Thus both share origin, browser quota, cross-tab persistence capabilities, MV3 compatibility and sender boundary. Option B requires cross-block parsing, per-worker cache rebuilding, generation-aware invalidation and a separate directory. Its prototype measures raw surface retrieval only and lacks the production validation, rollback and messaging paths. No extra package or native runtime is needed for either.

| Surface reads, ms | First A / B | A median / P95 / max | B median / P95 / max |
| --- | ---: | ---: | ---: |
| Chrome | 1.5 / 9.9 | 1.7 / 4.1 / 12.2 | 0.9 / 8.9 / 18.8 |
| Edge | 1.7 / 12.5 | 1.8 / 4.1 / 6.7 | 1.2 / 10.4 / 22.4 |

First read n=1 per variant with open databases and empty shard cache, then n=150 cycling the same 30 words. Browser caches may be warm. B's median benefits from adjacent words in a block. A had consistently lower first-read and P95 costs, no application cache and a single derived index. B took 4,171 / 4,942 ms (Chrome / Edge) to import, versus 4,167 / 4,011 ms summed for A including validation and replacement activity. The browser reported incremental B usage of 3,068,803 / 1,140,965 bytes. Concurrent compaction after A updates makes the deltas noisy. Do not infer a compression ratio. B builds one language routing map in memory during this prototype. A only holds the manifest and one import batch plus browser internals. Standalone B restart, failure, retained memory and contention tests were not performed. A was selected for the installed tests below.

## Data and coverage

Local study of [English Wiktionary](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) via [Kaikki/Wiktextract](https://kaikki.org/dictionary/). See the [source review](milestone-12.1.md#provenance-and-license-decision), [Wikimedia terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content) and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve contributor links, licenses and modification notices when sharing eligible adaptations. Third-party and store review remains outstanding. The extractor license does not license dictionary prose. No software license changes.

The original 60 files contain 3,131,112 bytes. Added German, Spanish and English prefixes contained 8,387,081, 8,379,307 and 8,194,973 bytes. No full dump. A normalized duplicate check removed 11 German and five Spanish records, including repeated ir and ser. No invalid rows in these runs. Counts are entries, senses, explicit forward form links and retained reverse inflections. Generation is one traced run per pack, excluding gzip. Peak bytes are Python allocations from tracemalloc, excluding native memory, process baseline and disk cache.

| Pack | Entries / senses | Forward / reverse | Bytes / gzip | ms / peak bytes |
| --- | ---: | ---: | ---: | ---: |
| de | 25 / 83 | 11 / 329 | 61108 / 8663 | 509 / 1245678 |
| es | 31 / 121 | 15 / 1762 | 286287 / 20798 | 968 / 1453606 |
| en | 68 / 534 | 16 / 244 | 133031 / 24507 | 1015 / 2069710 |
| de-pilot | 1357 / 2371 | 514 / 14079 | 2398718 / 243552 | 8841 / 2264890 |
| es-pilot | 2240 / 3655 | 627 / 9200 | 2408681 / 299441 | 8154 / 2284958 |
| en-pilot | 259 / 1203 | 21 / 551 | 334784 / 62689 | 2881 / 5964586 |

Pilot SHA-256 in de, es, en order, including the original retrieval metadata

```
eab0df0ceb7827bbb93d4aa2e56e73fb734893f69a0f1bb1724a02c572ec020e
4bb519b1d55ece76b00fc508ff25679a2e8e053f16a309ac7051430dd70c4498
5a118451a250ce2b43b90dd5a594abdf1f800426c620b490339ec45728e285c2
```

All 30 selected M12.1 surfaces matched in each browser. The independent [everyday word lists](../scripts/dictionaries/coverage.py) use 30 other spellings per language. Counts overlap. Resolved and unresolved mean at least one explicit link with or without a lexical target. Grammar counts a recognized tag on the matching record, sense or matched form. Every hit had a lexical candidate and English gloss. Small-pack definition counts were 2, 7 and 2 respectively.

| Pilot | Exact | Reverse inflection | Resolved / unresolved | Defined | Multiple IDs | Grammar | Missing |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| de | 8 | 12 | 2 / 1 | 13 | 4 | 12 | 17 |
| es | 8 | 10 | 3 / 3 | 16 | 6 | 14 | 14 |
| en | 1 | 2 | 0 / 1 | 3 | 3 | 3 | 27 |

These are convenience samples, with export order bias and incomplete paradigms. Hits can include inappropriate homographs. English source rows with extensive outward translations leave little retained data. No claim of whole-language recall, precision, complete grammar, direct translation availability or representative full-scale performance.

## Installed verification

Windows, 8,241,958,912 bytes RAM, approximately 150 GB free disk, Node 24.5.0, Python 3.13.6, WXT 0.21.5. Headless Chrome 159.0.8154.60 and Edge 159.0.4402.55. Temporary unpacked profiles, external DNS blocked by browser rules, playback targets set offline through DevTools after loading the local fixture. The OS network adapter remained enabled. The harness uses the actual file input via DevTools and a generated WebM. It does not exercise the native chooser. Only synthetic track data. No Netflix session.

| ms, nearest rank median / P95 / max | n per browser | Chrome | Edge |
| --- | ---: | ---: | ---: |
| Original sample, first cycle | 30 | 4.1 / 8 / 15.7 | 5.2 / 11.5 / 20.8 |
| Pilot mixed | 90 | 7.6 / 12.8 / 15.9 | 7.8 / 13 / 19.8 |
| Repeated fui | 60 | 11.9 / 16.3 / 45.4 | 12.9 / 29 / 75 |
| Miss | 60 | 4.1 / 5.4 / 6.1 | 4.7 / 6.1 / 7.8 |
| Two tabs, 30 each | 60 | 7.4 / 10.1 / 12.3 | 8.3 / 10.7 / 12.9 |
| Click through rendered panel | 3 | 27 / 44.7 / 44.7 | 27.5 / 55.4 / 55.4 |
| First fui after process restart | 1 | 80 | 113.1 |

Message timings span the isolated content world through worker, IndexedDB, projection and reply. Rendering uses a DOM poll after click. Browser launch through worker target discovery on first launch / restart took 1,091 / 1,107 ms Chrome and 1,289 / 1,098 ms Edge, including launch and polling. Pure worker CPU startup was not isolated. The first post-restart query is additional. The repeat target of 20 ms is missed in the tail, particularly for multi-candidate fui. No selected-word cache was added. Edge cold exceeded 100 ms. An earlier concurrent build and browser run under heavy memory pressure timed out, with individual reads reaching 18.2 s. Final timings are separate runs. No guarantees under load.

| Import observations | Chrome | Edge |
| --- | ---: | ---: |
| Small de / es / en ms | 73 / 134 / 81 | 72 / 56 / 52 |
| Pilot de / es / en ms | 2192 / 1794 / 181 | 1707 / 2094 / 210 |
| Small combined origin usage bytes | 2649947 | 2649947 |
| Pilot IndexedDB estimate bytes | 13086425 | 10109916 |
| Options JS heap peak sampled / after forced GC bytes | 25129144 / 1497112 | 24951216 / 1497156 |

Import n=1 per pack per browser with polling overhead. Storage estimates include recent staging/deletions and browser compaction. Heap sampling excludes native storage and other processes. Both browsers rejected duplicates, unsupported schema, malformed lexical content, a failed final hash and a simulated insufficient quota estimate. A management page was closed after first-batch progress, options reopened, the previous dictionary queried and a subsequent install completed. Physical disk exhaustion and eviction were not induced. Both browsers returned distinct simultaneous results, handled NFC, case, accents, regional fallback, missing and unsupported states, rendered gegangen, fui and saw without an upper track, paused playing video, then recovered ir and ser after process restart. Chrome uses the development loadUnpacked command again with the same directory and profile. No reimport.

## Reproduction and gates

Start with [the pack instructions](../scripts/dictionaries/README.md). From the repository root run the following sequentially. Browser tests require Windows browser locations in browser.mjs and ffmpeg on PATH. They print disposable profile paths under the system temp directory. Files in work/ include negative fixtures. Keep the browser profiles and generated files out of version control.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
node scripts/dictionaries/browser.mjs --compare
node scripts/dictionaries/browser.mjs --chrome --compare
```

The earlier report recorded that the clean baseline on master at b1eb73f included the M12.2 documentation. Fresh baseline passed 132 tests across 14 files, 3 Python and 5 isolated TypeScript tests, 60 source checks, typecheck and all builds. The M12.2 user-reported 44 passes do not cover M12.3. The generated manifests retain storage only and original host restrictions, DevTools and catalog separation. Installed JavaScript was scanned for synthetic provider markers. No package changes.

The earlier verification passed 136/136 Vitest tests across 15 files, 5/5 Python tests, 5/5 isolated TypeScript tests, 60/60 source checks, strict isolated tsc, project typecheck, all four builds and git diff --check. The added Vitest cases cover sender and payload validation, cancellation and invalidated contexts, and inert rendering of markup. Browser assertions run separately. No live service verification was attempted.

Outstanding gates include [manual acceptance](milestone-12.3-acceptance.md), larger representative language data, longer worker cycling, storage pressure, synchronization under import load and redistribution review. M9 and M11 remain deferred. M12.4 visual work has not started.


## December 20 verification

The actual checkout began on master at b1eb73f, four ahead of origin/master. Six tracked edits and sixteen untracked files already supplied most of M12.3, including this document. The starting suite passed 136/136 in 15 files and 5 Python tests, including four Vitest and two Python cases beyond M12.2. After changes, 137/137 in 15 files passed. Both runs passed 5 isolated Node tests, 60 pinned hashes, strict isolated TypeScript, project typecheck and all four builds. Use UTF-8 to decode sources.json on Windows. All installed builds contained dictionary.lookup and no detected synthetic definitions or pack files. Permissions remain storage only. Loopback catalog resources stay out of the watch-only experiment.

New behavior includes validation against a single ICU word segment, inspectable candidate article URLs, reaping stale generations before retry even from an already open manager and a language-specific Web Lock indicating first installation. A reader with an existing pack still uses it. The lock expires on tab teardown. Loading covers initialization. Schema upgrades must migrate via onupgradeneeded and close old connections on versionchange. DB v1 has no prior installed schema to migrate. Pack schema changes are rejected. The response bounds limit rendering but very dense entries can still be slow. Index traversal uses ID order, followed by source sense order, with no ranking.

### Rebuilt inputs and evaluation

No downloads. SHA-256 matched all six cached outputs byte for byte after regenerating into temporary directories via pack.generate. Prefixes have October 30 modification times and December 16 retrieval dates in 2026. See M12.1 for per-word page extraction dates. Raw byte counts include named files in each pilot. Gzip is the sum of locally compressed individual sources at level 9, excluding compression from timing. Keys count distinct NFC strings across headwords and retained forms. Timings are single Python runs with tracemalloc using the method above.

| Pack | Raw / gzip bytes | Distinct keys | ms / peak traced bytes |
|---|---:|---:|---:|
| de | 311168 / 45560 | 127 | 271 / 1240358 |
| es | 473213 / 58053 | 1061 | 407 / 1444256 |
| en | 2346731 / 388108 | 124 | 443 / 2070001 |
| de-pilot | 8698249 / 927985 | 4484 | 1800 / 2242821 |
| es-pilot | 8852520 / 1043866 | 8001 | 1469 / 2265452 |
| en-pilot | 10541704 / 1428034 | 448 | 649 / 5963125 |

Added eight independent controls per language after pack acquisition, including capitalization, accents, uncommon words and deliberate misses. Run python coverage.py in scripts/dictionaries. Each denominator is 38. Exact includes form entries. Reverse counts inflection matches. Combined includes alternative spellings and unresolved links. Defined requires a nonempty gloss on a lexical candidate. Multiple counts distinct lexical IDs, including homographs. Categories overlap.

| Pilot | Exact | Reverse | Combined | Defined | Multiple | Missing |
|---|---:|---:|---:|---:|---:|---:|
| German | 8 | 13 | 15 | 15 (39%) | 5 | 23 |
| Spanish | 9 | 11 | 18 | 17 (45%) | 6 | 20 |
| English | 1 | 3 | 4 | 4 (11%) | 3 | 34 |

The small packs gave 2, 7 and 3 defined hits. German alternatives can add hits outside inflection coverage. Spanish had one hit without a resolved gloss. English has few keys despite the largest input. The invented zzz controls miss and uninstalled French is separately tested as unsupported. These counts measure availability, without human correctness scoring. An exact-first lowercase retry could improve sentence-initial recall, but the worker has no sentence context and could conflate German nouns, proper names and other readings. Only source-indexed variants are used. The small German pack matches Bank and misses bank.

### December 20 browser results

Windows on the M12.1 test machine (i5-12450H, approximately 8 GB RAM). Run the two --compare commands above sequentially. Chrome 159.0.8154.108 and Edge 159.0.4402.72 passed with the unmodified production outputs. Uses the earlier offline procedure. DevTools monitored both playback tabs and the attached worker during installation and lookup, with zero external HTTP(S) requests observed. The monitor detaches on process exit. Both browsers recovered after process restart and a separate explicit ServiceWorker.stopAllWorkers with target disappearance checked before lookup. Each returned ir and ser. The first-install state test holds the same Web Lock synthetically. Real updates exercise the file input. The harness also rejects a rehashed manifest missing credit. These runs cover local fixtures only.

All values in milliseconds, nearest-rank median / P95 / maximum except single observations. Random samples use the same seeded sequence over the 30 controls with replacement and a cleared shard cache. First surface measurements use open handles.

| Measurement | n | Chrome | Edge |
|---|---:|---:|---:|
| First indexed / shard | 1 each | 0.4 / 2.7 | 0.6 / 4.1 |
| Indexed cyclic | 150 | 0.4 / 1 / 4.7 | 0.4 / 1.1 / 5.8 |
| Shard cyclic | 150 | 0.2 / 2 / 4.1 | 0.2 / 3 / 6.3 |
| Indexed random | 150 | 0.3 / 1 / 3.4 | 0.4 / 1.4 / 4.5 |
| Shard random | 150 | 0.4 / 2.6 / 6.1 | 0.4 / 4.5 / 9.8 |
| Small pack controls | 30 | 1.7 / 3.7 / 3.8 | 2.3 / 5 / 7.2 |
| Pilot mixed | 90 | 2.1 / 3.8 / 6.8 | 2.5 / 4.6 / 7.2 |
| Repeated fui | 60 | 3.8 / 6 / 9.6 | 3.3 / 4.9 / 13.8 |
| Miss | 60 | 1 / 1.8 / 2.2 | 0.8 / 1.8 / 2.1 |
| Two tabs | 60 | 1.9 / 3.2 / 3.6 | 1.7 / 2.3 / 2.7 |
| Click to populated DOM | 3 | 11.2 / 18.4 / 18.4 | 16.8 / 31.9 / 31.9 |
| Reply to populated DOM | 3 | 5.6 / 12.9 / 12.9 | 6.3 / 17.4 / 17.4 |
| First lookup after browser restart | 1 | 42.6 | 34 |
| First lookup after worker stop | 1 | 75.1 | 73.7 |

Polling includes scheduling and excludes compositor paint. IndexedDB again has lower first and random tail latencies. Shards have the faster cyclic median. Import times for de/es/en were 37/37/34 and 30/49/31 ms for small packs, 290/316/60 and 308/433/67 ms for pilots (Chrome then Edge). Shards took 878 and 938 ms combined and added an estimated 1,147,296 and 3,022,547 bytes, subject to compaction. IndexedDB pilot usage was 10,813,280 and 11,225,120 bytes. Options JS sampled peak was 25,120,688 and 25,126,448 bytes, retained 1,506,440 and 1,506,520 after GC. Restarted worker retained 437,324 and 440,936 bytes after one lookup and GC. No full-process peak measurement.

For stage attribution run `node scripts/dictionaries/browser.mjs --chrome --timing`. A temporary extension copy instruments serial worker responses. Concurrent counters are excluded. The separate Chrome run recorded 90 mixed requests at 13.3 / 26.6 / 52.3 ms. IndexedDB request through success including result access took 6.2 / 14.7 / 41.3, remaining listener processing 1.1 / 4.4 / 7, and residual messaging including scheduling and serialization 5.1 / 11.4 / 35.9. Quantiles are independent. Cold after process restart took 352.1 ms including database opening 256, reads 38.3, processing 52 and transport 5.8. Repeated fui reached 16.7 / 36.2 / 72.2 ms. Instrumentation and system load affect results. Both warm targets held in the final uninstrumented runs. Repeated lookups have no explicit result cache and can exceed 20 ms under load.

The publisher continues to list deprecated [German](https://kaikki.org/dictionary/German/), [Spanish](https://kaikki.org/dictionary/Spanish/) and [English](https://kaikki.org/dictionary/English/) exports. A live URL does not guarantee replay of pinned data. Do not substitute newer input without provenance review. The local pilots do not establish production distribution rights or performance at full scale. All 54 manual checks remain pending.
