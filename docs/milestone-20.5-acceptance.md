# M20.5 English production acceptance checkpoint

**The owner provisionally accepted M20.5, including English 30k production, measured costs, known limitations and deferred manual checks.** The owner selected 30,000 English targets, a hard 71,000,000-byte ceiling, unchanged pinned ranking and source-supported forms, and authorized local production and automated verification. The owner provisionally accepted M20.4, including corrected Spanish production, measured costs and deferred checks. [Measured results, rights, hashes, risks and reproduction](milestone-20.5.md). The owner subsequently authorized [M20.6 comprehensive integrated regression](milestone-20.6.md) and debt consolidation without corrections. No browser installation, distribution, M20 closure or M21 authorized.

## Historical investigation questions resolved by the owner

1. Choose target and hard file budget. Recommend **10,000 selected targets and 41,000,000 decimal bytes**. The 40,605,425 B trial has 394,575 B headroom and 93.61% service dialogue retrieval. 5k has lower staging costs. 20k offers broader vocabulary and stronger legal retrieval. 30k has the highest measured hit counts but more gaps and staging cost. 40k and 50k exceed the eligible ranking. No installed quota assumed.
2. Retain the pinned FrequencyWords/OpenSubtitles2018 ranking and English Wiktionary via Kaikki/Wiktextract, with existing source-backed forms unchanged. Review the indexed versus successful discrepancy, inaccessible abbreviations, case fallback and unresolved relationships. No proposed runtime workaround.
3. Authorize English production generation and automated verification separately if satisfied. No automatic acceptance or progression.

## Investigation verification

Windows x64, Python 3.13.6, Node v24.5.0, npm 11.4.2, Git 2.47.0.windows.2, Vitest 5.1.2, WXT 0.21.5. Initial master d9887888d94673d0d10fc4b5504e59d61bd95fa7, even with cached origin/master (0/0), 9 modified, 15 untracked, zero staged. No fetch. Final same branch/HEAD and tracking, 9 modified, 20 untracked, zero staged. Preserved incoming work. This phase changed README, M19.6 roadmap, M20.3 acceptance cross-reference, both M20.4 documents, feasibility.mjs and dictionaryCoverage.test.ts. Added the two M20.5 documents and english_study.py, english_audit.py and english_source.py. No shared production preprocessing, runtime, schema, permission, dependency, extension identity or scheduler changes. No Git history changes.

|Gate|Fresh baseline|Final|
|---|---|---|
|Vitest|460 in 40 files, 165.54 s|462 in 40 files, 64.92 s|
|Python discovery|19|19|
|Isolated Node|5|5|
|Total passed|484|486|
|Both TypeScript checks|Pass|Pass|
|Chrome, Edge, experimental Edge Netflix, standalone preview|4 passed|4 passed|
|git diff --check|Pass|Pass|
|Three raw manifests|Captured|Identical via fc.exe /b|
|81 protected pack inventory|Captured|Identical via fc.exe /b|

All mandatory commands exited 0, no suite or build retries. Added two synthetic Vitest regressions covering exact English case versus initial-capital fallback, and no-link misses versus 32/33-link boundaries. Git line-ending warnings and PowerShell unittest stderr labels are nonfatal. Existing synthetic tests exercise interrupted and rejected replacements, pointer retention and stale guards, language isolation, removal, snapshots, lexical deduplication, FSRS-6 schedules and history, export, import, inspection and recovery. Policy A rejects the entire merge for ambiguous or crossed ownership. RecoveryMeta freshness remains transactional. Physical IndexedDB v3, portable v1/databaseVersion 2 preserved.

### Intermediate failures and limitations

