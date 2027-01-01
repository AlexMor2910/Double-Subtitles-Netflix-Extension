# Bilingual Subtitle Overlay

A Chromium Manifest V3 extension for previewing two local TTML subtitle tracks over HTML video on the included loopback test pages. The standalone subtitle preview also runs without the extension.

## Release status

M14 is accepted. M16 is accepted as the personal-use MVP. [M17 dictionary management](docs/milestone-17.md) and [M17.1 controls and card refinements](docs/milestone-17.1.md) are part of achieved M17 ([historical checklist](docs/milestone-17-acceptance.md)). The private test ZIPs use 0.1.0.2 while the stable version decision (0.1.1 or 1.0.0) remains open. Public compliance and listing material is historical only. **No public release or store submission is authorized.** M9 and M11 remain deferred. M15 is removed. The ordinary builds are limited to loopback fixtures. The separate watch-page experiment remains blocked from distribution. No live test is authorized by this README.

- [User guide](docs/user-guide.md) · [Troubleshooting](docs/troubleshooting.md) · [Manual release checks](docs/milestone-16-acceptance.md)
- [Release assessment](docs/milestone-16.md) · [Builds and integrity](docs/release-builds.md) · [Open decisions](docs/release-blockers.md)
- [Security assessment](docs/security-review.md) · [Draft privacy policy](docs/privacy-policy-draft.md) · [Compliance](docs/release-compliance.md) · [Third-party notices](docs/third-party-notices.md)

The [GPL-3.0-only proposal](docs/licensing-proposal/README.md) awaits confirmation of rights and license choice. No project software license grant was applied. See the [locked dependency inventory](docs/dependency-inventory.csv). Third-party and dictionary terms apply separately. Do not distribute source, packages or data without rights review and owner approval. A private security contact is pending. Report issues privately to the maintainer through an established private channel, using synthetic examples and version information only. Never post credentials, signed URLs, subtitles, browsing traces or profile data.

## Build and install

Verified with Node 24.5.0 and npm 11.4.2. Use `npm ci --ignore-scripts` in a clean checkout. Run `npm test` and `npm run typecheck` before packaging. The raw outputs below retain the development placeholder 0.0.0. For fresh testing use the nonzero local ZIP in the [build guide](docs/release-builds.md). Keep the same path and extension ID for existing profiles. Do not uninstall to update.

| Browser | Local build | Raw development output |
| --- | --- | --- |
| Google Chrome | `npm run build` | `.output/chrome-mv3` |
| Microsoft Edge | `npm run build:edge` | `.output/edge-mv3` |

