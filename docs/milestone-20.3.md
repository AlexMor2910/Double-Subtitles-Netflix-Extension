# M20.3 German investigation · 29 December 2026

**20,000 German targets approved for local generation with a 106,000,000-byte file ceiling.** Keep pinned ranking and lexical sources and require source evidence for morphology. [Provisionally accepted by the owner](milestone-20.3-acceptance.md), including production and deferred checks. The owner subsequently authorized bounded [Spanish investigation](milestone-20.4.md). M20.1 and M20.2 remain provisionally accepted. No installation or manual acceptance.

## Production generation and measurements

The owner chose 20k after the investigation below. Generation and offline validation completed on 29 December 2026. No browser, real profile, installation, packaging, distribution or M20.4. See [production checks and provisional acceptance](milestone-20.3-acceptance.md#production-verification).

|Local artifact|Value|
|---|---|
|Path relative to checkout|scripts/dictionaries/work/de-top20000.dict|
|File size|105,040,538 B (105.040538 decimal MB), 959,462 B below the 106,000,000 B hard maximum|
|File SHA-256|e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f|
|Manifest SHA-256 and version|3f917aedc9568f865a6b01d26421024bff484c5b8d5c8bb210cbc0aa5498502b|
|Selection manifest SHA-256|ce59c28bd55a1e78ad698fba5201309c6be7afeec9addce64a5950fa3468a8a5|
|Control SHA-256|803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17|

Used the existing CODE-topN naming pattern with exclusive creation, local .targets.json and .report.json sidecars and unchanged manifest-based versioning. Preserved the actual input name sample.jsonl and its adjacent metadata under work/m202/old/de/20000. Renaming that input would change provenance bytes. All candidates, reports and logs under work are ignored. No existing output was overwritten.

### Source chain

Local inputs only, no network refresh. Source dates, attribution, licensing limitations and ranking algorithm in [ranking and gaps](#ranking-and-gaps) below. The cached German frequency list at revision 525f9b560de45753a5ea01069454e72e9aa541c6 and English Wiktionary via Kaikki/Wiktextract retain CC BY-SA 4.0 notices, article URLs and change description. Verified both CC0 evaluation pins below on re-extraction. No new rights assessment or distribution permission implied.

|Input|Verified SHA-256|
|---|---|
|FrequencyWords content/2018/de/de_50k.txt|d9e50546fd7e8b6fe6542a2b33c51d1331092b2a3916ec09f80d97856068705b|
|German.gz|e16ea346863a1d0bc9e0533f83015b3847ec8b0a065ad2620b76a19bb005b520|
|de.short.gz decompressed|d97e068ed65b2e155b3ea2d29705a64365d35da3cf918a16521e0d70577a307a|
|20k ordered scores, reproduced byte for byte|f54acc90c014f6345175e8c39727f9995197cfffdf21bf9131f9918016298b31|
|Selected 146,508,384 B sample.jsonl|f2b1a337d36b86a103498aea151fd4e267ebb31dd0af169c8f5ca38a6bc8c6e9|

### Fresh production results

Two independent optimized pack processes matched each other, the M20.3 experimental 20k bytes and SHA-256 above, and M20.2 reference bytes and audit reports. Fresh 3k matched the unchanged local control. No truncation, pruning, compression, ranking or morphology changes. Format/schema 1, enwiktionary-de, target en. Exactly 20,000 selected, 14,806 defined (74.03%), 5,194 missing, 15,690 distinct lexical keys, 94,217 entries, 168,460 senses, 358,012 tagged forms including 355,064 inflections, 112,574 indexed spellings, 137,738 form_of links. Generator rejected zero invalid records and deduplicated 21. Maximum spelling fanout 14. The existing audit flags 369 target spellings with at least one absent same-POS lexical destination, identical to the approved experiment. These optional lexical relationships can surface unresolved. They are distinct from required source references, which all validated. No invented links or minimum 95% gate.

Actual importer dry validation checked expected German language, header and block hashes, attribution, source references, record shapes, counts, unique primary IDs and activation version. Header 32,148 B within 4 MiB, 403 blocks within 32,768, maximum block 262,139 B within 262,144. Full-file entry writes went to the diagnostic counting sink. Normal fake-indexeddb writes for generated probes verified staged replacement, interruption retaining the prior pointer, activation, explicit removal and language isolation. No importer limit changes.

|Fresh process|Seconds|Peak working set B|Sampled maximum trial disk B|
|---|---:|---:|---:|
|Rank once|12.639|105050112|Unmeasured|
|3k control|6.197|34762752|51544150|
|20k first|25.817|46649344|207813274|
|20k repeat|26.991|46505984|193133210|

Same Windows phase boundaries and 50 ms file sampling as the investigation below. Sequential runs, no warmup, both observations shown. The selected subset was reused. Trial disk includes in-progress output and temporary files but excludes retained inputs and other trials. Short peaks may be higher. About 153.6 GB free at preflight. Available physical RAM 0.91–1.09 GB at Python starts and 0.94–1.11 GB at Node starts. Keep memory headroom for validation.

|Tier|Rows + primary keys B|Index pairs B|Logical total B|Dry ms|Probe rows/B|Stage/activate ms|Process peak KiB|
|---|---:|---:|---:|---:|---:|---:|---:|
|3k|33436289|10423239|43859528|1512.0|36/81186|12.84/11.04|338472|
|20k|135658888|41843647|177502535|5258.7|48/96163|20.87/13.89|588288|

Before promotion, summed UTF-8 JSON row and primary key bytes plus each serialized surface index key and corresponding primary key. 20k logical estimate **177,502,535 B**. With 3k still present during staging **221,362,063 B**. Excludes other data, metadata, page layout, compression, journals and transient buffers. No installed-size budget. Browser persistence, quota, responsiveness, physical usage and RAM remain unknown. File-only quota preflight cannot establish sufficient staging capacity. Diagnostic process RSS includes replay and identity comparisons. Probe sizes increased to cover more forms. Fresh 20k lookup median/p95 ms on that subset, same rotation as below, Haus 0.314/0.750, miss 0.150/0.356, Bank 0.313/0.699, gegangen 0.650/1.268.

### Fresh evaluation and compatibility

Reparsed both pinned documents with the [same exclusions and tokenization](#independent-evaluation). Hit = direct resolver returns at least one candidate, including relationships, with possibleInitial false. Zero fallback-only hits on these samples. All counts reproduced. 10k shown only as historical context.

|Run|Definitions|Pack B|Legal tokens / types hit|Historical play tokens / types hit|
|---|---:|---:|---|---|
|Fresh 3k|2822/3000|25770487|1110/1796 · 281/609|15247/18649 (81.76%) · 1863/3348|
|Experimental 10k|8454/10000|67045236|1368/1796 · 408/609|16025/18649 (85.93%) · 2391/3348|
|Fresh 20k|14806/20000|105040538|1432/1796 (79.73%) · 452/609|16265/18649 (87.22%) · 2556/3348|

All 94,217 production record IDs rehashed, including every one of the original 23,975. All 26,818 direct control spelling hits survived. Candidate signatures for 5,016 distinct control records versus 5,129 returned on those queries at 20k. For all 4,931 shared records the actual vocabulary lexicalIdentity and serialized sense hash matched. The other 85 original results were nonlexical placeholders replaced by newly present same-POS destinations. No lexical loss. 247 added candidate occurrences across 225 queries. All 1,432 changed retained analyses explained by 17 newly resolved outgoing links and 1,415 new incoming relationships. See [examples below](#compatibility-and-cost).

Fresh staged probes reproduced the four defined nouns including two Oberteil readings and the unsupported irgendwelchen miss. Checked decomposed Höhle, Höhlen, Enttäuschungen, Schwärmen, Oberteilen, Häusern, aufgestanden → aufstehen, gegangen → gehen, ambiguous Bank and exact versus initial Morgen, Essen and Sie. Straße and Straßen returned Straße. Strasse returned Straße and Strass through existing evidence. No case folding or ß replacement added. These results cannot establish modern subtitle coverage or contextual precision.

### Production reproduction

Run from project root on Windows with pinned caches, old comparison files and evaluation inputs retained. Use a fresh isolated copy with no prod203 or de-top20000 outputs for replay. Keep Python assertions enabled. Use a separate root shell for each block. Stop on errors, missing gates or changed measurements requiring review. Generation and validation are separate from promotion.

~~~powershell
Set-Location scripts/dictionaries
foreach($phase in 'rank',3000,20000){
 python -B profile_pipeline.py new de $phase --production
 if($LASTEXITCODE){throw 'generation'}
}
python -B profile_pipeline.py repeat de 20000 --production
if($LASTEXITCODE){throw 'repeat'}
python -B audit_pipeline.py de text --production
if($LASTEXITCODE){throw 'text'}
~~~

~~~powershell
Set-Location scripts/dictionaries
[Console]::OutputEncoding=[Text.Encoding]::UTF8
foreach($n in 3000,20000){
 python -c "import ctypes; a=(ctypes.c_ulonglong*8)();a[0]=64;assert ctypes.windll.kernel32.GlobalMemoryStatusEx(a);print(a[2]);assert a[2]>720000000"
 if($LASTEXITCODE){throw 'memory'}
 node --max-old-space-size=448 feasibility.mjs de $n --production > "work/prod203/$n.log"
 if($LASTEXITCODE){throw 'node'}
 Get-Content "work/prod203/$n.log" | Select-String '^identity|^production|^evaluation|^control|^play|^semantic|^de |^subset|^ms '
}
python -B audit_pipeline.py de compare --production
if($LASTEXITCODE){throw 'comparison'}
~~~

After reviewing results and the ceiling, the following local copy step was used once. Never overwrite a previous file.

~~~powershell
Set-Location scripts/dictionaries
@'
from pathlib import Path
import json, os, filecmp, shutil
from expand import checksum, encode
assert __debug__ and os.name == 'nt'
base = Path('work/prod203/new/de')
src = base/'20000/trial.dict'
dest = Path('work/de-top20000.dict')
digest = 'e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f'
assert src.stat().st_size == 105040538 <= 106000000 and checksum(src) == digest
for ref in ['work/prod203/repeat/de/20000/trial.dict','work/m203/new/de/20000/trial.dict']:
    assert filecmp.cmp(src, ref, shallow=False) and checksum(Path(ref)) == digest
assert checksum(Path('work/de-top3000.dict')) == '803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17'
for n in (3000,20000):
    log = Path(f'work/prod203/{n}.log').read_text('utf-16')
    assert 'production probes passed' in log
with src.open('rb') as f:
    size = int(f.read(8))
    version = f.read(64).decode()
    header = json.loads(f.read(size))
assert version == '3f917aedc9568f865a6b01d26421024bff484c5b8d5c8bb210cbc0aa5498502b'
targets = json.loads(Path('work/de-top3000.targets.json').read_bytes())
targets['ranking'] = json.loads((base/'rank/ranking.json').read_bytes())
report = json.loads((base/'20000/report.json').read_bytes())
assert len(targets['ranking']) == report['targets'] == 20000
assert report['defined'] == 14806 and len(report['missing']) == 5194
report.update({k:header[k] for k in ('entries','senses','invalid','duplicates','inflections')})
report.update(bytes=src.stat().st_size,sha256=digest)
tmp = dest.with_suffix('.dict.tmp')
assert not any(dest.with_suffix(s).exists() for s in ['.dict','.dict.tmp','.targets.json','.report.json'])
for suffix, data in [('.targets.json',targets),('.report.json',report)]:
    with dest.with_suffix(suffix).open('xb') as out:
        out.write(encode(data))
assert checksum(dest.with_suffix('.targets.json')) == header['vocabulary']['frequency']['manifestHash']
with src.open('rb') as f, tmp.open('xb') as out:
    shutil.copyfileobj(f,out)
assert checksum(tmp) == digest and filecmp.cmp(tmp,src,shallow=False)
tmp.rename(dest)
print(dest.resolve(),dest.stat().st_size,checksum(dest),version)
'@ | python -B -
~~~

## Investigation before production approval

The original comparison proposed 10k with a 68 MB file ceiling. The owner chose 20k instead. This rounds the observed size up to a whole decimal MB, with 954,764 bytes spare. Stop for review on overflow. This is a proposed artifact budget only. Estimated logical storage 113.77 MB, roughly 157.63 MB alongside 3k before other languages, implementation overhead and temporary space. Actual capacity awaits owner measurement.

Fresh optimized generation twice from verified cached selections. Defined = unique selected NFC key with a lexical definition, divided by all ranked slots including misses. Lemmas = distinct lexical headword keys across the whole file including auxiliary entries, collapsing homographs only for this count. Forms count tagged records. Keys count distinct indexed spellings. Deltas relative to previous row. Decimal MB = 1,000,000 B.

|Selected|Defined|Missing|Rate|Lemmas|Entries|Forms|Keys|Bytes|Defined/MB|Δ defined|Δ B|Δ defined/MB|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3000|2822|178|94.07%|3435|23975|84650|26818|25770487|109.51|–|–|–|
|5000|4518|482|90.36%|5282|36459|129893|40823|39289759|114.99|1696|13519272|125.45|
|10000|8454|1546|84.54%|9362|61485|223359|70780|67045236|126.09|3936|27755477|141.81|
|20000|14806|5194|74.03%|15690|94217|358012|112574|105040538|140.96|6352|37995302|167.18|

### Generation cost

Windows x64, Python 3.13.6, 8,241,958,912 B RAM, ~154 GB free disk, M20.2 host (reported i5-12450H). Fresh process per call. Rank once 26.784 s, 104,923,136 B lifetime peak working set including setup, input hash checks outside timer. No selection timing, reused exact selected JSONL filenames and metadata per [M20.2 hash table](milestone-20.2.md#reproduction). All four selected hashes and output hashes checked against that table. New full ranking matched saved ordered scores byte for byte and the original 3k prefix. Both runs matched reference files and audit reports by binary comparison. Zero pack reduction or intentional content changes.

|Selected|Generate s A/B|Peak RSS B A/B|Sampled trial disk B A/B|
|---:|---:|---:|---:|
|3000|13.877 / 17.617|34406400 / 34308096|49900023 / 46754295|
|5000|19.802 / 23.444|36823040 / 36970496|71807903 / 65516447|
|10000|37.888 / 38.845|39751680 / 39522304|124729204 / 119486324|
|20000|62.699 / 73.748|46505984 / 46292992|207813274 / 197327514|

Both observations shown, no warmups or outlier removal. Same Windows GetProcessMemoryInfo lifetime peak for every run. Wall time covers generate with validation, SQLite audit, copy and cleanup. Every 50 ms sum trial file lengths including temporary database, body and output in progress, excluding inputs. Short peaks may be missed. One generator at a time with >4 GB disk and >400 MB available RAM at starts, Node >720 MB available and 448 MiB old-space cap. Gates between tasks, no hard physical memory guarantee. Other activity including Node during repeat and archive analysis affected timings. No causal speed comparison. No larger experiments.

## Ranking and gaps

[Hermit Dave, FrequencyWords](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/README.md), OPUS OpenSubtitles 2018 German de_50k.txt is the existing count input only. [English Wiktionary contributors via Kaikki](https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl.gz), Tatu Ylonen, Wiktextract LREC 2022, modified 2026-10-30, retrieved 2026-12-21. Reverified local [frequency/archive](../scripts/dictionaries/frequency.json) and [decompressed shortlist](../scripts/dictionaries/shortlist.json) SHA-256 pins. See [source inventory](milestone-20.1.md#source-inventory-and-approval-boundary) for access and attribution. Retain article/history links, credits, transformations and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) for data adaptations. MIT code terms do not cover frequency content. Underlying rights, historical licensing/version ambiguities and distribution clearance remain maintenance issues. No external redistribution.

Keep the current mapping. Sum positive NFC single-word counts including internal hyphens/apostrophes, reject repeated character runs of four, exclude names and nonlexical categories as candidates. Combine exact and initial-capital German candidates, retained tagged forms and direct form links, follow roots to depth eight with cycle guard. Unexcluded unknowns may rank as themselves. Divide counts equally among distinct roots, sum rational scores, Unicode ties. Lowercased input, titles, names and segmentation bias this ranking.

Fresh raw sensitivity check using frequency.counts('de') sorted by (-count, key) without transformation shares only 1170/1881/3648/7324 exact strings with corresponding ranked prefixes. Raw counts split paradigms and obscure noun capitalization. A dictionary-only filter could drop absent candidates but changes the denominator and would require new held-out comparisons. Neither alternative demonstrated superior lookup quality. No reranking, backfill, translation or new lexical source proposed.

Full pinned German archive scan, one primary flag per missing key in column order. NFC = canonically equivalent different encoding. Name = exact or case neighbor with name POS. Inflection = form_of or retained paradigm tag. Variant = alt_of or tagged alternative. Unsupported = skipped or unrecognized form tags. Filter = remaining exact headword without counted definition. Near = other case/accent neighbor. Absent = no tested signal. No residual unclassified rows. Causes remain unknown where evidence is inconclusive, especially for absent names and fragments.

|Tier|NFC|Name|Inflection|Variant|Unsupported|Filter|Near|Absent|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|3k|0|0|1|4|0|0|1|172|
|5k|0|0|3|7|0|0|7|465|
|10k|0|1|6|23|0|0|19|1497|
|20k|0|1|10|51|2|0|79|5051|

Examples include gross (name evidence), Gleicher (inflection), Alptraum (variant), hierüber (unsupported), adèle (neighbor) and abby (absent). These signals do not justify merging readings. Exact headword evidence overlaps earlier flags for 3/5/18/39 misses. Separately 0/4/11/55 misses fail the runtime single-word boundary, e.g. john-boy. Count each report.missing lemma where segmentWords(lemma,'de') has no word-like segment equal to the entire lemma. This overlapping diagnostic cannot explain absence of a dictionary definition by itself.

### Source and lookup evidence

Full archive records checked against 20k entry ID prefixes and actual staged probe lookups. All listed nouns miss below first hit and return defined noun readings from that tier onward.

|Headword and rank|First hit|Record ID prefix|Source senses and retained forms|
|---|---|---|---|
|Höhle 4306|5k|d6ba2d1de198|Cave and bodily cavity. Höhlen plural|
|Enttäuschung 5608|10k|c4c47f579032|Disappointment, disillusionment and anticlimax. Enttäuschungen|
|Schwarm 7700|10k|87b54323d639|Animal group and romantic crush. Schwarmes, Schwarms, Schwarme, Schwärme, Schwärmen|
|Oberteil 14161|20k|4207e25acde6, eac3cfd40784|Upper part and top in separate entries. Oberteils, Oberteile, Oberteilen|
|irgendwelchen 6161|None|No record|No German headword or listed paradigm match|

The only irgendwelch-prefix headword found was irgendwelche (#1362, pronoun 748b2dca33d1, unrestricted choice). Its only listed spelling is iwelche. No irgendwelch- paradigm or form_of evidence authorizes attaching irgendwelchen. Even irgendwelcher ranks independently (#19201). Leave unresolved. No morphology correction justified. No lowercasing, stemming, guessed declension or identity change.

## Independent evaluation

Reparsed [Creative Commons German BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.de) under [CC0 text policy](https://creativecommons.org/policies/), 2026-12-29 official HTML, 53,847 B, SHA-256 eac94f242545140e5cc575f2dd7f210f42fa2e0427d3f3de7ee0419bff74dd74. Reused M20.2 download after hash check. Eight sections with headings, exclude bottom notice and branding.

New [GerDraCor](https://github.com/dracor-org/gerdracor) [TEI ger000088](https://raw.githubusercontent.com/dracor-org/gerdracor/main/tei/lessing-emilia-galotti.xml), Gotthold Ephraim Lessing, Emilia Galotti, DraCor, main snapshot 2026-12-29. 246,230 B, SHA-256 65021f1ab582707caf3c98bd14dd1e9bb8c03df9ba33f7a0571f431ea44eaeea. Corpus waiver verified before download, file header confirms [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Both permit analysis, adaptation and redistribution of text without attribution requirement, no trademark grant. Voluntary credit above. No raw redistribution. Local pins, no publisher checksum assumed. All 835 speech paragraphs, retain text and child tails, omit stage directions, page markers and speaker labels. Selected one available historical play for licensable scripted dialogue. Archaic register, repeated names and one author limit transfer. No representative modern conversation sample. Separate acquisition paths from ranking, no tuning. Adaptations, shared phrases or dictionary examples may overlap. No underlying subtitle comparison.

Production ICU segmentWords per section or paragraph, whitespace collapsed, letter-bearing word segments only, NFC with case, accents and ß preserved. All eligible occurrences including names and misses, types deduplicated per domain. Direct resolver with possibleInitial false. All hits exact indexed spellings including form and relationship evidence, zero fallback-only hits. A = multiple records as share of all eligible items. I = count with explicit inflection analysis. Overlapping metrics. Contextual precision, gold morphology recall and sense accuracy unmeasured without annotated samples.

|Domain / tier|Token hits|Token A|Token I|Type hits|Type A|Type I|
|---|---:|---:|---:|---:|---:|---:|
|Legal 3000|1110/1796 (61.80%)|37.53%|678|281/609 (46.14%)|19.87%|207|
|Legal 5000|1203/1796 (66.98%)|39.03%|768|335/609 (55.01%)|21.84%|258|
|Legal 10000|1368/1796 (76.17%)|40.59%|920|408/609 (67.00%)|24.47%|326|
|Legal 20000|1432/1796 (79.73%)|40.98%|983|452/609 (74.22%)|25.62%|369|
|Play 3000|15247/18649 (81.76%)|46.38%|10272|1863/3348 (55.65%)|16.52%|1626|
|Play 5000|15601/18649 (83.66%)|46.78%|10591|2084/3348 (62.25%)|17.74%|1833|
|Play 10000|16025/18649 (85.93%)|47.09%|10969|2391/3348 (71.42%)|18.79%|2116|
|Play 20000|16265/18649 (87.22%)|47.21%|11178|2556/3348 (76.34%)|19.35%|2273|

## Compatibility and cost

Fresh replay covered all 26,818 indexed 3k spellings and the 3,000 selected targets. Every tier retained all 26,818 spelling hits and the same 2,826 target hits. All 23,975 original entry IDs rehashed identically excluding source filename and ID. Compare full candidate JSON hashes by record ID, independent of candidate order. This directly tests default resolution, without the worker segmentation gate. Possible-initial behavior checked separately on probes. The historical de-sweep list is a different control (2,794 found, 358/16/0/0 absent across tiers) and cannot establish fresh regression.

|Tier|Added records across queries|Queries with additions|Retired relationship placeholders|Changed outgoing evidence|Changed incoming evidence|
|---|---:|---:|---:|---:|---:|
|3k|0|0|0|0|0|
|5k|101|95|41|6|369|
|10k|196|180|74|11|1066|
|20k|247|225|85|17|1415|

Every retired candidate was nonlexical with a new returned same-POS lexical destination, e.g. berühmt verb → berühmen. Changed survivors have a newly resolved destination or a new incoming same-POS relationship for that spelling, e.g. Ansprüchen → Anspruch. New entries supply additional readings or linked analyses. No lost lexical candidate. Identity hashes language, NFC lemma, POS, tags and definition/tag sets. Analyses and pack versions are outside this key. Unchanged source content preserves identity. No snapshot rewriting.

Exact Morgen and Essen preserve noun readings, initial probes also return morgen and essen. Exact Sie retains its pronoun, initial adds lowercase readings. Lowercase sie has multiple linked readings. Ambiguous Bank, gegangen → gehen and Häusern → Haus retained. Tests cover conservative fallback, NFC, capitalization, German compounds, unsupported stems and tagged forms. No generator or runtime changes requiring Spanish or English regeneration. Existing multilingual suites exercised language isolation.

Node 24.5.0, fake-indexeddb 6.2.4. One fresh process per pack. Full dictionaryStore.install checks header, attribution, schema, counts, integrity and row shape with an entries.add counting sink. Logical B sums serialized rows, primary keys and surface index pairs, excluding page overhead, compression and journaling. Separate synthetic probe packs use actual fake writes, interrupted staging with old pointer retained then successful replacement and cleanup. Timings in ms, one staged replacement. Rotate Haus, qzxmissing, Bank, gegangen five warmup cycles then 40 measurements each, p50/p95. RSS is whole diagnostic process including replay. No full IndexedDB import, browser quota, persistence, installation RAM or responsiveness measurement.

|Tier|Logical B|Dry ms|Probe rows/B|Stage/activate|Hit|Miss|Ambiguous|Inflected|Peak KiB|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|3k|43859528|3023.3|29/70686|55.63/97.50|2.127/4.773|1.110/3.515|2.143/6.024|4.323/6.878|349320|
|5k|66778897|7613.4|30/71830|52.86/31.87|1.212/2.093|0.667/1.111|1.225/1.927|2.419/3.880|385932|
|10k|113775163|8574.0|32/75232|38.20/68.96|2.898/5.522|1.182/3.439|2.457/4.283|4.796/8.028|468004|
|20k|177502535|12545.8|34/77863|44.57/32.66|1.633/2.312|0.979/1.524|1.654/2.192|3.167/4.293|586960|

## Reproduction

From scripts/dictionaries with pinned caches including work/m202/old and CC HTML retained. Use a fresh isolated workspace with no work/m203, preserve previous evidence. Download once after rights review. Check hashes before processing. Commands grouped by dependency. Check each exit and stop on error. No production CLI. The new diagnostic mode uses the same pipeline as M20.2. Raw inputs, generated experiments, per-query checks and logs stay ignored.

~~~powershell
New-Item -ItemType Directory work/m203 -ErrorAction Stop
curl.exe --fail --max-time 30 --max-filesize 524288 --silent --show-error --output work/m203/play.xml --write-out "%{http_code} %{size_download}" https://raw.githubusercontent.com/dracor-org/gerdracor/main/tei/lessing-emilia-galotti.xml
$env:PYTHONUTF8=1
python -B profile_pipeline.py new de rank --german
foreach ($mode in 'new','repeat') {
  foreach ($n in 3000,5000,10000,20000) {
    python -B profile_pipeline.py $mode de $n --german
    if ($LASTEXITCODE) { throw 'profile' }
  }
}
python -B audit_pipeline.py de text --german
python -B audit_pipeline.py de source --german
[Console]::OutputEncoding=[Text.Encoding]::UTF8
foreach($n in 3000,5000,10000,20000){
 python -c "import ctypes; a=(ctypes.c_ulonglong*8)();a[0]=64;assert ctypes.windll.kernel32.GlobalMemoryStatusEx(a);print(a[2]);assert a[2]>720000000"
 if($LASTEXITCODE){throw 'memory'}
 node --max-old-space-size=448 feasibility.mjs de $n --german > "work/m203/$n.log"
 if($LASTEXITCODE){throw 'node'}
 Get-Content "work/m203/$n.log" | Select-String '^evaluation|^control|^play|^semantic|^de |^subset|^ms '
}
python -B audit_pipeline.py de compare --german
~~~

Text extraction also ran before repeat finished to prepare the control keys. The first sandbox download failed with curl 7. Scoped retry returned HTTP 200. Initial compare stopped at 5k on 369 changed survivors because the earlier diagnostic only checked outgoing links. Added incoming evidence matching on new entry, exact spelling, destination and POS. Reran compare on all four fresh outputs with zero unexplained changes. No relaxed runtime checks. Initial PowerShell wildcard inspection missed script paths, repeated with directory globs. A PowerShell array query printed excess ranking rows, repeated precisely in Python. No data edits from these probes.
