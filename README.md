# Bilingual Subtitle Overlay

A Chromium Manifest V3 extension for previewing two local TTML subtitle tracks over an HTML video on the included loopback test page. The standalone subtitle preview also runs without the extension.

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

## Architecture and scope

- WXT builds a content script for the loopback test page. It mounts Vue in a closed shadow root and has no background worker, extension API permissions, or persistent storage.
- The file picker reads only files the user selects. The local track state, TTML parser, playback adapter, and subtitle rendering have separate responsibilities. The overlay renders caption strings as text and reads each track's cues independently from the same video clock.
- The adapter follows the first light-DOM video on the test page. Media events update paused and seeking state, and animation frames sample the clock during playback. Replacing the video detaches the old listeners. Page or content-script teardown releases observers and animation frames.
- The supported fullscreen path is the test page's player container. Native video-only fullscreen and Picture-in-Picture can omit sibling overlays. Track selections are lost on refresh. Browser-supported local video codecs determine what the test page can play.

Run `npm test`, `npm run typecheck`, and both production build commands above. Use `npm run build:preview` to build the standalone slider preview into `dist`.
