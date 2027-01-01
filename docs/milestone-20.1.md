# M20.1 · Dictionary feasibility decision

29 December 2026 · Provisionally accepted by Genaro · [Decisions and verification](milestone-20.1-acceptance.md)

**Recommendation for the next investigation** — German 5k, Spanish retain 3k as control, English 10k. These are comparison points only. The owner approved the six-stage roadmap and subsequently authorized M20.2. Genaro provisionally accepted [M20.2](milestone-20.2-acceptance.md), including variable generation time and scratch disk costs, and authorized [bounded German M20.3 investigation](milestone-20.3.md) through 20k only. No production selection, distribution or implementation is approved.

## What the additional bytes buy

Suffixes denote thousands of fixed ranked targets. A target is a distinct NFC lemma candidate, including unresolved candidates. Defined requires a lexical entry at that key with at least one nonempty English definition array. A dictionary hit may instead be an inflection or a different reading. Missing reasons show no emitted headword / relationship only / lexical without definition. Absence in selected data does not establish absence across Wiktionary. Gain is additional defined targets per added decimal MB from the preceding tier. It includes auxiliary support costs.

| Tier | Defined | % | Missing | Reasons | File bytes | B/defined | Gain/MB |
|---|---:|---:|---:|---|---:|---:|---:|
| de3 | 2822 | 94.07 | 178 | 175/3/0 | 25770487 | 9132 | - |
| de5 | 4518 | 90.36 | 482 | 477/5/0 | 39289759 | 8696 | 125.5 |
| de10 | 8454 | 84.54 | 1546 | 1528/18/0 | 67045236 | 7931 | 141.8 |
| es3 | 2790 | 93.0 | 210 | 199/11/0 | 60031731 | 21517 | - |
| es5 | 4423 | 88.46 | 577 | 563/14/0 | 80586708 | 18220 | 79.4 |
| es10 | 8142 | 81.42 | 1858 | 1826/31/1 | 116296298 | 14284 | 104.1 |
| en3 | 2993 | 99.77 | 7 | 3/4/0 | 19416496 | 6487 | - |
| en5 | 4978 | 99.56 | 22 | 8/10/4 | 26917005 | 5407 | 264.6 |
| en10 | 9864 | 98.64 | 136 | 83/39/14 | 40605425 | 4117 | 356.9 |

Raw lengths include the 72-byte envelope, UTF-8 header and uncompressed JSON lines. The three existing files total **105,218,714 bytes** (105.22 MB, 100.34 MiB), 8,605/9,000 defined and 156,948 language-qualified keys. The reported figures reconcile. Each tier is Pareto efficient within its language on absolute defined count versus bytes. If maximizing defined fraction instead, 3k dominates. Neither objective measures comprehension.

* German 5k adds 1,696 definitions and Höhle for 13.52 MB. Keep 3k for minimal cost. Test 10k if two more observed gaps justify another 27.76 MB. Examine missing names, foreign words and case competition first.
* Spanish 3k already costs more than English 10k. Use it as the conservative control. Compare 5k (+1,633 for 20.55 MB) before considering 10k (+5,352 over baseline for 56.26 MB). Require regional evidence and storage measurements first.
* English 10k adds 6,871 for 21.19 MB with high completeness. 5k is the conservative expansion, 3k the unchanged control. Higher than 10k needs a new resource study. No extrapolated target.
* 95% defined is observed at all English tiers. German would need 28/232/1,046 additional definitions and Spanish 60/327/1,358 at the measured denominators. Keep the missing list and original ranks, report any separately approved supplemental list separately, never backfill and rename the denominator. No evidence supports a 95% subtitle claim in any language.

## Record and byte audit

Entries include auxiliary and relation-only records. Lex counts lexical records including off-list entries. Senses include links and notes. Forms count tagged records including alternatives. Inflections are a subset. Verb forms use POS verb. Dups are suppressed content IDs. Open counts target keys with a link missing a lexical destination of the same POS. All nine runs had zero generator-invalid rows and **zero entries with an explicit English translation** at entry or sense level. English glosses remain available. No machine translation, inferred senses or generated paradigms.

