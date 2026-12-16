# Milestone 12.2 · Interactive word architecture and segmentation

**Completed on December 15, 2026.** The user reported passing all 44 manual acceptance checks. The standalone preview uses a synthetic dictionary. Installed builds support selection and playback behavior and clearly state that dictionary data is unavailable. No production pack, online lookup, background worker or new permission was added. Milestones 9 and 11 remain deferred.

[Standalone preview with two candidates](milestone-12.2-preview.png) · [Unpacked Edge extension on a local video](milestone-12.2-edge.png)

## Boundaries and behavior

- The original Vue overlay and closed shadow root still use one video-bound host. Primary slot 0 keeps its plain text span. Secondary slot 1 renders WordCue only while interaction and reliable segmentation are available. Single-track rendering, swapping and overlapping cues use logical slots and cue identity. A weak key map preserves the surviving component when a sibling expires, including repeated XML IDs.
- The lower selection's loaded track supplies the declared language. The existing provider route uses verified track metadata. A manual file uses its root xml:lang, which may be absent or incorrect. There is no inference from dialogue, audio, the other slot or the browser. Unknown and invalid languages keep inert text with an explanation under Tracks. Correct the file metadata or choose a track with reliable metadata.
- Intl.Locale canonicalizes the source tag. Providers get first choice of the exact base name, including real regional distinctions. A plain region variant can then resolve to the base language if supported. No country is assigned to a generic language. Explicit script and variant tags are not discarded for this fallback. Only English is requested as the target.
- Intl.Segmenter with word granularity yields ordered slices with UTF-16 start (inclusive) and end (exclusive), compatible with JavaScript slice. No normalization of the displayed string. Only word-like slices containing a Unicode letter are selectable. Pure numbers, punctuation, emojis, breaks and spaces remain plain text. Unavailable ICU, unsupported locales and segmentation exceptions degrade to unmodified text. There is no whitespace splitter.
- The FIFO cache holds at most eight locale segmenters and no text. A cue component computes parts only for its own current text and language. Clock updates still use the existing active-cue calculation. No eager document segmentation, TTML reparse, provider re-creation or hover requests.
- The original outer span retains background, direction, pre-wrapping and line breaks. Inner inline spans inherit typography. Underline, background and inset focus outlines do not add dimensions. The existing caption fit observers continue to measure the group. Only words, controls and the result panel accept pointer events. Word pointer, touch, mouse and activation events stop at the element. Page capture-phase handlers may run first. No global pointer blocker was added.
- One roving tab stop per active lower cue. Tab enters, Left and Right move through words in logical source order, Home and End jump to the ends, Enter and Space activate, and Tab exits. Repeat selections are allowed. Escape closes an active result and returns focus to the selected word if present. Explicit close behaves similarly. Ordinary caption changes never request focus. Only an active selection installs an Escape handler. Existing Ctrl+Alt+Shift+1/2/3 shortcuts remain available outside input controls, including on words.
- Both switches default to enabled. The version 1 key `linguaScopeInteraction` stores only version, enabled and pause, independently of `linguaScopeAppearance`. Invalid fields default safely. Both share the existing validated, debounced local persistence mechanism with page-hide and unmount flush. The standalone page keeps preferences in memory. Appearance reset leaves both switches alone. No history, words, timestamps or results are persisted.

## Selection and provider contract

[Word lookup](../src/services/wordLookup.ts) uses a small view of the [12.1 Entry and Query types](../scripts/dictionaries/lookup.ts). WordDictionary declares attribution, language support and async lookup with AbortSignal. Requests contain the original selected surface, source and English target. Each candidate has its own lemma spelling, optional POS, grammatical tags, source and senses. Each sense carries definitions, optional explicit translations and its own tags. English definitions appear first. A gloss never populates a translation field. Text interpolation is used throughout. No contextual choice is made.

The preview injects a synthetic map restricted to the root Vite app. German Bank and English bank illustrate multiple meanings. Spanish fui and English saw illustrate competing candidates. Blank POS, empty tags and missing translations need no invented values. The preview's matching is case-sensitive after NFC. Slow waits 1.5 seconds, normal examples wait about 140 ms, and error simulates failure. The fixture has no linguistic coverage guarantee. The installed content script does not import it.

