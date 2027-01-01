# M20.5 English dictionary production and investigation · 30 December 2026

**[Provisionally accepted by the owner](milestone-20.5-acceptance.md), including production, costs, limitations and deferred checks.** The owner provisionally accepted [M20.4](milestone-20.4-acceptance.md) including corrected Spanish production, measured costs and deferred checks. After investigation, the owner selected exactly 30,000 targets with a hard 71,000,000 decimal byte ceiling and retained the pinned ranking and source-supported morphology. Authorization covers ignored local production and automated verification only. No installation or distribution. The owner subsequently authorized [M20.6 regression](milestone-20.6.md).

## Historical recommendation superseded by owner selection

Choose **10,000 selected targets with a proposed hard ceiling of 41,000,000 decimal bytes**. The measured 40,605,425 B leaves 394,575 B. It adds 533 dialogue hits and 194 legal hits over 3k, reaches geese, café and a direct dictionary reading of well-known, and introduces no new guarded abbreviations. It captures 533 of the 699 net dialogue hits gained through 30k. The installed estimate is 78,648,621 B. Require deterministic reproduction and review any drift before promotion.

5k gives the highest initial dialogue gain per MB. 20k adds 9,175 defined targets over 10k, 85 hits in each corpus, 17,923,072 file bytes and 36,916,425 logical bytes. Choose it if breadth and legal vocabulary merit the extra cost. 30k adds a further 7,746 definitions, 81 dialogue tokens but just 18 dialogue types, and 15 legal tokens. It has the highest marginal definitions per MB but 3,215 missing slots. No minimum definition rate assumed.

## Pinned inputs and rank boundaries

Retained Hermit Dave's [FrequencyWords en_50k.txt](https://github.com/hermitdave/FrequencyWords/tree/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/en), OPUS OpenSubtitles 2018 at 525f9b560de45753a5ea01069454e72e9aa541c6, and [English Wiktionary contributors via Kaikki/Wiktextract](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz), Tatu Ylonen, LREC 2022. Snapshot modified 2026-10-30, retrieved 2026-12-21. Preserve article and history links, attribution, modification descriptions and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) share-alike for shared adaptations. Keep [existing rights and source edition caveats](milestone-20.1.md#source-inventory-and-approval-boundary). Software licensing does not establish subtitle rights. No refreshed lexical source or distribution clearance.

|Verified input|SHA-256|
|---|---|
|en.txt|5351ff405b1126ef555791dd4d9798a48e3e9a501a9fc481a9da957752cfb458|
|English.gz|4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99|
|Decompressed en.short.gz|c41dac2daa3350facf90550620186fad98e793cb97ebe648d7cac41335b71b7c|
|Scored rank.json|fb087712aa806f884fa64720d659e0e0a3d0fd49987acedb21cd8ac018d7d81c|

48,664 distinct positive NFC frequency keys after summing duplicates. Single words with internal hyphens or apostrophes allowed. Shortlist matches headwords, forms, form_of destinations and English n't spellings. Approximate lemma ranking uses lexical heads and tagged morphology, skips short English noun forms of length ≤2 for ranking, excludes names and nonlexical POS from eligibility and filters abbreviation-only senses. Restore attested n't fragments and handle I specially. Try initial capitalization on miss. Suppress repeated four-character runs, follow form_of roots with depth eight and cycle protection. Unexcluded unknowns can rank unchanged. Split counts equally among distinct roots with exact fractions and Unicode key tie-breaking.

No duplicate, non-NFC or multiword targets in the 30k prefix. Exact scores and membership match historical 20k and original 3k prefixes. The ranker rejected both 50k and 40k with insufficient eligible lemmas. The eligible count is between 30,000 and 39,999. No backfill, rank substitutions or larger packs. Peak ranking working set 82,227,200 B. The capacity check tried requested rank lengths from largest down before any tier generation.

|Rank|Last included and score|Next and score|
|---:|---|---|
|3,000|spill 24465/2|appearance 12230|
|5,000|whine 5629|bam 5623|
|10,000|landmark 1657|outpost 1657|
|20,000|corinth 430|emporium 430|
|30,000|candidly 181|End of measured prefix|

Select target paradigms, incoming links and records sharing the selected spellings. Keep source-supported morphology and alternatives, skip unsupported tags and multiword constructions. Defined requires a lexical entry at the selected key with a definition. Missing slots stay in the denominator. Incomplete counts selected keys with at least one missing same-POS lexical destination, including some defined keys.

## Independent evaluation