| Tier | Entries | Lex | Senses | Forms | Inflections | Verb forms | Dups | Open |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| de3 | 23975 | 4049 | 43613 | 84650 | 83520 | 30469 | 5 | 114 |
| de5 | 36459 | 6116 | 66145 | 129893 | 128419 | 46273 | 7 | 167 |
| de10 | 61485 | 10512 | 110400 | 223359 | 221285 | 79971 | 13 | 256 |
| es3 | 69511 | 4891 | 79998 | 159047 | 158291 | 153719 | 0 | 100 |
| es5 | 92031 | 7000 | 105709 | 222721 | 221751 | 215054 | 0 | 132 |
| es10 | 128284 | 11302 | 146803 | 338997 | 337707 | 326636 | 1 | 234 |
| en3 | 24584 | 11302 | 62804 | 27425 | 20521 | 15922 | 10 | 516 |
| en5 | 35469 | 16204 | 86438 | 37511 | 28652 | 21746 | 13 | 759 |
| en10 | 55975 | 25407 | 126667 | 55281 | 43128 | 31612 | 19 | 1203 |

Each key maps to distinct entry IDs across headwords and forms. Edges count these associations. Mean, counts of keys with at least 2 and at least 4 records and maximum describe retrieval fan-out before link traversal. This is an ambiguity proxy, since records can resolve to the same lemma. Bytes are compact UTF-8 reserializations of entire form and sense arrays. Rest includes other fields, delimiters, newlines and headers.

| Tier | Keys | Edges | Mean | ≥2 | ≥4 | Max | Forms B | Senses B | Rest B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| de3 | 26818 | 48600 | 1.81 | 18678 | 423 | 14 | 9801477 | 9571476 | 6397534 |
| de5 | 40823 | 73671 | 1.8 | 28478 | 545 | 14 | 15095358 | 14648405 | 9545996 |
| de10 | 70780 | 125071 | 1.77 | 47787 | 710 | 14 | 26127171 | 24665950 | 16252115 |
| es3 | 111656 | 181413 | 1.62 | 61503 | 2369 | 11 | 23539286 | 17676507 | 18815938 |
| es5 | 157171 | 249133 | 1.59 | 81042 | 3132 | 11 | 32987847 | 23210931 | 24387930 |
| es10 | 241647 | 368001 | 1.52 | 111596 | 4344 | 11 | 50234701 | 31892291 | 34169306 |
| en3 | 18474 | 45788 | 2.48 | 12901 | 3940 | 20 | 2331106 | 10720420 | 6364970 |
| en5 | 26640 | 64997 | 2.44 | 18934 | 5321 | 20 | 3188126 | 14733132 | 8995747 |
| en10 | 42618 | 100397 | 2.36 | 30664 | 7429 | 20 | 4700412 | 21593678 | 14311335 |

Spanish 3k has 64,620 nonlexical entries versus German 19,926 and English 13,282. Verb forms account for 96.7% of Spanish forms. Relative to German the 34.26 MB excess splits into 13.74 MB forms, 8.11 MB senses and 12.42 MB remainder. The high key count comes with lower mean fan-out. Dropping relational rows or compacting paradigms could lose readings, evidence and stable IDs. Any such experiment or schema change requires separate approval.

## Evidence on lookup and quality