1. Open `chrome://extensions/` in Chrome or `edge://extensions/` in Edge.
2. For a fresh test, extract the verified matching loopback ZIP into a dedicated directory. Enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`. The raw build paths above are for development.
3. For an existing installation, follow the [same-directory update procedure](docs/user-guide.md). Reload the existing extension card and refresh the test tab.

[Chrome unpacked extension guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Edge sideloading guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)

## Quick access and roadmap

M16 and M17 are achieved. M17.3 remains intentionally skipped. [M18.1](docs/milestone-18.1.md) passed owner manual acceptance. The owner provisionally accepted [M18.2](docs/milestone-18.2.md), [M18.3](docs/milestone-18.3.md), [M18.4](docs/milestone-18.4.md) and [M18.5](docs/milestone-18.5.md) and provisionally closed [M18](docs/milestone-18.md). TD-01 remains open for separate investigation before V1 closure.

The owner provisionally accepted [M19.1 backup format and data contract](docs/milestone-19.1.md), [M19.2 database export engine](docs/milestone-19.2.md) and [M19.3 inspection and validation](docs/milestone-19.3.md). The owner also [provisionally accepted](docs/milestone-19.4-acceptance.md) [M19.4 transactional recovery](docs/milestone-19.4.md) and authorized [M19.5 Backup & recovery](docs/milestone-19.5.md). The owner [provisionally accepted M19.5](docs/milestone-19.5-acceptance.md) and authorized [M19.6 regression verification](docs/milestone-19.6.md). The owner provisionally accepted M19.6 and provisionally closed M19. The six-stage M20 roadmap is approved. Genaro [provisionally accepted M20.1](docs/milestone-20.1-acceptance.md) and [M20.2](docs/milestone-20.2-acceptance.md), including generation time and temporary disk trade-offs. The owner authorized [German 20k production](docs/milestone-20.3.md) with a hard 106,000,000-byte pack ceiling and the existing pinned ranking and dictionary. The owner [provisionally accepted M20.3](docs/milestone-20.3-acceptance.md), including German production and deferred checks, and authorized [M20.4 Spanish 20k local production](docs/milestone-20.4.md) with the pinned sources, three reviewed decir links and a 153,000,000-byte ceiling. The owner [provisionally accepted M20.4](docs/milestone-20.4-acceptance.md), including measured costs and deferred checks, and authorized [M20.5 English investigation](docs/milestone-20.5.md) through 50k subject to eligibility and resources. The owner subsequently authorized local English 30k generation and automated checks with the pinned ranking, source-supported forms and a hard 71,000,000-byte ceiling. The owner [provisionally accepted M20.5](docs/milestone-20.5-acceptance.md), including costs, limitations and deferred checks, and authorized [M20.6 integrated regression](docs/milestone-20.6.md) and [debt consolidation](docs/technical-debt.md). [M20 provisional closure and M21 planning](docs/milestone-20.6-acceptance.md) await separate owner decisions. See the [consolidated V1 checklist](docs/milestone-19.6-acceptance.md).

The [v1 contract](docs/backup-format-v1.md) covers manually initiated local plaintext JSON with SHA-256, without encryption or compression. Under owner-selected policy A, a UUID owned by another lexical identity blocks the entire safe merge, including independent additions. Otherwise merge inserts only new pairs and preserves existing pairs, reporting conflicts. Advanced complete replacement requires explicit confirmation and an independently reopened usable safety backup of the exact state being replaced. Open the fourth Options tab (#backup) to prepare and download a snapshot or inspect a file, preview the impact, confirm and execute. Keep files private. A download request gives no durability guarantee. Physical v3 retains portable schema 2 and excludes recovery metadata. Keep a usable portable backup before upgrading where available. Older builds opening v2 may fail after upgrade. No downgrade is supported.

Through M21, provisional acceptance requires passing automated verification and explicit owner approval. Documentation, security, preservation and manual checklists remain required. Individual browser checks are deferred while the owner builds up vocabulary and FSRS data through regular use. M19 covers database export and recovery, M20 expands German, Spanish and English dictionaries and M21 adds Chinese, French and Russian. Validation Checkpoint V1 follows M21 for comprehensive owner testing with populated real profiles. V1 precedes conditional M22 DevTools-independent acquisition feasibility and M23 YouTube integration. M23 proceeds regardless of the M22 outcome.

In the M17.4 working build, select **Bilingual Subtitle Overlay** from the browser’s Extensions menu to open **Offline dictionaries**, **Saved vocabulary** or **Review** directly. Pin it in Chrome or choose **Show in toolbar** in Edge for faster access. The overlay gear opens Offline dictionaries. Each activation opens a new Options tab so another session can remain open.

M17.3 vocabulary CSV export was skipped at the owner’s request and is unscheduled. [M17.4 quick access](docs/milestone-17.4.md) is part of achieved M17 ([historical checklist](docs/milestone-17.4-acceptance.md)). See the [user guide](docs/user-guide.md) for setup.

## Customize subtitles

Run `npm run dev:preview` and open the printed loopback URL. The standalone slider starts with two synthetic tracks. Use the subtitle icon with **+** in the top right to open **Bilingual subtitles**. The arrow swaps tracks and **On / Off** controls caption visibility even when collapsed. **Tracks** contains the available selectors, local file inputs, visibility and clear actions. In the experiment, expand **Observation diagnostics** there.

Choose **Appearance** for separate size (12–56 px), color and weight (400–800 in hundreds). Primary starts at 30 px white 700, secondary at 24 px pale gold 500. The shared black background starts at 78% opacity (0–100%), spacing at 8 px (0–40) and height at 10% of available travel from the bottom (0–100%). **Reset appearance** restores these values without clearing selections. Swapping changes the content in each slot.

With focus outside controls, hold **Ctrl+Alt+Shift** and press **1** to swap, **2** to toggle text or **3** to toggle the panel. Use the top digit row. The standalone preview keeps changes until reload. Installed builds request only `storage` to save appearance and interaction settings locally across sessions. No subtitle documents or viewing history are saved. Small video areas can reduce rendered size to fit.

[Milestone 10](docs/milestone-10.md) was **completed on December 15, 2026**. The user reported **28/28 manual checks passed** across the standalone preview (14/14), installed local Edge extension (8/8) and authorized Netflix experiment (6/6). The earlier automated suite passed 91/91 tests across 12 files. See the [verification record](docs/milestone-10.md#verification) for coverage and retest instructions.

## Interactive lower subtitles · dictionary preview

**Milestone 12.2 was completed on December 15, 2026.** The user reported **44/44 manual checks passed** across the standalone preview (19/19), installed local Edge extension (15/15) and authorized Netflix experiment (10/10). The [verification record](docs/milestone-12.2.md#verification-record) separates these results from the earlier 132/132 regression tests. Netflix testing covered word interaction and playback. Real dictionary lookups were unavailable, and physical touch was not manually verified.

Run `npm run dev:preview` and open the root URL printed by Vite. Choose **es** below the scene and select **fui** to see two interpretations. Try **en** for **bank**, delayed **Slow** and simulated **error**. **ja** demonstrates an unsupported dictionary language. With **und**, open **Tracks** to see why word lookup is unavailable. This standalone preview uses a **small synthetic test dictionary** and a simulated playback clock.

Only the secondary slot has selectable words, even when it appears alone. Hover highlights a word. Click, tap or Tab to a cue, move with Left/Right or Home/End, and press Enter or Space. Escape closes the result. Under **Tracks → Word lookup**, interaction and automatic pausing both default to on. Closing a lookup leaves playback as it is. **Reset appearance** does not reset these two preferences.

Installed extensions store the two switches locally with the existing storage permission. Unsaved selections and lookup results stay in memory. See [Milestone 12.2](docs/milestone-12.2.md) for the historical verification record.

## Saved vocabulary (M13)

Select a lower subtitle word and choose **Save vocabulary** for the interpretation you want. **Saved** confirms local persistence. Open **Extension options > Saved vocabulary** to search, inspect or remove entries. Dictionary changes leave saved snapshots intact. Uninstalling the extension or clearing its data can erase them. See [architecture and measurements](docs/milestone-13.md) and [user verification](docs/milestone-13-acceptance.md).

## Local review (M14)

Open **Extension options → Review**. Choose a language and a limit of 10, 20 or 50 presentations. Recall the English meaning, reveal the saved answer and select Again, Hard, Good or Easy. Review uses local FSRS-6.0 schedules and works after dictionary removal. Removing vocabulary also removes its review progress. Reload the existing installation without uninstalling to keep M13 entries. See [architecture and measurements](docs/milestone-14.md) and [user verification](docs/milestone-14-acceptance.md).

## Offline dictionaries · M12.5

The ignored English production file is `scripts/dictionaries/work/en-top30000.dict` (70,196,653 bytes, 803,347 bytes under budget). It defines 26,785 of 30,000 targets. Of 84,620 indexed spellings, 84,614 returned candidates, five exceeded the query bound and one missed. See [English production evidence](docs/milestone-20.5.md#local-production-artifact). No installation or distribution.

The verified local German production file is `scripts/dictionaries/work/de-top20000.dict` (105,040,538 bytes). See [production hashes and measurements](docs/milestone-20.3.md#production-generation-and-measurements). The file is excluded from builds and has not been installed. Owner-only V1 checks remain pending.

The local `scripts/dictionaries/work/{de,es,en}-top3000.dict` files remain available as controls. Each targets 3,000 estimated common lemmas with source-supported inflections. See [coverage and limitations](docs/milestone-12.5.md), [acceptance](docs/milestone-12.5-acceptance.md) and [regeneration](scripts/dictionaries/README.md). These local development artifacts have incomplete coverage and are excluded from builds.

| Milestone | Status |
|---|---|
| M12.1 Dictionary research | Completed |
| M12.2 Interactive subtitle words | Completed |
| M12.3 Real offline dictionary integration | Completed |
| M12.4 Word-anchored dictionary popover | Completed, accepted |
| M12.5 Frequency-based multilingual dictionary expansion and optimization | Accepted and completed at 3,000 targets per language |
| M13 Vocabulary saving and management | Accepted and completed |
| M14 Spaced repetition | Accepted and completed, [24 user-reported outcomes](docs/milestone-14-acceptance.md) |
| M16 Personal release and security assurance | Private candidates verified statically, owner decisions and browser checks pending |

M15 was removed from scope. Later identifiers are unchanged.

### M12.3 validation packs

Generate [local packs](scripts/dictionaries/README.md), rebuild and reload the extension, then open its **Details → Extension options**. On each language card choose **Install** or **Replace** and select a trusted `.dict` file. Confirm replacements and removals. For the [54 manual checks](docs/milestone-12.3-acceptance.md), start with `scripts/dictionaries/work/de.dict`, `es.dict` and `en.dict`. The larger local pilots are `scripts/dictionaries/work/de-pilot.dict`, `es-pilot.dict` and `en-pilot.dict`. Use **Dictionary sources and notices** below the cards to inspect provenance or **Remove** to delete a pack. Each build/profile has separate storage.

Load a secondary TTML track with a known language. Select a lower word such as **gegangen**, **fui** or **saw** for English definitions, even offline. No upper track is required. These small research samples have limited coverage. No dictionary service is contacted. [Measurements, limitations and pending manual checks](docs/milestone-12.3.md).

### Word-anchored lookup

Hover to highlight. Click a lower word to look it up, or Tab to the cue and use arrows and Enter. Selecting it again retries. Use the entry buttons to jump between interpretations, scroll for further senses and expand source details. Close with ×, Escape or an outside click. Closing itself leaves playback paused. In the synthetic preview choose **en** for Dense, Slow, missing, unpacked and error. See [M12.4 screenshots and measurements](docs/milestone-12.4.md) and the [64 manual checks](docs/milestone-12.4-acceptance.md).

## Test local video playback

1. Run `npm run dev:preview`. Open `http://localhost:5173/overlay-test.html` using the port printed by Vite if it differs.
2. Choose a local video that your browser can play and that runs for at least five seconds. Expand **Bilingual subtitles** in the player and choose `tests/fixtures/de.ttml` and `tests/fixtures/es.ttml`.
3. Play and pause the video, then seek around 2.1 seconds. Both German cues and one Spanish cue should appear there. Just after 2.25 seconds, the Spanish track should have no visible cue until 2.5 seconds.
4. Change **Playback speed** and seek while paused. Check that captions still follow the video clock. Use **Swap tracks**, toggle **Show subtitles**, and use **Clear tracks**.
5. Load the tracks again, click **Replace video element**, and play the replacement. The same files should follow the new video clock. Use **Fullscreen player** to check the overlay in page-level fullscreen.
6. Open `http://localhost:5173/` for the standalone slider preview. It uses the same parser and synchronizer.

