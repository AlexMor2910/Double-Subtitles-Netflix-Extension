> Historical distribution research only. All public gates are OUT OF SCOPE for personal M16. Personal use grants no additional rights.

# Release compliance review · 2026-12-21

Decision support only. All linked sources below were consulted on 2026-12-21 using public documentation. Recheck terms for the intended territory, account, build and release date. No store or platform agreement was accepted. No technical result grants permission.

## Software and notices

The project is marked private. No standalone project LICENSE file or package license declaration was found. A private package flag does not specify software reuse rights. Preserve the present status. Obtain an owner decision and contribution/rightsholder review before any source or binary distribution. Do not infer an MIT grant for this project from its dependencies.

The [software notices](third-party-notices.md) contain MIT terms for Vue and its runtime packages (3.5.47), ts-fsrs 5.4.2, WXT helpers 0.21.5, @wxt-dev/browser 0.1.43 and Vite 8.4.2 module-preload code. Evidence includes installed LICENSE files, package manifests and the [WXT repository MIT license](https://raw.githubusercontent.com/wxt-dev/wxt/wxt-v0.21.5/LICENSE). These permissive terms require preservation of applicable notices. The two ZIPs include a copy. No blanket license conclusion for files outside the reviewed candidates. Reconcile final bundled components, installer and artwork before publishing. Test frameworks, fake IndexedDB, compiler tooling, dictionary processing, starter icons and standalone preview are excluded. Dependency lock metadata covers platforms and tooling beyond the shipped subset.

## Dictionary provenance and rights

Read-only inspection confirmed all three active-format files use format/schema 1. The package header digest is an installation identifier, not the SHA-256 of the complete file. Source hashes and frequency pins are in [frequency.json](../scripts/dictionaries/frequency.json) and shortlist hashes in [shortlist.json](../scripts/dictionaries/shortlist.json). Headers record source modification 2026-10-30 and retrieval 2026-12-21. Precise article revisions remain unavailable.

|Language and English-edition export|Defined of 3,000|Manifest digest|
|---|---:|---|
|[German](https://kaikki.org/dictionary/German/)|2,822|0bfe5ce2c6c7cc74620ddb5c406b0a976a23f89ed6a6ee6a98d09d824c17c2eb|
|[Spanish](https://kaikki.org/dictionary/Spanish/)|2,790|545469ae1fab74d566e96df3b709e3728db7c41d9b47d2467ecb62b1d825e089|
|[English](https://kaikki.org/dictionary/English/)|2,993|a1a81cbc3e59183f8ea729678f1d916510eba747e350b97a496fc2647cb1a0d8|

English Wiktionary contributors supply lexical text. Kaikki distributes Wiktextract output (Tatu Ylonen, 2022). The local tools select and normalize fields, deduplicate, connect attested forms, compute approximate ranks and build a searchable subset. Frequency inputs are Hermit Dave's 2018 de/es/en 50k lists based on OPUS data derived from [OpenSubtitles](https://www.opensubtitles.org/). No raw subtitle corpus belongs in a package.

|Authority and document|Requirement and decision|
|---|---|
|[English Wiktionary copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) and [Kaikki machine-readable dictionaries](https://kaikki.org/dictionary/)|Original text generally has CC BY-SA 4.0 and GFDL options. Extraction preserves upstream terms. Check third-party imports, exceptions, quoted material and page-specific notices before relying on one licensing route.|
|[Wiktextract license](https://github.com/tatuylonen/wiktextract#license)|MIT relates to the extraction program. It does not clear extracted text. Retain tool and provenance credit.|
|[FrequencyWords README and license at the pinned revision](https://github.com/hermitdave/FrequencyWords/tree/525f9b560de45753a5ea01069454e72e9aa541c6#license)|Code is MIT, content is labelled CC BY-SA 4.0. Validate that the contributor can license this particular derived data and which rankings, counts and subsets carry obligations.|
|[OPUS OpenSubtitles v2018](https://opus.nlpl.eu/datasets/OpenSubtitles/v2018)|Provider requests a link to OpenSubtitles. Include that link in applicable reports, notices and website. Provenance and a citation request do not establish the full grant for commercial redistribution of derived rankings.|
|[CC BY-SA 4.0 legal code](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en), sections 2–4|For the proposed CC route, preserve supplied credits, notices, source and license links, identify modifications and prior changes, apply appropriate share-alike terms to adaptations and avoid conflicting restrictions. Evaluate applicable database rights and substantial extraction separately. Review packaging, DRM and store terms. No automatic change to software licensing.|

Local study metadata identifies contributors, article URLs, changes, license and ranking source. It supports traceability but does not prove unrestricted use. For circulating a pack, publishing target lists, embedding packs or offering a separate download, require documented upstream grants, item-exception audit, contributor/revision attribution strategy, rights in adapted rankings and a reviewed data-specific notice with source links, changes, disclaimers and share-alike terms. Separate delivery does not resolve those questions. **Public pack distribution blocked.** Software-only ZIPs contain no packs. Review the historical repository, including test excerpts and images, separately before making it public.

## Experimental platform

[Netflix Terms of Use](https://help.netflix.com/legal/termsofuse), including access and service restrictions, [Spanish terms](https://help.netflix.com/es/legal/termsofuse), [Legal Notices](https://help.netflix.com/legal/notices) and [subtitle controls](https://help.netflix.com/en/node/372) distinguish personal viewing and official track choice from rights to reuse service content. The terms raise restrictions involving copying and presentation, automated access, extraction, inserted code, interface interference and commercial use. Availability of an official subtitle selector is not a developer license. Check the binding regional terms and underlying title rights separately.

The experiment is watch-page restricted. With DevTools open and observation explicitly enabled, user-selected official tracks may result in matching completed GETs. The extension reads qualifying TTML with the [Chrome DevTools network API](https://developer.chrome.com/docs/extensions/reference/api/devtools/network) and checks content identity. No separate subtitle request, signed URL replay, authentication or DRM bypass, or persistent subtitle archive was identified. The overlay and automated processing still need independent authorization. Obtain written scope covering access, transient processing, dual overlay, dictionary interaction, rights of licensors, distribution, territory, commercial use and trademarks. **No public distribution or implied permission for live testing.** No platform contact was made.

## Store readiness checklist

|Item|Chrome Web Store|Microsoft Edge Add-ons|Status|
|---|---|---|---|
|Manifest and code|[Prepare your extension](https://developer.chrome.com/docs/webstore/prepare), [MV3 remote code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code), [manifest version](https://developer.chrome.com/docs/extensions/reference/manifest/version). Package code locally, root manifest, increasing numeric version with at least one nonzero component.|[MV3 migration](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/manifest-v3), [Publish a Microsoft Edge extension](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension). Provide compatible ZIP and validation metadata.|Local ZIP format checked. Raw 0.0.0 is not a valid public version. Approve final numbering and verify prior store history.|
|Purpose and permissions|[Program policies](https://developer.chrome.com/docs/webstore/program-policies/policies) and [Use of Permissions](https://developer.chrome.com/docs/webstore/program-policies/permissions). Justify narrow access and coherent purpose.|[Edge Add-ons developer policies](https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies). Explain purpose, access, security, third-party rights and value.|Storage and limited matches verified. Review whether local test-page dependence, DevTools and study tools form a viable single-purpose listing. No general site support.|
|Privacy|[Chrome user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) calls for disclosures even for local-only handling.|Complete Partner Center privacy questions, permitted-use statements and policy URL as applicable. Review actual handling of website content and user activity.|Draft only. Confirm declarations, consent, accessible policy and contact. No inference of zero data processing.|
|Listing and certification|[Complete listing information](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) and [Publish in Chrome Web Store](https://developer.chrome.com/docs/webstore/publish). Provide accurate metadata, assets, test instructions and review access.|Use Partner Center publishing steps for markets, property details, assets, testing notes and certification.|Pending owner-controlled accounts, agreements, assets, independent review fixture, rights clearance, approval and store review.|

Do not submit a localhost-dependent development bundle as a general video product. Confirm whether a useful, independently reviewable target can be offered without unsupported services. Resolve the [blocker register](release-blockers.md) before any external handoff.


## Archived public checklist (superseded, no active requirements)

# M16 final acceptance · user only

**PENDING USER VERIFICATION** throughout. M14 results are separate evidence. Keep separate records for Chrome, Edge, preview and the gated experiment. Record target, version, OS, browser, profile type, date, check, expected versus actual and any redacted error category. No screenshots needed. Never clear a personal profile for testing.

## Quick start and prerequisites

1. Read [release builds](release-builds.md) and [known blockers](release-blockers.md). In PowerShell at repository root run `Get-FileHash -Algorithm SHA256 release-local/*.zip`. Compare with the independent expected digest in the build guide. Inspect the root manifest and notice after extraction.
2. Start `npm.cmd run dev:preview` using the installed locked dependencies. Use the printed localhost port. Load an authorized local video, such as the local `scripts/dictionaries/work/fixture.webm`, on http://localhost:5173/overlay-test.html.
3. For new profiles extract the matching ZIP to its own permanent folder. Enable developer mode at chrome://extensions or edge://extensions. Load unpacked at the manifest root. Use the [user guide](user-guide.md). The archives are not store packages.
4. For updates record the current instance's ID, trusted versions, saved count and an existing future review time. Close old options pages. Use the same profile and directory with the same extension ID, reload and refresh playback. Never load a second path expecting it to inherit data. Raw builds retain 0.0.0. Where an existing unpacked directory requires a nonzero manifest, first rehearse an in-place candidate update on a disposable profile at the same stable path. Do not overwrite user files or use an experimental package for an ordinary installation. If identity continuity cannot be established, stop and record a blocker.
5. Test removals using disposable entries and trusted test packs. Run offline checks with the local server still reachable and external network unavailable. No network interception, store login, submission or publication is needed.

## Chrome · local only

- [ ] Select **chrome-loopback-0.1.0.1-local-only.zip**. Check 17 files, version 0.1.0.1, storage and only the two loopback fixture paths. Verify no access on unrelated sites.
- [ ] In a separate clean Chrome profile confirm no dictionaries or saved words, empty review queue, working options, useful missing-pack message.
- [ ] On the existing Chrome installation verify the ID and profile, reload preservation of packs, spelling snapshots, settings and due progress. Do not mark passed from a clean profile.
- [ ] Run C1–C16 below for Chrome. Record each separately.

## Edge · local only

- [ ] Select **edge-loopback-0.1.0.1-local-only.zip**. Independently verify file count, version, loopback permissions and lack of unrelated site access.
- [ ] In a clean Edge test profile verify empty state and installation. Confirm no unintended sharing with Chrome.
- [ ] On the existing Edge installation check extension ID, dictionary versions, saved forms, preferences and next review time after reload.
- [ ] Run C1–C16 below for Edge. Record each separately.

## C · Repeat in each ordinary build

1. Under Tracks load Primary `scripts/dictionaries/demo/en.ttml` and Secondary `scripts/dictionaries/demo/de.ttml`. Both render from the same clock with independent cue boundaries. Try different timings in `tests/fixtures/en.ttml` and `tests/fixtures/de.ttml`. Seek, pause and resume.
2. Swap slots and toggle visibility. Verify only the lower logical word slot responds, including when alone.
3. Change appearance, background and position. Confirm reload persistence, reset behavior, container fullscreen, focus and native playback controls.
4. Try a malformed synthetic file such as plain text saved as .ttml. Expect a safe error and retention of the previous valid track. Confirm a normal UTF-8 file can be selected again.
5. Use trusted local `scripts/dictionaries/work/{de,es,en}-top3000.dict` files individually. Check language, English target and 3,000 targets. Existing matching packs can remain.
6. Check a lower word near a frame edge, automatic pause preference, keyboard navigation and Escape. No automatic resume or native player interference.
7. At 17 seconds in de.ttml save gegangen as gehen. Check ging at 32 seconds shares the same reading. Inspect attribution and encounter in Saved vocabulary.
8. Test es.ttml at 17 seconds. Save ir separately from ser for fui. In en.ttml inspect saw. Missing zzzxqv should have no save action.
9. Confirm search by lemma and encountered form, language filter, date and alphabetical sort, details and cancellation of removal.
10. Start Review, reveal, inspect ratings and submit one rating. Check a future card is excluded. Exit with another unrated. Reload options and verify both results.
11. Repeat after browser restart in the same profile. Test local dictionary lookup and review without internet. No online fallback is expected.
12. In two options pages reveal the same eligible card. Submit one, then the other promptly. Verify one committed rating and stale conflict handling. Test interval refresh after 30 seconds.
13. In a disposable profile try a plain-text file named invalid.dict. Expect rejection. Verify the previous dictionary and vocabulary still work. Do not modify the trusted file.
14. Replace German using trusted de-pilot.dict from the same directory, remove that pack, inspect saved German details and review eligibility, then restore de-top3000.dict. Existing lexical snapshots and progress must survive.
15. Confirm removal warns about progress. Remove only a disposable word and verify its review disappears. Other cards remain. Resaving starts fresh.
16. At /netflix-test.html use the synthetic simulator's catalog and local caption menu. Test same-tab DevTools registration only on the fixture, switching synthetic episodes and closing DevTools. No cross-episode retention expected.

## Standalone preview · isolated

- [ ] At the server root verify synthetic word examples, timing slider, appearance and visibility. Confirm no installed vocabulary, review access or persistent save control.
- [ ] Confirm the production preview output is separate from the extension and not packaged for stores.

## Experimental Edge · blocked without independent authorization

- [ ] Review the generated manifest statically at .output/netflix/edge-mv3/manifest.json. Expect watch-page scope only, no exposed catalog and no candidate ZIP.
- [ ] Keep any live check blocked until written scope, account, content rights and test environment are approved. This checklist does not authorize access. Record blocked or not applicable rather than a pass.
- [ ] Only if separately authorized, use the approved plan, distinct profile and test material. Verify observation starts disabled, stops when disabled, does not replay requests, resets across content changes, and preserves prior local data in that profile. Do not collect payloads or signed URLs.

## Release decisions

- [ ] Confirm correct local classification, checksum, manifest, version and permissions. Read THIRD-PARTY-NOTICES.txt and compare with [notices](third-party-notices.md).
- [ ] Review installation, [troubleshooting](troubleshooting.md), dictionary limits, update and data loss warnings.
- [ ] Verify [privacy draft](privacy-policy-draft.md), security reporting route, attribution and [listing draft](store-listing-draft.md) against actual behavior. Supply missing decisions privately.
- [ ] Review every [blocker](release-blockers.md). Record a separate decision for technical acceptance, Git checkpoint, rights, store readiness and any future distribution. No approval of one implies approval of another.
