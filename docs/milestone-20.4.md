# M20.4 Spanish production · 30 December 2026

**[Provisionally accepted by the owner](milestone-20.4-acceptance.md), including corrected production, measured costs and deferred checks.** The owner chose exactly 20,000 targets, a hard 153,000,000-byte file ceiling, the pinned FrequencyWords/OpenSubtitles2018 ranking and English Wiktionary via Kaikki/Wiktextract, with all three reviewed decir relationships. Authorization covers local generation and automated verification only. M20.3 remains provisionally accepted. No installation, distribution or publication. The owner separately authorized [M20.5 investigation and subsequently 30k local production](milestone-20.5.md).

## Production evidence

|Measure|Result|
|---|---|
|Ignored destination|scripts/dictionaries/work/es-top20000.dict|
|Bytes / remaining|151,254,704 / 1,745,296|
|SHA-256 of both independent trials|59e87ceea7f3d5a43ec250ea1b56f030338b8c9d970a12f836dc946d8da37413|
|Manifest SHA-256 / version|949e70d04c6fdf53fd8695465481e4910594904d1e37792c6cb7e30fa14dbb75|
|Frequency manifest hash|70c5653b6db55d9f51ceb5fb10c6b141a38aaf1c8b5db50edde0d1e68bcdcaa7|
|Format / schema / ID / direction|1 / 1 / enwiktionary-es / es → en|
|DE20k + ES20k + EN3k file bytes|105,040,538 + 151,254,704 + 19,416,496 = 275,711,738|