## Test the simulated streaming player

1. Reload the rebuilt extension, run `npm run dev:preview`, and open `http://localhost:5173/netflix-test.html`. The page inserts a video after a short delay. During the delay, the extension panel reports that it is waiting for a video.
2. Choose a local video and open **Bilingual subtitles**. Pick two catalog tracks, such as Japanese CC and Arabic subtitles. Episode 1 also includes Brazilian Portuguese subtitles and SDH, and European Portuguese forced subtitles. The extension discovers metadata automatically and loads subtitle files only when selected. **Load local file** is available for either slot.
3. Use **Toggle player width** and verify that the overlay follows the video bounds. Check that the native playback and seek controls remain clickable.
4. Use **Fullscreen container**. Check that the same loaded tracks and overlay panel appear over the video. Press Escape and check that the overlay returns to its windowed position. Use the page button for this check because the native video fullscreen button may fullscreen the video element alone.
5. Use **Swap tracks** and verify the caption order changes. Use **Replace video element** and play again. Both selections should remain. Choose **Next episode**. The URL changes in place, the selections clear, and episode 2 offers a different catalog. From episode 3 onward the simulator shows an empty catalog and the file picker remains available. Use the browser Back button to rediscover the previous episode.
6. In DevTools, enable **Verbose** console output and filter for `[Bilingual subtitles]` to see discovery, mounting, content changes, fullscreen transitions, and cleanup. Diagnostics contain only platform labels and event messages.