The coordinator keeps one pending controller and one selected cue/offset. On each selection, invalidate the previous identity before aborting it. Commit results or errors only for the current identity even when the provider ignores abort. States include loading, found, missing, unsupported, unknown, failed, cancelled and provider unavailable. Dismissing or invalidating clears the panel immediately. A provider-originated cancellation may instead return a cancelled state. Unknown language is normally caught before rendering word controls.

The existing lifecycle supplies the current HTMLVideoAdapter. Selecting a word pauses a playing video if requested. Already paused video stays paused. Failure to pause shows a warning without preventing lookup. There is no resume call on close. Resume, seeking, end, selected cue expiry, lower selection changes, swaps, visibility changes, interaction disablement, episode changes, player replacement, provider replacement and teardown invalidate selection. The adapter reports a seek even when the browser completes it before the queued event. Continuous playback with pause disabled leaves a result visible only while its cue remains active.

## Measured segmentation

Node 24.5.0 on Windows, 2,000 calls per example after one warm-up, performance.now around actual segmentation and mapping, sorted median (lower middle), nearest-rank p95 and maximum, in milliseconds. This measures warmed segmenters with fresh output arrays. No rendering, storage or dictionary latency is included.

| Source and selected segments in order | Median | p95 | Max |
| --- | ---: | ---: | ---: |
| de · Wie / geht's / Das / ist / ein / E / Mail / Konto | 0.0517 | 0.1210 | 4.6559 |
| es · multiline including año, niños and comiéndolo | 0.0602 | 0.3022 | 11.7168 |
| en · I / don't / know / It's / a / well / known / problem | 0.0509 | 0.0991 | 4.3167 |
| fr · L’été / arrive | 0.0403 | 0.0654 | 4.6016 |
| ja · 私 / は / 学生 / です | 0.0521 | 0.1244 | 9.5854 |
| zh · 今天是 / 星期五 | 0.0517 | 0.1753 | 10.6947 |
| ar · مرحبا / بالعالم / Hello / שלום | 0.0490 | 0.1041 | 20.0128 |

All medians were below 5 ms. Individual outliers exceeded 5 ms. Native boundaries may differ across ICU versions. Hyphens stayed visible as punctuation between separate words. Tested internal apostrophes and contractions stayed intact. No phrase merging, clitic analysis or dictionary-specific segmentation was applied.

## Reproduction

