# M20.3 German decision checkpoint

**Provisionally accepted by Genaro, including German 20k production and deferred owner checks.** Genaro provisionally accepted M20.1 and M20.2, including generation time and temporary disk trade-offs. Following the [investigation](milestone-20.3.md), the owner explicitly authorized production generation and automated verification at **20,000 selected German targets, hard pack maximum 106,000,000 bytes**, pinned FrequencyWords/OpenSubtitles2018 ranking and English Wiktionary via Kaikki/Wiktextract, source-supported morphology only. The owner subsequently authorized [M20.4 Spanish investigation and local 20k production](milestone-20.4.md). The owner subsequently [provisionally accepted M20.4](milestone-20.4-acceptance.md).

## Production verification

The production authorization supersedes the 10k proposal. [Fresh pack measurements, exact hashes and reproduction](milestone-20.3.md#production-generation-and-measurements). Local generation and automated verification complete. No installation or manual acceptance implied.

|Gate|Fresh baseline|After local promotion|
|---|---|---|
|Vitest|459 in 40 files, 76.30 s|459 in 40 files, 69.20 s|
|Python discovery|16|16|
|Isolated Node|5|5|
|Total|480|480|
|Project and dictionary TypeScript|Both passed|Both passed|
|Chrome, Edge, experimental Edge Netflix and standalone preview|4 passed|4 passed|
|git diff --check|Passed|Passed|
|Raw extension manifests|3 captured|3 identical by fc.exe /b and SHA-256|

Same tool versions and nine sequential suite/type/build commands as the investigation verification block below, NO_COLOR=1. Fresh raw copies and command logs under ignored prod203base.local and prod203final.local. No mandatory failures or retries during production. Python unittest emitted normal stderr progress labeled NativeCommandError by PowerShell, exit 0 and OK. Git emitted line-ending warnings only. A wildcard rg document probe did not expand in PowerShell, repeated with explicit filenames. Earlier investigation failures below belong to that separate phase.

~~~powershell
foreach($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3'){$f=Join-Path $d ($p.Replace('/','-'));Copy-Item ".output/$p/manifest.json" $f;(Get-FileHash $f).Hash; if($d.EndsWith('final.local')){fc.exe /b $f $f.Replace('203final','203base');if($LASTEXITCODE){throw 'manifest'}}}
~~~

Here $d is the full path of the corresponding newly created log directory. Manifest SHA-256 values matched the investigation values below. No dictionary bundled. Ordinary loopback scope and experimental Edge https://www.netflix.com/watch/* preserved.

HEAD d9887888d94673d0d10fc4b5504e59d61bd95fa7 on master, 0 ahead and 0 behind cached origin/master without remote verification. Both start and finish had 9 modified, 11 untracked and zero staged. Production-phase edits limited to README.md, docs/milestone-19.6.md, docs/milestone-20.2-acceptance.md, both 20.3 documents and scripts/dictionaries/{profile_pipeline.py,audit_pipeline.py,feasibility.mjs}. All other incoming work preserved. The offline --production mode isolates outputs, enforces the approved bytes, rehashes every entry, compares control identities and senses and adds source-grounded functional probes and removal. No changes to generator algorithms, import limits, runtime or dependencies.

The existing synthetic suites exercised first-snapshot retention, lexical deduplication, FSRS state, backup validation and recovery freshness, replacement and atomic safe merge. Production diagnostics used only process-local fake storage. No installed pack, user records or real backups were accessed. Physical IndexedDB v3, portable backup v1/databaseVersion 2, FSRS-6 ts-fsrs 5.4.2 and Policy A unchanged. G01–G03 remain pending under the existing V1 rules. Use isolated disposable profiles for installation, replacement and fault tests. Protect real data with verified backups and separate authorization. TD-01 and recovery performance remain open.

## Historical alternatives and owner selection

|Option|Measured file|Reason to choose or defer|
|---|---:|---|
|Retain 3k|25,770,487 B|Lowest footprint, 94.07% defined but misses all five reported gaps|
|5k|39,289,759 B|Adds Höhle and 354 play tokens. Lower storage alternative|
|10k proposal|67,045,236 B|Adds Enttäuschung and Schwarm, 424 further play and 165 legal tokens. 8,454 definitions versus 4,518 at 5k|
|**Approved 20k**|105,040,538 B|Adds Oberteil and 6,352 more defined targets, best marginal definitions/MB. Costs another 37,995,302 B for 240 further play and 64 legal tokens. 5,194 targets lack definitions|

Keep both CC0 samples evaluation-only. No 95% cutoff, source substitution, speculative morphology or identity changes. Unknown browser storage and modern conversational precision remain decision risks. Approval for production generation is separate from installation, replacement and distribution.

## Investigation verification before production authorization

HEAD d9887888d94673d0d10fc4b5504e59d61bd95fa7, master even with cached origin/master, no fetch. Windows x64, Git 2.47.0.windows.2, Node v24.5.0, npm 11.4.2, Python 3.13.6, Vitest 5.1.2, WXT 0.21.5. Initial 8 modified, 9 untracked, zero staged. Final 9 modified, 11 untracked, zero staged. No staging or history operations.

Changes this investigation relative to the incoming workspace include README, milestone-19.6, 20.1 and 20.2 reports and acceptance files, both new 20.3 documents, scripts/dictionaries/{profile_pipeline.py,audit_pipeline.py,feasibility.mjs,test_pipeline.py} and tests/dictionaryCoverage.test.ts. Other incoming work preserved including both 19.5 documents, dictionary README, expand.py, pack.py and feasibility.py. Only offline diagnostics, tests and documentation changed in this investigation.

|Mandatory checks|Fresh baseline|Final|
|---|---:|---:|
|Vitest, 40 files|457 (162.63 s)|459 (146.39 s)|
|Python discovery|15|16|
|Isolated Node|5|5|
|Total passed|477|480|
|Project / dictionary TypeScript|pass / pass|pass / pass|
|Chrome / Edge / experimental Edge Netflix / standalone preview|4 passed|4 passed|
|git diff --check|pass|pass|

Both passes sequential from root with output logs and raw manifest copies in ignored m203base.local and m203final.local. Additional focused python -B -m unittest test_pipeline passed 4/4. No suite or build retries. Python progress appeared as PowerShell NativeCommandError on stderr with exit 0 and OK. Git issued LF/CRLF warnings only. Diagnostic failure and network retry detailed in report. First fc.exe /b attempt failed to open the mixed-separator path before comparison. Native Join-Path retry below passed all three on the same builds.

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
# Baseline copies used the same names under m203base.local before edits.
foreach($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3'){
 $name=$p.Replace('/','-')
 $f=Join-Path 'm203final.local' $name
 Copy-Item ".output/$p/manifest.json" $f
 (Get-FileHash $f).Hash
 fc.exe /b $f (Join-Path 'm203base.local' $name)
 if($LASTEXITCODE){throw 'manifest'}
}
git diff --check
~~~

Raw byte comparisons identical. SHA-256 for ordinary Chrome and Edge D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1. Experimental Edge 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D. Ordinary loopback only, experimental https://www.netflix.com/watch/* unchanged. No browser, live service, personal data, installed pack, production generation, telemetry, permission, extension identity or runtime changes.

## Deferred owner checks

Append to the [36 workflows with 61 original requirements mapped both ways](milestone-19.6-acceptance.md), retaining [17 actual M18.1 passes separately](milestone-18.1-acceptance.md), [D01–D06](milestone-20.1-acceptance.md) and [P01–P04](milestone-20.2-acceptance.md). All below pending, owner only, under existing disposable-profile and safety rules.

|ID|Related|Pending observation|
|---|---|---|
|G01|P01, P02|On disposable copies measure approved German installation, staged coexistence, interruption, low space, recovery and cleanup. Check prior pointer and language isolation|
|G02|P03, P04|Check exact and initial Morgen, Essen, Sie, umlauts, ß, NFC, separated verbs, conjugations, declensions, four nouns by approved tier, unresolved irgendwelchen, ambiguity and contextual errors on licensed modern dialogue|
|G03|P01, P03|Check new link evidence against old saved snapshots and identities, no duplicate save, stable UUID and FSRS state through backup and recovery. Confirm persistence after restart and removal on isolated disposable profiles with verified independent backups. Observe cold/warm latency, worker restart, accessibility and playback responsiveness|

M18 and M19 provisionally closed. TD-01 interval boundary and recovery timing concern (28.580 vs 64.151 s historical synthetic 10k) remain open. Preserve format/schema 1, learning DB v3, backup v1/databaseVersion 2, FSRS-6 and Policy A blocking entire safe merge on ambiguous UUID ownership. V1 mandatory after M21 before conditional M22 and independent M23. M11 deferred, M15 removed. No manual result inferred.
