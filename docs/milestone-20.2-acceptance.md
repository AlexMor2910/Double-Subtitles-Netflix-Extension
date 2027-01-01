# M20.2 · Acceptance gate

Genaro provisionally accepted [M20.2](milestone-20.2-acceptance.md), including variable generation time and scratch disk costs, and authorized [bounded German M20.3 investigation](milestone-20.3.md) through 20k only. [Measurements, rights and reproduction](milestone-20.2.md). M20.1 provisionally accepted. See the subsequent [German production authorization](milestone-20.3-acceptance.md). No automatic progression.

## Owner decision matrix

Historical recommendations. Decisions 1 and 3 below are superseded by the authorization above. Production choices remain pending. Cost ranges connect measured alternatives, rounded outward in decimal MB. Logical storage is serialized data plus key model. Peak pair adds current 3k logical storage for one language. Excludes other languages, transient buffers, journals and free-space reserve. No browser quota or release budget implied.

| Language | Compare | File MB | Logical MB | With old 3k MB | Rationale |
|---|---|---:|---:|---:|---|
| German | 5k first, 10k upper | 39–68 | 66–114 | 110–158 | 5k adds Höhle, 10k adds two requested nouns. 20k adds Oberteil but falls to 74.03% defined and has much smaller marginal legal-text gains |
| Spanish | Keep 3k control, investigate 5k | 60–81 | 124–170 | 249–294 | 5k adds 1,633 defined targets and 169 legal-text hits, with heavy paradigm and staging cost |
| English | 10k first, 20k upper | 40–59 | 78–116 | 115–153 | 10k has 98.64% defined. 20k adds 9,175 definitions for 17.92 MB and more competing readings |

1. Decide whether to accept the measured generation memory trade-off with unchanged bytes, additional SQLite operations and variable wall time.
2. Retain pinned FrequencyWords ranking and format 1/schema 1. Decide separately on language targets, resource budgets, alternative sources and quality criteria after owner review. The candidate 95% defined rate is observed only for English among measured languages. No approved accuracy threshold.
3. Decide whether to authorize M20.3 separately and define its scope. A rights-cleared dialogue evaluation and owner capacity measurements remain outstanding. No new format, store, permission, package, runtime or scheduler work authorized.

## Verification

Initial and final HEAD d9887888d94673d0d10fc4b5504e59d61bd95fa7. Initial git status --short matched M20.1 exactly, five modified documents, four untracked files, zero staged. Inspected package, scripts, configs, policies, reports and diffs before edits. Baseline and final used NO_COLOR=1, sequential checks and two Vitest workers. Commands from project root, each exited 0 in both passes.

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
~~~

| Check | Pre-edit | Final |
|---|---|---|
| Vitest | 457 in 40 files, 46.92 s | 457 in 40 files, 39.86 s |
| Python unittest | 12 | 15 |
| Isolated Node | 5 | 5 |
| Total | 474 | 477 |
| Project and dictionary TypeScript | pass | pass |
| Chrome, Edge, experimental Edge Netflix, standalone preview | all pass | all pass |

No suite or build retries. PowerShell labels Python stderr progress NativeCommandError, with OK and zero exit. Focused python -B -m unittest test_pipeline initially failed 1 of 3 on a leaked Windows temporary file after injected copy failure. Fixed handle lifetime in pack.py, reran to 3/3 twice, included once in final discovery. An initial EUR-Lex connection failed and scoped retry returned empty HTTP 202, documented separately. Other file/status probes during active generation occasionally addressed outputs still pending. No skipped suite or softened assertions.

| Requirement | Evidence | Result |
|---|---|---|
| §§2,4 deterministic ranking | test_frequency, test_pipeline unqueried intermediate roots, title variants, contractions, 20k ranked bytes | Pass |
| §§4–5 bounded counts and identity | test_pipeline 16,400 keys, cross-flush collisions, NFC, distinct tags, duplicate IDs, ambiguity, malformed rows, repeat and cleanup, test_pack digest failure | Pass |
| §§4–7 matched generation | 11 original/new/repeat files, audit reports, direct install validation sink, full source and candidate checks | Pass for studied inputs |
| §§6–7 replacement and preservation | Interrupted fixture and pointer checks at each tier. pack-security.test.js and vocabularyPacks.test.js verify rejected corruption, quota, stale selection, rollback, replacement, removal, recovery and exact synthetic saved/rated record equality | Pass in isolation |
| §§2–3 practical coverage | Independent CC0 legal prose only, no annotated dialogue or contextual accuracy | Limited |
| §§6–7 actual storage, activation and responsiveness | No browser or live testing | Deferred |

