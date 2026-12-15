# Milestone 9 · DevTools-independent acquisition

**Blocked at the decision gate.** Keep the opt-in Edge experiment unchanged. The overlay and playback of registered tracks already work with DevTools closed. New official tracks still require DevTools. No live acceptance was performed in this review.

## What would qualify

A source must deliver eligible, readable timed text after native selection, with trustworthy episode identity and track metadata. It must support independent playback after switching languages. A current watch URL alone cannot establish ownership of a delayed response.

[Netflix viewer guidance](https://help.netflix.com/en/node/372) covers selecting subtitles. This review found no public subscriber API granting extensions access to those documents. The [Netflix Terms of Use](https://help.netflix.com/legal/termsofuse) restrict automated access, extraction and code manipulation. Neither browser permission nor playback access establishes approval for this use. Confirm applicable rights before any live observation, including the fallback.

## Options for desktop Chrome and Edge

The browser mechanisms below are compatible with MV3 in principle. See [Edge API support](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support). Only Edge has an experimental build here. Costs are qualitative.

| Source | Access and interaction | Reliability, overhead and decision |
| --- | --- | --- |
| [DevTools Network](https://developer.chrome.com/docs/extensions/reference/api/devtools/network) | Existing DevTools page, watch match and per-episode opt-in. Completed requests provide getContent(). | Keep for authorized testing. Filters before reading, rechecks navigation and survives same-episode player replacement. Misses early requests and unavailable cached bodies. Requires an open toolbox and periodic status messages. |
| [webRequest](https://developer.chrome.com/docs/extensions/reference/api/webRequest) | Requires webRequest and host access to initiator and destination for subresources. Could listen without a toolbox. | Completion metadata and headers expose no response body. Request bodies are irrelevant. Even perfect tab and document filtering would add network event processing and expose sensitive URLs without yielding TTML. |
| [declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) | DNR permission variants and rule-dependent site access. Browser evaluates rules automatically. | Low extension overhead across player changes. No body delivery. Redirecting or changing requests falls outside scope. |
| [HTML text tracks](https://html.spec.whatwg.org/multipage/media.html#text-track-api) and [cues](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/cues) | Existing isolated content script could listen after opt-in without new permissions. | Low overhead if exposed. Rebind on video replacement. No verified Netflix contract for complete retained cue lists, episode binding or publisher fields. Visible DOM captions supply only rendered fragments and cannot reconstruct arbitrary seeks. |
| [Page-world fetch/XHR wrappers](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) | Static MAIN-world injection could share the watch match. Isolated scripts cannot directly wrap page globals. | Changes page behavior, exposes a page-controlled data channel and risks [buffering cloned responses](https://developer.mozilla.org/en-US/docs/Web/API/Response/clone). Can miss early calls, workers and other loaders. Document injection and player changes complicate coverage. No authorized interception contract. Reject. |
| [Debugger](https://developer.chrome.com/docs/extensions/reference/api/debugger) with [CDP Network.getResponseBody](https://chromedevtools.github.io/devtools-protocol/tot/Network/#method-getResponseBody) | Technically plausible for retained responses. Requires debugger permission and target attachment. Would require separate approval and explicit per-tab consent. | Broad inspection and control beyond subtitles. Network events may expose unrelated sensitive metadata. Must handle detach, DevTools conflicts, response eviction, navigation, target changes and worker lifecycle. No platform approval established. Do not implement. |
| Supported Netflix integration | Request an approved selection event and timed-text interface. Permissions and availability unknown. | Preferred if granted. Require documented track ownership, supported formats, retention limits and navigation semantics before estimating cost or changing code. |

Resource timing only describes loads. Fetching an observed URL again would create a new request and signed replay is excluded. No alternate player internals or protected media paths are proposed.

[Chrome Web Store permissions policy](https://developer.chrome.com/docs/webstore/program-policies/permissions) and [Edge Add-ons policies](https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies) favor minimum access. Expanded host access, debugger privileges or page interception would need renewed privacy and distribution review. Local processing alone cannot establish store eligibility.

## Architecture and next decision

Only `entrypoints/devtools/main.ts` binds inspected-tab and DevTools network events. `ObserverDiagnostics` negotiates observation. `SubtitleObservation` expects a completed request with a body callback and guards asynchronous reads. Its interface resembles DevTools but does not import the API. Netflix eligibility and TTML metadata checks are separate.

The receiver in `entrypoints/overlay.content.ts` and `SubtitleRegistrationSession` trusts the extension's DevTools sender and checks route, identity and epoch. A new transport would need its own authenticated boundary. Preserve these checks. Keep `RegisteredSubtitleProvider` behind `SubtitleProvider`, reactive discovery, duplicate checks, TTML parsing, player lifecycle and independent clock synchronization unchanged. State remains local to the document. See [navigation and diagnostics](netflix-integration.md#navigation-messaging-and-layout-review).

First request written Netflix confirmation of a supported source, permitted titles and regions, local processing, display and retention. Ask for a synthetic contract covering episode IDs, language variants, types and distinct tracks. Review any privilege increase separately. Meanwhile, acquire several languages in one session. A future panel hint could explain when to close DevTools and when to reopen it after navigation.

## Automated verification

On clean master before documentation edits, run from the repository root with dependencies installed. These are baseline results for unchanged code.

| Command | Result |
| --- | --- |
| `npm test` | 75 passed across 10 files |
| `npm run typecheck` | Passed |
| `npm run build` | Chrome production passed |
| `npm run build:edge` | Edge production passed |
| `npm run build:edge:netflix` | Edge experiment passed |

Generated manifests inspected as described in M9-15. No runtime, permission, dependency or test changes. No new mechanism exists to exercise. Before accepting a future source, add synthetic tests for startup, stop and cleanup, duplicates, malformed data, rapid out-of-order selections, stale epochs, navigation during reads, separate tabs, replacement videos and fallback without double registration.

## Manual Edge procedure

Use a dedicated profile and authorized test playback with three selectable languages and two episodes. Build production first and the experiment last. In `edge://extensions` enable Developer mode and load unpacked `.output/netflix/edge-mv3`. Open a fresh numeric watch URL directly with DevTools closed. Record only pass, fail or blocked and aggregate diagnostic labels. Never save network logs, response data or identifiers.

| ID | Action and expected result |
| --- | --- |
| M9-01 | Start playback and expand **Bilingual subtitles**. Expect one panel without opening DevTools. |
| M9-02 | Enable **Observe Netflix subtitles** and select language A in the native menu. Wait for a native cue and check both selectors for A. Current build expects Disconnected and no new track. |
| M9-03 | Repeat for B without opening DevTools. Independent registration is also blocked. |
| M9-04 | Both selectors should offer A and B. If missing, mark dependent checks blocked for independent acquisition. Run M9-14 to seed tracks for separate fallback checks. |
| M9-05 | Select A and B in Track 1 and Track 2. Turn native captions off if possible. Play a passage with overlapping cues and verify both lines. |
| M9-06 | Play for a minute, pause and resume. Both tracks should follow dialogue and freeze on pause. |
| M9-07 | Seek forward then backward across cue boundaries. Check both tracks immediately and after resuming. |
| M9-08 | Choose **Swap tracks**. Verify reversed order and unchanged timing. |
| M9-09 | With DevTools closed and observation requested, select previously unused C. Expect a new option only with a future independent source. |
| M9-10 | Advance to another episode. Confirm old choices and cues clear and observation resets. Return to the first episode and reseed via M9-14 for fallback checks. |
| M9-11 | Enter and exit player container fullscreen. Verify both captions, panel and controls remain usable. |
| M9-12 | With observation active, select Off then A again. Verify a repeated identical document adds no entry. If no repeat response arrives, mark inconclusive. Distinct documents may legitimately coexist. |
| M9-13 | Close DevTools while observing. Wait for Disconnected, normally after four seconds. Seek and swap registered tracks. Verify manual file loading with tests/fixtures/de.ttml still works. |
| M9-14 | On a fresh authorized watch document open that tab's DevTools, enable observation and wait for Connected / Listening / Enabled. Select A then B, waiting for each registration. Run M9-12 while connected. Disable observation, close DevTools and verify both remain selectable. For M9-13 repeat with observation left on. |
| M9-15 | Inspect manifest.json in .output/chrome-mv3 and .output/edge-mv3. Both must match only netflix-test.html* and overlay-test.html on HTTP localhost and 127.0.0.1, expose only loopback catalog assets and retain devtools.html. Expect no permissions, host_permissions or background worker. Only the experimental manifest matches https://www.netflix.com/watch/* and it exposes no catalog. |

For failure triage use the [existing counters](netflix-integration.md#diagnostics-and-limits). Off means disabled, Listening with Enabled means active. Candidates indicate eligible resources. Check metadata rejection reasons, parsing failures, declined registrations and successful registrations separately. Disconnected means no recent heartbeat and cannot uniquely identify the cause. A successful fallback run never counts as independent acquisition.