From the project root with dependencies installed, Node 24.5 and Python 3.13, use PowerShell. The dictionary tests require the previously prepared, ignored Milestone 12.1 work files. This milestone did not download data.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
node scripts/benchmark-segments.ts
Push-Location scripts/dictionaries
python -m unittest test_prepare
node --test verify.ts
python snapshot.py
../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts
Pop-Location
git diff --check
npm.cmd run dev:preview
```

### Manual acceptance checklist

Use the URL printed by Vite. This run used http://localhost:5192/. Start in the standalone preview with **Reload samples**. Example buttons replace just the lower slot. The simulated clock advances in 50 ms increments. Open the top-right subtitle icon, then Tracks → Word lookup for preferences. Collapse controls before inspecting captions.

| ID | Action and expected result |
| --- | --- |
| M12.2-01 | Choose es. Click the German upper line. No word lookup opens. |
| M12.2-02 | Select fui, then banco. Each word highlights independently. |
| M12.2-03 | Check the two Spanish lines against “Ayer fui al banco.” and “Los niños juegan.”. Load a local cue with repeated spaces and verify spacing. |
| M12.2-04 | Choose en. The periods and commas remain visible and inert. |
| M12.2-05 | Hover over bank without clicking. Only the word highlight changes. |
| M12.2-06 | Click or tap bank. The result opens for that occurrence. Select it again and then select the other bank. |
| M12.2-07 | Check the two English definitions for bank. No translation label appears. |
| M12.2-08 | Choose de and select gearbeitet. Expect arbeiten, verb and past participle. |
| M12.2-09 | Choose es and select fui. Check ir and ser separately. Check en → saw for noun and verb readings. |
| M12.2-10 | Select Ayer in es. Expect the missing-entry message. |
| M12.2-11 | Choose ja and select a word for unsupported language. Choose und and check the inert line and unknown-language status under Tracks. |
| M12.2-12 | With auto-pause enabled choose en, press Play and select a word. The clock stops. Repeat against real video below. |
| M12.2-13 | Disable auto-pause. Play and select a word. Verify time advances, then allow expiry at 15 s. The result closes. |
| M12.2-14 | Enable auto-pause. Select while playing, then close. Verify playback stays paused. Select again while paused and close. |
| M12.2-15 | In en select Slow then bank within 1.5 s. Wait two seconds. Only bank remains. Select error to check failure handling. |
| M12.2-16 | Select a word, then scrub within the same cue. The panel closes. Repeat on real video. |
| M12.2-17 | Change example while a lookup is pending, then repeat using Swap. Both clear selection. |
| M12.2-18 | After swap only lower German words are selectable. Check Café. The upper language does not affect the query. |
| M12.2-19 | Clear tracks, then press es. Select fui with no upper subtitle loaded. |
| M12.2-20 | Tab to the lower cue, use arrows, Home, End, Enter, Space, Escape and Tab away. Check focus and the three existing shortcuts. |
| M12.2-21 | Disable interaction while Slow is loading. The panel closes, text remains, word focus stops disappear. Re-enable. |

### Installed local Edge

In edge://extensions enable Developer mode. Load unpacked .output/edge-mv3 or reload the existing extension. Open /overlay-test.html on the same Vite origin, refresh and choose a playable local video longer than five seconds. Under Tracks load tests/fixtures/de.ttml and tests/fixtures/long.ttml into primary and secondary. Seek to one second. Expect the installed dictionary-unavailable message on selection. Repeat 01–06 and 12–18 for applicable selection and playback behavior. Use the native play control to confirm resuming dismisses a selection. No synthetic definitions should be available here.

| ID | Action and expected result |
| --- | --- |
| M12.2-22 | Turn pause off, then turn interaction off. Wait a second. Refresh and inspect both switches. Restart Edge with the same profile and directory and recheck. Re-enable interaction. |
| M12.2-23 | Change color, weight, size, background, spacing and height. Check no shift on hover. Reset appearance and check pause remains off. |
| M12.2-24 | Narrow the video with long.ttml active. Inspect Latin, Arabic, Japanese and line wrapping. |
| M12.2-25 | Re-enable pause. Use Fullscreen player, play and select a word. Check the panel and close it. Exit fullscreen and recheck. |
| M12.2-26 | Operate video play, seek and volume controls. Confirm punctuation and empty areas do not act as word buttons. |
| M12.2-27 | Open /netflix-test.html, load a video and two catalog tracks. Select a lower word, choose Next episode and verify clearing. Repeat with Replace video element on the same episode. Only the latter keeps loaded tracks. |
| M12.2-28 | On /overlay-test.html use de.ttml and es.ttml. Seek to 2.1 s then 2.35 s, change speed and play. Spanish should disappear at the second time. |
| M12.2-29 | Check all generated manifest.json files. Expect storage only, no background worker or additional host permissions. |
| M12.2-30 | Verify .output/chrome-mv3 and .output/edge-mv3 match only loopback fixture pages. Only .output/netflix/edge-mv3 matches the Netflix watch path. Search extension bundles for the preview attribution and sample sentences, expecting no hits. |

No live access is required for these checks. If separately authorized, follow the [existing experimental procedure](netflix-integration.md#experimental-edge-build) and repeat lower-slot, playback and isolation checks. The existing DevTools requirement for new registrations still applies.

## Verification record

### User-reported manual acceptance

The user reported **44/44 checks passed on December 15, 2026**, with no additional observations. The counts below follow the user's three test stages. The 30 numbered checklist items above group related checks for retesting.

| Stage | Passed | Reported coverage |
| --- | ---: | --- |
| A — Standalone preview | 19/19 | Lower-only selection, inert upper text, spelling, whitespace, punctuation, hover and click behavior, German definitions and lemmas, both ir and ser for fui, multiple saw readings, missing entries, unsupported Japanese and unknown language messages, Slow → bank stale-response protection, lookup errors, keyboard navigation and Escape, swapping, lookup without an upper track, disabling interaction, appearance settings and multilingual multiline rendering |
| B — Installed local Edge extension | 15/15 | Real video pausing with auto-pause on and continued playback with it off, closing without resuming, selection clearing on resume, seek, track change, hiding and player replacement, lower-only interaction, preference persistence across reload and browser restart, fullscreen word interaction, native controls, appearance reset preserving interaction settings and playback synchronization |
| C — Authorized Netflix experiment | 10/10 | Existing acquisition, simultaneous tracks, lower-only interaction, pausing on selection, continued playback with auto-pause off, correct interactivity after swapping, fullscreen, seeking with selection clearing and synchronization, episode isolation and native controls |

Only Stage A exercised dictionary results, using synthetic fixtures. Stage C did not verify real dictionary lookups. Its results apply to the authorized sessions tested and do not change platform authorization or dictionary licensing requirements. Physical touch interaction was not included in the reported checks and remains unverified.

### Previously executed automated checks

| Layer | Observed result |
| --- | --- |
| Baseline | Clean master, three commits ahead of origin. 91 tests across 12 files, both dictionary suites, 60 source hashes, TypeScript and four builds passed. |
| Automated after implementation | 132/132 regression tests across 14 files, including 41 new tests. Isolated dictionary tests passed for Python (3/3) and TypeScript under Node (5/5). All 60/60 dictionary source hashes matched. Project and prototype TypeScript validation, Chrome production, Edge production, experimental Netflix Edge and standalone preview builds, and git diff --check all passed. |
| Build isolation | Generated Chrome and Edge manifests retain only the storage permission, loopback-only content scripts in production and watch-only experimental injection. No background or host_permissions fields. No preview dictionary attribution or selected fixture strings found in the three extension JS outputs. |
| Standalone browser automation | Headless Chrome 159.0.8154.60 and Edge 159.0.4402.55 rendered both fui candidates. Both native segmenters agreed on German apostrophe and hyphen, Spanish clitic, English contraction, Japanese, Chinese and Arabic probes. Edge also retained bank after selecting Slow then bank. |
| Installed local automation | A temporary headless Edge profile loaded the unpacked production extension on overlay-test.html with a generated 25-second WebM and long.ttml in the lower slot alone. A word click paused at 0.5044 s and displayed the unavailable message. Closing kept the same paused time. Selecting in container fullscreen paused again. After disabling pause, a click left playback running. Seeking dismissed the result. The pause switch remained off after a page reload. Replacing the video cleared the next selection. |

## Change inventory and limits

New files include src/components/WordCue.vue and DictionaryPanel.vue, src/services/wordSegments.ts, wordLookup.ts and interaction.ts, src/preview/wordDictionary.ts, scripts/benchmark-segments.ts, tests/word-segments.test.ts and interactive-subtitles.test.ts, this report and the two linked screenshots. Modified files include README.md, entrypoints/overlay.content.ts, src/App.vue, src/style.css, src/components/SubtitleOverlay.vue and subtitle-overlay.css, src/services/appearance.ts, overlayShortcuts.ts, HTMLVideoAdapter.ts and PlayerOverlayLifecycle.ts. No acquisition, parsing, registration, synchronization, dependencies, build configuration or permission changes.

The panel is fixed at the upper left and may overlap high captions or the toolbar on small videos. Extreme text can still clip at the minimum font size. Logical arrow order may differ from visual direction in mixed scripts. Native video-only fullscreen and Picture-in-Picture remain unsupported. The test provider covers a few case-sensitive words only. There is no contextual ranking, pronunciation, vocabulary saving, online fallback or word-anchored placement.

For 12.3, adapt a licensed offline source behind WordDictionary, preserving exact language support, candidate-specific grammatical evidence, source labels, bounded replies and cancellation. Compare extension-origin IndexedDB and language shards in both browsers, including cold startup, concurrent tabs, disk use, update recovery and attribution. No storage implementation or later-stage UI work has begun.
