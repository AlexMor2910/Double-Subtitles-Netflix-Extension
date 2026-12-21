# M12.4 · Word-anchored offline dictionary

**Accepted by the user as completed before M12.5.** The [64 manual checks](milestone-12.4-acceptance.md) remain individual unverified checks. Historical pending statements below predate acceptance. The user accepted [M12.3](milestone-12.3.md) after seeing a definition for coffee and misses on other words. The remaining checks were waived. Small packs may explain misses. No exclusive cause was established.

## Scope and baseline

Started on master b1eb73f, four commits ahead, with six tracked edits and sixteen untracked files including the M12.3 implementation. Preserved those changes. Initial verification passed 137 tests across 15 files, 5 Python tests, 5 isolated Node tests, 60 hashes, 6 byte-identical pack regenerations, both TypeScript checks and all four builds. No downloads or new privileges. Storage, message policy, acquisition, language resolution, lexical order, identity checks and pause behavior remain unchanged.

## Layout

The former panel was fixed to the top-left corner. DictionaryPanel now renders in an absolute, pointer-transparent layer beside the captions inside the existing player overlay. It follows the same containing block when the host enters container fullscreen. The standalone preview uses the same component. Only the card accepts pointer events. No modal backdrop, animations, new preferences or external positioning dependency.

[Geometry](../src/services/popoverGeometry.ts) takes the visible intersection of the layer and visual viewport. Each rectangle is translated by the measured layer origin and scaled independently by local client size over rendered size. CSS pixels handle normal zoom and device scaling without multiplying by devicePixelRatio. No rotated or skewed player support. The first rendered fragment anchors split words. The full caption group protects both tracks. Prefer above when at least 180 px fit or it offers more space. Otherwise flip below with a transport margin up to 48 px. Shift horizontally and clamp to 6 px insets, 350 px width and 390 px height. Hide the pointer near rounded corners or in fallback. If neither side offers 112 px, use the word line. Very short players can sacrifice space over another line or controls for a scrollable card. Under 155 px the header shrinks. Extremely small surfaces may require enlarging the player.

[Lifecycle](../src/services/usePopover.ts) observes group and frame resize, caption DOM and style changes, viewport scroll/resize and fullscreen events. Requests share a pending animation frame. The above placement uses translateY(-100%) so loading, results and disclosure changes preserve the bottom edge without measuring every content mutation. No playback-frame polling. A missing selected node dismisses. Component teardown disconnects observers, aborts listeners and cancels pending work.

## Interaction and accessibility

Hover changes decoration only. A lower-word activation retries even on the same occurrence. The selected word uses a solid underline and contrasting background. Outside clicks pass through to native controls. Both window and shadow-root capture are needed because the extension uses a closed shadow tree. Escape respects the existing editing and controls exclusions. Explicit close and Escape restore word focus without playback commands. Resuming, seeking, replacement, swap and navigation use existing invalidation.

One tab stop per interactive cue, arrows/Home/End and Enter/Space remain available. A labelled nonmodal aside has a close button, focusable scroll region, result count/status, entry buttons, headings, ordered senses and native disclosures. The first analysis is visible and additional grammatical evidence can be expanded. Entry shortcuts scroll and focus the corresponding candidate. Definitions precede explicit translations within a sense. Article URLs are selectable inert text. Rendering retains the M12.3 response bounds. No automatic copying or history. No motion even under reduced motion. Assistive technology announcements, native fullscreen Escape priority and text copying need manual review.

Missing words refer only to installed coverage. Missing packs direct users to Extension options. No new privileged options-opening message was introduced. Unsupported, installing, unavailable, failed and loading states have separate text. Unknown metadata disables lower word interaction and explains why in Tracks.

Run npm.cmd run dev:preview and open the root URL. Select en for bank, saw, Slow, error, missing, unpacked, installing, unavailable and the 40-sense Dense example. Select es for fui, ja for unsupported and und for unknown. Narrow the window for wrapping. All preview entries are synthetic.

## Verification

