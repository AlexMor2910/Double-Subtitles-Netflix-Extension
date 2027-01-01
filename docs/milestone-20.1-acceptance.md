# M20.1 · Owner decision and verification

**Provisionally accepted by Genaro.** [Technical evidence and reproducible diagnostics](milestone-20.1.md). Owner provisionally accepted M19.6 and provisionally closed M19. Genaro provisionally accepted [M20.2](milestone-20.2-acceptance.md), including variable generation time and scratch disk costs, and authorized [bounded German M20.3 investigation](milestone-20.3.md) through 20k only. No final tier is selected.

## Decisions requested

Historical proposals below. See the updated authorization above. Production decisions remain pending. The cost envelopes below round observed file and logical model sizes up to whole decimal MB. They are comparison references for the pinned study, without a safety margin. Do not encode these values as quota checks.

| Decision | Recommendation for owner review | Evidence or condition |
|---|---|---|
| German | Compare 5k against 3k, retain 10k as higher alternative | 4,518 defined at 5k. File 40 MB, logical installed 67 MB, with 3k staged replacement 111 MB |
| Spanish | Retain 3k control, investigate 5k then 10k if justified | 2,790 defined. File 61 MB, logical 125 MB, two equivalent versions 250 MB. 5k needs 81/170/294 MB on those measures |
| English | Compare 10k with 5k expansion and 3k control | 9,864 defined. File 41 MB, logical 79 MB, with 3k replacement 116 MB |
| Method and rights | Keep pinned method for comparison. Decide separately on alternative metadata, acquisition and held-out corpus | No approval for downloads, source switch, rank fusion or redistribution |
| Quality | Preserve all baseline successful probes and IDs on unchanged inputs, verify gloss provenance and publish all misses | Treat 95% as an English candidate only. Require independent domain and contextual review before final target choice |
| Performance | Preserve validation, recovery and lookup bounds. Use per-tier observed timings as baselines only | No defensible browser latency or installed quota budget yet. Repeat five isolated imports and replacements per candidate and at least 200 mixed lookups per language and browser, record cold/warm p50/p95, failures, concurrent playback and actual peak storage before setting thresholds |
| M20.2 | Separately authorize bounded comparative work only after specifying inputs, budgets and scope | Recommend first auditing missing candidates and evaluation rights. Any production generation, new parser, pack format, schema, dependency, permissions, distribution or raised limit needs explicit additional approval |

A larger pack can meet file constraints and still fail quota or response limits. Before approving installed budgets measure old plus staged plus other installed packs, temporary buffers, deletion lag and unrelated usage in disposable owner environments. Require clear failure without loss and accessible retry. No supported capacity inferred here.

## Deferred V1 addendum

Owner only, pending after M21 and before M22/M23. Keep [all 36 workflows and their 61 original IDs](milestone-19.6-acceptance.md) unchanged. These supplemental checks map to sections of the M20.1 brief. Cross-references indicate related evidence only. [M18.1](milestone-18.1-acceptance.md) retains 17 actual owner passes separately. Use approved local files and disposable copies for interruption and capacity tests. Do not expose personal records.

| Check | Requirements and related workflows | Expected observation | Outcome |
|---|---|---|---|
| D01 | §§2,4,6 import and failure, C01/C14 | Real fresh import, replacement, interrupted and invalid stage, reopen and recover. Only complete versions become visible, prior active remains usable on failure | Pending |
| D02 | §§2–5 linguistic quality | Inspect fixture distinctions, accents, ambiguity, irregulars, fallback, regional forms and selected contextual senses. Compare known hits and record justified misses separately | Pending |
| D03 | §§2,4,5 capacity, C17 | Measure file, installed delta, replacement peak, post-cleanup usage and available quota. Check low-space refusal and rollback safely | Pending |
| D04 | §§4,5 responsiveness, V19/C17 | Time cold/warm hits, misses and high fan-out during ordinary overlay use and import. Check progress, cancellation where available and UI responsiveness | Pending |
| D05 | §6 preservation, V01/V19/C01 | Compare saved snapshots, lexical identity, UUIDs, filters, FSRS history, schedules, configuration and export semantics across replacement and removal | Pending |
| D06 | §§5–7 accessibility, C03 | Verify keyboard order, focus restoration, zoom, readable alternatives, labels and announced progress, errors, retry and success | Pending |