## Register subtitles from the player menu

1. Reload the unpacked extension, open `http://localhost:5173/netflix-test.html`, and open the tab's DevTools before choosing a language. Load a local video that plays for at least five seconds.
2. In the simulator's **Player subtitles** menu, choose **German (Germany)**. Wait for the player request to complete, then choose **Spanish (Latin America) · CC**. These are the player's own selections and trigger its normal local TTML requests.
3. Open **Bilingual subtitles**. Select the `de-DE` subtitles in one slot and the `es-419` CC track in the other. Set the player menu to **Off** to see just the bilingual overlay. Seek to one second to see both tracks.
4. Select a player language again after selecting **Off**. It should still appear once per selector. With DevTools Network caching enabled, repeat the selection. A cached response registers only if Chromium supplies its body. Try **Next episode** and verify that the registered options and active cues clear. Episode 2 has its own versions of the two tracks.
5. Close DevTools and select a language you have yet to register in the current episode. The player still shows its own captions, while the overlay receives no new registration. Previously registered tracks are available until navigation or reload. Reopen DevTools and reselect the language to observe another completed request.

The WXT DevTools page uses `chrome.devtools.network.onRequestFinished`. It first filters requests to the simulator's same-origin `/registered-subtitles/` fixture paths and checks the active episode in the inspected tab. Then it reads a completed response with `getContent()`. It forwards only the document and sanitized track fields to the isolated overlay. The overlay verifies the current episode and TTML, preserves the root language tag, and keeps distinct track variants in memory, capped at 64 registrations per active content key. Both selectors subscribe to registration changes. The built-in catalog and manual file loading remain available.