All prefixes matched the pinned 3k ranking including rational scores. All original entry IDs survived at both higher tiers per language. Replayed every fresh 3k key through resolveSpellings with exact indexed rows, one-hop links, normal fallback and a 64-row cap. Fresh hit sets were identical across all three tiers, with zero resolver exceptions. Matching definition requires a returned same-key candidate with definitions. Historical column replays only found words from cached work/*-sweep.json (de 2,794, es 2,803, en 2,993). No browser execution.

| Tier | Fresh hits /3000 | Matching defined /3000 | Historical hits retained |
|---|---:|---:|---:|
| de3 | 2826 | 2822 | 2436 |
| de5 | 2826 | 2822 | 2778 |
| de10 | 2826 | 2822 | 2794 |
| es3 | 2803 | 2790 | 2803 |
| es5 | 2803 | 2790 | 2803 |
| es10 | 2803 | 2790 | 2803 |
| en3 | 2997 | 2993 | 2993 |
| en5 | 2997 | 2993 | 2993 |
| en10 | 2997 | 2993 | 2993 |

The cached German sweep overlaps today's list at only 2,588/3,000 versus 3,000 each elsewhere. Of its successes 379 are off today's list and 358 miss even on today's baseline. Those misses fall to 16 then zero. This discrepancy predates expansion. German membership change and lookup loss are different. Resolver probes skip worker segmentation, so four more matching English definitions than the historic sweep are consistent with the [documented hyphen boundary](milestone-12.5.md). Source sample check from each pack took the first 30 distinct defined keys in file order. For the first entry per key, require a selected source row matching NFC word and POS with every populated definition array identical to glosses at its original sense ordinal. 30/30 each, 270 comparisons with repeated keys across tiers. This verifies copying only. No independent human precision, disambiguation or gloss adequacy estimate.

**Regression rubric.** Count presence of a defined source candidate, allow competing readings and require both where named. Fixed positive probes below succeeded at every tier (six per language, 18 per tier). They are deliberately selected and correlated. Extra analyses count neither as correct context nor automatic errors.

* German Haus→Haus, Bank→Bank, gegangen→gehen, Häusern→Haus, Morgen→Morgen, morgen→morgen. Noninitial Essen includes the noun and also Esse and a name, essen returns the verb. Sie returns Sie, sie also surfaces several pronouns including Sie. Possible-initial Morgen, Essen and Sie retain uppercase candidates and include lowercase readings. Gehen as direct noninitial spelling yielded a noun without a definition. No blanket case folding.
* Spanish fui→ir and ser, tuvimos→tener, niñas and niños each include niña and niño, hablás→hablar, comiéndolo→comer. Both number/gender probes also expose niñe. hablas includes a noun reading. vos, vosotros and ustedes returned pronouns. año hit throughout, ano independently appeared at 5k. té and te remain distinct. These probes cannot establish regional representativeness.
* English went→go, children→child, mice→mouse, saw→see and saw, colour→color, centre→center. Reverse spellings also hit. went includes wend and other readings, read adds reed at 10k. better includes good and well. Additional candidates increase selection burden.
* qzxmissing missed throughout. German source-backed noun ranks Höhle 4306, Enttäuschung 5608 and Schwarm 7700 explain their 3k misses. The first hits at 5k and all three at 10k. Oberteil has two noun rows with glosses and 269 lowercase count but no top-10k rank or hit. For irgendwelchen the token count is 1,049. Ranked irgendwelche (#1362) lacks that paradigm spelling. A literal scan of German.gz found five lines containing the string, only in senses of unrelated articles. No corresponding shortlist headword or indexed form, even at 10k. This points to missing morphology and selection, without evidence of an NFC or resolver defect.

No independent licensed local evaluation corpus identified. Frequency lists leak selection, demo cues and fixtures are handpicked, and private captures are excluded. Token-weighted and unique-form coverage, marginal subtitle hits/MB and contextual precision are **unknown**. For a separately approved evaluation use licensed held-out dialogue with known non-overlap, stratify by title, region and genre, freeze a title split before ranking and record hashes. Count every letter-bearing production Intl.Segmenter word segment including names and misses, excluding punctuation, standalone numbers and nonwords. Preserve NFC case and accents, apply initial context and normal message bounds. Divide hits by all eligible occurrences and separately by unique language/NFC forms with a fixed initial-context rule. Report ambiguous, unsupported and failed requests separately. Have two fluent reviewers independently label a stratified sample of 200 contexts/language, adjudicate disagreement, score candidate inclusion and appropriate sense separately and report title-cluster uncertainty.

## Performance and storage

One Windows run per tier, i5-12450H, 8,241,958,912 B RAM, Node 24.5.0, fake-indexeddb 6.2.4, Python 3.13.6. Shared machine, some English generation overlapped probes. No causal comparison. Shared rank and surface selection passes in seconds were de 6.81/3.44, es 8.70/5.19, en 14.15/12.18. Per-tier select includes streaming the shortlist and subset hashing, pack measures generate including Audit, excluding later analysis. Baseline generation used a scratch filename, measurements use the original pinned file. Sampled Windows Python peak working sets via PeakWorkingSet64 at 500 ms intervals were 193/247/102 MB. Scratch tree after runs was 1,424,314,714 B excluding logs, SQLite temporaries and transient copies.

Dry ms times production install validation including SHA, UTF-8, shape checks, counts, surfaces and fake transactions. A process-local entries.add sink verifies unique primary IDs and measures payloads without retaining the full database. Sink ms is included. No validator limits changed. Rows estimates sum JSON UTF-8 bytes of stored {entry,surfaces} plus primary keys. Index estimates sum one serialized surface key and primary key per edge. Model sums these, pair adds the existing 3k model for same-language replacement. These are logical scenarios excluding metadata, compression, pages, journaling, file buffers and other languages. They are neither browser disk estimates nor upper bounds.

| Tier | Select s | Pack s | Dry ms | Sink ms | Rows B | Index B | Model B | Pair B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| de3 | 3.71 | 2.91 | 1431.4 | 277.3 | 33436289 | 10423239 | 43859528 | 87719056 |
| de5 | 3.97 | 4.94 | 2003.0 | 408.7 | 50953873 | 15825024 | 66778897 | 110638425 |
| de10 | 14.22 | 16.52 | 3382.9 | 701.5 | 86846018 | 26928345 | 113774363 | 157633891 |
| es3 | 6.32 | 10.63 | 3036.0 | 698.2 | 85720810 | 39104514 | 124825324 | 249650648 |
| es5 | 4.1 | 17.72 | 4326.7 | 999.3 | 115362667 | 53736461 | 169099128 | 293924452 |
| es10 | 7.87 | 26.55 | 7790.5 | 1666.5 | 166531988 | 79443427 | 245975415 | 370800739 |
| en3 | 16.7 | 7.73 | 1116.1 | 245.9 | 26848084 | 9714726 | 36562810 | 73125620 |
| en5 | 17.45 | 10.5 | 1826.9 | 412.2 | 37572973 | 13806290 | 51379263 | 87942073 |
| en10 | 20.36 | 16.08 | 2175.8 | 476.7 | 57287768 | 21360853 | 78648621 | 115211431 |

Restored normal fake writes and built two synthetic versions from all fixture matches and one-hop destinations. Verified interrupted staging retained the old pointer, then replaced successfully. Both datasets coexist just before activation. Stage includes preflight and validation through last progress, activation includes final checks, switch and old-version erase. Full-tier durable import, quota use and activation remain unmeasured. For lookups rotate Haus/casa/house, qzxmissing, Bank/fui/saw and gegangen/tuvimos/went to avoid immediate cache hits. Categories overlap. Five warmup cycles, 40 measured cycles, nearest-rank median/p95 ms. Heap is sampled Node heapUsed at progress and end, RSS process peak from maxRSS, both MB including analysis.

| Tier | Rows | Fixture B | Stage ms | Activate ms | Hit | Miss | Ambiguous | Inflected | Heap | RSS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| de3 | 29 | 70686 | 17.60 | 18.56 | 0.534/0.760 | 0.298/0.453 | 0.613/1.376 | 1.160/1.369 | 164.3 | 319.7 |
| de5 | 30 | 71830 | 18.50 | 15.40 | 0.641/1.341 | 0.338/0.545 | 0.666/0.982 | 1.264/1.890 | 198.9 | 405.3 |
| de10 | 32 | 75232 | 18.78 | 13.85 | 0.573/0.822 | 0.312/0.428 | 0.595/0.773 | 1.175/1.544 | 302.2 | 505.0 |
| es3 | 36 | 226821 | 49.10 | 46.46 | 5.076/6.004 | 0.397/0.522 | 5.362/6.002 | 2.825/2.977 | 323.1 | 486.1 |
| es5 | 37 | 227004 | 64.88 | 53.87 | 5.038/6.161 | 0.415/0.573 | 5.298/6.145 | 2.918/3.435 | 398.4 | 560.1 |
| es10 | 37 | 227042 | 47.95 | 54.69 | 6.114/9.341 | 0.608/2.205 | 6.520/12.890 | 3.651/6.261 | 527.8 | 691.0 |
| en3 | 58 | 100090 | 16.43 | 10.26 | 0.902/1.292 | 0.295/0.635 | 1.605/2.253 | 3.010/4.636 | 149.2 | 306.1 |
| en5 | 58 | 99736 | 20.52 | 16.79 | 1.037/2.133 | 0.338/0.572 | 1.710/3.532 | 3.480/5.192 | 188.1 | 342.7 |
| en10 | 60 | 100970 | 19.32 | 11.10 | 0.858/1.525 | 0.279/0.822 | 1.612/2.203 | 2.824/3.726 | 250.5 | 405.7 |

Memory snapshots showed as little as ~0.75 GB free against a 691 MB Node peak. Stop at 10k for all three. 20k, 50k and full-source validation would risk pressure. Filtered token supplies are themselves below 50k and full dictionaries exceed shortlist scope. No extrapolated timing. Historical [M12.5](milestone-12.5.md) browser storage varied with churn and versions. Do not transfer those ratios or these timings to browser quotas, service-worker restarts or responsiveness.

## Implementation constraints

* [frequency.py](../scripts/dictionaries/frequency.py) checks SHA-256, sums positive NFC token counts matching letters with internal apostrophes/hyphens, uses lowercase membership for shortlist inclusion and retains compact language rows. [expand.py](../scripts/dictionaries/expand.py) discards fourfold repeated characters, filters POS such as names and affixes and nonlexical senses, considers tagged paradigms and form_of roots with cycle and depth-eight stops. English handles I, attested n't fragments and short noun forms. German unions initial-capital candidates with exact readings. Others try initial caps when empty. Unexcluded unknown tokens may rank as themselves. Counts split equally among distinct roots using fractions, descending then Unicode spelling. No context weighting. Selection includes target forms and incoming form_of/alt_of rows, then all rows at selected keys, without unlimited closure.
* [prepare.py](../scripts/dictionaries/prepare.py) preserves display strings and NFC keys, moves relational/no-gloss glosses to notes, keeps explicit English translations only, filters table artifacts, placeholders and whitespace, deduplicates forms by spelling and sorted tags. [pack.py](../scripts/dictionaries/pack.py) deduplicates SHA-256 of canonical extracted content except source using SQLite. IDs can change with content. Lines above 5,000,000 bytes are invalid. Format/schema 1/1 has an eight-digit header length plus 64 hex SHA-256, header ≤4 MiB, ≤32,768 SHA-checked blocks of ≤262,144 B, one entry must fit. Counts per entry ≤4,096 forms, 1,024 senses, 256 links. Text checks include 16,384 limits with Python code point vs JS UTF-16 differences.
* [dictionaryStore.ts](../src/services/dictionaryStore.ts) checks provenance fields, source/article consistency, NFC, exact field sets, fatal UTF-8, hashes and aggregate counts. Digests give integrity, no publisher authentication. Options imports under write and per-language locks, checks expected version and raw file size against estimated free space, stages block transactions into dictionary v1 versions/entries, then atomically updates active and erases old. Failure attempts cleanup. Recovery removes nonlive versions. Raw quota preflight misses structured-clone/index costs. MultiEntry surface maps [version,key] to [version,id]. Broad paradigms multiply writes, old deletion and transaction overhead. No measured need to raise limits. Profile storage and deletion before considering separate schema, indexing, quota reserve or dependency work.
* [Messaging](../src/services/installedDictionary.ts) checks extension sender, top frame, allowed URL, locale, one word-like segment ≤128 UTF-16 units and shape. Background returns lookup or failure. Each request reads active including region fallback, retry cache holds one version/key/context result for five seconds. Exact first, curly apostrophe fallback and restricted ES/EN title lowercase on miss. German initial context explicitly combines readings. One-hop links require same POS. Up to 64 rows overall, linked-map size checked ≤32 before link reads, evidence and serialized candidates separately bounded at 131,072 characters. High aggregate fan-out can still fail. No persistent history.

## Source inventory and approval boundary

Offline only. [Frequency pins](../scripts/dictionaries/frequency.json) contain full compressed dictionary and raw count SHA-256 values verified locally. [Shortlist pins](../scripts/dictionaries/shortlist.json) hash decompressed compact streams, also verified. The pinned subset hashes and exact first-3k target manifests reproduced. No fresh web, legal or upstream audit.

| Source and access | Ranking, reproducibility and bias | Rights and approval needed |
|---|---|---|
| [FrequencyWords](https://github.com/hermitdave/FrequencyWords/tree/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018) OPUS OpenSubtitles2018, cached de/es/en CODE/CODE_50k.txt at that commit | Surface counts, lowercased evidence loses case, accents retained, dialogue skew, names, fragments and repeated titles. Local lemma transformation above is the reproducible lemma-ranked comparator. | [M12.5 license record](milestone-12.5.md) reports CC BY-SA 4.0 content. Credit Hermit Dave, FrequencyWords and OPUS OpenSubtitles 2018, revision and changes. Treat derived selection as share-alike. Verify upstream subtitle and database rights separately. |
| [Kaikki](https://kaikki.org/dictionary/) English Wiktionary via Wiktextract, German/Spanish/English, cached https://kaikki.org/dictionary/NAME/kaikki.org-dictionary-NAME.jsonl.gz modified 2026-10-30 retrieved 2026-12-21 | Lexical source, no frequency scale. Case-sensitive, uneven paradigms and rare senses. Compressed bytes 99,294,210 / 102,536,460 / 534,186,395. Pin contents since URLs move. | Credit English Wiktionary contributors, preserve article history URLs, Kaikki and Tatu Ylonen, Wiktextract LREC 2022, original notices, snapshot, changes and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain share-alike without extra restrictions. Review imported material, gloss exceptions and [reuse terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use). |
| [wordfreq 3.1.1](https://pypi.org/pypi/wordfreq/3.1.1/json), proposed de/es/en large lists, uncached | Mixed-domain surface Zipf scores, possibly shared subtitles/web, rounded ties. Verify per-language inputs, case folding, accents and tokenizer at this version. Pin wheel and extract lists offline after approval. | Verify reported Apache code vs CC BY-SA data, upstream credits and redistribution terms. Plan ~60 MB wheel, actual size unknown here. |
| [Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/en/download), proposed deu/spa/eng_news_2020_1M editions, uncached, exact availability unverified | News token lists, register and entity bias. Verify case, normalization, diacritics, sentence sampling and token IDs before matching. Pin archive and words file per language. | Check corpus-specific license including any CC BY or noncommercial restrictions, publishers, required citations and derived redistribution. Planning allowance 100–500 MB/archive, unverified. |
| [Universal Dependencies r2.15](https://universaldependencies.org/), proposed UD_German-GSD, UD_Spanish-AnCora, UD_English-EWT train splits, uncached | General annotated texts including web/news. Derive lemma counts from integer token IDs and LEMMA excluding missing values and multiword ranges. Retain NFC case and accents. Smaller, annotation and genre biases. | Verify each tagged LICENSE, share-alike, possible NC and underlying text restrictions independently. Allow 10–100 MB/train file, unverified. No automatic combination. |

Software [notices](third-party-notices.md) do not grant data rights. Preserve [dictionary credits](../scripts/dictionaries/README.md). Neither public access nor compatible headline licenses clear packs or stores. No redistribution. For alternatives request separate approval first for metadata only, then rights review and specific files. Illustrative PowerShell proposals only, **not run**, use fresh scratch destinations and owner-approved URLs from the catalog. Obtain credit and license files alongside archives.

~~~powershell
Invoke-WebRequest https://pypi.org/pypi/wordfreq/3.1.1/json -OutFile wordfreq-meta.json
Invoke-WebRequest https://wortschatz.uni-leipzig.de/en/download -OutFile leipzig-catalog.html
Invoke-WebRequest "https://raw.githubusercontent.com/UniversalDependencies/$repo/r2.15/LICENSE.txt" -OutFile "$repo-license.txt"
Invoke-WebRequest "https://raw.githubusercontent.com/UniversalDependencies/$repo/r2.15/$stem-ud-train.conllu" -OutFile "$stem.conllu"
Invoke-WebRequest $approvedArchiveUrl -OutFile $freshArchive
Get-FileHash $freshArchive -Algorithm SHA256
~~~

Use repo names above with stems de_gsd, es_ancora, en_ewt. Check possible alternate license filenames and actual lengths before acquisition. Corpus evaluation requires its own rights and independence check.

**Local sensitivity comparator.** Sort frequency.counts by descending count then NFC key and take 3,000 without lemma transformation. Eligible token counts de/es/en 49,719/49,714/48,664. Exact overlaps with lemma top 3k are 1,170/1,730/2,398 and identical rank slots 1/5/24. Exact raw-list strings with definition-bearing headwords in 3/5/10k packs are de 1,079/1,103/1,104, es 1,680/1,698/1,698, en 2,583/2,594/2,594. This penalizes case and inflection and favors existing selection. Cross-corpus overlap, rank correlation and independent gains are blocked. Retain current pins as control. If approved, compare top-k intersections, rank displacement on shared lemmas and held-out gains before considering fusion. One option is equal reciprocal rank sums 1/(60+rank) across aligned lemma lists, zero for missing, Unicode tiebreak. Keep variant identities separate and publish each component score locally.

## Reproduction

From scripts/dictionaries with existing caches and fresh ignored work/m201 language directories, no acquisition or installation. Run one at a time with sufficient free memory. No random sampling or seed. For the original Python pass PeakWorkingSet64 was polled on hidden python processes. Stage timings use one replacement per tier and a separate deliberate interruption. Python output checks include original IDs, exact subset and manifest digests. Scratch names change metadata length slightly for expansions. Local logs and snapshots remain in ignored m201base.local and m201final.local. Retain for review, then remove only newly created scratch trees after checking paths. No deletion of existing inputs.

~~~powershell
foreach ($c in 'de','es','en') { python -B -u feasibility.py $c }
foreach ($c in 'de','es','en') { foreach ($n in 3000,5000,10000) { node feasibility.mjs $c $n } }
~~~

Pack SHA-256 for measured files, existing 3k and scratch 5/10k respectively.

| Tier | SHA-256 |
|---|---|
| de3 | 803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17 |
| de5 | a082e743898d88a3b1046d939e65c42a8da908f18489b6f7197a7762301f36dd |
| de10 | bb71bed291c0c3de5d65e2cdcb5b15c6ac9a84161b625a4da2893446d49c82aa |
| es3 | d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2 |
| es5 | b8b6fb3674604f5f666df2362635db41522a6dee8dc7768b3c8fb1c64db090fe |
| es10 | 94e732a5a1e53c27d6e625464a0b5aa1ef28ca7963aa57ddae2abb6b780797bc |
| en3 | 4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208 |
| en5 | 3a2ab80d9e7c06b7944bf89a8efdfe207111b2c6c3178a0c48a3df0f198a8dbf |
| en10 | a8aa6ade190356ee0fa064f61de7542b3d67568c8d7992e960acfb89be0d6763 |

Cached sweep SHA-256 in de/es/en order

~~~
738e29f63d905c1fea021d0e6a29ff21ac9a5919e24ad8dd77401002ea24a191
7f378dd741b68fdd16a34e0228c93418c5980ac170f1d79756b3edeaab5fd25c
60fa11946bf48b33c75a25b5e4dcdcaeeb1814bfb6d76d6b8ef5a14c10a6b36f
~~~
