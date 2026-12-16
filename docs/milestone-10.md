# Milestone 10 · Subtitle customization

**Completed on December 15, 2026.** The user reported passing all 28 manual acceptance checks. Milestone 9 stays deferred.

[Default preview](milestone-10-preview.png) · [Appearance panel](milestone-10-settings.png) · [Narrow multilingual sample](milestone-10-narrow.png)

## Controls

The upper-right subtitle icon opens and closes the panel. Swap and **On / Off** stay accessible when collapsed. **Tracks** contains provider selectors when available, manual loading, **Show subtitles**, **Clear tracks** and the experimental observation switch and diagnostics when applicable. Clear removes selections and cancels pending loads. Registered options retain their existing episode lifetime.

**Appearance** changes each display slot immediately. The first slot stays above the second. When just one is active it uses the group's position with no empty row. Scroll inside the panel for **Reset appearance**. Reset affects only appearance, including height and spacing.

| Setting | Primary | Secondary | Allowed |
| --- | --- | --- | --- |
| Size | 30 px | 24 px | 12–56 px in whole pixels |
| Text | #ffffff | #ffe39a | six-digit RGB via native picker |
| Weight | 700 | 500 | 400, 500, 600, 700, 800 |

| Shared setting | Default | Allowed |
| --- | --- | --- |
| Background | #000000 | six-digit RGB |
| Opacity | 78% | 0–100% |
| Gap between active tracks | 8 px | 0–40 px, capped at 10% of caption area height |
| Height from bottom | 10% | 0–100% of available vertical travel |