Fresh processes in work/m204/links/{new,repeat}/es/20000 produced identical trial.dict and report.json bytes. Applying the [resource methodology](#resources-and-adaptation) below, generation took 13.712 / 82.114 s, lifetime peak working set 47,046,656 / 46,407,680 B and sampled trial disk 283,387,568 / 302,474,702 B. Available RAM at starts was 1,629,495,296 / 1,560,887,296 B. Timing varied substantially. Samples every 50 ms can miss peaks.

|Pack|Defined / missing|Entries / senses|Indexed keys|Tagged forms / inflections|form_of|Legal hits / misses (2,106)|Play hits / misses (5,939)|
|---|---|---|---:|---|---:|---|---|
|3k|2,790 / 210 (93%)|69,511 / 79,998|111,656|159,047 / 158,291|68,318|1,680 / 426 (79.77%)|4,970 / 969 (83.68%)|
|Corrected 10k|8,142 / 1,858 (81.42%)|128,287 / 146,806|241,650|338,997 / 337,707|123,543|1,960 / 146 (93.07%)|5,421 / 518 (91.28%)|
|Plain 20k|13,798 / 6,202 (68.99%)|160,323 / 183,321|336,694|467,496 / 465,786|150,924|2,001 / 105 (95.01%)|5,576 / 363 (93.89%)|
|Corrected 20k|13,798 / 6,202 (68.99%)|160,326 / 183,324|336,697|467,496 / 465,786|150,927|2,001 / 105 (95.01%)|5,576 / 363 (93.89%)|

Every plain 20k body line matched in order. Only the three [reviewed nonlexical verb records](#reviewed-experimental-correction) followed, each adding one sense, one spelling and one form_of edge to decir. The header records the supplement and updated counts and integrity data. Net +1,861 B at 20k, independently equal to the 10k delta. Only auxiliary count (+3 to 143,944) and indexed keys changed in the audit report. No change to the 14,574 lexical keys, 2,165 multiple targets, maximum fanout 11, 448,742 verb forms, zero exactly redundant forms, one duplicate entry filtered or zero invalid entries. Same 331 incomplete targets and identical ordered missing list (6,136 no headword, 60 relationship only, six no definition). The pinned [archive classifications](#provenance-ranking-and-missing-evidence) therefore carry over unchanged, including 5,388 absent and 705 near. No backfill or accent repair.

Against corrected 10k, the next 10,000 ranked slots add 5,656 definitions, 32,039 entries, 36,518 senses, 95,047 indexed keys, 128,499 tagged forms and 27,384 form_of edges for 34,956,545 B. Gains are 41 legal and 155 dialogue occurrences. Both corrections alone change zero corpus hits. See [evaluation](#evaluation) for cached CC0 provenance, extraction, exact/fallback and ambiguity counts. Historical theatre and legal prose measure token retrieval only. Contextual precision and modern subtitle performance remain unknown.

### Production replay and limitations

The [storage model](#storage-before-any-approval) gives 216,730,874 B rows plus primary keys and 106,247,018 B index pairs, totaling **322,977,892 B** (322.98 MB), or **447,803,216 B** (447.80 MB) alongside 3k. Both increase by 2,914 B over plain 20k. Browser quota, actual memory, full import responsiveness, persistence and durability remain unmeasured.

The first memory preflight stopped before Node at 842,670,080 B. Retried after available RAM exceeded 850 MB. The first corrected replay then exited 134 (V8 heap exhaustion at 480 MiB old space, before signature output). This is separate from the investigation's 288 MiB failure. Retained its empty log. For both corrected inputs the offline driver copied retained string keys/IDs through Buffer and capped cached paradigms at 16 instead of 48, with the same 480 MiB setting, explicit GC and unchanged resolver, limits, validator and checks. Production code unchanged.

Fresh dry validation used the [counting sink and synthetic replacement procedure](#regression-and-import-evidence). Control, corrected 10k and plain 20k took 5,470.3 / 15,254.5 / 27,744.6 ms with diagnostic peak RSS 509,284 / 590,984 / 613,188 KiB. Corrected A/B started with 997,044,224 / 949,731,328 B available. Each staged 106 rows (532,343 B) separately in fake-indexeddb. Full dry validation checked the manifest version, Spanish language, format/schema, source and article attribution, integrity, counts and unique IDs. Synthetic writes tested interrupted rollback, activation, es-MX, German/English isolation and removal.

The [morphology probes](#morphology-findings) held at corrected 20k, including quepo, pingüino, fui → ir and ser, tener variants, accents, NFC, agreement, regional alternatives and vino/sobre/bajo ambiguity. Each reviewed clitic changed from missing to exactly one defined decir verb with its combined-object analysis. No other probe reading lost. Unresolved vos and vergüenza readings remain alongside valid ones. pinguino, verguenza, dimelo and qzxñ still miss.

Dry A/B took 25,467.4 / 30,805.0 ms, peak process RSS 625,308 / 610,720 KiB. Synthetic stage/activate took 330.44/236.53 and 140.86/144.16 ms respectively. The final destination matched both files byte for byte and by SHA-256.

All five replays returned 111,656/111,656 control spellings, 2,803/3,000 control targets and zero errors. Both corrected 20k signature streams and paired corpus vectors matched plain 20k byte for byte. Corrected 10k matched its plain counterpart. Probe order and readings matched corrected 10k. Only the three missing clitics changed from plain 20k. No corpus type losses.

|Start → corrected 20k|Canonical IDs retained|Shared / original candidate associations|Additions / queries affected by additions|Retired placeholders|Changed outgoing / incoming analyses|Newly ambiguous|
|---|---|---|---|---:|---|---:|
|3k|69,511 / 69,511|122,259 / 122,480|372 / 332|221|12 / 327|77|
|Corrected 10k|128,287 / 128,287|122,559 / 122,594|72 / 63|35|2 / 168|24|
|Plain 20k|160,323 / 160,323|122,631 / 122,631|0 / 0|0|0 / 0|0|

All shared lexical identities and sense signatures matched. Retirements and changed analyses passed the same-POS edge audit below. Of 372 additions across 254 distinct IDs, 323 match a tagged form, 12 a lexical head, 18 a nonlexical head, 16 an existing link to a new lexical reading and three a new link to an existing noun (mara → maga, vendos → vendo, checos → checo). Against corrected 10k the corresponding counts across 64 IDs are 49, 3, 12, 7 and 1 (checos). These are source relationships, with contextual suitability still open. Final ambiguous control keys 7,553. No unexplained differences.

### Production reproduction

From scripts/dictionaries on Windows x64 use a fresh isolated copy of the pinned work tree before production, with no links/{new,repeat}/es/20000, prod204 or destination. Keep assertions enabled. No downloads. Match the input SHA-256 table below, including m202/old/es/rank/ranking.json. Reapply reviewed_link to the pinned archive as in spanish_links.py, comparing the encoded rows against z-decir-links.jsonl in memory instead of opening existing files for writing. Likewise run audit_pipeline.py es text --spanish with Path.write_bytes replaced by byte equality checks against existing keys.json, play.json and es.sections.json. All matched.

~~~powershell
foreach($mode in 'new','repeat'){
  python -B profile_pipeline.py $mode es 20000 --spanish-links
  if($LASTEXITCODE){throw 'generation'}
}
fc.exe /b work/m204/links/new/es/20000/trial.dict work/m204/links/repeat/es/20000/trial.dict
if($LASTEXITCODE){throw 'bytes'}
Get-FileHash work/m204/links/*/es/20000/trial.dict
~~~

Replays used the following command shape, in order, one process per input. For isolation, Python passed feasibility.mjs via stdin with file routing and the bounded retry adjustments described above. Keep the trial path under m204, select repeat for the last input, and redirect root+tier diagnostic reads and writes to separate work/prod204/{control,ten,plain,a2,b} folders. Keep base+'new/es/' references unchanged. Compare paired.json and results.jsonl to the corresponding uncorrected checkpoint for each size. For audit_pipeline.py es compare --spanish run compare() over 3k → corrected 20k and corrected 10k → corrected 20k, pointing at the respective packs and signatures and using each starting tier's ID denominator. Local Python stdin driver copies are retained under ignored work/prod204 for exact routing.

~~~text
node --expose-gc --max-old-space-size=480 --input-type=module - es 3000 --spanish
node --expose-gc --max-old-space-size=480 --input-type=module - es 10000 --spanish-links
node --expose-gc --max-old-space-size=480 --input-type=module - es 20000 --spanish
node --expose-gc --max-old-space-size=480 --input-type=module - es 20000 --spanish-links
node --expose-gc --max-old-space-size=480 --input-type=module - es 20000 --spanish-links
~~~

Stop on any error, insufficient resources, input drift, discrepancy, unexplained change or budget violation. Only after passing all candidate checks, use exclusive creation (Python open with xb) for work/es-top20000.dict and compare the final bytes and digest against both runs. Leave an existing destination untouched.

## Historical investigation and recommendation · 29 December 2026

Consider **10,000 selected targets with three reviewed decir links and a hard file ceiling of 118,000,000 bytes**. This leaves 1,701,841 B above the measured 116,298,159 B. The margin is a proposal for review, not permission for additional content. Keep the pinned ranking and sources. Reverify hashes and stop for review on unexpected drift. No installed storage budget assumed.

The 5k alternative has the highest initial gains per byte and adds quepo. The 10k tier also reaches pingüino and adds another 181 distinct play forms. The 20k tier adds 5,656 defined targets efficiently, but gains only 155 additional play tokens and 41 legal tokens while adding about 77 MB of logical storage. Its 6,202 missing slots, many near spellings and more competing analyses warrant caution. The choice prioritizes breadth and replacement cost together. A 95% definition gate would reject even the original control.

## Measured tiers

Same optimized generator and format 1/schema 1. Unique selected NFC keys, including misses, form the denominator. Defined requires a lexical entry at that key with a definition. Lexical keys count distinct lexical headword spellings including auxiliary records. Forms include tagged alternatives. Indexed keys include headwords and forms. Multi = targets with multiple lexical records. Max index fanout was 11 throughout.

|Selected|Defined|Missing|Rate|Lexical keys|Entries|Senses|Forms|Indexed keys|Multi|File B|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3000|2790|210|93.00%|3934|69511|79998|159047|111656|617|60031731|
|5000|4423|577|88.46%|5706|92031|105709|222721|157171|892|80586708|
|10000|8142|1858|81.42%|9366|128284|146803|338997|241647|1472|116296298|
|20000|13798|6202|68.99%|14574|160323|183321|467496|336694|2165|151252843|
|10000 + links|8142|1858|81.42%|9366|128287|146806|338997|241650|1472|116298159|

Incremental gains for unchanged methodology against previous tier. Relative miss reduction divides net new hits by previous misses on the same token sequence. No lost hits on either document. The additional 1,861 B of the separate link trial had no effect on either document or selected definition counts.

|To|Δ defined|Δ B|B/extra defined|Legal gain|Legal miss reduction|Play gain|Play miss reduction|
|---|---:|---:|---:|---:|---:|---:|---:|
|5000|1633|20554977|12587.2|169|39.67%|240|24.77%|
|10000|3719|35709590|9601.9|111|43.19%|211|28.94%|
|20000|5656|34956545|6180.4|41|28.08%|155|29.92%|

### Storage before any approval

Decimal MB = 1,000,000 B. Same M20.3 model. Sum UTF-8 JSON entries including surfaces plus serialized primary keys and each serialized surface index key and primary key pair. Coexistence adds the existing 3k logical estimate. Combined files add German production (105,040,538 B) and current English 3k (19,416,496 B) to one Spanish file. Future English expansion unknown.

|Tier|Rows + PK B|Index pairs B|Logical B|With 3k B|Combined files B|
|---|---:|---:|---:|---:|---:|
|3000|85720810|39104514|124825324|–|184488765|
|5000|115362667|53736461|169099128|293924452|205043742|
|10000|166531988|79443427|245975415|370800739|240753332|
|20000|216728608|106246370|322974978|447800302|275709877|
|10k + links|166534254|79444075|245978329|370803653|240755193|

The model includes logical index key payloads. Physical index structures, metadata, transaction buffers, compression, pages, journals, browser overhead, free reserve and other data are excluded. A file-size quota check cannot prove enough staging space. Storage pressure is a material owner validation risk. No browser storage, memory, responsiveness or persistence conclusions.

### Resources and adaptation

Windows x64, 8,241,958,912 B RAM, Python 3.13.6, Node 24.5.0, fake-indexeddb 6.2.4. Fresh process per generation, two independent runs per row. Wall time for generate including input checksum, SQLite audit, serialization, copy and cleanup. Windows lifetime peak working set via GetProcessMemoryInfo. Largest observed sum of trial file lengths sampled every 50 ms including in-progress output, excluding inputs, other trials and later replay logs. Short peaks may be missed. Concurrent diagnostics affected timing, especially the corrected pair. No controlled speedup claim.

|Tier|Seconds A/B|Peak RSS B A/B|Sampled disk B A/B|
|---|---:|---:|---:|
|3k|14.382 / 13.871|34836480 / 34607104|116667123 / 99889907|
|5k|18.770 / 19.075|36896768 / 36765696|145610708 / 160290772|
|10k|27.323 / 27.166|40390656 / 40280064|229554794 / 211729002|
|20k|36.799 / 39.346|46931968 / 47140864|283385707 / 302471292|
|10k + links|43.559 / 32.459|39223296 / 40595456|226410927 / 232572103|

Rank once 8.183 s, peak 123,772,928 B. Reused pinned selected inputs through 10k. Only after repeat 10k passed, 831,397,888 B RAM available and 152,542,031,872 B free disk, selected 20k via two streamed passes, 14.735 s, peak 79,011,840 B, 107,437,113 B subset. Required >550 MB available RAM and >4 GB disk for Python starts, 500 MB subset ceiling. Generator stayed under 48 MB per pack run. Both 20k runs passed. No 50k trial. Retained ignored evidence, no destructive cleanup.

## Provenance, ranking and missing evidence

Cached [FrequencyWords](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/README.md) by Hermit Dave, OPUS OpenSubtitles 2018 content/2018/es/es_50k.txt at commit 525f9b560de45753a5ea01069454e72e9aa541c6. [Spanish export](https://kaikki.org/dictionary/Spanish/kaikki.org-dictionary-Spanish.jsonl.gz) of English Wiktionary contributors via Kaikki/Wiktextract, Tatu Ylonen, LREC 2022. Modified 2026-10-30, retrieved 2026-12-21. Verified existing [source pins](../scripts/dictionaries/frequency.json) and [shortlist](../scripts/dictionaries/shortlist.json), no refresh. Keep article/history URLs, modifications, credits, license notices and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) share-alike on adaptations. MIT software terms do not grant subtitle rights. Preserve [earlier source caveats](milestone-20.1.md#source-inventory-and-approval-boundary) and historical licensing/version questions. No distribution clearance or publication.

|Input|SHA-256|
|---|---|
|es.txt|dcff3ad4316192f4dc4ff7d26e637c6ff314ef1ca0f3f720c5649018a71056c0|
|Spanish.gz|b25cd18584e510c516e4c9afac42a87e5acfd6bc1a13ea96a94057899521a427|
|Decompressed compact stream|035f6605169f34201b7335686ef51fdbb908826d6b50c98f9e87d0688b0713aa|
|20k ranking including scores|b37f5f63a5ec5e08ecd441cb1c2fbfc8e44ca2d0366103ce5995718185b00911|
|3k es-top3000.jsonl|6486b3ed8d07cbca00c11baff58f1aa1a92ff444e4960609297946e7cf0a572a|
|5k m201/es/5000.jsonl|22f67969c8d185fdde53a01f48adbc80b008fa48ac6178b2026e9fc465c33737|
|10k m201/es/10000.jsonl|aae9f71ada6a038679e7518049627cd2a61f89075b7e5f0505fcf67d6b366603|
|20k m204/selection/sample.jsonl|6f04aa1963eb51836f37fca5721db835aef2ca76faf3e93c859b4ad7074a4ae4|
|m204/z-decir-links.jsonl|d7903a2d7d264aa86d07723a4851d1bb4351cbe97abd284f6670d65da365c50b|

Sum positive NFC word counts including internal apostrophes and hyphens. The compact Spanish stream keeps single-word records matching counts through headword, form or form_of destination, with selected fields only. Exclude name and nonlexical POS as candidates, suppress repeated four-character runs, use attested tagged forms, direct form links and eligible lexical roots, cycle guard and depth eight. Consult initial capitals only on miss. Equal rational split among distinct roots and descending score with Unicode ties. Unexcluded unknowns can rank unchanged. These are candidate lemmas, including residual inflections, fragments and names. Exact scores matched cached M20.2 and control prefix. Select headwords, target paradigms and incoming links, retaining other records sharing those spellings. Filter unsupported tags and multiword constructions. Never strip accents for lookup.

Raw diagnostic sorted 49,714 frequency.counts('es') keys by (-count, key). Exact overlaps with current prefixes 1,730 / 2,836 / 5,451 / 10,192. Surface ranking splits paradigms and loses capitalization context. No independent advantage shown. Keep original pins and ranking without backfill.

Full Spanish archive scan for each missing key. First matching flag wins in column order. NFC = equivalent different encoding. Name = name POS exact or case neighbor. Inflection = form_of or retained morphology tags. Variant = alt_of or alternative tag. Unsupported = skipped/unrecognized form tags. Exact = other headword evidence without emitted definition, including filtering and unresolved lexical relationships. Near = case/diacritic neighbor using diagnostic lowercase and combining-mark removal only. Absent = no tested signal in the snapshot. No residual unassigned rows. Causes can remain unknown, including names among apparently absent strings. These are evidence categories, not linguistic truth.

|Tier|Missing|NFC|Name|Inflection|Variant|Unsupported|Exact|Near|Absent|Overlapping flags in same order|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
|3k|210|0|1|2|11|0|1|19|176|0/1/2/12/0/14/24/176|
|5k|577|0|2|3|15|0|2|61|494|0/2/3/16/0/18/67/494|
|10k|1858|0|3|7|34|0|8|194|1612|0/3/7/37/1/42/207/1612|
|20k|6202|0|3|16|73|3|14|705|5388|0/3/16/77/6/83/735/5388|

Examples include dia (name evidence), adentrarse (inflection), atras (variant), caperuza (unsupported tag signal), personarse (exact), aca (near) and abby (absent). Multiple signals need review before any mapping. Across selected targets, 100/132/234/331 had at least one missing same-POS lexical destination. These overlap the categories and include defined targets. The importer permits unresolved lexical references. All required source references passed.

## Evaluation

[Creative Commons BY 4.0 Spanish legal code](https://creativecommons.org/licenses/by/4.0/legalcode.es), [CC0 policy](https://creativecommons.org/policies/), M20.2 download 2026-12-29, 53,518 B SHA-256 dafe5c30896c311e7010781b45bdf40f14f061bc60e8027c3e6dd59cb0d051db. Verified and reparsed all eight sections with headings, excluding site chrome and bottom notice.

[CORMA](https://www.corma.ugent.be/en/consult-the-corpus/corpus-test/) offers modern speech but includes speaker metadata and pseudonymised real conversations. Excluded on privacy grounds. No representative licensed modern sample acquired. Instead selected one complete Spanish philosophical dialogue. [Juan Valera (1824–1905)](https://data.cervantesvirtual.com/person/34), [Asclepigenia, first published 1878](https://www.cervantesvirtual.com/research/juan-valera-creacion-y-critica--actas-del-viii-congreso-de-literatura-espanola-contemporanea-universidad-de-malaga-15-16-17-y-18-de-noviembre-de-1994/85e5843f-5702-497e-9d20-dd71a8e9d8fa.pdf#page=152), public-domain original. [SpanDraCor](https://dracor.org/span) editors María Concepción Jiménez, Teresa Santa María Fernández and José Calvo Tello, adapted from [BETTE](https://github.com/HDAUNIR/BETTE), GHEDI/UNIR 2016 text 0.2, structure 2.0. [DraCor default CC0](https://www.dracor.org/doc/credits) checked before acquisition, TEI header declares free availability, no contrary license found. Credit Fischer et al., [Programmable Corpora](https://doi.org/10.5281/zenodo.4284002). [Official TEI](https://raw.githubusercontent.com/dracor-org/spandracor/main/tei/valera-asclepigenia.xml) snapshot 2026-12-29, Git blob bf9f4c1a061f48323fa8396bed72f7f0a9ac075e verified against repository metadata. 66,062 B, SHA-256 b8ddab923afdbebd94305463df2501c5143ad912fbe1b6a21b0f698c015db51e. CC0 permits text processing, adaptation and redistribution without required attribution, no trademark grant. Voluntary credit above, no republication.

Extract all 193 sp/p speeches, preserve inline hi and child tails, exclude stage directions, speakers and metadata. Collapse whitespace, no sampling or seed. Per paragraph/section production ICU segmentWords, letter-bearing word-like segments, NFC case and accents retained. All eligible occurrences and distinct NFC spellings, including misses. Default resolver possibleInitial false. Hit includes any returned candidate, even unresolved. Exact indexed hit versus fallback-only (supported initial capitalization or apostrophe handling). Ambiguous = multiple candidate records over all eligible items. Inflected = returned explicit inflection analysis. These overlap. Domains are independent of selection by acquisition, but shared phrases, adaptations and dictionary examples cannot be deduplicated against subtitle counts. A single historical work with classical names and a repetitive legal text cannot establish modern subtitle coverage or contextual precision. No annotated sample.

**Legal, 2,106 tokens and 598 types**

|Selected|Token hits|Miss|Exact/fallback|Ambiguous|Inflected|Type hits|Miss|Exact/fallback|Ambiguous|Inflected|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3000|1680 (79.77%)|426|1438/242|1209 (57.41%)|664|382 (63.88%)|216|335/47|193 (32.27%)|239|
|5000|1849 (87.80%)|257|1502/347|1314 (62.39%)|790|438 (73.24%)|160|382/56|211 (35.28%)|273|
|10000|1960 (93.07%)|146|1600/360|1339 (63.58%)|852|513 (85.79%)|85|447/66|230 (38.46%)|314|
|20000|2001 (95.01%)|105|1639/362|1344 (63.82%)|867|546 (91.30%)|52|478/68|235 (39.30%)|327|

**Historical dialogue, 5,939 tokens and 2,083 types**

|Selected|Token hits|Miss|Exact/fallback|Ambiguous|Inflected|Type hits|Miss|Exact/fallback|Ambiguous|Inflected|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3000|4970 (83.68%)|969|4493/477|3339 (56.22%)|1709|1353 (64.95%)|730|1182/171|578 (27.75%)|908|
|5000|5210 (87.73%)|729|4728/482|3437 (57.87%)|1848|1512 (72.59%)|571|1337/175|645 (30.96%)|1020|
|10000|5421 (91.28%)|518|4925/496|3497 (58.88%)|1947|1693 (81.28%)|390|1511/182|692 (33.22%)|1111|
|20000|5576 (93.89%)|363|5070/506|3534 (59.50%)|2015|1819 (87.33%)|264|1628/191|723 (34.71%)|1174|

Paired transitions at 5k/10k/20k recovered 56/75/33 legal types and 159/181/126 play types. Of those, 39/61/28 and 124/163/114 occurred just once respectively. This measures within-document rarity only. Gains include acierto, Consientes and Deslumbrante alongside names such as Minerva. A learner may value quepo or pingüino differently from proper names. No automatic sense selection or quality score.

## Morphology findings

Recounted all tagged records. Verb counts 153,719/159,047 (96.65%, 96.7% rounded to one decimal), 215,054/222,721, 326,636/338,997 and 448,742/467,496. Zero exactly repeated serialized form objects within an entry at any tier. 3k had 108,597 distinct form keys and 112,772 distinct entry/form associations. Multiple analyses per association and homographs make blanket deduplication unsafe. No form removed.

|Probe group|Observed evidence|
|---|---|
|Irregular|fui returns ir and ser. haya returns haber and noun haya. hubiera returns haber. quepo reaches caber (#4190) from 5k, matching first-person present evidence.|
|Accents|si conjunction vs sí particle, pronoun, interjection and noun. el article vs él pronoun. termino and terminó link to terminar with present vs preterite tags. término noun retained. año vs ano and té vs te remain distinct.|
|Agreement|alto retains adjective, noun and other readings. alta retains adjective alto and noun alta. altos and altas keep adjective and noun readings. niñas includes niña, niño and niñe.|
|Regional|tienes, tenés (with-voseo tag), tenéis link to tener. ordenador and computadora remain separate with Spain and Latin American usage evidence. coche and carro are distinct nouns. Expanded coche also reaches cochino, requiring contextual review.|
|Ambiguity|vino noun and venir. sobre preposition, noun and sobrar. bajo adjective, noun, adverb, preposition and bajar.|
|Marks and controls|NFD año matched NFC. vergüenza has a noun and unresolved verb evidence. pingüino hits from 10k. pinguino, verguenza, dimelo and synthetic qzxñ remain misses on the proposed trial. No automatic accent repair.|
|Clitics|hacerlo and comiéndolo reach hacer and comer from 3k. All named probes are single word segments. The following three failures were lexical selection gaps.|

### Reviewed experimental correction

The pinned Spanish archive includes these verb senses with form_of targets that contain a combined-object description instead of a standalone lemma. This prevents direct selection through decir (#28). The compact shortlist also omits diciéndoselo. The underlying full entries explicitly link to decir#Spanish and individual pronouns. No spelling inference is needed.

|Surface|Pinned sense ID|Attested analysis|Control tiers → 10k supplement|
|---|---|---|---|
|dímelo|en-dímelo-es-verb-EDlM-GtD|second-person singular imperative, me + lo|missing → decir|
|decírmelo|en-decírmelo-es-verb-mER2NiVv|infinitive, me + lo|missing → decir|
|diciéndoselo|en-diciéndoselo-es-verb-TSuwYrcl|gerund, le/les + lo|missing → decir|

[spanish_links.py](../scripts/dictionaries/spanish_links.py) checks the archive digest and exact language, verb POS, spelling, sense ID, explicit Spanish links, tags, form_of description and matching gloss. It compacts only these three relationships, retaining the original analysis note and changing the link destination to decir. No examples or new definitions. A separate hashed JSONL feeds the existing generator only under --spanish-links. The plain generator, shortlist, ranking, identity and production paths remain untouched. No generalized pronoun splitting. Other verbose destinations need separate review. Tested at 10k only. The proposed ceiling applies only to this configuration.

Every original 10k body line matched in order before the three appended nonlexical records. No tagged forms added. Three new keys, no changes to the selected denominator or missing list. Both generated corrections matched byte for byte. The validator and staged probes returned defined decir candidates with the combined-object notes. Full control signature files and corpus hit vectors matched uncorrected 10k byte for byte. Zero gain on the two documents is consistent with rare constructions.

## Regression and import evidence

Every original entry ID was rehashed against canonical content excluding source filename and ID. All 69,511 survived at each tier. Replayed all 111,656 successful control spellings plus targets, historical probes and corpora through resolveSpellings with the normal 64-row read budget. This tests default resolution independently of the worker segmentation gate. Zero lost control hits and zero errors. All tiers retain 2,803 resolver hits among the original 3,000 slots. Candidate order was checked on probes, exhaustive set comparison by record ID. For each retained association compare actual lexicalIdentity (language, NFC lemma, POS, tags and sense signatures), serialized sense hash and full candidate JSON digest.

|Tier|Shared associations|Added / affected queries|Retired placeholders|Outgoing / incoming analysis changes|Ambiguous control keys|Newly ambiguous|
|---|---:|---:|---:|---:|---:|---:|
|3k|122480|0 / 0|0|0 / 0|7476|0|
|5k|122381|152 / 136|99|2 / 76|7499|23|
|10k, either|122294|300 / 269|186|10 / 159|7529|53|
|20k|122259|372 / 332|221|12 / 327|7553|77|

No changed lexical identity or sense signature among survivors. Retirements were nonlexical relationships with a newly returned same-POS lexical destination. Existing readings gained resolved outgoing or incoming evidence, each matched by spelling, part of speech and destination. New entries can add a homograph or resolve a relationship, e.g. the archivo verb reading reaches archivar. No unexplained changes. No claim that every added reading is useful in context.

Node dry validation used dictionaryStore.install with expected Spanish language, active version check, real header/schema/attribution, source and article references, counts, hashes, integrity, shape and duplicate ID checks. A counting sink replaced only full entry writes. Restored ordinary fake-indexeddb writes for synthetic probe packs, testing interruption with old pointer retention, activation, lookup, es-MX fallback, German and English isolation and removal. One run per successful row below. Stage/activate and dry in ms. Peak KiB covers validation plus replay, not browser memory. Subset timings cannot predict a full real import.

|Tier|Dry|Probe rows/B|Stage/activate|Node peak KiB|
|---|---:|---:|---:|---:|
|3k|3146.1|97/498935|128.59/141.82|483088|
|5k|4409.7|100/528365|109.34/122.74|536016|
|10k|6127.0|103/530378|128.09/120.78|599164|
|20k|12207.8|103/530482|129.96/121.99|635328|
|10k + links|6491.5|106/532239|122.31/132.69|600500|

The first 288 MiB old-space attempt passed 3k then failed during 5k replay with V8 heap exhaustion. Kept the validated generation outputs. Bounded the repeated paradigm cache to 48 rows, streamed signatures, aggregated control-only metrics and discarded unnecessary per-word sets. Reran all tiers with 480 MiB V8 old space and >850 MB available RAM at each start (observed 1.23–1.48 GB), explicit periodic GC during dry validation and index scan. The old-space setting does not cap total RSS. No product limit changed. Diagnostic logs and partial replay outputs were superseded by the successful run. No automatic deletion of prior work.

## Artifacts and reproduction

Ignored paths relative to scripts/dictionaries/work/m204. Each new file has a byte-identical repeat under repeat instead of new. 3k, 5k and 10k control bytes and reports match the M20.2 references. No prior Spanish 20k was assumed. The selected-input filename is part of provenance.

|Experimental file|SHA-256|
|---|---|
|new/es/3000/trial.dict|d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2|
|new/es/5000/trial.dict|b8b6fb3674604f5f666df2362635db41522a6dee8dc7768b3c8fb1c64db090fe|
|new/es/10000/trial.dict|94e732a5a1e53c27d6e625464a0b5aa1ef28ca7963aa57ddae2abb6b780797bc|
|new/es/20000/trial.dict|6035dbec8eab49ad3a9ee53bede28d6e739cdf61d1bd5ca0a0ee6cad1d5cea92|
|links/new/es/10000/trial.dict|369244a300217b15178d9dffd51f574c4bb9c8432193d75067e6f1c48e783081|

From checkout root, each block in a fresh PowerShell session. Use a new isolated workspace with pinned work inputs from M20.2 and no work/m204. Never clear older trials. Keep assertions enabled. Stop on any error. Check memory and disk again before advancing. Reuse verified play.xml or retrieve once only after license review. No installation or production command. Timings reflect some overlap of low-memory source scans and generation with Node replay. Replay serially to limit pressure.

~~~powershell
Set-Location scripts/dictionaries
python -B profile_pipeline.py new es rank --spanish
if($LASTEXITCODE){throw 'rank'}
foreach($n in 3000,5000,10000){foreach($mode in 'new','repeat'){
 python -B profile_pipeline.py $mode es $n --spanish
 if($LASTEXITCODE){throw 'pack'}
}}
curl.exe --fail --silent --show-error --max-time 30 --max-filesize 100000 --output work/m204/play.xml --write-out "%{http_code} %{size_download}" https://raw.githubusercontent.com/dracor-org/spandracor/main/tei/valera-asclepigenia.xml
python -B audit_pipeline.py es text --spanish
~~~

~~~powershell
Set-Location scripts/dictionaries
python -B profile_pipeline.py new es select --spanish
if($LASTEXITCODE){throw 'selection'}
foreach($mode in 'new','repeat'){
 python -B profile_pipeline.py $mode es 20000 --spanish
 if($LASTEXITCODE){throw '20k'}
}
~~~

~~~powershell
Set-Location scripts/dictionaries
$env:PYTHONUTF8=1
[Console]::OutputEncoding=[Text.Encoding]::UTF8
python -B audit_pipeline.py es source --spanish > work/m204/source.log
if($LASTEXITCODE){throw 'source'}
python -B audit_pipeline.py es bytes --spanish > work/m204/bytes.log
~~~

~~~powershell
Set-Location scripts/dictionaries
[Console]::OutputEncoding=[Text.Encoding]::UTF8
foreach($n in 3000,5000,10000,20000){
 python -c "import ctypes; a=(ctypes.c_ulonglong*8)();a[0]=64;assert ctypes.windll.kernel32.GlobalMemoryStatusEx(a);print(a[2]);assert a[2]>850000000"
 if($LASTEXITCODE){throw 'memory'}
 node --expose-gc --max-old-space-size=480 feasibility.mjs es $n --spanish > "work/m204/$n.log"
 if($LASTEXITCODE){throw 'node'}
 Get-Content "work/m204/$n.log" | Select-String '^evaluation|^control|^play|^segments|^es |^subset|^ms |^Spanish'
}
python -B audit_pipeline.py es compare --spanish
~~~

~~~powershell
Set-Location scripts/dictionaries
python -B spanish_links.py
if($LASTEXITCODE){throw 'evidence'}
foreach($mode in 'new','repeat'){
 python -B profile_pipeline.py $mode es 10000 --spanish-links
 if($LASTEXITCODE){throw 'corrected'}
}
~~~

~~~powershell
Set-Location scripts/dictionaries
[Console]::OutputEncoding=[Text.Encoding]::UTF8
foreach($n in 10000){
 python -c "import ctypes; a=(ctypes.c_ulonglong*8)();a[0]=64;assert ctypes.windll.kernel32.GlobalMemoryStatusEx(a);print(a[2]);assert a[2]>850000000"
 if($LASTEXITCODE){throw 'memory'}
 node --expose-gc --max-old-space-size=480 feasibility.mjs es $n --spanish-links > "work/m204/links/$n.log"
 if($LASTEXITCODE){throw 'node'}
 Get-Content "work/m204/links/$n.log" | Select-String '^evaluation|^control|^play|^segments|^es |^subset|^ms |^Spanish'
}
~~~

The directory metadata query and bounded 3,501-byte header inspection preceded the full play request. The sandbox initially blocked each network operation, including curl exit 7. Scoped retries succeeded, full file HTTP 200. No access challenge bypass, private data or new dependencies. A console encoding issue obscured accents in an exploratory Python stdin query, repeated with UTF-8. The report uses the verified archive and actual resolver evidence. The final supplement hash guard was added after both identical generations and independently checked against the file.
