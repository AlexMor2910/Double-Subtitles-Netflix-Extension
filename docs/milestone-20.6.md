# M20.6 · Integrated dictionary regression

31 December 2026 · [Owner checkpoint and V1 traceability](milestone-20.6-acceptance.md) · [Technical debt](technical-debt.md)

M20.1–M20.5 provisionally accepted. The owner explicitly accepted English 30k provisionally including measured costs, known limitations and deferred checks. Authorized M20.6 regression and debt consolidation only. No M20 closure or M21 authorization. No new data acquisition, generation, promotion, distribution, manual run, real profile access or runtime edits.

## Evidence chain

[M20.1](milestone-20.1.md) investigated fixed ranked prefixes and lexical eligibility. [M20.2](milestone-20.2.md) verified the streamed generator with SQLite audit, deterministic comparisons and independent corpora. Historical smaller recommendations were superseded by owner choices in [German M20.3](milestone-20.3.md), [Spanish M20.4](milestone-20.4.md) and [English M20.5](milestone-20.5.md). Keep the exact three reviewed Spanish decir links and source-supported morphology. No change to ranking, missing denominators or tokenization.

### Fresh immutable artifact audit

Under scripts/dictionaries/work. SHA-256 identifies the whole file. Version is the SHA-256 of the exact embedded manifest bytes. Controls match m203, m204 and m205 new trials. Production matches both new and repeat trials under prod203, m204/links and prod205 respectively. All six are ignored. Checks in integrated_inputs.py pin sizes by digest, production ceilings, source metadata and selected JSONL bytes, archive hashes, frequency files and exact scored prefix. The production frequency manifest hash is recomputed with the archived ranking. The importer separately checks version, block integrity, record structure, references, English target, attribution, license, counts, format and lexical schema 1.

|File|Bytes|Selected|Defined|Missing|Indexed|Entries|Senses|Ceiling / spare B|
|---|---:|---:|---:|---:|---:|---:|---:|---|
|de-top3000.dict|25770487|3000|2822|178|26818|23975|43613|control|
|de-top20000.dict|105040538|20000|14806|5194|112574|94217|168460|106000000 / 959462|
|es-top3000.dict|60031731|3000|2790|210|111656|69511|79998|control|
|es-top20000.dict|151254704|20000|13798|6202|336697|160326|183324|153000000 / 1745296|
|en-top3000.dict|19416496|3000|2993|7|18474|24584|62804|control|
|en-top30000.dict|70196653|30000|26785|3215|84620|104718|207290|71000000 / 803347|
|Production|326491895|70000|55389|14611|533891|359261|559074|330000000 / 3508105 combined, individual limits govern|

|Tier|File SHA-256|Version|
|---|---|---|
|DE3|803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17|0bfe5ce2c6c7cc74620ddb5c406b0a976a23f89ed6a6ee6a98d09d824c17c2eb|
|DE20|e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f|3f917aedc9568f865a6b01d26421024bff484c5b8d5c8bb210cbc0aa5498502b|
|ES3|d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2|545469ae1fab74d566e96df3b709e3728db7c41d9b47d2467ecb62b1d825e089|
|ES20|59e87ceea7f3d5a43ec250ea1b56f030338b8c9d970a12f836dc946d8da37413|949e70d04c6fdf53fd8695465481e4910594904d1e37792c6cb7e30fa14dbb75|
|EN3|4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208|a1a81cbc3e59183f8ea729678f1d916510eba747e350b97a496fc2647cb1a0d8|
|EN30|8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e|56ce50c3529344a5712113edd6654a7669829aa9650cfc362c9bd360e6b63255|

Retained Hermit Dave FrequencyWords / OPUS OpenSubtitles2018 revision 525f9b560de45753a5ea01069454e72e9aa541c6. English Wiktionary contributors via Kaikki/Wiktextract, CC BY-SA 4.0 notices, modifications, source references and article links unchanged. See language reports for snapshot dates, original URLs, history and credit requirements. No new licensing conclusion.

