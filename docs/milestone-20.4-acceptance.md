# M20.4 Spanish production review

**The owner provisionally accepted M20.4, including corrected Spanish 20k production, resource costs and deferred checks.** M20.1 through M20.3 remain provisionally accepted, including German production and deferred checks. The owner superseded the historical 10k recommendation with exactly 20,000 selected Spanish targets, a 153,000,000-byte maximum, unchanged pinned ranking and sources, and all three reviewed decir links. [Production evidence](milestone-20.4.md#production-evidence). Local generation and automated checks only. No approved installed storage budget, installation, distribution, or publication. The owner separately authorized [English investigation and subsequently 30k local production](milestone-20.5.md).

## Production verification · 30 December 2026

Local file **scripts/dictionaries/work/es-top20000.dict**, 151,254,704 B, 1,745,296 B below the ceiling. SHA-256 **59e87ceea7f3d5a43ec250ea1b56f030338b8c9d970a12f836dc946d8da37413**. Two independent generations and final bytes identical. [Reproduction](milestone-20.4.md#production-reproduction) and [diagnostic failures and retries](milestone-20.4.md#production-replay-and-limitations). The memory preflight and V8 failure occurred before promotion. Both corrected files passed on bounded retry.

Same Windows x64 tool versions and exact sequential verification commands as the historical block below, using prod204base.local and prod204final.local from root. Initial master at d9887888d94673d0d10fc4b5504e59d61bd95fa7 even with cached origin/master, 9 modified, 15 untracked, zero staged. No fetch. Only README, M19.6 roadmap, M20.3 acceptance cross-reference and both M20.4 documents edited in this phase. Initial PowerShell rg wildcard paths failed to expand, corrected with -g filters before baseline. No browser tools used.

The existing synthetic coverage includes malformed and rejected installs, stale guards, lexical deduplication, saved snapshots, FSRS state and history, backup export, inspection, import and recovery. Policy A rejects ambiguous or crossed ownership atomically. RecoveryMeta freshness remains transactional. No runtime, schema, scheduling, permission or dependency changes. No new deferred checks. Reconciled V01–V19 one to one and C01–C17 against B01–B07, E01–E06, I01–I06, R01–R11 and U01–U12 (74 matching M19 links in each direction). Retained 17 M18.1 passes and D01–D06, P01–P04, G01–G03 and ES01–ES03 below.

|Gate|Production baseline|Final|
|---|---|---|
|Vitest|460 in 40 files, 46.01 s|460 in 40 files, 138.71 s|
|Python discovery|19|19|
|Isolated Node|5|5|
|Total passed|484|484|
|Project / dictionary TypeScript|Both passed|Both passed|
|Chrome, Edge, experimental Edge Netflix, preview|4 passed|4 passed|
|git diff --check|Passed|Passed|
|Three raw manifests|Captured|All byte-identical|

**All authorized automated gates passed.** No suite or build retry. Same manifest and control hashes as the historical tables below. The ordinary builds retain loopback matches only and the experimental build retains https://www.netflix.com/watch/*. Git line-ending warnings and PowerShell unittest stderr labels were nonfatal. Get-FileHash SHA-256 and byte lengths for all 78 pre-existing .dict files were recorded with relative paths in each log directory. The first fc.exe inventory comparison could not open forward-slash paths. Retried with Windows separators, fc.exe /b prod204base.local\packs.txt prod204final.local\packs.txt found no differences. Inventory SHA-256 8fe38e7b8206f14a70cf9da87836077bf28f18404df40179123087f8f46e514d. Production SHA-256 rechecked after builds. Final branch, HEAD, cached tracking and counts unchanged. No staging or commits. V1 remains mandatory after M21. The subsequent owner decision above leaves all manual checks deferred.

## Investigation options before authorization

|Option|Measured file B|Logical MB|With 3k MB|Decision consideration|
|---|---:|---:|---:|---|
|Current 3k|60031731|124.83|–|Keep current footprint. Misses quepo and pingüino|
|5k|80586708|169.10|293.92|Strongest initial token gains per byte. Includes quepo|
|10k unchanged|116296298|245.98|370.80|Includes pingüino, misses three reviewed decir forms|
|**10k + three links**|116298159|245.98|370.80|Recommended. 8,142 defined, 91.28% historical play hits. Proposed file ceiling **118,000,000 B**|
|20k|151252843|322.97|447.80|13,798 defined, 93.89% historical play hits. Highest breadth and staging cost|

Retain pinned FrequencyWords/OpenSubtitles2018 and English Wiktionary via Kaikki/Wiktextract. Add only the three reviewed form_of rows for dímelo, decírmelo and diciéndoselo. This supplement was measured only at 10k. For a different tier with the supplement, regenerate and remeasure in isolation before promotion. Keep valid single and multiple analyses, accents and regional readings. No general pronoun rule, new source or threshold. File integrity, available storage, context precision and user acceptance are separate questions.

## Historical investigation verification

HEAD d9887888d94673d0d10fc4b5504e59d61bd95fa7, master even with cached origin/master (0 ahead, 0 behind), no remote verification. Windows x64, Git 2.47.0.windows.2, npm 11.4.2, Node v24.5.0, Python 3.13.6, Vitest 5.1.2, WXT 0.21.5. Initial 9 modified, 11 untracked, 0 staged as reported. Final 9 modified, 15 untracked, 0 staged. No commits, staging or history modifications.

Incoming modified files were README, both 19.5 and both 19.6 documents, dictionary README, expand.py, pack.py and tests/dictionaryCoverage.test.ts. Incoming untracked files were the six M20.1–M20.3 documents plus audit_pipeline.py, feasibility.mjs, feasibility.py, profile_pipeline.py and test_pipeline.py. This phase updated README, M19.6 acceptance cross-reference, both M20.3 documents, profile_pipeline.py, audit_pipeline.py, feasibility.mjs and tests/dictionaryCoverage.test.ts. Added both M20.4 documents, spanish_links.py and test_spanish_links.py. Existing unrelated work preserved. Only documentation, tests, diagnostics and isolated preprocessing changed.

|Check|Baseline|Final|
|---|---|---|
|Vitest|459 in 40 files, 92.35 s|460 in 40 files, 87.06 s|
|Python unittest|16|19|
|Isolated Node|5|5|
|Total passed|480|484|
|Both TypeScript checks|Pass|Pass|
|Chrome, Edge, experimental Edge Netflix, standalone preview|4 passed|4 passed|
|git diff --check|Pass|Pass|
|Three raw manifest files|Captured|All identical|

Both passes from root, sequentially, logs in ignored m204base.local and m204final.local. Stop after any nonzero result. Separate python -B -m unittest test_spanish_links passed 3/3. No suite or build failures or retries. Git issued line-ending warnings and PowerShell labelled unittest stderr NativeCommandError despite OK and exit 0. The [diagnostic](milestone-20.4.md#regression-and-import-evidence) initially exhausted 288 MiB V8 old space at 5k. All replays passed on bounded retry. Network sandbox retries, scoped license checks and console encoding correction are recorded in the report. No runtime or importer limits changed.

~~~powershell
$env:NO_COLOR=1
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
# $d points to the fresh baseline or final log directory.
foreach($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3'){$f=Join-Path $d ($p.Replace('/','-'));Copy-Item ".output/$p/manifest.json" $f;(Get-FileHash $f).Hash; if($d.EndsWith('final.local')){fc.exe /b $f $f.Replace('204final','204base');if($LASTEXITCODE){throw 'manifest'}}}
~~~

Ordinary Chrome and Edge SHA-256 D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1. Experimental Edge 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D. Ordinary loopback only, experimental https://www.netflix.com/watch/* unchanged. No bundled dictionary, extension identity change, telemetry, viewing history or persisted unsaved lookup.

Protected work files checked before and after. German production 105,040,538 B remains below 106,000,000 B. Original controls and production matched previous recorded hashes. English pilot and validation hashes compared locally across this phase.

|Local file|SHA-256|
|---|---|
|de-top20000.dict|e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f|
|de-top3000.dict|803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17|
|es-top3000.dict|d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2|
|en-top3000.dict|4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208|
|en-pilot.dict|5a118451a250ce2b43b90dd5a594abdf1f800426c620b490339ec45728e285c2|
|en.dict|c635712b3fdac553567809b9f5f8d59f15128bd94c63034b10245ed89fdd082c|

## Deferred owner checks

Preserve all [36 deferred workflows and 61 original requirements in both directions](milestone-19.6-acceptance.md), [17 separate actual M18.1 passes](milestone-18.1-acceptance.md), D01–D06, P01–P04 and [G01–G03](milestone-20.3-acceptance.md#deferred-owner-checks). Supplement only, no renumbering or new manual results. V1 remains mandatory after M21 and before M22/M23. M18/M19 remain provisionally closed. M11 deferred, M15 removed.

|ID|Related|Pending owner-only V1 work|
|---|---|---|
|ES01|P01/P02, G01|On isolated disposable profiles install only an approved pack, measure actual usage, quota and staging coexistence, interrupt, verify rollback, retry, remove and check language isolation and persistence after restart.|
|ES02|P03/P04, G02|Check responsiveness, accessibility, worker restart and cold/warm lookup during playback. Review contextual accuracy, regional alternatives, accents, initial fallback, homographs and clitics with qualified speakers on authorized material.|
|ES03|P01, G03|Verify vocabulary snapshots, lexical deduplication, schedules, FSRS history, backup round trip, recovery freshness and stale guards across replacement, failure and removal.|

Apply the M19.6 safety rules. Fault injection only with disposable synthetic copies. Preserve real data with independently verified backups and separate explicit authorization before any real replacement. No actual browser, personal data or installed pack access here. Automated synthetic tests cover stale requests, snapshots, duplicate saves, scheduling history and portable recovery. Physical IndexedDB v3, portable v1/databaseVersion 2, FSRS-6 ts-fsrs 5.4.2, Policy A atomic safe merge and transaction/freshness safeguards unchanged. TD-01 maximum interval boundary and recovery performance concern remain open.
