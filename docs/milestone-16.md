# M16 · Personal-use MVP

M14 accepted on 24 owner-reported outcomes. M9 and M11 deferred, M15 removed. Functional scope frozen at three 3,000-lemma packs and local FSRS. The commercial, branding, store and public distribution work below is retained as historical reference only. All such requirements are OUT OF SCOPE. No platform or content permission inferred.

|Domain|Current result|
|---|---|
|Automated regression|PASS. Baseline 185 + 12 + 5. Final 192 Vitest across 26 files, 12 Python and 5 isolated TS. Extension and isolated typechecks and diff check passed.|
|[Moderate assurance](security-review.md)|PASS for tested controls. Simulated environments and static review leave residual risks.|
|[Personal packaging](release-builds.md)|PASS. Three private test archives, standalone preview, 69 matching files across repeat and clean input builds.|
|Stable installation|PENDING USER VERIFICATION. [Essential checks](milestone-16-acceptance.md).|
|[Decisions](release-blockers.md)|PENDING USER DECISION. License authority, GPL-3.0-only, 0.1.1 versus 1.0.0, residual risks and any further checkpoint.|

## Independent reconciliation · 2026-12-21

At audit start master was clean and matched the locally available origin/master at `db45890a5b8a51799021ca017bbd181491e6518f` (Milestone 16 achieved). The previous five-commit lead and outstanding staging instructions are obsolete. No remote fetch was performed.

Reverified 192 extension tests, 12 Python and five isolated TypeScript tests, both type checks, four builds, all 69 prior file hashes and three ZIPs by reconstruction, both npm audits (zero known advisories) and whitespace checks. The earlier isolated-build evidence is retained. No new clean-room run, benchmarks, browser tests or extended fuzz campaign. See [secret audit](security-review.md) and [user-only navigation checks](milestone-16-acceptance.md).

### Supplementary findings

The owner supplied Repository_Review_and_Security_Assurance.md during the review. Its preliminary assessment names no commit. The following results apply to db45890. Severity is the preliminary release priority, independent of exploitability.

|ID|Priority|Classification|Evidence, action and retest|
|---|---|---|---|
|F01|Medium|Previously resolved|The committed README already identifies storage for preferences. Both WXT configurations and all three built MV3 manifests declare only storage. Static checks passed.|
|F02|Medium|Previously resolved for documentation, pending user verification for navigation|The committed README, wxt.netflix.config.ts and experimental manifest agree on https://www.netflix.com/watch/* only. The entrypoint checks a numeric watch route. PlayerOverlayLifecycle handles URL changes after injection. A same-document transition from Browse might lack an initial script. No reproduced failure or permission expansion. See [navigation checks](milestone-16-acceptance.md).|
|F03|Medium|Confirmed, corrected|The README lacked the exact experimental command. Added npm run build:edge:netflix with its separate output and restriction. Build and manifest checks passed.|
|F04|Medium|Confirmed, decision pending|Package and raw builds remain 0.0.0. Private ZIP copies are 0.1.0.2. Owner must choose 0.1.1 or 1.0.0 before aligning and rebuilding.|
|F05|Medium|Confirmed, decision pending|No root LICENSE. docs/licensing-proposal/LICENSE is proposal text only. Confirm authority and GPL-3.0-only before applying a grant.|
|F06|Low|Confirmed, optional|No .github/workflows in this checkout. Local checks passed. No CI requirement for personal use.|
|F07|Low|Not applicable|Remote description and topics are optional hosting metadata. Their current state cannot be established from local Git refs. No hosting changes or release requirement.|

## Historical checkpoint plan · superseded by db45890

Earlier base master 4d36b73, five commits ahead. Preserve the original working changes. Review git status --short --ignored, git diff and all new files separately. Use the explicit staging lists at the end summarized below, only with approval. Review git diff --cached --check and git diff --cached before each local commit.