Final 150/150 Vitest tests in 16 files. Python 5/5, isolated TypeScript 5/5, hashes 60/60, both type checks, four builds and git diff --check passed. Run the [M12.3 reproduction commands](milestone-12.3.md#reproduction-and-gates) and the following from the repository root with ffmpeg, the six cached packs and both production builds present.

```powershell
node scripts/dictionaries/browser.mjs --chrome --popover
node scripts/dictionaries/browser.mjs --popover
```

Headless Chrome 159.0.8154.108 and Edge 159.0.4402.72 on the M12.3 Windows machine. Disposable profiles, unpacked production builds, synthetic TTML and generated local WebM. Browser DNS restricted, tabs offline after fixture load. Zero observed external HTTP(S) requests in monitored tabs and worker. Both completed real installation, rejection, recovery, concurrent queries, browser and worker restarts. Both rendered gegangen, fui, saw and a miss, navigated to ser, scrolled bank, stayed within bounds at 300 px, large size, 1.5 device scale, fullscreen and exit. Native video advanced after a pointer click. Manifest inspection found storage only, original loopback matches and separate watch-only experiment. No synthetic provider markers in installed JS. No live testing.

### Presentation timing

1200 × 860 viewport, 40 alternating saw/bank open and close cycles per browser with warmed pilot packs. Synthetic DOM clicks in the actual extension. Loading sampled after a microtask. A MutationObserver detects the populated card and forces a layout read. The isolated messaging wrapper timestamps reply delivery. Post-reply includes Vue, layout and observation. No compositor paint measurement. Nearest-rank median / P95 / max in ms.

| Metric | Chrome | Edge |
|---|---:|---:|
| Click to loading DOM | 1.7 / 2.9 / 3.1 | 1.9 / 2.6 / 2.9 |
| Click to populated layout | 5.8 / 9.3 / 10.3 | 6.1 / 7.3 / 8.3 |
| Reply to populated layout | 2.8 / 4.8 / 6.2 | 3 / 4.1 / 4.3 |
| Resize callback, 24 / 23 samples | 0.1 / 0.2 / 0.2 | 0.1 / 0.2 / 0.2 |

Resize measures isolated-world animation callbacks after dispatched resize events, including any other overlay callbacks. Fullscreen and actual resize checks inspect settled bounds after 250 ms, without measuring transition duration. Forced-GC page JS heap before/after cycles was 1,928,212 / 2,153,100 bytes Chrome and 1,931,284 / 2,154,676 Edge. The increase includes warm-up and harness state. Longer soak testing remains open. No performance improvement claim against three earlier samples.

## Review images

[German](m12.4/gegangen.png) · [Spanish alternatives](m12.4/fui.png) · [English](m12.4/saw.png) · [Missing](m12.4/missing.png) · [Compact](m12.4/compact.png) · [Fullscreen](m12.4/fullscreen.png)

The pilots have limited coverage and redistribution review is outstanding. Comprehensive data and optimization remain deferred. No changes to vocabulary, acquisition, software licensing or runtime identity.

### Additional layout checks and limitations

Both browsers exercised a dual-track multiline fixture at 520 px, selected the first and last words, set the playback tab to 125% via chrome.tabs.setZoom in the disposable test profile, and checked the lower placement after raising captions in a wider player. No runtime tabs permission was added. The narrow dual-track fixture did not have enough space for a full card below the group. The wider fixture exercises the flip with space available. The entry shortcuts scroll horizontally to limit vertical space in dense cards. In very short players an initial scroll may be needed to reach definitions.

A separate experiment setting CSS zoom on the entire host page body displaced the existing fixed overlay relative to the video. Host-page CSS zoom remains unsupported. Standard Chromium tab zoom passed. Native controls can overlap the subtitle itself in small players. The layout does not move subtitles to resolve that pre-existing overlap.

The first timing table predates the final shortcut row styling. Repeat Chrome trials also saw slower populated medians of 29.2 and 30.7 ms with maxima of 59.6 and 49.6 ms. The machine was not load controlled. The test fixture uses local video only. Screen-reader review, sustained memory behavior, arbitrary page transforms and authorized streaming verification remain open.

### Final build rerun

Both --popover runs passed after the shortcut layout adjustment. Same units and sample method as above.

| Metric | Chrome | Edge |
|---|---:|---:|
| Loading | 1.5 / 2.1 / 3.1 | 2 / 2.7 / 3.3 |
| Populated | 6 / 7.5 / 8.3 | 6 / 8.1 / 10.8 |
| Post-reply | 2.9 / 3.7 / 4.2 | 2.9 / 4.5 / 5 |
| Resize callbacks (23 each) | 0.1 / 0.2 / 0.3 | 0.1 / 0.2 / 0.3 |

Heap before/after in bytes was 1,926,984 / 2,151,868 and 1,925,428 / 2,152,720 respectively. Screenshots from the final Edge run include [right edge](m12.4/right.png) and [flipped placement](m12.4/top.png).