### Pinned corpus inputs

Reparsed cached Creative Commons BY 4.0 legal codes under the recorded CC0 text policy, eight sections including headings per language, no navigation or bottom notices. Original 2026-12-29 HTML SHA-256 DE eac94f242545140e5cc575f2dd7f210f42fa2e0427d3f3de7ee0419bff74dd74, ES dafe5c30896c311e7010781b45bdf40f14f061bc60e8027c3e6dd59cb0d051db, EN d86513515c844d8ce02f00930137a703da585ca5062f6386701dd9fc2a4bdf7e. No EUR-Lex substitution.

* [German provenance](milestone-20.3.md#independent-evaluation). Lessing, Emilia Galotti, GerDraCor ger000088, TEI CC0, 835 speech paragraphs. SHA-256 65021f1ab582707caf3c98bd14dd1e9bb8c03df9ba33f7a0571f431ea44eaeea.
* [Spanish provenance](milestone-20.4.md#evaluation). Valera, Asclepigenia, SpanDraCor/BETTE, documented CC0 basis, 193 speeches. Git blob bf9f4c1a061f48323fa8396bed72f7f0a9ac075e, SHA-256 b8ddab923afdbebd94305463df2501c5143ad912fbe1b6a21b0f698c015db51e. Both TEI snapshots 2026-12-29, text and child tails retained, speakers, stage directions and page markers excluded.
* [English provenance](milestone-20.5.md#independent-evaluation). Google Research Schema-Guided Dialogue test/dialogues_001.json, 2026-12-30, CC BY-SA 4.0, blob c5dd2b6494e9a1399e73103b8ebb232aec831d07, SHA-256 1fa13b0fe607100bc66ed15e0490df9c52a2cec087ca9733e0f506755eef0ada. All 128 conversations and 1536 turns, both roles in order, utterances only. Original license evidence and credits retained in linked reports.

The parser compares extracted bytes with existing caches. Production segmentWords per section, speech or turn, letter-bearing word-like NFC tokens retaining punctuation, case and accents. Resolve each distinct spelling with possibleInitial false and count every occurrence. Any candidate counts including unresolved readings. Single historical plays, repetitive legal prose and task dialogue differ in register and sampling. These are retrieval checks only. No contextual precision, controlled language ranking or modern television coverage inference.

## Offline integration design

Windows x64, Python 3.13, Node 24.5.0, fake-indexeddb 6.2.4. One synthetic dictionary database with active, versions and entries stores. Node's experimental SQLite backs the complete entries and multiEntry surface index in a fresh ignored directory. The adapter uses fake-indexeddb internals for these operations only. It preserves request scheduling, cloning, transaction completion/abort and version-scoped range erasure. All rows are stored. The 16 MiB SQLite page cache and file-backed temporary storage bound large data structures. Synchronous disk durability is disabled for disposable scratch. Metadata and learning databases use ordinary fake-indexeddb. The synthetic lock double checks nested lock names, with sequential operations. No real Web Locks contention, crash durability, quota, browser download, physical index layout, browser RSS or device latency conclusions.

The real dictionaryStore.install stages each block, validates and switches versions. Lookup probes use store.lookup. The exhaustive pass uses store.resolveSpellings with ordered SQLite index results, the same 64-row budget and unmodified linked-key and evidence guards. Replay cache holds 16 large paradigms and clears lexical signatures at 1024 between queries. During each transition compare active metadata, full entry content hashes and normal in all active languages using regional tags. Check removal of inactive entries, surfaces and metadata. During learning preservation compare every paired entry, review and coordination field.

### Reproduction

From root use a fresh ignored m206base.local gate directory. See the gate commands below. Run the following sequentially. Stop on nonzero. The English 30k high-water preflight applies to the combined workload, above earlier standalone DE/ES thresholds. Require three samples five seconds apart above 1050000000 B physical RAM, then over 1000000000 B physical RAM, commit and address space each and over 4600000000 B free disk. No concurrent heavy process. No generator runs.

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
Wait-StudyCapacity 30000
python -B integrated_inputs.py
if($LASTEXITCODE){throw 'inputs'}
python -B check_trace.py
if($LASTEXITCODE){throw 'trace'}
Wait-StudyCapacity 30000
python -B english_study.py check 30000
if($LASTEXITCODE){throw 'capacity'}
node --experimental-transform-types --expose-gc --max-old-space-size=480 integrated.mjs
~~~

### Run log and limits

* The read-only pin check started after 18 samples at 1059819520 B free RAM, 7086333952 B commit and 149163835392 B free disk. Peak Python working set 102195200 B. Input verification, rank/source comparison, tier ID containment and parsing passed. Separate small static trace audit passed.
* First Node run, 3 samples and 1223774208 B RAM at preflight. Three controls, 26 synthetic saves, three ratings, control replays and DE faults completed. V8 exhausted 480 MiB old space around 405 s during DE upgrade. A process status query raced exit and reported the PID absent. Last completed control report sampled 376436944 B heap and 533164 KiB lifetime RSS, not a final peak. No production or protected input was written.
* Inspected fake-indexeddb 6.2.4 Database.transactions. It retains finished transactions. The adapter now drops only finished dictionary transactions from that scheduling list and caches at most 16 large paradigms per replay. No package or runtime change. Second run used fresh scratch and the same limit, 3 samples and 1284284416 B free RAM. All upgrades, all 533891 indexed production queries and first five corpus evaluations passed. At 507654 ms the separate English dialogue loop propagated the existing AC link-bound error. Peak sampled heap 107690912 B, RSS 287500 KiB, disk 1053929304 B. M20.5 paired.json records AC twice as false. The diagnostic now accepts only an exact match to an independently observed guarded query, requires precisely AC twice for this sample, compares both complete English token vectors to the pinned archive and still fails on unexpected errors. No correction to source or query behavior.
* Each attempt used its own ignored SQLite directory under m206base.local. Node reported experimental SQLite and type transformation warnings. Peak heapUsed and scratch database plus journal lengths sampled on a nominal 50 ms event-loop timer and at phase boundaries. Synchronous work can delay sampling or hide peaks. RSS uses process.resourceUsage().maxRSS in KiB. Logical payload is UTF-8 JSON row plus primary key, plus each serialized surface index key and primary key. No physical browser storage inference. Historical generator RSS and 50 ms temporary disk samples remain in the individual reports, separate from this regression.

### Fresh exhaustive comparisons

|Language|3k hits / indexed|Production hits / indexed|Shared control associations|Added|Retired|Changed shared|
|---|---|---|---:|---:|---:|---:|
|DE|26818 / 26818|112574 / 112574|30685|247|85|1432|
|ES|111656 / 111656|336697 / 336697|122259|372|221|339|
|EN|18470 / 18474|84614 / 84620|37720|1350|257|2275|

Zero unexpected errors. German and Spanish have zero indexed misses and rejections. English has one miss at both sizes (oneself) and three then five bounded rejections (AAA, ABC, PC plus AA and AC). All control successes retained. All shared associations match actual lexicalIdentity (language, NFC lemma, POS, normalized sorted tags, English definitions and sense tags) and serialized sense digest. Full candidate changes agree with previously audited newly resolved outgoing / incoming same-POS evidence, DE 17/1415, ES 12/327, EN 167/2108. Retired nonlexical placeholders gained lexical destinations. Additions include heads, forms, linked readings and placeholders. Exact old edge classification is inherited from the byte-identical language studies.

All original 23975/69511/24584 IDs remain. Intermediate entry sets were also checked by inclusion, DE 36459/61485 at 5/10k, ES 92031/128284 at 5/10k plus corrected 10k, EN 35469/55975/85016 at 5/10/20k. Identical IDs retain indexed forms. Exhaustive DE/ES production success therefore covers prior indexed keys. For EN the byte-identical [M20.5 all-tier comparison](milestone-20.5.md#fresh-validation-and-replay-results) establishes prior hit retention including the exceptions. Fresh M20.6 replay used controls and production, without regenerating intermediate tiers.

|Language|3k logical B|Production logical B|Pair during staging|All languages during this upgrade, DE then ES then EN|
|---|---:|---:|---:|---:|
|DE|43859528|177502535|221362063|382750197|
|ES|124825324|322977892|447803216|661868561|
|EN|36562810|140144410|176707220|677187647|

Control total 205247662 B. Production total 640624837 B. Each staging column includes only one old/new pair plus the other languages at their current sizes where indicated. Metadata, journal, layout, transient copies and safety reserve excluded.

## Mandatory verification commands

Use the [M20.5 PowerShell gate function](milestone-20.5-acceptance.md#commands) with NO_COLOR=1 and fresh m206base.local, then m206final.local. Capture through the manifest loop, substituting 206final and 206base for 205final and 205base in the binary comparison. The exact underlying commands follow. Stop on failure.

~~~powershell
npm.cmd test -- --maxWorkers=2
Push-Location scripts/dictionaries
python -B -m unittest discover
node --test verify.ts
../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts
Pop-Location
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
Set-Location scripts/dictionaries
@'
from pathlib import Path
import hashlib,json,gzip
r=Path('work')
def record(p):
 with p.open('rb') as f:return [p.stat().st_size,hashlib.file_digest(f,'sha256').hexdigest()]
data={p.as_posix():record(p) for p in sorted(r.rglob('*')) if p.is_file()}
with open('../../m206base.local/inventory.json','x') as f:json.dump(data,f,indent=1)
print(len(data),sum(k.endswith('.dict') for k in data))
'@ | python -B -
if($LASTEXITCODE){throw 'inventory'}
Set-Location ../..

~~~

For the second inventory substitute m206final.local for m206base.local, then run `fc.exe /b m206base.local\inventory.json m206final.local\inventory.json`. Compare all three manifest captures with fc.exe /b. Inspect git status -sb -uall, git rev-parse HEAD, git rev-list --left-right --count HEAD...origin/master, git diff --stat, git diff --cached --stat and git check-ignore -v on all six paths.

## M21 handoff only

If separately authorized, inherit immutable pack format and lexical schema 1, generic regional fallback, IndexedDB dictionary v1, learning v3, portable backup v1/databaseVersion 2, RecoveryMeta and FSRS-6 ts-fsrs 5.4.2 defaults-v1. Preserve the three files and the 486-test baseline. Audit source rights, target eligibility, capacity, language tags, case and Unicode normalization before any expansion. Chinese needs script and segmentation decisions, French needs elision, apostrophe and accent review, Russian needs inflection, stress and ё/е distinctions. Check identity collisions, search, language filters, review queues, migration safety and recovery on synthetic fixtures. No selection, acquisition or implementation has begun.

## Fresh corpus and linguistic evidence

|Language|Legal 3k hits / non-hits|Legal production|Dialogue 3k hits / non-hits|Dialogue production|
|---|---|---|---|---|
|DE|1110 / 686 (61.80%)|1432 / 364 (79.73%)|15247 / 3402 (81.76%)|16265 / 2384 (87.22%)|
|ES|1680 / 426 (79.77%)|2001 / 105 (95.01%)|4970 / 969 (83.68%)|5576 / 363 (93.89%)|
|EN|1504 / 361 (80.64%)|1798 / 67 (96.41%)|13181 / 1469 (89.97%)|13880 / 770 (94.74%)|

Zero lost corpus hits. English production dialogue includes 768 ordinary misses and two guarded AC occurrences. Both English token vectors matched the archived ones. All other samples had zero rejections. No acquisitions or subtitle input.

* DE retained exact Morgen, Essen and Sie with lower-case readings added on the initial cue. Lowercase probes were also checked. NFC and decomposed Höhle, Enttäuschung, Schwarm, both Oberteil readings, gegangen and ambiguous Bank reproduced. The lowercase irgendwelchen remains missing.
* ES returned decir for dímelo, decírmelo and diciéndoselo, ir and ser for fui, caber for quepo. Probes distinguished pingüino from unsupported pinguino, dímelo from unsupported dimelo, año/ano, té/te and termino/término/terminó. Agreement and regional forms included niñas, niños, vos, vosotros, hablas, hablás, tenés and tenéis.
* EN confirmed go/write/bring, child/mouse/foot/goose, comparative and superlative readings, colour/color, centre/center, both apostrophes for don't and isn't, NFC café and ambiguity of saw, wind, lead and read. Polish and May fell back to lowercase. Both spellings of would've missed. Direct well-known and self-aware readings split during tokenization. Give up, figure out and look after split and miss as full queries. See [debt register](technical-debt.md) for guard and source details.

## Integrated result · passed

The third run passed end to end. Preflight 34 samples, 1199198208 B physical, 6782136320 B commit, 140733061533696 B address space and 147550257152 B disk available. Node lifetime 1147.344 s including all scans, inserts, replay, logging and evidence comparisons. 13276 samples including checkpoints, maximum sampled heap 109738368 B and scratch 1165767408 B, peak process RSS 287116 KiB. Kept the successful console evidence in ignored m206base.local/integrated.log. Only the three run-owned SQLite scratch directories and files were removed after exit. No old evidence removed.

|Operation, elapsed ms|DE|ES|EN|
|---|---:|---:|---:|
|3k install|14052.3|33144.3|14032.6|
|3k indexed replay|14736.8|31003.2|18059.5|
|Upgrade to production|16397.1|84813.7|59424.7|
|Production indexed replay|34962.2|79019.3|51023.2|
|Independent removal|13308.4|4211.7|9063.0|
|Independent reinstall|44062.0|51682.8|48467.8|
|Removal to empty, sequential|10319.4|6802.6|2077.9|
|Production install starting empty|42165.1|65368.2|41285.3|

Install timer spans the service call including progress GC. Removal spans removePack. Both exclude post-operation comparisons. Replay excludes corpora. Each 73-query probe batch, including normalization, extra initial and rejection checks, segmentation and console logging, took 599.5 ms after upgrades and 542.7 ms after installation from empty. No controlled comparison or new performance requirement.

|Gate|Fresh evidence|
|---|---|
|Full dictionary coexistence|Pass. All 359261 production rows and their complete indexes coexist after one-at-a-time upgrades, individual removals/reinstalls and rebuilding from empty. No counting sink. Checked region-specific normal, active versions and content digests on transitions.|
|Failure safety|Pass. All three languages rejected wrong language, stale expected version, stale removal, malformed header and corruption after the first block. Injected stop after three blocks per language. Old pointers survived, recover left no staged version or rows. Supplementary dictionaryManagement, installedDictionary and vocabulary tests cover stale UI results, storage errors and selection guards.|
|Learning|Pass. Saved 26 synthetic records spanning normal in three languages, gegangen, Bank, fui, niñas, went and saw. Included multiple readings, search/filter, deduplication by lexical content across encountered forms, three scoped queues and three committed ratings. Initial change counter 29. Verified persisted review before stale retry. Every transition preserved full UUIDs, paired vocabulary and FSRS memory/history, snapshots and coordination metadata. Existing review, reviewLifecycle, reviewUI, vocabulary and migration tests cover advancement after commit, failed writes and upgrade semantics.|
|Export and recovery|Pass. Inspected actual synthetic export, exact entries/reviews payload only, no dictionaries, preferences, credentials, subtitles or unrelated history. Portable v1/databaseVersion 2, physical v3, FSRS-6 ts-fsrs 5.4.2. SHA-256 detects corruption and cannot authenticate the sender. Combined skip/report merge retained 24 identical records, one different unused UUID and one divergent matching identity/UUID with no counter change. Crossed ownership blocked the whole merge including one new pair. Existing backupRecovery tests cover UUID-only blocking.|
|Replacement and freshness|Pass. Actual merge restored a removed pair. Replaced to partial and back through preparation, simulated download dispatch, File reopen, possession acknowledgment and separate confirmation each time. Exact verification after writes. Same instance, generation +3 and change +4 including ordinary deletion. Reversed state rejected stale save, delete and rating. See backupExecution, backupUI and learningMigration tests for stale plans, recreated instance, ABA and aborted writes. No real download or possession claimed.|
|Manual validation|Not run. All owner obligations remain deferred. No claim of release readiness.|

No new Vitest, unittest or Node test-runner cases. New standalone assertions are integrated_inputs.py (pins and tier IDs), check_trace.py (matrix), integrated.mjs functions install, verify, faults, replay, seed, probes, remove and recovery with integrated_storage.mjs. They require ignored local fixtures and run outside suite counts.

## Checkpoint results

|Gate|Fresh baseline|Final|
|---|---|---|
|Vitest|462 in 40 files, 67.21 s|462 in 40 files, 115.65 s|
|Python 3.13.6 discovery|19, 1.331 s|19, 1.311 s|
|Isolated Node|5|5|
|Total|486|486|
|Project and isolated TypeScript|Both passed|Both passed|
|Chrome, Edge, experimental Edge Netflix, preview|4 passed|4 passed|
|git diff --check|Pass|Pass|
|Raw manifests|Three captured|Three identical via fc.exe /b|
|Protected inputs|567 files, 94 packs|Byte-identical inventory via fc.exe /b|

No mandatory suite, typecheck or build retry. Nonfatal Git LF/CRLF warnings. In addition to the two failed diagnostic attempts and status query above, an intermediate documentation append received an undefined value and raised NameError before writing. Retried with an explicit UTF-8 string, corrected substituted punctuation and Cyrillic in the notes and checked the resulting text. No gate waived.

Ordinary SHA-256 d79fb149b7c554cecc41fce109bdf3f9769db2b901638aa8155d214d1a5e9af1, experimental 3b5cb3f9c36b593fdd11bb6402afc87af8fdb7d63e7c14c290a1be599157b94d. Ordinary loopback only and experimental Edge https://www.netflix.com/watch/* unchanged. Inventory SHA-256 a7cfd401637c6b7a74fe9cf030c5d5c8c042b0b3fc60c3885a264edd241cf6e6. Scope is every file under scripts/dictionaries/work, including source caches, trials, corpora, reports, outputs and ignored files. The 539/91 M20.5 baseline excluded its subsequent prod205 tree and English production, adding 28 files and three packs here. Scratch logs reside outside that tree. All six pack lengths and hashes reconfirmed, ignored by scripts/dictionaries/.gitignore line 1.

Both snapshots master d9887888d94673d0d10fc4b5504e59d61bd95fa7, cached origin/master 0/0, no fetch. Nine modified, zero staged, git diff --stat 149 insertions and 32 deletions at both endpoints (untracked files excluded). Twenty untracked before, 27 after. No pack staged. No history or dependency changes.

* Incoming modified paths were README.md, both M19.5 and both M19.6 documents, scripts/dictionaries/{README.md,expand.py,pack.py} and tests/dictionaryCoverage.test.ts. Incoming untracked were both documents per M20.1–M20.5 and scripts/dictionaries/{audit_pipeline.py,english_audit.py,english_source.py,english_study.py,feasibility.mjs,feasibility.py,profile_pipeline.py,spanish_links.py,test_pipeline.py,test_spanish_links.py}.
* This pass updated README.md, the two M19.6 cross-references and both M20.5 documents. Added milestone-20.6.md, milestone-20.6-acceptance.md, technical-debt.md and the four standalone diagnostic files listed above. No existing tests or runtime files edited in this pass.