Use the top-row digits with **Ctrl+Alt+Shift**. **1** swaps, **2** toggles text, **3** opens or closes controls. Fixed chords keep configuration small and avoid documented common player and browser actions. See [Chrome](https://support.google.com/chrome/answer/157179?hl=en), [Edge](https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad) and [Netflix](https://help.netflix.com/en/node/24855). Click outside controls first. Shortcuts ignore composition, repeats, editable elements, selectors and panel focus. OS or other extension bindings may take priority. All actions have pointer and keyboard-accessible controls.

## Design and privacy

- The existing lifecycle positions one closed shadow host over the video. The Vue overlay owns visibility and panel state. It installs one shortcut handler and removes it on unmount. Track data and appearance have separate lifetimes. The standalone timeline uses the same component with a synthetic playback clock and no store.
- The caption group moves relative to free height inside the video with space for the toolbar. CSS variables control appearance. A resize observer and text mutation observer refit on layout and cue changes. When the requested sizes overflow, a bounded search reduces both sizes down to a 12 px floor. Each cue remains a separate noninteractive text span with automatic direction and preserved breaks. There is no HTML injection, translation or word processing.
- The only new permission is `storage`, for [extension-local persistence](https://developer.chrome.com/docs/extensions/reference/api/storage). The key `linguaScopeAppearance` contains version 1, primary and secondary objects with size, color and weight, plus background, opacity, spacing and position. Values are reconstructed from allowed fields on read and write. Invalid fields fall back individually. Missing or unsupported versions use defaults.
- Writes wait for 250 ms of inactivity. Reset, page hide and teardown request an immediate pending write. Late reads cannot overwrite edits. Storage errors leave the current appearance usable and show a warning. Abrupt termination can lose pending writes. Preferences are read at mount, with no live cross-tab synchronization. The last saved profile wins. Each extension installation has its own storage.
- No subtitle data, track selections, playback details, URLs or identifiers are saved. Acquisition, provider validation, parsing, navigation invalidation and synchronization are unchanged. No new dependencies, host access, network privileges or background worker.

## Verification

### User-reported manual acceptance

The user performed all three stages and reported **28/28 passed**. The counts reflect checks performed across environments. The numbered procedure below groups related checks for retesting.

| Stage | Passed | Coverage |
| --- | ---: | --- |
| A — Standalone preview | 14/14 | Both tracks, independent sizes, colors and weights, background color and opacity, vertical position, spacing, multiline and single-track cues, panel expansion and collapse, visibility, shortcuts, reset without clearing tracks, slot styling after swaps and responsive resizing |
| B — Installed local Edge extension | 8/8 | Preferences after reload and browser restart, fullscreen appearance and positioning, playback and seeking, episode isolation with preferences retained, same-episode player replacement, native controls, manual loading and existing acquisition |
| C — Authorized Netflix experiment | 6/6 | Existing acquisition, simultaneous official tracks, appearance customization, fullscreen, synchronization after seeking and episode isolation |

Stage C covers the authorized playback sessions tested. New registrations still require DevTools and explicit observation. The results do not extend authorization to other playback sessions or uses.

### Previously executed automated checks and local captures

Baseline on clean master, one commit ahead of origin, passed 75 tests in 10 files. After implementation `npm test` passed 91 tests in 12 files. Both runs passed `npm run typecheck`, `npm run build`, `npm run build:edge`, `npm run build:edge:netflix` and `npm run build:preview`. Generated manifests were inspected against M10-25. Run `git diff --check` for whitespace checks.

Tests use synthetic cues, simulated extension storage and DOM lifecycle events. Local headless Edge captures verified the standalone default view, expanded settings and long multilingual text at a 510 px window width with both sizes requested at 56 px. These checks do not establish installed-extension restart, desktop fullscreen or live Netflix behavior.

## Manual acceptance

### Local setup first

1. Run `npm run dev:preview` and keep it running. Use the printed port in place of 5173 if different. Open `http://localhost:5173/` for the standalone slider. It starts with German and Spanish at 1.5 seconds. **Reload samples** restores those files. Reloading the page resets preview preferences.
2. For installed checks run `npm run build:edge`. At `edge://extensions` enable Developer mode, load unpacked `.output/edge-mv3` and refresh the test tab. Use the same profile and directory throughout restart checks. Chrome uses `npm run build`, `chrome://extensions` and `.output/chrome-mv3`.
3. Open `http://localhost:5173/netflix-test.html`, choose a local video of at least five seconds, expand **Tracks** and load `tests/fixtures/de.ttml` and `tests/fixtures/es.ttml` into the two slots. Pause at 1.5 seconds. Use the installed simulator for all checks involving storage, actual playback, navigation, fullscreen and observation. Collapse the panel to inspect unobstructed captions.

| ID | Action and expected result |
| --- | --- |
| M10-01 | Reset appearance and check the white German lines above the smaller gold Spanish line at 1.5 s. |
| M10-02 | Set primary to 36 px on a wide player. Only the first size changes. |
| M10-03 | Set secondary to 18 px. The primary stays at 36 px. |
| M10-04 | Pick cyan for primary. Secondary stays gold. |
| M10-05 | Pick pink for secondary. Primary stays cyan. |
| M10-06 | Set primary to 400 and secondary to 800. Compare the strokes. |
| M10-07 | Set a blue background and move opacity from 0 to 100 then 60%. Only the backing changes. |
| M10-08 | Move height from 0 to 100 then 35%. The group stays inside the video. |
| M10-09 | Move spacing from 0 to 20 px. Check the gap between tracks, leaving the internal line spacing unchanged. |
| M10-10 | At 2.1 s check two German cues and one Spanish cue. At 2.35 s only German remains. Load tests/fixtures/long.ttml in slot one, seek to 1.5 s and narrow the window. Check line breaks, punctuation and mixed scripts. Restore de.ttml. |
| M10-11 | Open and close the icon twice. Check the arrow and On / Off remain available. Tab through settings and verify visible focus. |
| M10-12 | Toggle Off then On. Captions return at the current time with both selections intact. |
| M10-13 | Focus the page outside controls. Test all three chords, then repeat with a slider, selector and editable text focused. For text entry use the browser address bar or a local editable test field. Confirm no overlay actions there. Test unmodified Space and arrow controls on the player. |
| M10-14 | Set 34 px and 35% height in the installed build. Wait one second and refresh. Reload the video and files. Verify settings survived. |
| M10-15 | Quit the browser, reopen the same profile and repeat the previous check without reinstalling. |
| M10-16 | With both tracks visible reset appearance. Verify defaults, unchanged time and selections. Refresh to confirm saved defaults. |
| M10-17 | Load both files again and swap. Spanish adopts primary styling. Swap back. |
| M10-18 | Set height to 40%. Toggle player width and resize the window. Check centering and relative height. |
| M10-19 | Use Fullscreen container and exit with Escape. Verify the same settings, tracks and one panel. |
| M10-20 | Play, pause, seek between 1.5 and 2.35 s and change playback speed on overlay-test.html with the same files. Verify the cues follow media time. |
| M10-21 | Back in the simulator choose Next episode. Verify selections clear while the 40% setting remains. |
| M10-22 | Load two episode tracks and choose Replace video element. Play again and check selections, height and a single response to each shortcut. |
| M10-23 | With the panel collapsed, operate native play, seek and volume controls. Captions must pass clicks through. |
| M10-24 | Return to episode 1, open that tab's DevTools and use Player subtitles to select German then Spanish CC. Pick the registered entries in both slots. Replace one with a local file. Check Clear tracks and reselect from the catalog. |
| M10-25 | Inspect manifest.json in each output directory. Both production scripts cover only the two HTTP fixture pages on localhost and 127.0.0.1. Only the experiment matches https://www.netflix.com/watch/*. All list only storage, keep devtools.html and have no host_permissions or background worker. |

### Authorized experimental Edge follow-up

Only with authorization for observation and display, run `npm run build:edge:netflix`. Load `.output/netflix/edge-mv3` in a dedicated Edge profile. Open an authorized numeric watch page directly and follow [the existing registration procedure](netflix-integration.md#experimental-edge-build). Under **Tracks**, enable **Observe Netflix subtitles** and expand **Observation diagnostics**. Wait for Connected / Listening / Enabled before selecting each native language. Choose both registered options and disable observation. Close DevTools. Repeat M10-01 through M10-21 and M10-23 using known overlapping dialogue and episode changes. Reacquire after reload or navigation. For M10-22 use the simulator if no natural same-episode replacement occurs. For M10-24 reopen DevTools, re-enable observation, register another eligible language and verify manual file loading. Record only pass, fail or unavailable and aggregate labels.

## Known limitations

Extreme text at the minimum size can still clip. The expanded panel can cover captions, especially on small players. Weight rendering depends on installed fonts. Native video-only fullscreen and Picture-in-Picture remain unsupported.