* GitHub metadata and raw file curl attempts each exited 7 under sandbox networking. Scoped retries succeeded. Verified blob and SHA-256. No other acquisition.
* First 3k replay exited 1 on three pre-existing link-bound errors. The second exited 1 on the inferred 18,471 successful hits. The indexed but non-returning oneself record accounts for the additional miss. Final diagnostic checks the exact three control guard keys, the one miss and 18,470 successful controls. Unexpected errors or lost successes still fail. No relaxed runtime guards. Preserved failed logs and signature files. Removed duplicate read/better probes and added explicit straight don't to the staged probe list after 3k. At 3k the exhaustive straight lookup and curly staged lookup returned the same four IDs.
* RAM preflights exited 1 at 795,910,144 and 764,571,648 B before 5k repeat, and 851,435,520 B before validation, below the 875 MB threshold. Paused until recovery and added sustained checks. Further capacity waits, including before 20k and 30k, completed without increasing limits. No generation, validation or heap exhaustion failures.
* Incidental PowerShell inspection of a short report exceeded the requested substring length, reread via ConvertFrom-Json. A progress query for a repeat folder preceded its creation. The execution host timed out waiting on the archive scan. Reconnected, confirmed its original process exited 0 and verified all five source summaries. A local table writer closed its output too early, retried to a fresh ignored file. No prior evidence removed.

### Commands

From root, sequentially with $d set to m205base.local or m205final.local. Stop on nonzero. Captures retained under the corresponding ignored directory.