WXT adds `devtools_page` to the manifest. Static script access stays on loopback, with no network permissions, URL logging, request modification, or request replay. Requests made before DevTools opens and cached responses with unavailable bodies may be missed. The observer does not scan unrelated XML or recover missing bodies from the network. [Chromium DevTools network API](https://developer.chrome.com/docs/extensions/reference/api/devtools/network) · [WXT DevTools entrypoint](https://wxt.dev/guide/essentials/entrypoints#devtools)

Drag the six-dot grip to move the subtitle controls. With the grip focused, press Enter, move with arrows and press Enter again to save. Escape cancels. Use **Appearance → Reset control position** to restore the original placement.

The [M17.2 shared Options design](docs/milestone-17.2.md) brings Offline dictionaries, Saved vocabulary and Review together with sky-blue navigation and actions. See the [historical checklist](docs/milestone-17.2-acceptance.md).

## Architecture and scope

Options manages packs directly through dictionaryStore. The dashboard reads active summaries and fetches provenance on demand. Writes use the existing dictionary lock and check the version shown to the user before replacing or removing a pack.

- WXT registers its content script on the two loopback test pages. Vue mounts once per document in a closed shadow root. Subtitle state stays in memory. Only appearance and interaction preferences use the extension storage API. The MV3 worker reads extension-origin IndexedDB for dictionary requests. Explicit saves use a separate personal-vocabulary database shared with options.
- The file picker reads only files the user selects. The local track state, TTML parser, playback adapter, and subtitle rendering have separate responsibilities. The overlay renders caption strings as text and reads each track's cues independently from the same video clock.
- The platform adapters select the video and determine content identity. They share the existing `HTMLVideoAdapter` for media events and playback sampling. The Netflix adapter selects a light-DOM video by rendered size on watch routes. It uses the watch path for episode identity. The fixture uses its synthetic episode parameter.
- The lifecycle watches for new and replacement videos, rechecks the URL for same-document navigation, and clears tracks when content changes. A resize observer updates the overlay bounds. Container fullscreen reparents the same host into the fullscreen element, which Chromium presents in its top layer. Native video-only fullscreen and Picture-in-Picture are outside the overlay's supported rendering surface. [Fullscreen API guide](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide)
- Netflix video ranking and episode detection depend on accessible video elements and identifiable watch routes. A content change that keeps the same watch path can require manually clearing the selections.

## Experimental Netflix playback in Edge

For a separate experimental build run `npm run build:edge:netflix`. Its raw output is `.output/netflix/edge-mv3`. Keep it separate from the ordinary Edge installation. See the [user-only single-page navigation checks](docs/milestone-16-acceptance.md) before evaluating route changes. Building this target grants no platform authorization.

Default builds remain loopback-only. Only with separate authorization, [review the Edge experiment](docs/netflix-integration.md#experimental-edge-build). It matches only `https://www.netflix.com/watch/*`. Refresh on the watch page if you arrived from Browse. The overlay starts independently. Acquiring new tracks requires the tab's DevTools and explicit observation. Register all desired languages in one session, switch observation off and close DevTools. Registered tracks remain available in that episode until cleared or the document is replaced.

The [Milestone 9 decision and Edge test plan](docs/milestone-9.md) explain why independent acquisition remains blocked.

## Fullscreen investigation

The Milestone 3 manual failure did not reproduce in isolated headless Edge when a trusted click invoked **Fullscreen container**. Both the earlier and current builds moved the visible overlay host inside the fullscreen stage, matched the video bounds, and restored the host to the document body on exit. The current build also loaded and rendered a selected Japanese catalog cue. A direct scripted request in the same environment was denied before fullscreen began. The cause of the original desktop failure remains unconfirmed.

For a desktop retest, use the page's **Fullscreen container** button and check whether the simulator says that container fullscreen is active. If it reports video-only fullscreen, exit and use the page button. If the request is rejected, capture the error shown by the fixture and the browser and version. Native video-only fullscreen and Picture-in-Picture remain outside the overlay's rendering surface. [Browser fullscreen requirements](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen)

Run `npm test`, `npm run typecheck`, and both production build commands above. Use `npm run build:preview` to build the standalone slider preview into `dist`.