For each snapshot $d was a new ignored m202base.local or m202final.local directory. Copied files directly after builds, then compared saved bytes and checked SHA-256.

~~~powershell
foreach($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3'){Copy-Item ".output/$p/manifest.json" "$d/$($p.Replace('/','-')).json"}
Get-FileHash "$d/*.json"
foreach ($p in 'chrome-mv3','edge-mv3','netflix/edge-mv3') {
  $name=$p.Replace('/','-')+'.json'
  fc.exe /b "m202base.local\$name" "m202final.local\$name"
  if ($LASTEXITCODE) { throw 'Manifest mismatch' }
  Get-FileHash ".output/$p/manifest.json" | Format-List Hash
}
git diff --check
git status --short
git diff --cached --stat
git rev-parse HEAD
~~~

| .output manifest directory | fc.exe /b | SHA-256, both snapshots |
|---|---|---|
| chrome-mv3 | identical, 0 | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| edge-mv3 | identical, 0 | D79FB149B7C554CECC41FCE109BDF3F9769DB2B901638AA8155D214D1A5E9AF1 |
| netflix/edge-mv3 | identical, 0 | 3B5CB3F9C36B593FDD11BB6402AFC87AF8FDB7D63E7C14C290A1BE599157B94D |

Whitespace check exited 0 with Windows line-ending warnings. Final status 8 modified, 9 untracked, zero staged. Modified README.md, both 19.5 and 19.6 documents and acceptance files, scripts/dictionaries/{README.md,expand.py,pack.py}. The two 19.5 files and 19.6 acceptance retain prior edits. Untracked docs/milestone-20.1.md and -acceptance.md, feasibility.py and feasibility.mjs carry the previous milestone plus status or diagnostic updates. New docs/milestone-20.2.md and -acceptance.md, scripts/dictionaries/{profile_pipeline.py,audit_pipeline.py,test_pipeline.py}. No data, secrets, dependencies or packages staged. No commit or publication.

## Owner-only V1 addendum

Retain [M19.6 V1 checklist](milestone-19.6-acceptance.md) with all 36 deferred workflows and 61 original mappings, [M18.1](milestone-18.1-acceptance.md) with 17 actual passes separately and [M20.1 D01–D06](milestone-20.1-acceptance.md) pending. The following checks supplement those requirements. No manual outcome inferred.

| ID | Requirements | Owner evidence requested after M21 | Outcome |
|---|---|---|---|
| P01 | §§4,6,7 D01/D05 | On disposable copies import and replace approved generated packs, interrupt staging, check pointer recovery and exact snapshot, UUID and FSRS preservation | Pending |
| P02 | §§5,6 D03 | Record actual installed delta, staging peak with old pack, post-cleanup usage and low-space refusal including Spanish paradigms | Pending |
| P03 | §§6,7 D04/D06 | Cold/warm lookup tails, worker restart, simultaneous playback, memory, UI responsiveness, focus, progress and accessible failure/retry | Pending |
| P04 | §§2,3,7 D02 | Qualified contextual review of regional forms, case, ambiguity and changed link evidence on approved independent dialogue | Pending |

M18 and M19 remain provisionally closed, M19.6 provisionally accepted. TD-01 investigation requires separate authorization before V1 closure. Recovery performance remains unresolved at 28.580 s versus 64.151 s for 10k synthetic combined recovery, cause unknown. Policy A blocks entire safe merge on ambiguous UUID ownership. Learning IndexedDB v3, portable backup v1/databaseVersion 2, FSRS-6/ts-fsrs 5.4.2, lexical identity and recovery metadata unchanged. No real user database, history, telemetry, machine translation, live access, browser automation or production pack changes. Loopback-only ordinary builds and experimental https://www.netflix.com/watch/* unchanged.

M11 deferred, M15 removed, M17.3 skipped. M21 Chinese/French/Russian precedes mandatory V1, before conditional M22 and then M23 regardless of M22 outcome.
