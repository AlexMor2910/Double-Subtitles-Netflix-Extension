# M12.5 · Common vocabulary for offline subtitles

**Accepted and completed by user decision.** The MVP retains 3,000 target lemmas per language. Unreported manual checks remain unverified. These figures supersede the original measurements below and incorporate the [German correction](m12.5-german.md).

|Metric|German|Spanish|English|
|---|---:|---:|---:|
|Targets|3,000|3,000|3,000|
|Defined targets|2,822|2,790|2,993|
|Indexed spellings|26,818|111,656|18,474|
|Pack size|25.77 MB|60.03 MB|19.42 MB|

Accepted limitations include 395 combined gaps, incomplete morphology including irgendwelchen, out-of-vocabulary words, approximate ranks and unresolved public redistribution clearance.

## Historical implementation report

**PARTIAL.** Three locally generated packs have 8,573 directly defined target spellings out of 9,000 estimated lemma slots (95.26%). Of those, 8,569 returned their own definition through the installed Chrome worker. Four defined hyphenated headwords split during segmentation. On 136 independently authored conversational tokens, definitions increased from 50 with the pilots to 130 with the new packs. This is a small functional comparison. It cannot predict coverage on a particular film. User acceptance and redistribution review are outstanding.

## B · Baseline

Started on master b1eb73f, four commits ahead of origin/master, with ten modified tracked files and 29 untracked files. M12.3 and M12.4 were already present as working-tree changes, including the service worker, options, storage, popover, screenshots, tests and documents. Preserved that work. Verified 60 named input hashes and the three cached prefix pins. The original de/es/en packs were 61,108 / 286,287 / 133,031 bytes, pilots 2,398,718 / 2,408,681 / 334,784 bytes. The old 38-probe script found definitions in 2/7/3 and 15/17/4 respectively. Those controls are unrelated to the new conversational evaluation.

Pre-edit results were 150/150 tests in 16 files, Python 5/5, isolated Node 5/5, both TypeScript checks, Chrome, Edge, experimental Edge and preview builds and diff check passing. The standalone TypeScript invocation required explicit files and Node types. Historical [M12.3 measurements](milestone-12.3.md) include 10.81/11.23 MB pilot usage and 3.8/4.6 ms mixed P95 in Chrome/Edge. See I for same-session controls. [M12.4](milestone-12.4.md) is accepted. The earlier coffee-only observation is unresolved.

## C · Frequency data and ranking

