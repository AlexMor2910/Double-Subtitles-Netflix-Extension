# Bilingual Subtitle Overlay

A Chromium Manifest V3 extension for previewing two local TTML subtitle tracks over HTML video on the included loopback test pages. The standalone subtitle preview also runs without the extension.

## Build and install

Use Node.js 22 or later, subject to the installed Vite version's Node.js requirements. From the repository root, run `npm ci`.

| Browser | Production build | Unpacked extension directory |
| --- | --- | --- |
| Google Chrome | `npm run build` | `.output/chrome-mv3` |
| Microsoft Edge | `npm run build:edge` | `.output/edge-mv3` |

1. Open `chrome://extensions/` in Chrome or `edge://extensions/` in Edge.
2. Enable **Developer mode**, choose **Load unpacked**, and select the corresponding directory above. Select the directory that contains `manifest.json`.
3. After rebuilding, reload the extension on that browser's Extensions page and refresh the test tab.

[Chrome unpacked extension guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) · [Edge sideloading guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/getting-started/extension-sideloading)

## Test live playback

1. Run `npm run dev:preview`. Open `http://localhost:5173/overlay-test.html` using the port printed by Vite if it differs.
2. Choose a local video that your browser can play and that runs for at least five seconds. Expand **Bilingual subtitles** in the player and choose `tests/fixtures/de.ttml` and `tests/fixtures/es.ttml`.
3. Play and pause the video, then seek around 2.1 seconds. Both German cues and one Spanish cue should appear there. Just after 2.25 seconds, the Spanish track should have no visible cue until 2.5 seconds.
4. Change **Playback speed** and seek while paused. Check that captions still follow the video clock. Use **Swap tracks**, toggle **Show subtitles**, and use **Clear tracks**.
5. Load the tracks again, click **Replace video element**, and play the replacement. The same files should follow the new video clock. Use **Fullscreen player** to check the overlay in page-level fullscreen.
6. Open `http://localhost:5173/` for the standalone slider preview. It uses the same parser and synchronizer.

## Test the simulated streaming player

1. Reload the rebuilt extension, run `npm run dev:preview`, and open `http://localhost:5173/netflix-test.html`. The page inserts a video after a short delay. During the delay, the extension panel reports that it is waiting for a video.
2. Choose a local video and load two synthetic TTML fixtures through **Bilingual subtitles**. Play and seek. Use **Toggle simulated page caption** to show a synthetic `.player-timedtext` element alongside the extension captions. The page caption does not populate the extension tracks.
3. Use **Toggle player width** and verify that the overlay follows the video bounds. Check that the native playback and seek controls remain clickable.
4. Use **Fullscreen container**. Check that the same loaded tracks and overlay panel appear over the video. Press Escape and check that the overlay returns to its windowed position. Use the page button for this check because the native video fullscreen button may fullscreen the video element alone.
5. Use **Replace video element** and play again. Both selections should remain. Then choose **Next episode**. The URL changes in place, the selections clear, and the overlay follows the new video when it appears. Repeat using the browser Back button.
6. In DevTools, enable **Verbose** console output and filter for `[Bilingual subtitles]` to see discovery, mounting, content changes, fullscreen transitions, and cleanup. Diagnostics contain only platform labels and event messages.

## Architecture and scope

- WXT registers its content script on the two loopback test pages. Vue mounts once per document in a closed shadow root. The extension uses in-memory state and has no background worker or extension API permissions.
- The file picker reads only files the user selects. The local track state, TTML parser, playback adapter, and subtitle rendering have separate responsibilities. The overlay renders caption strings as text and reads each track's cues independently from the same video clock.
- The platform adapters select the video and determine content identity. They share the existing `HTMLVideoAdapter` for media events and playback sampling. The Netflix adapter selects a light-DOM video by rendered size on watch routes. It uses the watch path for episode identity. The fixture uses its synthetic episode parameter.
- The lifecycle watches for new and replacement videos, rechecks the URL for same-document navigation, and clears tracks when content changes. A resize observer updates the overlay bounds. Container fullscreen reparents the same host into the fullscreen element, which Chromium presents in its top layer. Native video-only fullscreen and Picture-in-Picture are outside the overlay's supported rendering surface. [Fullscreen API guide](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide)
- Actual Netflix DOM compatibility remains unverified. Video ranking and episode detection depend on accessible video elements and identifiable watch routes. A content change that keeps the same watch path can require manually clearing the selections.

## Host access for an authorized Netflix build

Default builds register loopback matches only. An explicitly authorized build using the same static content script would add `https://www.netflix.com/*` to its content-script match patterns. Starting on the origin lets the script follow SPA transitions into and out of `/watch/…` without a page reload. Chromium grants site access through that content-script match, so static registration does not require a separate `host_permissions` entry or the `scripting` permission. The adapter uses only the page DOM and standard video properties. [Chromium extension match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns)

Run `npm test`, `npm run typecheck`, and both production build commands above. Use `npm run build:preview` to build the standalone slider preview into `dist`.