~~~powershell
$env:NO_COLOR=1
New-Item -ItemType Directory $d -ErrorAction Stop | Out-Null
$root=(Resolve-Path $d).Path
function Invoke-OfflineGate($name,[scriptblock]$action){ & $action *> "$root/$name.log"; if($LASTEXITCODE){Get-Content "$root/$name.log" -Tail 20;throw $name};Write-Output "$name passed";Get-Content "$root/$name.log" | Select-String 'Tests  |Test Files|Ran \d+ tests|pass 5|Duration  '}
Invoke-OfflineGate vitest {npm.cmd test -- --maxWorkers=2}
Push-Location scripts/dictionaries
Invoke-OfflineGate py {python -B -m unittest discover}
Invoke-OfflineGate node {node --test verify.ts}
Invoke-OfflineGate isolated {../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts}
Pop-Location
foreach($task in 'typecheck','build','build:edge','build:edge:netflix','build:preview'){Invoke-OfflineGate ($task.Replace(':','-')) {npm.cmd run $task}}
Invoke-OfflineGate diff {git diff --check}
foreach($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3'){$f=Join-Path $d ($p.Replace('/','-'));Copy-Item ".output/$p/manifest.json" $f;(Get-FileHash $f).Hash; if($d.EndsWith('final.local')){fc.exe /b $f $f.Replace('205final','205base');if($LASTEXITCODE){throw 'manifest'}}}
@'
import hashlib,pathlib
root=pathlib.Path('scripts/dictionaries/work')
for p in sorted(root.rglob('*.dict')):
 if 'm205' in p.parts:continue
 with p.open('rb') as f: print(p.relative_to(root),p.stat().st_size,hashlib.file_digest(f,'sha256').hexdigest())
'@ | python -B - > "$d/packs.txt"
if($LASTEXITCODE){throw 'inventory'}
(Get-Content "$d/packs.txt").Count
(Get-FileHash "$d/packs.txt").Hash
# After final capture
fc.exe /b m205base.local\packs.txt m205final.local\packs.txt
~~~

Ordinary Chrome/Edge loopback only, experimental Edge https://www.netflix.com/watch/* unchanged. Ordinary manifest SHA-256 d79fb149b7c554cecc41fce109bdf3f9769db2b901638aa8155d214d1a5e9af1. Experimental 3b5cb3f9c36b593fdd11bb6402afc87af8fdb7d63e7c14c290a1be599157b94d. Inventory SHA-256 87a59eafe258d108c1ee999b2da837ce072f7b4492596434523211eeaa2600e8.

|Protected pack|Bytes|SHA-256|
|---|---:|---|
|DE20k|105040538|e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f|
|Corrected ES20k|151254704|59e87ceea7f3d5a43ec250ea1b56f030338b8c9d970a12f836dc946d8da37413|
|EN3k|19416496|4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208|
|DE3k|25770487|803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17|
|ES3k|60031731|d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2|
|Corrected ES10k|116298159|369244a300217b15178d9dffd51f574c4bb9c8432193d75067e6f1c48e783081|

DE and ES headers retain 14,806/112,574 and 13,798/336,697 defined targets/indexed spellings respectively. Unchanged Spanish bytes preserve dímelo, decírmelo and diciéndoselo → decir. No browser or installed data access.

## Deferred owner checks

Preserve [V01–V19 and C01–C17](milestone-19.6-acceptance.md) including 19 one-to-one mappings and 42 source requirements (B01–B07, E01–E06, I01–I06, R01–R11, U01–U12) with 74 M19 links in each direction. Keep the [17 actual M18.1 passes](milestone-18.1-acceptance.md) separate. Retain [D01–D06](milestone-20.1-acceptance.md), [P01–P04](milestone-20.2-acceptance.md), [G01–G03](milestone-20.3-acceptance.md) and [ES01–ES03](milestone-20.4-acceptance.md). No new manual passes.

|ID|Related|Deferred owner-only V1 work|
|---|---|---|
|EN01|D02, P04, G02, ES02|Review contextual readings, tense, plurals, degrees, regional spellings, case fallback, contractions, hyphen and phrase boundaries, ambiguity and guarded abbreviations on licensed material.|
|EN02|D01, D03, D04, D06, P01–P03, ES01–ES02|On disposable profiles measure actual quota, coexistence, import, interruption, rollback, retry, responsiveness, worker restart, accessibility, cold/warm lookup and removal with any separately approved pack.|
|EN03|D05, P01, ES03, V13, V17–V18, C09–C16|Check language isolation and persistence across restart, replacement and removal. Verify saved identities, deduplication, snapshots, FSRS history, stale guards, backup round trip, Policy A and recovery freshness.|

Apply M19.6 precautions. Synthetic disposable copies for faults. Independent verified backups and separate approval before any real replacement. V1 remains mandatory after M21. Resolve defects before conditional M22 and subsequent M23. TD-01 FSRS maximum interval boundary and recovery performance concern remain open.

## Production verification · 31 December 2026

M20.4 acceptance stands. Only local English production and automated verification authorized. [Production measurements and commands](milestone-20.5.md#local-production-artifact). Keep the 36 deferred workflows and 61 source requirements in both directions, the 17 separate M18.1 passes and all D, P, G, ES and EN items above. EN01 needs explicit owner review of unresolved relationship and missing-target debt alongside its contextual checks. EN02 and EN03 remain open. No manual results added.

Baseline master d9887888d94673d0d10fc4b5504e59d61bd95fa7, cached origin/master 0 ahead and 0 behind, nine modified, twenty untracked, zero staged. No fetch. Use the investigation gate commands above with prod205base.local and prod205final.local through the manifest loop. Preserve the 205final to 205base substitution. The production inventory replaces the earlier packs-only loop. It includes every pre-existing work file, including ten m205 trials excluded from the earlier 81. The two exclusions below were absent before generation. Check git status -sb -uall, git rev-parse HEAD, git rev-list --left-right --count HEAD...origin/master, git diff --cached --name-only and git check-ignore -v scripts/dictionaries/work/en-top30000.dict.

~~~powershell
Set-Location scripts/dictionaries
@'
from pathlib import Path
import hashlib,json,gzip
r=Path('work')
def record(p):
 with p.open('rb') as f:return [p.stat().st_size,hashlib.file_digest(f,'sha256').hexdigest()]
data={p.as_posix():record(p) for p in sorted(r.rglob('*')) if p.is_file() and 'prod205' not in p.parts and p!=r/'en-top30000.dict'}
with open('../../prod205base.local/inventory.json','x') as f:json.dump(data,f,indent=1)
print(len(data),sum(k.endswith('.dict') for k in data))
docs=''.join(p.read_text('utf8') for p in Path('../../docs').glob('milestone-20.5*.md'))
for k in ['English.gz','en.txt','en.short.gz','m205/rank.json','m205/selection/30000/sample.jsonl','m205/new/en/30000/trial.dict','m205/repeat/en/30000/trial.dict','m205/dialogues.json','m202/cc-en.html','en-top3000.dict','de-top20000.dict','es-top20000.dict']:
 v=data['work/'+k];print(k,v);assert k=='en.short.gz' or v[1] in docs
with gzip.open(r/'en.short.gz') as f:assert hashlib.file_digest(f,'sha256').hexdigest() in docs
'@ | python -B -
~~~

Return to root. For the second capture replace prod205base.local with prod205final.local and run `fc.exe /b prod205base.local\inventory.json prod205final.local\inventory.json`. Baseline inventory SHA-256 5b6cc6b3527ef1cd04f3230413416d22f40555feb89cb47796b8ebfe51759879.

### Production run notes

PowerShell misparsed the unquoted upstream shorthand, so the comparison used explicit cached origin/master. A malformed multi-file Get-Content inspection was corrected with a comma. The initial extraction of the gate block split at individual characters and failed to parse before any command ran. Retried with the literal block boundary. An exploratory preflight during baseline Vitest stopped at 863,358,976 B free RAM. No generation attempted then. After baseline, both generator preflights passed after 3 and 4 samples. Before corpus verification the sustained capacity wait took 29 samples, then 3 before B validation and 10 before A. No resource limit increases.

The 3k, 5k, 10k and 20k validation waits took 3, 3, 18 and 3 samples respectively. Comparison took 3 preflight samples, exclusive creation 43. No interrupted runs or generator, validation, replay, test or build retries. Git reported LF to CRLF warnings only. No threshold changes or gate waivers.

|Production gate|Fresh baseline|Final|
|---|---|---|
|Vitest|462 in 40 files, 194.24 s|462 in 40 files, 147.28 s|
|Python discovery|19|19|
|Isolated Node|5|5|
|Total|486|486|
|Project and dictionary TypeScript|Both passed|Both passed|
|Chrome, Edge, experimental Edge Netflix, standalone preview|4 passed|4 passed|
|git diff --check|Passed|Passed|
|Three raw manifests|Captured, same digests as investigation|All identical via fc.exe /b|
|539 protected files including 91 packs|Lengths and SHA-256 captured|Inventory identical via fc.exe /b|

Final branch, HEAD, upstream comparison and path inventory unchanged. Production is ignored by scripts/dictionaries/.gitignore line 1. No staged files, installed data, runtime, permission, schema, scheduler, backup or identity changes. Ordinary builds retain loopback matches and experimental Edge retains the watch match. Policy A and RecoveryMeta semantics unchanged.

* Modified at both checkpoints are README.md, both M19.5 and both M19.6 documents, scripts/dictionaries/{README.md,expand.py,pack.py} and tests/dictionaryCoverage.test.ts.
* Untracked at both checkpoints are the ten M20.1 through M20.5 milestone and acceptance documents and scripts/dictionaries/{audit_pipeline.py,english_audit.py,english_source.py,english_study.py,feasibility.mjs,feasibility.py,profile_pipeline.py,spanish_links.py,test_pipeline.py,test_spanish_links.py}.
* This production pass edited README.md, milestone-19.6.md, both M20.4 and M20.5 documents, english_study.py and feasibility.mjs. All other incoming work retained.

### Historical checkpoint · both questions subsequently answered yes

1. Does the owner provisionally accept M20.5 including the ignored English 30k artifact, resource costs, limitations and deferred checks?
2. Does the owner separately authorize M20.6 integrated regression and closure work?

M20 remains open pending the [M20.6 checkpoint](milestone-20.6-acceptance.md). M21 has not started.