1. Record M14 acceptance using the two listed M14 documents.
2. **Harden subtitle, pack, message and scheduler validation**. Include shared lexical validation, message guards, segmentation and synthetic regression fixtures.
3. **Pin patched esbuild tooling and inventory locked inputs**. Only package-lock.json and docs/dependency-inventory.csv.
4. **Verify deterministic private builds and isolate experiments**. Use earlier packaging list. [Checksums](release-builds.md) are the checkpoint integrity record.
5. **Document personal release, residual risks and license proposal**. Use documentation list plus docs/licensing-proposal/ including .gitattributes. No root grant. After separate approvals, align version, apply agreed terms, verify again and consider local tag v0.1.1 on that final commit only.

Exclude personal-local/, release-local/, dist/, .output/, .wxt/, dependencies, packs, caches, profiles, personal databases, captures, logs, credentials and real media. No staging, commits, tags or external actions performed.

## Earlier M16 report · historical baseline only

**Local review candidates prepared. Public distribution blocked.** No publication, signing, submission, store login, account creation, contact with platforms, Git staging or history changes. M14 is [accepted on 24 user-reported outcomes](milestone-14-acceptance.md). The other details of the original 54-point procedure are not inferred. M9 and M11 remain deferred, M15 remains removed. M16 adds release hardening and preparation only.

## Decision matrix

|Area|Assessment|Evidence or next decision|
|---|---|---|
|Functional MVP through M14|PASS|User acceptance recorded. Existing workflows retained.|
|M16 automated verification|PASS|185 extension, 12 Python and 5 isolated TS tests, TypeScript, four builds and static checks.|
|Local technical candidates|PASS|Two validated loopback ZIPs. Repeat build hashes identical in this environment.|
|Real installs, upgrades, browser behavior|PENDING USER VERIFICATION|[Target checklist](milestone-16-acceptance.md)|
|Supply chain and security|PARTIAL|[Review](security-review.md), no confirmed high or critical finding, one open low Windows tooling advisory. Independent clean build pending.|
|Brand, software rights, checkpoint and final version|PENDING USER DECISION|No project license grant found, local version only.|
|Privacy and listing preparation|PARTIAL|Drafts exist, approvals, contact, URL and assets outstanding.|
|Dictionary, frequency and platform authorization|BLOCKED|[Compliance analysis](release-compliance.md)|
|Store submission and public distribution|BLOCKED|[Register R01–R15](release-blockers.md). Neither functional acceptance nor packaging conveys authorization.|

## Checkout and inventory

Initial master was clean, five ahead of the local origin/master reference. HEAD 4d36b73 “Milestone 13 achieved” already included M14 despite the title. Earlier local commits b1eb73f, f6ab4d3, 8404a0b and 3108f42 cover M12.2, M12.1, M10 and M9 investigation. No remote fetch or history rewrite. The last reported dirty state had changed before this run. The baseline contained 176 tracked files. The accepted work since b1eb73f was already in a 79-file change at HEAD.

