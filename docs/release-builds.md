# Local release builds and integrity

## Environment and isolation

Verified toolchain on Windows PowerShell with Node 24.5.0, npm 11.4.2, Python 3.13.6 and the existing package-lock.json. Use these versions for reproduction. Python preprocessing uses standard-library facilities including sqlite3 and hashlib.file_digest (3.11+). No dictionary generation is part of packaging. The installed dependency tree was reused during this review. A separate clean-machine build is pending.

Use a clean checkout of db45890a5b8a51799021ca017bbd181491e6518f for this candidate. Keep package-lock.json, compiler configuration, public catalog and WXT configs unchanged. No secret, account, signing key or environment file is required. npm ci replaces node_modules, so reserve it for the clean checkout. On POSIX omit .cmd. Do not run npm run dev, browser scripts or automatic publishing tools for release verification.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
python -B scripts/release_local.py
```

Existing real-pack tests need separately held trusted local files in scripts/dictionaries/work. Tests can skip when ignored assets are absent. Check counts and skip reports. With the local test inputs present, also run these isolated checks.

```powershell
Push-Location scripts/dictionaries
python -B -m unittest discover
node --test verify.ts
../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts
Pop-Location
```

|Command suffix|Output|Use|
|---|---|---|
|build|.output/chrome-mv3|Chrome loopback, local only|
|build:edge|.output/edge-mv3|Edge loopback, local only|
|build:edge:netflix|.output/netflix/edge-mv3|Experimental Edge watch-page build, static inspection only without separate authorization. Private experimental ZIP only.|
|build:preview|dist|Standalone synthetic preview, no extension storage. No ZIP.|

Chrome and Edge use wxt.config.ts with the experimental flag false. The separate WXT config sets the flag true and replaces the single match list for the experimental target. Vite builds the standalone preview. No product or runtime rename. The extension settings storage permission is the only declared permission on each MV3 target. No host_permissions entry. Content script matches still confer access. The two local paths are /overlay-test.html and /netflix-test.html* on HTTP localhost and 127.0.0.1. Experimental matches only https://www.netflix.com/watch/*.

## Personal test builds · 2026-12-21

Current outputs live in ignored personal-local/. All extension ZIPs are private version **0.1.0.2**. The owner has yet to choose between 0.1.1 and 1.0.0. Under [Chromium's numeric version rules](https://developer.chrome.com/docs/extensions/reference/manifest/version) 0.1.0.1 < 0.1.0.2 < 0.1.1 < 1.0.0. Raw development metadata remains 0.0.0 and unsuitable as a stable version. After approval set package.json, lockfile root and packages[""].version to the approved number. Use that one version for raw WXT builds, archive creation and validation instead of the temporary override. Rebuild in fresh staging and repeat verification before adopting it. No identifier change. See [in-place update precautions](user-guide.md).

|Private artifact|Files|Unpacked bytes|ZIP bytes|SHA-256|
|---|---:|---:|---:|---|
|chrome-loopback-0.1.0.2-local-only.zip|17|263058|98617|ec5c21a60b0037ac0ec601fa8fa096a1efdbf2c766fe9f4d3da2d147b262563e|
|edge-loopback-0.1.0.2-local-only.zip|17|263058|98617|ec5c21a60b0037ac0ec601fa8fa096a1efdbf2c766fe9f4d3da2d147b262563e|
|edge-watch-experimental-0.1.0.2-local-only.zip|10|264495|97466|88a61616990ee34903c9d04b67b297bed54cee1736dc628407549736c06ff6fa|
|dist/ standalone synthetic preview, package 0.0.0|16|134010|—|81281a5a8992033580fb471b262bdc5c2dc580816ce8aac48b34e275937fce3a|

Run `Get-FileHash -Algorithm SHA256 personal-local/*.zip` and `python -B scripts/release_local.py --compare`. Preview digest uses Python hashlib.sha256(json.dumps(report["preview"], sort_keys=True).encode()).hexdigest() on personal-local/build-hashes.json. Preview has no extension permissions. Each archive has only storage, exact matches described above and original notices. The experiment has no catalog or web-accessible resources. Keep it separate and unused without authorization. ZIPs omit packs and profiles.

Repeat builds matched 69/69 file names and hashes, plus all three ZIPs. A separate empty source directory with npm ci --ignore-scripts from the same lock, root HTML and configs, src, entrypoints, public and scripts/dictionaries/lookup.ts also matched all 69 files on this Windows machine. The first preview attempt exposed two required synthetic imports. Include tests/fixtures/de.ttml and es.ttml before building. This was a clean input copy of working files, not a committed clone. Cross-machine results remain unknown. Script inspection, ZIP checks and compatibility notes below still apply except for old names, versions and paths.

## Verified pack SHA-256

Each hash matched its existing top3000.report.json. Read-only shape and validEntry checks covered all 118,070 records including auxiliary forms. This does not establish authorship. Packs stay separate.

- de-top3000.dict · 803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17
- es-top3000.dict · d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2
- en-top3000.dict · 4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208

## Historical version decision and earlier candidate record

Package and all three raw manifest versions remain 0.0.0. The [Chrome version grammar](https://developer.chrome.com/docs/extensions/reference/manifest/version) excludes all-zero components as a complete version. Do not submit these raw manifests. The ZIP script writes **0.1.0.1** only into the candidate copy. This is a proposed private test build number, not a final public version. A possible first public number is 0.1.1, subject to owner approval, existing store history and both validators. Use monotonically higher approved numeric versions. Validate ID continuity separately. Loading the same code from another path can create a different unpacked ID. No signing key, ID, public tag or release was created.

Dictionary DB 1 and pack format/schema 1 remain unchanged. Each installed pack version is its manifest hash. Personal DB 2 retains lexical schema 1 and review schema 1 using FSRS-6.0/ts-fsrs@5.4.2/defaults-v1. Do not downgrade a profile to a client supporting only DB 1. Ensure future upgrades preserve UUIDs and scheduler compatibility.

## Candidate verification

Run all four builds again, then `python -B scripts/release_local.py --compare`. Compare mode reconstructs ZIPs in memory and checks all output file hashes and existing artifacts without replacing them. Normal mode writes missing files exclusively and rejects differences. Use a separate clean workspace for changed candidate builds. Hash files are local integrity records, not proof of origin.

The script checks exact raw manifest fields, expected output paths and local HTML references. It selects background, overlay, options and DevTools HTML and chunks, the module-preload helper, CSS, manifest and seven catalog TTML files required for simulator discovery. The synthetic registered-subtitles directory is served by the local fixture server. It and unused SVGs are excluded from ZIPs. THIRD-PARTY-NOTICES.txt is added. Archive members are sorted with fixed timestamps, mode and compression parameters. Archives are reopened, CRCs, individual bytes and root manifests checked. Content checks are supplemental markers, not a universal credential scanner. Inspect any changed output manually at source level.

|File under release-local/|Target|Version|Files|Raw bytes|ZIP bytes|Classification|
|---|---|---|---:|---:|---:|---|
|chrome-loopback-0.1.0.1-local-only.zip|Chrome|0.1.0.1|17|261647|98233|Local testing only, public distribution blocked|
|edge-loopback-0.1.0.1-local-only.zip|Edge|0.1.0.1|17|261647|98233|Local testing only, public distribution blocked|

Both ZIPs contain the same local build and have SHA-256 `76970b51852e021a122e67c1de9949044dd4df723d1b7bef734c877c3eab3141`. Use `Get-FileHash -Algorithm SHA256 release-local/*.zip`. See release-local/SHA256SUMS.txt and release-local/build-hashes.json. All release-local files are ignored by Git. The [milestone report](milestone-16.md) records the measured comparison and its limitations.