| Candidate | Assessment |
|---|---|
| [FrequencyWords](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/README.md) | Selected. Comparable OPUS OpenSubtitles 2018 surface counts in all three languages. MIT for code, CC BY-SA 4.0 for content. Repository revision and individual files pinned. No new library. |
| [wordfreq](https://pypi.org/project/wordfreq/) | Multisource estimates including subtitles. Apache software, multiple upstream data notices and redistribution conditions. More inputs, indirect subtitle signal, still needs lemma conversion. |
| [UD German GSD](https://universaldependencies.org/treebanks/de_gsd/), [Spanish GSD](https://universaldependencies.org/treebanks/es_gsd/) and [English EWT](https://universaldependencies.org/treebanks/en_ewt/) | Direct annotated lemmas, versionable and CC BY-SA 4.0. Mixed news, wiki, review and web genres, with different distributions. Useful future comparison. |

Hermit Dave's revision 525f9b560de45753a5ea01069454e72e9aa541c6 supplies the first 50,000 surface entries per language (662,497 / 658,626 / 622,749 bytes). Count evidence below that cutoff is absent. Each line is a spelling and count. Normalize NFC and merge duplicates. Keep alphabets with internal apostrophes and hyphens, including contractions and written compounds. Omit spaces, pure numbers, punctuation, repeated-character runs of four or more, and records identified only as names, symbols, letters, affixes or abbreviations. Retain ordinary grammatical words. POS and sense counts do not add slots.

FrequencyWords loses case. Look for exact source readings, then an initial capital where no candidate exists. Keep the resulting lemma's own case and diacritics. Distinct German readings can still compete or be missed. Use lexical headwords, direct form_of evidence and tagged reverse paradigms. Follow relationship-only form chains with cycle detection and an eight-step guard. English negative fragments can borrow candidates from attested n't spellings. Treat the English token i as pronoun I when available. Ignore reverse English noun evidence of length ≤2 in ranking after a spurious plural i assigned the lemma wheelstanding rank 11 in a trial. These choices affect ranking only. They cannot decide a subtitle's meaning.

Divide a surface count equally over distinct candidates. Sum exact fractions and break ties by Unicode spelling. Keep unknown eligible spellings as provisional unresolved candidates. Freeze 3,000 slots before the definition audit. Do not backfill. Names lacking annotations, borrowed words, irregular spelling, subtitle artifacts, obscure homographs and lexicalized participles remain a source of noise. For example Spanish rank 2,999 is steven. This approximation does not certify 9,000 linguistically validated lemmas. No conversational fixture participates in selection.

## D · Acquisition and generation

On 2026-12-21 the publisher still listed deprecated [German](https://kaikki.org/dictionary/German/), [Spanish](https://kaikki.org/dictionary/Spanish/) and [English](https://kaikki.org/dictionary/English/) English-edition exports. The [raw page](https://kaikki.org/dictionary/rawdata.html) listed 24.8 GB or 2.9 GB gzip for all languages. That dump was never acquired. The language archives below have October 30 modification dates from the October 1, 2026 snapshot. The user approved the English file over 500 MB. While awaiting approval a [Simple English-only alternative](https://kaikki.org/simplewiktionary/) was trialed (December 19 export, 5,870,847 compressed, 41,955,325 expanded). Its preliminary combined sample reached 2,892 definitions and required a different paradigm interpretation. Final packs use only the English edition. Total new data inputs were about 744 MB, with no payment or credentials.

| Input | Gzip bytes | Stream bytes | Scan seconds | Final build seconds |
|---|---:|---:|---:|---:|
| [German](https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl.gz) | 99,294,210 | 1,095,258,648 | 91.68 | 36.60 |
| [Spanish](https://kaikki.org/dictionary/Spanish/kaikki.org-dictionary-Spanish.jsonl.gz) | 102,536,460 | 1,119,672,965 | 96.12 | 15.48 |
| [English](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz) | 534,186,395 | 3,431,211,190 | 238.44 | 76.63 |

One observation per stage and language, with variable host load. Python peak working set samples reached 192,114,688 bytes. Work directory snapshot 1,243,201,177 bytes including older fixtures. Exact transient peak was not instrumented. Gzip streams are read one row at a time. Keep compact rows whose spelling, paradigm or form_of target intersects the count list, plus English negative contractions. After ranking retain headwords, their forms, direct article links back to targets and other readings on those spellings within this shortlist. The existing extractor filters morphology tags, preserves grammatical evidence, definitions, explicit English translations and article URLs, and deduplicates by retained content. No generated conjugations, separable particle reconstruction, phrase lookup or model-generated definitions. The shortlist and one-hop expansion can miss uncommon article-only links. No claim of full paradigm coverage.

See [commands and pins](../scripts/dictionaries/README.md). frequency.json pins downloads. shortlist.json pins decompressed intermediate bytes. Identical rankings, reports and packs were regenerated in a separate temporary directory using those inputs. Rerun times were 82.03 / 17.50 / 24.08 seconds. No volatile pack timestamps. Keep cached archives because upstream URLs are mutable. Format and schema remain 1, including block and manifest checksums, a manifest-digest version, fixed source dates and an optional vocabulary summary. Older packs continue to install.

## E · Local packs

All paths below are under scripts/dictionaries/work. Forms are distinct indexed NFC spellings including headwords. Auxiliary counts include form-only records and lexical entries outside the target spelling set. The same target can have several lexical entries. Senses include relationship senses. Invalid rows at final packing were zero in every language.

| File | Target | Exact article | Resolved | Defined | Missing | Auxiliary | Records | Forms | Senses | Bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| de-top3000.dict | 3,000 | 2,793 | 2,790 | 2,790 | 210 | 22,731 | 26,049 | 29,726 | 48,025 | 28,568,575 |
| es-top3000.dict | 3,000 | 2,801 | 2,790 | 2,790 | 210 | 65,937 | 69,511 | 111,656 | 79,998 | 60,031,731 |
| en-top3000.dict | 3,000 | 2,997 | 2,993 | 2,993 | 7 | 17,153 | 24,584 | 18,474 | 62,804 | 19,416,496 |

| Language | Version prefix | Whole file SHA-256 |
|---|---|---|
| de | f355323f | c0b958fec080718e1c8ba13dd55f6d773d536b88dc42517fd56da02202a8600d |
| es | 545469ae | d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2 |
| en | a1a81cbc | 4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208 |

## F · Exhaustive coverage

| Language | 1–100 | 101–500 | 501–1,000 | 1,001–2,000 | 2,001–3,000 | Defined / 3,000 |
|---|---:|---:|---:|---:|---:|---:|
| de | 100 | 394 | 487 | 922 | 887 | 93.00% |
| es | 100 | 397 | 484 | 934 | 875 | 93.00% |
| en | 100 | 400 | 499 | 996 | 998 | 99.77% |

Exact means an article row, resolved means a lexical record on that key, defined requires at least one non-relational English-edition gloss. These are structural proxies. A redirect or translation alone earns no definition credit. Target spellings with multiple lexical records were 444 / 617 / 2,228. Those with at least one unresolved outgoing same-POS link were 60 / 100 / 516, including links to non-targets. This does not count unobserved missing inflections. See work/CODE-top3000.targets.json and the missing and incomplete arrays in work/CODE-top3000.report.json. German hey at 111 lacks a headword. Spanish tu at 190 is relationship-only. English omissions are mak, i-i, pari, proove, ohh, neighbor and somethin.

Chrome's separate 3,000 requests per language returned matching definitions for 2,790 / 2,790 / 2,989. Median/P95/max in ms were 1/1.6/13.6, 1.2/2.2/9.4 and 1/1.8/23.8. Existing ICU component splitting prevents single-token lookup of john-boy, i-i, pro-build, uh-huh, bye-bye and uh-oh. The last four are defined in the pack. No worker failure on the other target requests. Maximum direct index fanout was 14 / 11 / 20. The 64-record, linked-key and 131,072-character response protections remain. The sweep does not test every auxiliary form.

## G · Independent practical coverage

Authored dialogue in conversation.json is separate from the demo, morphology probes, legacy controls and deliberate zzzxqv misses. It is small and synthetic. No representative licensed held-out subtitle corpus was tested. Eligible tokens are letter-containing ICU words. Exclude punctuation and pure numbers. No proper names occur. Types are exact distinct segmented spellings. OOV compares manually annotated lemmas to the frozen targets. Stress checks require a definition for the intended target, including irregular forms, rather than accepting any match.

| Language and pack | Recognized tokens | Types | Tokens with definitions | In-target stress |
|---|---:|---:|---:|---:|
| de sample | 2/46 | 2/42 | 2/46 | 5/6 |
| de pilot | 24/46 | 20/42 | 24/46 | 5/6 |
| de expanded | 40/46 | 36/42 | 40/46 | 6/6 |
| es sample | 4/42 | 4/39 | 4/42 | 6/6 |
| es pilot | 24/42 | 21/39 | 23/42 | 6/6 |
| es expanded | 42/42 | 39/39 | 42/42 | 6/6 |
| en sample | 1/48 | 1/44 | 1/48 | 6/6 |
| en pilot | 3/48 | 3/44 | 3/48 | 6/6 |
| en expanded | 48/48 | 44/44 | 48/48 | 6/6 |

Chrome and Edge agreed. Expanded OOV by occurrence was 1/46 (Schule), 0/42 and 0/48. German Wo, Hast, Nein, Kannst and Mein missed under strict capitalization (5/46 normalization misses). No ordinary segmentation, installation or runtime errors were observed. Strict expected-lemma comparison also flags mis → mi versus annotated mío, three la versus el and It’s versus it. These produced definitions. Annotation and dictionary citation conventions differ. The stress sample overlaps earlier engineered validation vocabulary and should not be generalized.

## H · Linguistic review

Spot review of source glosses found English readings for German der, Haus, jung, gehen and Alien, Spanish el, año, niño, ir, ser, tener and estallar, and English the, coffee, see, saw, good, go and spill. Bank includes seating and finance. Fui exposes both ir and ser. Saw includes the cutting tool, cutting verb and see. Better includes good and well. German Häusern, Spanish comiéndolo and English children returned their intended base. Boundary probes included Alien, estallar and spill. Several common spellings also expose obscure readings. Source agreement and a successful request do not prove sense accuracy or ranking quality.

Exact NFC first. Only on a miss, try a straight apostrophe for U+2019 in these languages, then lowercase a single initial uppercase letter followed by lowercase letters/apostrophes in English or Spanish. No language guessing, case folding for German, accent removal or all-caps fallback. Selected text is unchanged. Coffee worked, COFFEE missed. Año in decomposed lowercase found año, ano did not. Existing German case distinctions take precedence. Keep the existing hyphen component behavior, tested by the earlier regression suite. No compound decomposition. Neither current English validation pack reproduced a coffee hit in this comparison. The new pack found coffee, water, house and the remaining ordinary English demo words. The historical observation cannot be diagnosed from pack size alone.

## I · Performance and optimization

Windows 10.0.26300, Core i5-12450H, 12 logical CPUs, 8,241,958,912 bytes RAM, Python 3.13.6 and Node 24.5.0. Headless installed Chrome 159.0.8154.108 and Edge 159.0.4402.72, disposable profiles, local silent WebM, synthetic TTML, offline playback tabs and blocked external host resolution. Other preprocessing and build tasks overlapped parts of the runs. These timings are descriptive. This table records the expanded-pack baseline before retry optimization. Each lookup cell is median / nearest-rank P95 / max in ms. Browser timings include scheduling. Layout measures populated DOM and geometry, excluding compositor paint.

| Workload | n per browser | Chrome | Edge |
|---|---:|---|---|
| Pilot mixed | 90 | 9.3 / 18.4 / 43.2 | 8.4 / 15.1 / 32.5 |
| Expanded mixed | 90 | 2.3 / 4.9 / 7.7 | 9.7 / 17.9 / 28.3 |
| Pilot repeat fui | 60 | 12.4 / 17.4 / 42.4 | 13.2 / 22.1 / 47.5 |
| Expanded repeat fui | 60 | 2.9 / 4.7 / 9 | 13.4 / 33.4 / 46.9 |
| Expanded miss | 60 | 0.9 / 1.4 / 1.9 | 6.4 / 12.4 / 14.1 |
| Expanded saw | 60 | 1.3 / 2 / 8 | 8.7 / 13.1 / 136.4 |
| Expanded two tabs | 60 | 2.5 / 3.2 / 4.1 | 9 / 14.1 / 26.4 |
| Loading | 40 | 1.3 / 2.4 / 3.2 | 4 / 5.4 / 7.3 |
| Populated | 40 | 5.1 / 7.1 / 8.4 | 13.3 / 16.6 / 17.3 |
| Reply to layout | 40 | 2.5 / 3.4 / 4.1 | 7 / 8.5 / 9.6 |

Same 29 mixed controls for both sizes. Schloss was absent from the expanded vocabulary and excluded from both timed cycles. The original validation run still checks all 30. Alternating saw and bank exercises repeated open/close. Expanded warm mixed and populated met their preliminary targets. Edge repeat exceeded 20 ms, as did its pilot control. Chrome reached 9.2 / 17.9 / 93 in a further 1,200 requests. First after browser restart took 61.4 / 659.3 ms and after worker stop 65.3 / 263.4 ms (Chrome / Edge, one each). A separate loaded Chrome run reached 1,003.1 and 751.2 ms respectively.

| de / es / en, one each | Chrome | Edge |
|---|---|---|
| Small installation ms | 107 / 173 / 138 | 474 / 717 / 128 |
| Pilot installation ms | 1,608 / 3,445 / 346 | 2,042 / 3,004 / 395 |
| Replace pilot ms | 36,590 / 38,940 / 29,090 | 33,845 / 83,212 / 28,314 |
| First lookup after replacement ms | 2.9 / 9.8 / 5 | 11.3 / 14.8 / 14.3 |
| Fresh installation ms | 32,139 / 87,122 / 48,301 | 45,569 / 122,755 / 30,897 |
| First fresh lookup ms | 24.2 / 50.3 / 35.5 | 23.8 / 28.4 / 21.2 |
| Fresh incremental IndexedDB bytes | 29,860,923 / 65,115,671 / 26,102,097 | 44,350,867 / 55,632,260 / 20,100,615 |

Fresh deltas use storage estimates in insertion order. Compaction makes them approximate. The fresh Edge run included instrumentation. Main runs after another English replacement measured 125,339,144 / 116,594,954 IndexedDB bytes versus 108,016,802 file bytes, about 1.16× / 1.08×. A second English upgrade took 5,067 / 26,335 ms. Peak sampled options JS during the first three upgrades was 16,217,368 / 13,019,736 bytes. Fresh Chrome reached 26,516,900. Retained options JS after collection was 1,655,468 / 1,655,504 and restarted worker JS 440,128 / 443,736 bytes. Total browser process peaks were not captured. Progress was sampled during all expanded installs. Keep options open until the success message. Deletion and repeated replacement can take tens of seconds.

The separate Edge --expanded --fresh --timing run measured 60 repeated fui requests at 14.1 / 25.1 / 40.3 ms. IndexedDB requests took 8 / 17.5 / 32.9, processing 1.6 / 2.9 / 5.5, transport and scheduling 4.2 / 5.7 / 7.1. Quantiles are independent. A further 1,200 mixed requests took 10.3 / 16.9 / 78. The largest cost in retries was reading the same lexical rows. The optimized worker keeps one successful response in volatile memory for at most five seconds of scheduled lifetime. Each request still reads the active pack in its transaction. A hit requires the same manifest version and original NFC request. No history, remote calls or persistent cache. Worker shutdown discards the entry. Existing block writes and the atomic active-version switch are unchanged. Large imports remain slow. Storage estimates fluctuate with compaction.

### Final optimized builds

| Workload | n per browser | Chrome | Edge |
|---|---:|---|---|
| Pilot mixed | 90 | 7.9 / 18 / 31.3 | 15 / 35.2 / 79.6 |
| Pilot repeat | 60 | 5.6 / 7.7 / 35.6 | 5.9 / 15 / 43.8 |
| Expanded mixed | 90 | 15.1 / 28.6 / 97.8 | 2.4 / 5 / 22.9 |
| Expanded repeat fui | 60 | 7.3 / 9.4 / 46.5 | 1.1 / 1.4 / 4.2 |
| Expanded miss | 60 | 6.7 / 9.6 / 15.3 | 1.1 / 1.5 / 9.2 |
| Expanded repeated saw | 60 | 6.2 / 9.7 / 15.3 | 1.4 / 1.8 / 3.3 |
| Two tabs | 60 | 19.2 / 36.6 / 41.7 | 2 / 3.5 / 5.8 |
| Loading | 40 | 6.3 / 10.2 / 12.6 | 2.2 / 3.6 / 5.2 |
| Populated | 40 | 33 / 51.2 / 107.7 | 8.6 / 13.2 / 22 |
| Reply to layout | 40 | 13.9 / 18.2 / 21.9 | 4.8 / 6.3 / 8.9 |

All three preliminary P95 targets held on these runs. System load differed, so the change in elapsed time cannot be attributed entirely to the cache. Browser and worker restart first queries were 85.3 and 92.1 ms in Chrome, 62.3 and 128.3 ms in Edge. Both builds returned coffee, then missed it after downgrading, then found it after reinstalling. Final IndexedDB estimates were 125,359,750 and 141,980,329 bytes after churn. The optimized Chrome sweep confirmed the same counts and exceptions at 7.3 / 15 / 149.5, 2.9 / 20.1 / 120.2 and 2.1 / 3.9 / 19.4 ms in de/es/en order. The 1,200-request and fresh-install runs above preceded optimization. See work/chrome-final.log and edge-final.log for local results.

## J · Verification

152/152 Vitest tests across 17 files, Python 11/11, isolated TypeScript tests 5/5, 60/60 original hashes plus three prefix pins and six expansion inputs, both type checks, four builds and diff check passed. Git warned about Windows line endings. Run these in PowerShell from root, followed by the builds and browser commands in [acceptance](milestone-12.5-acceptance.md).

```powershell
npm.cmd test
npm.cmd run typecheck
node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --target es2023 --module nodenext --allowImportingTsExtensions --skipLibCheck scripts/dictionaries/lookup.ts scripts/dictionaries/verify.ts --types node
$env:PYTHONUTF8='1'
Push-Location scripts/dictionaries
python snapshot.py
python pilot.py
python acquire_common.py de es en
python -m unittest discover
node --test verify.ts
Pop-Location
git diff --check
```

Installed tests used actual MV3 builds. Both profiles passed offline and concurrent requests, queries during replacement, reinstallation, duplicate rejection, simulated insufficient quota, malformed rows, bad schema, absent attribution, corrupted last block, closure during staging and recovery, persistence and service worker relaunch. Chrome also removed German while Spanish and English remained usable. Windows initially denied browser reads on files moved from a private Python temp directory. Final staging beside the output inherits its ACL and still replaces atomically. No schema migration. No physical disk exhaustion.

Local playback exercised lower-only cues, auto-pause, scrolling, navigation, repeated selections, edge collisions, zoom, fullscreen, outside dismissal and advancing native controls. Network monitoring detected no external dictionary requests during the monitored runs. Production manifest inspection confirmed storage only, restricted loopback test pages, and the existing experimental watch match. No preview-only sentinel strings appeared in installed JavaScript. Real-time sync under import load, appearance, user interaction across devices and authorized live playback remain manual. No live Netflix automation.

## K · Files

* Added scripts/dictionaries/acquire_common.py, frequency.py, frequency.json, shortlist.json and expand.py for pinned acquisition, streaming, ranking, filtering and audit.
* Added scripts/dictionaries/test_frequency.py, evaluate.mjs, conversation.json, demo/{de,es,en}.ttml and tests/dictionaryCoverage.test.ts for regression, comparison and demonstration.
* Extended scripts/dictionaries/pack.py, browser.mjs and README.md, src/services/dictionaryStore.ts and entrypoints/options/Options.vue for pack metadata, writable output, exact-first fallback, management and installed verification.
* Updated README.md and both M12.4 documents. Added this report and the M12.5 acceptance procedure. No files removed. All generated data remains local in ignored work/. Earlier M12.3 and M12.4 changes remain in the checkout.

## L · Manual acceptance

Follow the [64 pending user checks](milestone-12.5-acceptance.md) in each browser. Version identity is the manifest digest. The whole-file digest is separately listed above. The demo files are outside production bundles.

## M · Licensing and risks

FrequencyWords lists [CC BY-SA 4.0 for content](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/README.md). Attribute Hermit Dave and OPUS OpenSubtitles 2018. Credit corpus derivation, normalization, candidate splitting and re-ranking. Treat the derived rankings as share-alike. Numeric frequencies remain in local target manifests. The pack carries provenance, selection and counts.

Definitions and morphology both come from [English Wiktionary contributors via Kaikki](https://kaikki.org/dictionary/) and Tatu Ylonen, Wiktextract, LREC 2022. Preserve article history links, original notices, snapshot and extraction credits, changes and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) terms. Retain attribution, license adaptations alike and avoid implying endorsement or imposing additional restrictions. [Wikimedia reuse terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) require attention to imported text and exceptions. Separate example, media and quotation fields are omitted. Gloss contents and postprocessing merges have not been individually cleared. The project software license is unchanged. No new library, permission, account, service, runtime database engine or telemetry.

**Public redistribution blocked.** Compatible headline licenses alone cannot clear the corpus chain, third-party imports, database rights, individual articles, attribution sufficiency or store terms. Use local regeneration only until review covers rankings, embedded frequency-derived selection and the combined packs. Nothing published. For another language obtain licensed comparable counts and an English-edition source, pin both, review token and case behavior, validate morphology and repeat independent audits.

## N · Roadmap

M12.1–M12.4 completed. M12.4 acceptance was recorded without inferring individual passes. M12.5 and M13 accepted. M14 implemented pending user verification. M16 pending. M15 removed.

## O · Git

master at b1eb73f, four ahead. Ten modified tracked files and 43 untracked files including inherited work. No automatic commit, push, tag or staging.

## P · Status

| Requirement | Status |
|---|---|
| Three deterministic 3,000-slot rankings, provenance and local packs | PASS |
| Exact linguistic ranking, complete definitions and inflections | PARTIAL |
| Per-target audit, missing lists, bands and independent authored comparison | PASS |
| Practical improvements and tested ambiguity | PASS |
| Broader corpus and comprehensive linguistic review | PARTIAL |
| Installed compatibility, offline lifecycle and automated popover regressions | PASS |
| Full single-token access including hyphenated entries | PARTIAL |
| Final warm latency objectives | PASS |
| Full resource and long-session characterization | PARTIAL |
| Automated checks, manifests, documentation and roadmap | PASS |
| Public redistribution | BLOCKED |
| Manual acceptance and authorized experimental integration | PENDING USER VERIFICATION |