Policy A still blocks whole merges on ambiguous UUID ownership. Physical learning IndexedDB v3, portable backup v1/databaseVersion 2, FSRS-6 and ts-fsrs 5.4.2 remain unchanged. TD-01 is open and requires separately authorized investigation before V1 closure. Synthetic 10k combined recovery 28.580 s versus 64.151 s remains unresolved, cause unestablished. No recovery profiling here.

M11 deferred, M15 removed, M17.3 skipped. M21 adds Chinese, French and Russian. Mandatory V1 precedes M22 and M23. M23 follows M22 regardless of outcome.

## Verification record

On 2026-12-29 git rev-parse HEAD returned d9887888d94673d0d10fc4b5504e59d61bd95fa7, “Milestone 19 achieved”, directly after reported 86c97f1. git status --short was empty, zero staged, unstaged or untracked versus reported 0/22/41. Parent diff spans 63 files. Counts alone cannot prove identity with prior dirty files. Ignored dictionary caches were present. Checked AGENTS.md, package scripts, lockfile, build/test configurations, data pipeline and service/test paths for offline execution.

Commands in both passes, serial with two Vitest workers and NO_COLOR=1. Each pass copied all three generated manifest files as raw bytes via Copy-Item to its fresh ignored m201base.local or m201final.local directory before comparison. Build outputs only, no preview server.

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
~~~

Baseline passed on first attempt, exit 0 each, 457 Vitest across 40 files plus 12 Python and 5 isolated Node tests. Python unittest writes progress to stderr, rendered by PowerShell as NativeCommandError with OK and exit 0. No assertion or timeout changes. Initial inspection used unsupported Windows wildcard paths with rg, corrected via directory searches. The initial separate Node diagnostic failed to resolve a bundled TS path under restricted ancestor access, then failed assigning read-only navigator.locks. Switched to Node native TS resolution and a process-local fake navigator. All nine final diagnostic processes exited 0. Python generation wrapper finished with exit 0 and all nine summaries, empty per-language stderr. Windows process polling did not return individual Python exit codes. No browser, external acquisition, dependency installation, production pack, runtime, extension identity, learning data, permissions or release changes. No staging, commit or publication.

Final pass also exited 0 for every suite, both TypeScript checks and all four builds, with the same 457 + 12 + 5 = 474 passes. Vitest elapsed 83.11 s baseline and 70.48 s final. No suite, check or build retries. git diff --check exited 0 with Windows line-ending warnings. Separate whitespace check covered new files. Checklist text from Execution rules onward equals HEAD with 36 rows and 61 mapped IDs.

The first fc.exe call could not open a forward-slash path and terminated before comparison. Repeated with Windows separators. Each binary comparison exited 0 with no differences. Each pass used Copy-Item ".output/$p/manifest.json" "$d/$($p.Replace('/','-')).json" with $d the appropriate snapshot directory.

~~~powershell
foreach ($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3') {
  $name=$p.Replace('/','-')+'.json'
  fc.exe /b "m201base.local\$name" "m201final.local\$name"
  if ($LASTEXITCODE) { throw 'Manifest mismatch' }
  Get-FileHash ".output/$p/manifest.json" | Format-List Hash
}
~~~

| Manifest under .output | Bytes | SHA-256 both passes |
|---|---:|---|
| chrome-mv3/manifest.json | 752 | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| edge-mv3/manifest.json | 752 | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| netflix/edge-mv3/manifest.json | 529 | 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D |

Ordinary Chrome and Edge remain loopback-only, experimental Edge retains https://www.netflix.com/watch/* and all retain storage permission only. Final HEAD unchanged. Five modified files comprise README.md and both engineering and acceptance documents for 19.5 and 19.6. Four untracked files comprise docs/milestone-20.1.md, docs/milestone-20.1-acceptance.md, scripts/dictionaries/feasibility.py and scripts/dictionaries/feasibility.mjs. Zero staged. No manual outcome inferred.