* [Creative Commons BY 4.0 English legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en), [CC0 legal text policy](https://creativecommons.org/policies/). Cached 2026-12-29, 49,542 B, SHA-256 d86513515c844d8ce02f00930137a703da585ca5062f6386701dd9fc2a4bdf7e. Reparsed eight sections with headings excluding branding, navigation and bottom notices. M20.2 section bytes matched.
* [Google Research Schema-Guided Dialogue](https://github.com/google-research-datasets/dstc8-schema-guided-dialogue#license), [Rastogi et al., Towards Scalable Multi-domain Conversational Agents](https://arxiv.org/abs/1909.05855), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Checked terms before acquisition. Downloaded [first test shard](https://github.com/google-research-datasets/dstc8-schema-guided-dialogue/blob/master/test/dialogues_001.json) on 2026-12-30, 2,039,827 B, Git blob c5dd2b6494e9a1399e73103b8ebb232aec831d07, SHA-256 1fa13b0fe607100bc66ed15e0490df9c52a2cec087ca9733e0f506755eef0ada. Every utterance from both roles in order, 128 dialogues and 1,536 turns. Exclude annotations, identifiers and service metadata. Simulated scenarios paraphrased by crowd workers. Retain credits, license link, changes and share-alike for shared adaptations. No text redistribution.

Production ICU segmentWords per section or turn. Retain letter-bearing word-like tokens, NFC, exact case and internal punctuation. Excluded 2,219/4,084 legal and 17,181/31,831 dialogue segments. Count every occurrence and distinct NFC spelling. Default possibleInitial false. Any candidate including unresolved counts as a hit. Ambiguous means multiple candidate records. Fallback only on exact miss. No lost corpus hits. Independent acquisition from ranking and lexical inputs, no guarantee against overlapping phrases or training data. One ordered service dialogue shard overrepresents particular tasks and locations. Neither sample measures contextual precision or modern subtitle accuracy.

## Methods and limits

One fresh process per phase. Free physical RAM, available commit and virtual address space each >850,000,000 + 5,000 × target count B, disk >4,000,000,000 + 20,000 × target count B. No OS limits raised. Node 480 MiB old space, periodic GC, 48-row paradigm cache, identity cache cleared at 1,024 between queries and streamed signatures. Old space does not bound RSS. Generator elapsed time covers generate including checksums, SQLite audit, serialization, copy and cleanup, excluding ranking, selection and comparisons. Windows lifetime peak working set via GetProcessMemoryInfo. Sampled trial file lengths every 50 ms including in-progress output, excluding inputs and other trials. Short peaks can be missed. Two noisy runs do not establish benchmark performance.

Both files passed dictionaryStore.install with a counting sink for entry writes, unique primary keys, enwiktionary-en, English language, target en, format/schema 1, manifest-derived active version, attribution, references, integrity and count checks. B validates the repeat only. A also replays all indexed keys and stages synthetic subsets with ordinary fake-indexeddb writes, interruption and old pointer retention, activation, en-US lookup, German and Spanish isolation and removal. Node heapUsed sampled, process.resourceUsage peak RSS in KiB. Actual full import responsiveness, quota, browser memory and durability remain unmeasured.

Logical bytes sum UTF-8 JSON rows including surfaces, primary keys and each surface index key with primary key. Combined columns add DE20k and corrected ES20k files (256,295,242 B) or comparable logical estimates (500,480,427 B). Coexistence adds 36,562,810 B for EN3k. Physical index layout, compression, journals, metadata and transient buffers excluded. All MB decimal.

Each canonical entry rehashed excluding ID and input filename. Every successful control and preceding-tier indexed lookup retained. All shared candidate record IDs matched lexicalIdentity (language, NFC lemma, POS, tags and English sense signatures) and sense hash. Full candidate digest changes checked against outgoing destinations and incoming same-POS evidence. Retired nonlexical placeholders gained resolved lexical destinations. Additions classified as lexical heads, tagged forms, linked readings or nonlexical heads. No unexplained regressions.

**Control discrepancy.** 18,474 indexed keys include 18,470 successful results, three guard rejections and one miss. AAA, ABC and PC have 80, 58 and 44 distinct outgoing destinations. AC joins at 20k (44), AA at 30k (101). Each rejected after 33 reads at the existing linked-key guard. Checked destination counts independently. No higher-limit retry. These additional keys had no prior indexed success. The other exception, oneself, has a form-of reflexive pronoun sense en-oneself-en-pron-NDViGPrW but no structured destination. Its linked gloss references several pronouns and cannot justify a unique mapping. No runtime or identity change authorized.

## Source and morphology interpretation

Full archive audit assigns missing keys to the first matching column. Name is exact name POS, abbreviation includes initialisms and acronyms, inflection includes structured form_of and tagged paradigm evidence, variant includes alt_of and tagged alternatives, unsupported denotes rejected form tags, exact is residual headword evidence. Case columns test capitalized source spellings with the same lowercase key. Absent means none of these signals. Unlike M20.2 this audit separates abbreviation evidence and does not strip marks. Signals overlap across all selected targets, so a name reading or inflection does not prove a ranking mistake. Examples include weren't (abbreviation), released (inflection), mak (variant), bleu (unsupported), reave (exact), hiv (case) and ohh (absent).

Incomplete edges are distinct source key, destination and POS triples. The first four columns partition by emitted destination status, the last three independently partition against the full snapshot. Examples include American → American cheese (multiword), I → independent (absent noun at 3k), Dr → drums (nonlexical only) and air → are (other POS). Same POS in the archive does not guarantee a lexical definition survives selection. Required source references all validated.

The probe table preserves multiple readings, including unresolved candidates with zero returned senses. Detailed tags, analyses, definitions, IDs and segmentation are in each ignored probes.json and source evidence in source-probes.json. Hand-selected diagnostics only. No justified missing single-lemma relationship repair was found.

* Explicit past or participle evidence reaches go, write and bring. Plural evidence reaches child, mouse and foot. Geese reaches goose (#3773) at 5k. Better/best and worse/worst retain comparative and superlative readings. The compound form_of target good and well on en-better-en-adj-95S6dQUC remains unresolved, but both individual adjective readings already have tagged comparatives. Rewriting that mixed lexical entry would change its ID.
* Straight and curly contractions are single segments. The 3k straight don't signature IDs equal the curved probe set. Later stages explicitly probe both. Isn't has a verb alt_of is. Would've is a contraction with alt_of would plus have. The target has verb, noun and interjection entries, no contraction POS. Adding the row alone would give an unresolved candidate. Reject speculative POS reassignment or runtime changes. No correction trial warranted.
* Colour/color and centre/center retain variants. Lead, wind, read and saw retain ambiguity. Polish falls back to polish (#3324) from 5k, missing the distinct English adjective and noun. May falls back to may despite source name evidence. These hits can be wrong in context. Café (#5820) matches NFC and decomposed input at 10k.
* Give up, figure out and look after have source verb senses but split into separate segments. Well-known (#7176) and self-aware (#28453) gain direct dictionary readings at 10k and 30k respectively but each splits at the hyphen. No phrase lookup or tokenization change.

## Measured results

### Pack contents

|Targets|Defined|Missing|Rate|Entries|Senses|Indexed|Tagged|Inflections|form_of|Incomplete|Bytes|
|---|---|---|---|---|---|---|---|---|---|---|---|
|3000|2993|7|99.77%|24584|62804|18474|27425|20521|11776|516|19416496|
|5000|4978|22|99.56%|35469|86438|26640|37511|28652|17369|759|26917005|
|10000|9864|136|98.64%|55975|126667|42618|55281|43128|28018|1203|40605425|
|20000|19039|961|95.19%|85016|176105|66826|78745|62086|42968|1703|58528497|
|30000|26785|3215|89.28%|104718|207290|84620|94318|74145|52590|2017|70196653|

### File and selected source SHA-256

|Tier|trial.dict × 2|Selected JSONL|
|---|---|---|
|3000|4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208|a0d6dd14384bd5c598265bf1750d2f8d4fafdb1a76b9ef8ad67612c975da592b|
|5000|3a2ab80d9e7c06b7944bf89a8efdfe207111b2c6c3178a0c48a3df0f198a8dbf|673bfe34b1d0f4e4182a875424ca8c88b59eb571a7a9533b54bff41b771c4607|
|10000|a8aa6ade190356ee0fa064f61de7542b3d67568c8d7992e960acfb89be0d6763|c9a562696f43d3313f266acde332cb7dffc5e2a9caf5ed8190e5dd09fe323354|
|20000|228fd838f4ffb7fce636c383ca48f492e9da9599111db21b0921732eaec6c192|8196cd287c52847b913fc5c3d88e71b8f566e0d21afcea4a88f94aba8f993c23|
|30000|8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e|8c60147db9dbb9f2fbdce9bcb78ab16091f638dd19f3ea91364276b328197236|

### Manifest digests

|Tier|Header version|Frequency manifest|
|---|---|---|
|3000|a1a81cbc3e59183f8ea729678f1d916510eba747e350b97a496fc2647cb1a0d8|76a4b8522df75dd9bb999693226679b265f3470970e55c21b6ca67954df832f1|
|5000|62edbdfd100296a0e1c051fe81eac6539463e6a818f27aa90f1b766785a5f729|01a885f3d1c8f46d9b838754028ef03903d890c931b07b952538cf6fe68fe5b7|
|10000|0112aeaa504bc3fe9948d5bd5385555c2130ee3711a671e6aace45efbf511751|40074c308fc7a2f94d6dbf79a8fcf7b407a202cffe09991461f10d33e03d27f0|
|20000|656514b61c36436b534bf04239bf878f217cf5fa44ce37becff0d10ccd24d07b|180ca58ee554dc904e921202c5bc22b911cf2dc2fb4f772bee27920769d490b5|
|30000|56ce50c3529344a5712113edd6654a7669829aa9650cfc362c9bd360e6b63255|250efb5b2f1a0adcbed9f66a027ade8f05fc48f545804e3291767cd7ec12312c|

### Generation A / B

|Tier|Seconds|Peak RSS B|Sampled disk B|
|---|---|---|---|
|3000|15.126 / 16.96|40812544 / 39673856|28865968 / 26768816|
|5000|20.49 / 23.137|43184128 / 44113920|52095117 / 53836941|
|10000|33.215 / 32.114|49205248 / 49815552|57394929 / 75220721|
|20000|42.68 / 45.692|56750080 / 56754176|112018161 / 110969585|
|30000|57.246 / 55.997|66613248 / 66134016|114249133 / 115297709|

### Diagnostic processes A / B

|Tier|Validation ms|Sampled heap B|Peak RSS KiB|A subset rows, B, stage ms, activate ms|
|---|---|---|---|---|
|3000|2088.5 / 1846.1|117899408 / 112667336|335984 / 207712|141 206016 53.62 52.77|
|5000|1939.8 / 1917.6|226855384 / 118483568|370624 / 253372|146 210761 89.78 62.82|
|10000|2777.4 / 3155.5|181966376 / 161182008|416312 / 292656|150 213957 103.22 70.73|
|20000|4903.5 / 5598.5|361394288 / 225315272|497532 / 336304|150 214108 78.68 61.01|
|30000|5916.2 / 7742.6|307069048 / 261243648|529008 / 373460|152 215522 76.18 114.39|

### Storage in bytes

|Tier|Rows + PK|Index|Logical|With EN3k|Combined files|Combined logical|
|---|---|---|---|---|---|---|
|3000|26848084|9714726|36562810|–|275711738|537043237|
|5000|37572973|13806290|51379263|87942073|283212247|551859690|
|10000|57287768|21360853|78648621|115211431|296900667|579129048|
|20000|83690661|31874385|115565046|152127856|314823739|616045473|
|30000|101124064|39020346|140144410|176707220|326491895|640624837|

### Legal prose · 1,865 tokens and 467 types

|Tier|Hits|Misses|Rate|Ambiguous|Fallback only|Type hits|Type misses|Ambiguous types|Gains tokens/types|Gained examples|Frequent misses|
|---|---|---|---|---|---|---|---|---|---|---|---|
|3000|1504|361|80.64%|1416|278|273|194|230|0/0|–|Licensor (27), Copyright (10), extent (10)|
|5000|1582|283|84.83%|1471|290|321|146|263|78/48|translated, altered|Licensor (27), Copyright (10), extent (10)|
|10000|1698|167|91.05%|1534|308|386|81|296|116/65|Definitions, Adapted|Licensor (27), Copyright (10), Generis (6)|
|20000|1783|82|95.60%|1589|325|431|36|324|85/45|Copyright, derived|Licensor (27), Generis (6), avoidance (6)|
|30000|1798|67|96.41%|1591|325|441|26|326|15/10|circumvented, irrevocable|Licensor (27), Generis (6), disclaimer (4)|

### Service dialogue · 14,650 tokens and 1,177 types

|Tier|Hits|Misses|Rate|Ambiguous|Fallback only|Type hits|Type misses|Ambiguous types|Gains tokens/types|Gained examples|Frequent misses|
|---|---|---|---|---|---|---|---|---|---|---|---|
|3000|13181|1469|89.97%|11986|1942|772|405|673|0/0|–|reservation (126), pm (44), reserve (44)|
|5000|13544|1106|92.45%|12165|2033|843|334|725|363/71|reservation, assist|pm (44), London (42), Okay (36)|
|10000|13714|936|93.61%|12335|2091|898|279|761|170/55|vegetarian, cuisine|pm (44), London (42), Okay (36)|
|20000|13799|851|94.19%|12381|2134|932|245|780|85/34|preference, moderate|pm (44), London (42), Okay (36)|
|30000|13880|770|94.74%|12452|2187|950|227|793|81/18|Okay, PM|pm (44), London (42), I'm (30)|

### Marginal gains over previous measured tier

|Tier|Added definitions|Added B|Definitions/MB|Legal hits/MB|Dialogue hits/MB|
|---|---|---|---|---|---|
|5000|1985|7500509|264.65|10.4|48.4|
|10000|4886|13688420|356.94|8.47|12.42|
|20000|9175|17923072|511.91|4.74|4.74|
|30000|7746|11668156|663.86|1.29|6.94|

### Resolver outcomes

|Tier|Successful indexed|Ambiguous|Not returned|Guard rejections|Max fanout|Invalid entries|Filtered duplicate entries|
|---|---|---|---|---|---|---|---|
|3000|18470|9654|4|AAA, ABC, PC|20|0|10|
|5000|26636|13553|4|AAA, ABC, PC|20|0|13|
|10000|42614|20188|4|AAA, ABC, PC|20|0|19|
|20000|66821|28236|5|AC, AAA, ABC, PC|21|0|23|
|30000|84614|33093|6|AC, AAA, ABC, PC, AA|21|0|24|

### Candidate preservation

|Comparison|IDs retained|Hits retained|Original associations|Shared|Queries with additions|Added|Lexical heads|Forms|Linked|Nonlexical heads|Retired|Outgoing|Incoming|New ambiguity|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|3000 → 3000|24584|18470|37977|37977|0|0|0|0|0|0|0|0|0|0|
|3000 → 5000|24584|18470|37977|37922|226|344|75|88|169|12|55|71|427|49|
|3000 → 10000|24584|18470|37977|37835|496|832|180|221|381|50|142|118|1078|131|
|5000 → 10000|35469|26636|52925|52807|405|657|149|179|282|47|118|86|875|115|
|3000 → 20000|24584|18470|37977|37767|691|1189|238|329|554|68|210|151|1761|194|
|10000 → 20000|55975|42614|79548|79396|464|660|94|212|315|39|152|118|1377|123|
|3000 → 30000|24584|18470|37977|37720|787|1350|252|398|626|74|257|167|2108|224|
|20000 → 30000|85016|66821|115559|115427|352|463|44|237|161|21|132|74|1053|88|

### Missing targets

|Tier|No headword|Only relationship|No definition|
|---|---|---|---|
|3000|3|4|0|
|5000|8|10|4|
|10000|83|39|14|
|20000|830|102|29|
|30000|2959|206|50|

### Full archive missing classification

|Tier|Name|Abbreviation|Inflection|Variant|Unsupported|Exact|Case name|Case|Absent|
|---|---|---|---|---|---|---|---|---|---|
|3000|0|0|0|4|0|0|0|0|3|
|5000|0|2|4|8|0|0|0|0|8|
|10000|0|5|13|36|0|0|0|1|81|
|20000|0|6|29|102|1|2|0|11|810|
|30000|0|19|53|205|1|5|0|24|2908|

### Overlapping selected signals

|Tier|Name|Abbreviation|Inflection|Variant|Hyphen|Apostrophe|
|---|---|---|---|---|---|---|
|3000|59|332|400|777|5|17|
|5000|113|491|686|1166|15|20|
|10000|290|790|1494|1958|62|25|
|20000|607|1075|3046|3081|441|27|
|30000|865|1268|4407|3950|1172|31|

### Incomplete edges

|Tier|Multiword absent|Single absent|Nonlexical only|Other POS|Source POS present|Other source POS|No exact source|
|---|---|---|---|---|---|---|---|
|3000|359|377|13|21|632|28|110|
|5000|537|543|18|27|919|38|168|
|10000|866|777|38|41|1413|55|254|
|20000|1187|1014|74|59|1908|82|344|
|30000|1405|1119|95|74|2170|112|411|

### Probe candidate changes

|Query|First measurement and subsequent changes, lemma/POS (returned sense count)|
|---|---|
|saw|3000 saw/verb(4), saw/noun(5), see/verb(20), saw/noun(5)|
|went|3000 gan/verb(1), go/verb(68), wend/verb(4), went/noun(1), ween/verb(2)|
|children|3000 childer/noun(1), child/noun(10)|
|mice|3000 mouse/noun(12), mice/verb(1)|
|colour|3000 colour/adj(1), colour/noun(1), color/verb(8), color/noun(25), color/adj(1), colour/verb(1)|
|color|3000 colour/adj(1), colour/noun(1), color/verb(8), color/noun(25), color/adj(1), colour/verb(1)|
|centre|3000 center/noun(22), center/adj(1), center/verb(5), centre/noun(1)|
|center|3000 center/noun(22), center/adj(1), center/verb(5), centre/noun(1)|
|read|3000 read/verb(19), read/noun(5), rede/noun(2)<br>10000 read/verb(19), reed/noun(1), read/noun(5), rede/noun(2)|
|better|3000 well/adv(5), better/adj(3), good/adv(1), better/noun(1), better/verb(1), better/verb(4), better/noun(0), well/adj(5), good/adj(29)|
|gone|3000 go/verb(68), gone/contraction(0), gone/adj(13), gone/prep(1)|
|written|3000 write/verb(13), written/noun(1), written/adj(2)|
|brought|3000 bring/verb(8)|
|feet|3000 feet/noun(1), foot/noun(24), fut/noun(1)|
|geese|3000 miss<br>5000 goose/noun(7)|
|worse|3000 bad/adv(2), ill/adv(1), bad/adj(22), bad/adj(5), bad/adj(1), worse/verb(1), badly/adv(2), worse/noun(2), worse/adv(3)|
|best|3000 best/verb(2), better/adj(3), good/adv(1), best/verb(1), well/adv(5), best/adv(1), well/adj(5), best/noun(3), good/adj(29), best/adj(2), good/adj(1)|
|worst|3000 worst/verb(3), bad/adv(2), ill/adv(1), bad/adj(22), worst/adj(4), badly/adv(2), worst/noun(1)|
|isn't|3000 is/verb(1), isn't/noun(1)|
|would've|3000 miss|
|lead|3000 lead/noun(9), lead/verb(0), lead/verb(2), lead/verb(20), lead/noun(30), lead/adj(2)|
|wind|3000 wind/verb(8), wind/noun(18), wind/verb(9), wind/noun(1)|
|Polish|3000 miss<br>5000 polish/verb(5), polish/noun(3)|
|polish|3000 miss<br>5000 polish/verb(5), polish/noun(3)|
|May|3000 may/noun(1), may/verb(8), may/verb(2), may/noun(1)|
|may|3000 may/noun(1), may/verb(8), may/verb(2), may/noun(1)|
|don’t|3000 don't/noun(1), don't/verb(3), don't/intj(1), don't/contraction(0)|
|isn’t|3000 is/verb(1), isn't/noun(1)|
|would’ve|3000 miss|
|well-known|3000 miss<br>10000 well-known/adj(2)|
|self-aware|3000 miss<br>30000 self-aware/adj(2)|
|café|3000 miss<br>10000 café/noun(2)|
|give up|3000 miss|
|figure out|3000 miss|
|look after|3000 miss|
|don't|5000 don't/noun(1), don't/verb(3), don't/intj(1), don't/contraction(0)|

## Reproduction

From scripts/dictionaries in an isolated checkout with pinned M20.2 caches and a fresh ignored work/m205. No reuse of old trial destinations. Keep assertions enabled. Acquisition commands below are historical, reuse only the verified cached dialogue file. Confirm legal input via the read-only check below. Stop on any nonzero result or inadequate resources.

~~~powershell
curl.exe --fail --silent --show-error --max-time 30 --max-filesize 16384 https://api.github.com/repos/google-research-datasets/dstc8-schema-guided-dialogue/contents/test/dialogues_001.json
if(Test-Path work/m205/dialogues.json){throw 'exists'}
curl.exe --fail --silent --show-error --max-time 40 --max-filesize 2039827 --output work/m205/dialogues.json https://raw.githubusercontent.com/google-research-datasets/dstc8-schema-guided-dialogue/master/test/dialogues_001.json
~~~

The first 3k and 5k generations used internal minimum checks. After capacity dips we also waited for three consecutive samples 5 s apart above a further 50 MB margin before each subsequent process. The 3k A successful log was verified.log, following run.log and retry.log from the failed assumptions below.

~~~powershell
$env:PYTHONUTF8=1
[Console]::OutputEncoding=[Text.Encoding]::UTF8
@'
import sys,runpy
from pathlib import Path
def check(p,b):
 assert p.read_bytes()==b
Path.write_bytes=check
sys.argv=['audit_pipeline.py','en','text']
runpy.run_path(sys.argv[0])
'@ | python -B -
if($LASTEXITCODE){throw 'text'}
function Wait-StudyCapacity([int]$tier){
 python -c "import ctypes,time
m=(ctypes.c_ulonglong*8)()
m[0]=64
ok=0
for i in range(60):
 assert ctypes.windll.kernel32.GlobalMemoryStatusEx(m)
 ok=ok+1 if m[2]>900000000+5000*$tier else 0
 if ok>=3:break
 time.sleep(5)
assert ok>=3"
 if($LASTEXITCODE){throw 'capacity'}
}
python -B english_study.py prepare
if($LASTEXITCODE){throw 'prepare'}
foreach($n in 3000,5000,10000,20000,30000){
 if($n -gt 20000){
  Wait-StudyCapacity $n
  python -B english_study.py select $n
  if($LASTEXITCODE){throw 'select'}
 }
 foreach($mode in 'new','repeat'){
  Wait-StudyCapacity $n
  python -B english_study.py $mode $n
  if($LASTEXITCODE){throw 'pack'}
 }
 foreach($mode in 'repeat','new'){
  Wait-StudyCapacity $n
  python -B english_study.py check $n
  if($LASTEXITCODE){throw 'memory'}
  $log="work/m205/$mode/en/$n/run.log"
  if($n -eq 3000 -and $mode -eq 'new'){$log="work/m205/new/en/3000/verified.log"}
  if(Test-Path $log){throw 'exists'}
  node --expose-gc --max-old-space-size=480 feasibility.mjs en $n --english $mode > $log
  if($LASTEXITCODE){throw 'replay'}
 }
 Wait-StudyCapacity $n
 python -B english_audit.py $n
 if($LASTEXITCODE){throw 'comparison'}
}
Wait-StudyCapacity 30000
python -B english_source.py 30000
~~~

A/B paths are scripts/dictionaries/work/m205/{new,repeat}/en/{target count}/trial.dict. Source filenames matter. Used en-top3000.jsonl, m201/en/{5000,10000}.jsonl, m202/old/en/20000/sample.jsonl and m205/selection/30000/sample.jsonl. The last subset used two streamed passes, 355,349,883 B against a 500,000,000 B ceiling. Independent packs and audit reports matched per tier, including exact M20.2 pack bytes through 20k. Retained ignored trials, logs and source evidence. Only generator-owned SQLite and body temporaries removed by normal cleanup.

## Local production evidence · 31 December 2026

The owner chose the 30k prefix above, retaining all eligible source-supported forms, attribution and licensing. Both fresh runs used the existing optimized generator and pinned 355,349,883-byte sample. No reranking, new acquisition, backfill or relationship changes. The offline trial function now accepts a separate output directory. The optional --prod205 diagnostic switch keeps fresh replay files separate from the investigation.

|Fresh trial under scripts/dictionaries/work/prod205|Generator seconds|Peak RSS B|Sampled trial disk B at 50 ms|Bytes|
|---|---:|---:|---:|---:|
|new/en/30000/trial.dict|55.404|65,712,128|124,734,893|70,196,653|
|repeat/en/30000/trial.dict|59.280|65,826,816|137,317,805|70,196,653|

Both trials and their respective reports matched each other byte-for-byte. Both file hashes match the investigation candidate at work/m205/new/en/30000/trial.dict, SHA-256 `8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e`. Headroom is 803,347 bytes. The 30k contents, version and missing classifications above apply. Sampled disk can miss short peaks.

### Open findings for owner review before V1 closure

* EN01 covers contextual ambiguity, Polish and May fallback, guard failures including AA and AC, irregulars, degrees, variants, contractions including would've, NFC, split hyphenated readings and phrasal verbs. Explicitly review the indexed miss oneself, mixed good and well destination and other unresolved or zero-sense placeholders as additional relationship debt beyond the original wording. Review the 3,215 missing slots and ranking capacity separately. No safe source correction identified. Neither corpus establishes modern TV coverage or contextual precision.
* EN02 covers physical quota, coexistence, import performance, interruption, rollback, accessibility, restart and removal. The 140,144,410 B English logical estimate, 176,707,220 B with EN3k and 640,624,837 B combined logical estimate are offline projections only. Browser memory and durability remain unmeasured.
* EN03 covers multilingual isolation, persistence, identities, snapshots, deduplication, review history and recovery. All remain deferred. No new milestone IDs or manual passes.

### Production commands

From the repository root with the verified investigation cache intact, no previous prod205 directory or English 30k production destination, and assertions enabled. Run sequentially, stopping on any error. Retain the sustained memory wait and per-process checks described above.

~~~powershell
$env:PYTHONUTF8=1
Set-Location scripts/dictionaries
function Wait-StudyCapacity([int]$tier){
python -B -c "import ctypes,time
m=(ctypes.c_ulonglong*8)()
m[0]=64
ok=0
for i in range(60):
 assert ctypes.windll.kernel32.GlobalMemoryStatusEx(m)
 ok=ok+1 if m[2]>900000000+5000*$tier else 0
 if ok>=3:break
 time.sleep(5)
print('samples',i+1,'RAM',m[2])
assert ok>=3"
if($LASTEXITCODE){throw 'capacity'}
}
foreach($mode in 'new','repeat'){
 Wait-StudyCapacity 30000
 python -B -c "from english_study import *; preflight(30000); trial(30000,load(BASE/'rank.json'),'$mode',ROOT/'prod205')"
 if($LASTEXITCODE){throw 'generation'}
}
~~~

Continue in scripts/dictionaries with Wait-StudyCapacity defined. The read-only legal parser checks existing bytes. The diagnostic uses archived lower-tier inputs and fresh output locations. Compare fresh signatures to archived ones before using english_audit.compare on the equivalent archived streams. The 3k query order can differ due to the added straight apostrophe probe.

~~~powershell
Wait-StudyCapacity 30000
@'
from english_study import *
import runpy
preflight(30000)
def check(p,b):
    assert p.read_bytes()==b
Path.write_bytes=check
sys.argv=['audit_pipeline.py','en','text']
runpy.run_path(sys.argv[0])
assert (ROOT/'m202/en.sections.json').read_bytes()==(BASE/'en.sections.json').read_bytes()
data=(BASE/'dialogues.json').read_bytes()
assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()=='c5dd2b6494e9a1399e73103b8ebb232aec831d07'
dialogs=json.loads(data)
turns=[t['utterance'] for d in dialogs for t in d['turns']]
assert len(dialogs)==128 and len(turns)==1536 and turns==load(BASE/'play.json')
for mode in ('new','repeat'):
    folder=ROOT/'prod205'/mode/'en/30000'
    for name in ('trial.dict','report.json'):
        assert filecmp.cmp(folder/name,BASE/'new/en/30000'/name,shallow=False)
    p=folder/'trial.dict'
    assert p.stat().st_size==70196653<=71000000
    assert checksum(p)=='8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e'
    with p.open('rb') as f:
        n=int(f.read(8))
        assert f.read(64)==b'56ce50c3529344a5712113edd6654a7669829aa9650cfc362c9bd360e6b63255'
        h=json.loads(f.read(n))
        assert h['language']==h['target']=='en' and h['format']==h['schema']==1
        assert h['attribution']=='English Wiktionary contributors via Kaikki/Wiktextract'
        assert h['license']=='https://creativecommons.org/licenses/by-sa/4.0/'
print('inputs and both trials verified')
'@ | python -B -
if($LASTEXITCODE){throw 'pins'}
foreach($n in 30000,3000,5000,10000,20000){
 $modes=if($n -eq 30000){'repeat','new'}else{'new'}
 foreach($mode in $modes){
  Wait-StudyCapacity $n
  python -B english_study.py check $n
  if($LASTEXITCODE){throw 'capacity'}
  $dir="work/prod205/$mode/en/$n"
  if($n -ne 30000){New-Item -ItemType Directory $dir -ErrorAction Stop | Out-Null}
  if(Test-Path "$dir/run.log"){throw 'exists'}
  node --expose-gc --max-old-space-size=480 feasibility.mjs en $n --english $mode --prod205 > "$dir/run.log"
  if($LASTEXITCODE){throw 'validation'}
  Get-Content "$dir/run.log" | Select-String 'validated|guard |evaluation|play |peak RSS|passed'
 }
}
Wait-StudyCapacity 30000
@'
from english_study import *
from english_audit import compare,folder
preflight(30000)
last=None
for n,expected,success in zip(TIERS[:5],[(1504,13181),(1582,13544),(1698,13714),(1783,13799),(1798,13880)],[18470,26636,42614,66821,84614]):
    fresh=ROOT/'prod205/new/en'/str(n)
    old=folder(n)
    for name in ('paired.json','indexed.jsonl'):
        a,b=fresh/name,old/name
        if not filecmp.cmp(a,b,shallow=False):
            assert n==3000 and name=='indexed.jsonl'
            with a.open('rb') as x,b.open('rb') as y:
                assert set(x)==set(y)
    with (fresh/'indexed.jsonl').open('rb') as f:assert sum(1 for _ in f)==success
    probes={v['word']:v for v in load(fresh/'probes.json')}
    for v in load(old/'probes.json'):
        assert v==probes[v['word']]
    paired=load(fresh/'paired.json')
    assert list(map(len,paired))==[1865,14650]
    assert tuple(sum(b for w,b in l) for l in paired)==expected
    if last:
        for before,after in zip(last,paired):
            assert all(w==v and (b or not a) for (w,a),(v,b) in zip(before,after,strict=True))
    last=paired
    print(n,success,expected,flush=True)
    compare(30000,n)
'@ | python -B -
if($LASTEXITCODE){throw 'comparison'}
~~~

### Fresh validation and replay results

The two trusted validations confirmed the pinned version, schema, English target, integrity, references, attribution and counts. Both yielded 101,124,064 B rows plus keys and 39,020,346 B surface index. A staged 152 rows (215,522 B) in 86.15 ms and activated in 62.89 ms on the synthetic subset. B stopped after validation. The full corpus tables above including rates and marginal gains reproduced with identical per-token flags and no losses. All staged probes reproduced, including the new 3k straight don't check alongside the curly spelling. The 3k indexed signatures matched as an unordered set after the probe order change. Other indexed streams were byte-identical.

|Replay|Validation ms|Sampled heap B|Peak RSS KiB|Indexed|Hits|Misses|Rejected|Errors|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|3k|2424.7|130669952|323392|18474|18470|1|3|0|
|5k|3528.0|226119248|367216|26640|26636|1|3|0|
|10k|5318.5|181791456|417804|42618|42614|1|3|0|
|20k|7214.8|360115696|506156|66826|66821|1|4|0|
|30k A|7758.6|370462688|511328|84620|84614|1|5|0|
|30k B|7185.9|261271272|373968|n/a|n/a|n/a|n/a|n/a|

Every prior ID and hit survived. Shared lexical identities and sense signatures matched. All changed shared analyses had new outgoing destinations or incoming same-POS evidence. Retired placeholders resolved. No unexplained changes. The single indexed miss remains oneself. Rejected spellings are exactly the sets described above.

|Prior to 30k|IDs|Hits|Associations|Shared|Queries gaining readings|Added|Heads|Forms|Linked|Placeholders added|Retired|Outgoing|Incoming|New ambiguity|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3k|24584|18470|37977|37720|787|1350|252|398|626|74|257|167|2108|224|
|5k|35469|26636|52925|52645|819|1331|240|416|596|79|280|165|2309|231|
|10k|55975|42614|79548|79297|688|976|121|361|437|57|251|159|2140|183|
|20k|85016|66821|115559|115427|352|463|44|237|161|21|132|74|1053|88|
|30k candidate|104718|84614|140018|140018|0|0|0|0|0|0|0|0|0|0|

### Local production artifact

Created `scripts/dictionaries/work/en-top30000.dict` exclusively after the checks above. It matched both fresh trials and both archived trials byte-for-byte, 70,196,653 bytes, SHA-256 `8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e`. The three production headers and file lengths total 70,000 selected, 55,389 defined, 533,891 indexed spellings and 326,491,895 file bytes. No installation or distribution.

~~~powershell
Wait-StudyCapacity 30000
@'
from english_study import *
preflight(30000)
dest=ROOT/'en-top30000.dict'
paths=[base/mode/'en/30000/trial.dict' for base in (ROOT/'prod205',BASE) for mode in ('new','repeat')]
def verify(p):
    assert p.stat().st_size==70196653<=71000000
    assert checksum(p)=='8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e'
    assert filecmp.cmp(paths[0],p,shallow=False)
for p in paths:verify(p)
with paths[0].open('rb') as src,dest.open('xb') as out:
    shutil.copyfileobj(src,out)
verify(dest)
for p in paths:assert filecmp.cmp(dest,p,shallow=False)
totals=[0]*4
for p in [ROOT/'de-top20000.dict',ROOT/'es-top20000.dict',dest]:
    with p.open('rb') as f:
        n=int(f.read(8))
        version=f.read(64)
        data=f.read(n)
        assert hashlib.sha256(data).hexdigest().encode()==version
        v=json.loads(data)['vocabulary']
        values=[v['targets'],v['defined'],v['forms'],p.stat().st_size]
        print(p,values,checksum(p))
        totals=[a+b for a,b in zip(totals,values)]
print(totals)
assert totals==[70000,55389,533891,326491895]
'@ | python -B -
if($LASTEXITCODE){throw 'production'}
~~~