|Category|Inventory and handling|
|---|---|
|Production|entrypoints/ and src/components, services and types, scripts/dictionaries/lookup.ts. Bundle via WXT. Keep sources, do not ship raw tree.|
|Configuration|package.json, package-lock.json, WXT, Vite, Vitest and TS config. Keep pinned versions. .vscode/extensions.json is editor guidance.|
|Fixtures and tests|tests/ including six TTML fixtures, scripts/dictionaries/demo, public/registered-subtitles, standalone root and two loopback HTML/TS harnesses, src/preview and scripts/*bench.ts. Keep for authorized development. Only public/subtitle-catalog's seven simulator resources are needed in the local ZIPs.|
|Documentation|README, AGENTS and docs including 13 historical PNGs. Not packaged except software notices. Check every image for rights and personal information before any repository disclosure.|
|Tools|scripts/dictionaries Python and Node tools, research inputs, scripts/release_local.py. Keep useful reproducibility code separate from runtime. Historical browser helpers including browser.mjs are prohibited for agents. Do not run them.|
|Packs and cache|Ignored scripts/dictionaries/work initially included 14 .dict files, seven gzip files, selected JSONL, metadata, frequency text, diagnostics, helper scripts, PNGs, logs and fixture media. Keep all local. No upstream payloads or packs regenerated.|
|Temporary and build|Ignored .idea, node_modules, .wxt, .output, dist, Python caches and release-local. No new dependencies. Release-local contains only two local ZIPs, hash list and file inventory.|
|Personal and sensitive|Extension-origin IndexedDB and browser storage belong to the profile. No intended workspace copy. Ignore profiles, databases, secrets, HAR, real subtitles, media and logs. Generic URLs cannot be excluded by filename, so inspect staged content.|
|Obsolete or unexplained|src/components/HelloWorld.vue, src/assets starter images and public/favicon.svg and icons.svg appear template-related. Preserve for owner review. Excluded from ZIPs. No files removed.|

Reviewed paths including ignored directories, git status, history names and selected high-confidence private key, token and signed query patterns across locally reachable Git revisions. No matching sensitive values requiring a history incident report were found. This does not clear arbitrary text, images, archives, external profiles or untracked material. Existing tracked fixtures remain tracked despite broader .gitignore patterns. Do not force-add private inputs.

## Verification and artifacts

Before changes 181 Vitest tests across 23 files, 12 Python tests, five isolated Node dictionary tests, typecheck and all four builds passed. Final 185 tests across 24 files passed with the same Python and isolated totals. Isolated TypeScript compilation and git diff --check passed. Added malformed TTML, file size, invalid UTF-8, diagnostic and UUID coverage and extended a replacement test to corrupt the final block while retaining the previous dictionary and review. Existing timing, synchronization, styling, word segmentation, German capitalization, persistence, scheduling and concurrency tests ran. Simulations do not certify browsers.

[Release builds](release-builds.md) records output directories and SHA-256 values. Two post-change runs in this checkout with the same toolchain and installed dependencies matched byte-for-byte across all 69 output files (22 Chrome, 22 Edge, 9 experimental, 16 preview). Reconstructed ZIPs matched archived bytes including the local manifest override and notices. No claim across operating systems, clean checkouts, npm installations or compression versions. Complete pack hashes matched their existing reports for all three languages. No extension package contains .dict data. No Netflix or preview archive prepared.

## Archived checkpoint commands · already superseded, do not run

Review the five unpublished commits before considering any push. Use git log --oneline origin/master..HEAD, git diff --stat b1eb73f..HEAD, git status --short --ignored and git diff --check. Inspect new files individually. No need to restage the accepted M12.3 through M14 tree. The following are proposed owner commands only, subject to separate approval for staging and each commit. Review git diff --cached and git diff --cached --check before each commit. Do not push or tag.

```powershell
git add -- docs/milestone-14.md docs/milestone-14-acceptance.md
git commit -m "Record M14 acceptance and 24 reported outcomes"

git add -- scripts/dictionaries/lookup.ts src/services/dictionaryStore.ts src/services/installedDictionary.ts src/services/wordSegments.ts tests/personal-security.test.js tests/pack-security.test.js
git add -- src/services/TTMLParser.ts src/services/useLocalSubtitleTracks.ts src/services/RegisteredSubtitleProvider.ts src/services/SubtitleRegistrationSession.ts src/services/vocabulary.ts src/services/review.ts tests/release-inputs.test.ts tests/review.test.ts tests/reviewUI.test.ts tests/vocabularyPacks.test.js
git commit -m "Harden subtitle, pack, message and scheduler validation"

git add -- package-lock.json docs/dependency-inventory.csv
git commit -m "Pin patched esbuild tooling and inventory locked inputs"

git add -- .gitignore scripts/release_local.py docs/third-party-notices.md docs/release-builds.md
git commit -m "Verify deterministic private builds and isolate experiments"

git add -- README.md docs/licensing-proposal/ docs/milestone-16.md docs/milestone-16-acceptance.md docs/security-review.md docs/release-compliance.md docs/release-blockers.md docs/user-guide.md docs/troubleshooting.md docs/privacy-policy-draft.md docs/store-listing-draft.md
git commit -m "Document personal release, residual risks and license proposal"
```

Keep generated packages and data, secrets, environment files, local review state, screenshots, profiles and cache paths out of the checkpoint. An authorized Git checkpoint would still not authorize distribution. Next steps are personal acceptance and the P1–P4 decisions.
