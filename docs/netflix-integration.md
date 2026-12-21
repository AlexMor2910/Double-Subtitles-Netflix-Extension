# Netflix subtitle integration review

The [M12.3 dictionary](milestone-12.3.md) uses an independent extension worker and local options page. Install packs separately in the experimental profile. The worker accepts single-word requests from the existing top-level watch script only in that build. It has no subtitle acquisition role. The DevTools requirement, authorization boundaries and response eligibility below are unchanged. No live M12.3 testing is recorded.

See the [Milestone 9 acquisition decision and acceptance procedure](milestone-9.md) for the current browser API comparison. The experimental build still requires DevTools for new registrations.

The product goal is two independently selected official tracks for the current title, irrespective of audio language. Production stays local. See [the separate Edge experiment](#experimental-edge-build) for installation and diagnostics. This review examined public documentation, declared dependencies and repository licenses. It did not exercise any of the projects against Netflix or reuse their implementation code.

## Repository comparison

| Project | Documented approach | License and dependencies | Maintainability and platform restrictions |
| --- | --- | --- | --- |
| simonngai/netflix-dual-subs | Reads timed-text metadata from Netflix playback internals, loads a selected official track and synchronizes an overlay to the video clock. Its popup has an enumerated language list. | MIT. Checked-in browser scripts and no package manifest on the default branch. | Small Chrome extension for Netflix watch pages. Low build overhead, with tight coupling to private playback behavior and manual edits to expand the language menu. [Repository](https://github.com/simonngai/netflix-dual-subs) |
| Arthur0099/MultiSubtitle-Chrome-Extension | Observes playback metadata in the page, loads a second official track through an extension worker and displays it alongside the native track. Documents TTML, DFXP and WebVTT support, session caching and watch-ID invalidation. | AGPL-3.0-or-later per the README. No declared runtime package dependencies. Playwright is a development dependency. | Chrome MV3 feasibility prototype. Parser tests and documented diagnostics aid maintenance. Its private metadata source and session-dependent track availability remain compatibility risks. [Repository](https://github.com/Arthur0099/MultiSubtitle-Chrome-Extension) · [Package manifest](https://github.com/Arthur0099/MultiSubtitle-Chrome-Extension/blob/main/package.json) |
| vi000246/twosub | Separates platform-specific discovery, parsing, synchronization and a Shadow DOM overlay. Its English/Chinese experience uses official tracks where available and Gemini for fallback translation and word lookup. | MIT. React at runtime. WXT, TypeScript and Vitest are development tools. Gemini features use a user-provided key. | The modular boundaries and test structure are relevant. Cross-browser and multi-platform coverage increases maintenance, and the README describes live calibration as ongoing. Documents Brave/Chromium and a Firefox MV2 build, with HBO Max best-effort. Its fixed language pairing and external translation fallback differ from this project's requirements. [Repository](https://github.com/vi000246/twosub) · [Package manifest](https://github.com/vi000246/twosub/blob/main/package.json) |
| ldgill01/dual-translations-chrome-extension | Obtains track choices from Netflix playback internals and displays two selected official tracks through a synchronized overlay. The popup presents a language list and lets the viewer change line order. | MIT. Checked-in browser scripts and no package manifest on the default branch. | Small Chrome extension limited to Netflix watch pages and tracks available to the title. Low setup overhead and the same dependency on private player behavior. The README does not establish current browser or Netflix compatibility. [Repository](https://github.com/ldgill01/dual-translations-chrome-extension) |

These are documented architectures. Runtime claims, current Netflix compatibility, account and region coverage, and completeness of each project's track list remain unverified. A repository license governs its code and does not confer platform access or rights to subtitle content.

## Official documentation and authorization

- Netflix documents audio and subtitle selection in its consumer player, including variation in availability and forced subtitles that can appear even when subtitles are off. The documentation covers the viewer interface. [Netflix Help Center](https://help.netflix.com/en/node/372)
- Netflix's partner documentation covers timed-text creation and delivery **to Netflix**. The Open Content site offers separately licensed test material. Neither source documents subtitle retrieval from a subscriber playback session. [Partner timed-text requirements](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements) · [Netflix Open Content](https://opencontent.netflix.com/home)
- The former public API was retired in November 2014. This review found no current publicly documented Netflix API for discovering and retrieving official subtitle tracks for arbitrary OTT playback titles. A private partner mechanism could exist, but this review did not establish access to one. [Retirement announcement as reported by TechCrunch](https://techcrunch.com/2014/11/16/netflix-api/)
- Netflix's published Terms describe restrictions around automated access, extraction, reverse engineering and inserting or manipulating code without explicit authorization. Browser site access and a viewer subscription do not establish the subtitle retrieval and overlay rights needed for this project. The terms applicable to a particular integration should be reviewed with Netflix before a live test or rollout. [Netflix Terms of Use](https://help.netflix.com/legal/termsofuse)

## Integration decision

Keep the provider boundary at content-scoped metadata discovery and cancelable loading of an explicitly selected track. For a live provider, first establish a supported interface and written authorization that covers the intended titles, regions, account eligibility, track metadata, retrieval, local display and retention. Confirm that the mechanism can expose both selected tracks independently of audio and clearly distinguishes regional variants, subtitles, CC, SDH and forced tracks. If a supported interface has narrower availability, surface that through the catalog.

The shipped extension uses the loopback simulator's packaged catalog and the responses from its own subtitle menu. The earlier observations about HTML media state, the visible subtitle DOM, and tick-based TTML came from a single playback session. These loopback assumptions describe production only.

## Loopback assumptions and what replaces them

| Boundary | Current behavior | Authorized build requirement |
| --- | --- | --- |
| Injection and assets | WXT content-script matches cover HTTP `localhost` and `127.0.0.1` on the two fixture pages. The manifest exposes packaged synthetic TTML to those origins. The preview server binds to localhost. | Keep fixture matches and asset access separate. Scope the live content-script match to the approved HTTPS player origin only. |
| Platform and content identity | The local player uses its selected video source as its key. The simulator shares Netflix-style video discovery but uses its `episode` query parameter and defaults to episode 1. The Netflix adapter recognizes `/watch/<id>` on `https://www.netflix.com`. | Validate SPA navigation, video selection, and the watch key against a sanctioned sample. The synthetic episode ID and player selectors have no live meaning. |
| Provider and receiver | The catalog and registration message handler are created only for the loopback simulator. DevTools sends to frame 0 of the inspected tab. The receiver checks the extension sender, the current content key and a document-local episode epoch. Registered TTML lives in that tab's overlay instance. | Instantiate a registered provider for the approved live player without the synthetic catalog. Retain per-tab routing, the sender check, the live content check and the epoch check. |
| Response identification | The injected local identifier requires an HTTP loopback fixture path under `/registered-subtitles/`, an exact origin match including the port, the active numeric episode, and language and caption type encoded in the filename. It rejects queries and fragments. | Supply a separate identifier from the approved response contract. Check the authorized subtitle response origin and resource constraints before reading a body. Use the verified relationship between the response and the active player. The live delivery origin may differ from the player origin. |
| Body and playback | The generic observer handles completed GETs with success or HTTP 304, readable plain or base64 bodies, and a bounded body size. Registration and rendering use the current tick-based TTML parser and light-DOM video clock. Fixture files are synthetic and player requests are initiated through its menu. | Verify methods, cache/body availability, TTML profile and language metadata with authorized samples. Keep normal viewer selection as the source of completed requests. Skip responses with unavailable bodies or ambiguous identity. |

## Synthetic TTML metadata evaluation

The metadata reader validates a TTML root and reads root `xml:lang` by its XML namespace. It reads candidate values in an explicitly supplied extension namespace from root attributes, attributes directly on TTML `head/metadata` containers, and direct child elements of those containers. Equivalent values across locations are accepted, and conflicts leave that field unresolved. The fixtures use the supplied publisher namespace with synthetic identifiers and cues. The Dutch fixture reproduces the reported [IMSC 1.1 Text](https://www.w3.org/TR/ttml-imsc1.1/) profile, media time base, 10,000,000 ticks per second and publisher attributes on head/metadata. The existing cue parser still handles timing. [W3C TTML2 metadata](https://www.w3.org/TR/ttml2/#metadata)

| Field | Candidate use | Validation still required |
| --- | --- | --- |
| `xml:lang` | Display and distinguish tags such as `es-419` and `es-ES`. | Confirm it agrees with the authorized player track label and handles absent or conflicting language data. |
| `movieID` | Possible title or episode association. | Establish whether it matches the watch key or needs a scoped mapping. |
| `packageID` | Possible packaging or revision identifier. | Establish scope and stability across regions, editions and playback sessions. |
| `textType` | Possible distinction between regular subtitles and closed captions. | Confirm the vocabulary and its mapping to regular, CC, SDH and forced. The synthetic tests map only a synthetic fixture value. |
| `uuid` | Possible track or resource discriminator. | Establish uniqueness and lifetime before using it for deduplication. |

The old registry key collapsed tracks with the same content, language and caption type. The registry now keeps independent entries for different verified source track IDs. If the identifier has no verified ID, the registry deduplicates identical XML in that group and retains distinct documents as numbered alternatives. A changed serialization can appear as a separate alternative. A given verified ID retains its first valid body for that episode. Candidate publisher IDs do not affect routing, identity, or permissions until their meaning and uniqueness have been verified. The selectors do not expose source IDs.

## Navigation, messaging and layout review

- The DevTools observer snapshots its navigation generation when a response completes, reads the inspected tab's context, and checks the context again after the body arrives. Delivery still targets frame 0 of the inspected tab. The receiving document checks the extension ID, the generated DevTools page URL, the live content key, and the current episode epoch before storing anything. The second check in DevTools is an early rejection; the receiving check closes the message-delivery race. [DevTools navigation and request events](https://developer.chrome.com/docs/extensions/reference/api/devtools/network) · [Chromium runtime message sender](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-MessageSender)
- Each participating document owns its provider. Document replacement and episode changes create a fresh epoch. Back-forward-cache suspension clears the registration scope and restore reinitializes it. The player lifecycle uses Chromium's Navigation API event when available and retains its URL polling fallback. A completion event alone cannot establish which episode originated an earlier request. An authorized identifier must independently verify response ownership, especially across reloads and rapid episode changes. [Navigation currententrychange](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/currententrychange_event)
- The overlay follows the selected video's bounds and moves into a fullscreen container when Chromium exposes one. Its caption layer passes pointer events through. Its panel remains interactive. [Caption height and styling](milestone-10.md) are adjustable relative to the video and the extension does not change native caption settings or hide player DOM. After registering both languages, turn native subtitles off through the player when supported. Forced captions can still display and overlap. Keep native caption overlap, player controls, and desktop container fullscreen in the acceptance check. Video-only fullscreen and Picture-in-Picture remain outside the overlay's rendering surface. [Fullscreen API guide](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide)

## Experimental Edge build

This independent experiment has no Netflix approval. Review the [Netflix Terms of Use](https://help.netflix.com/legal/termsofuse) applicable to your location before use. Sections 1.4 and 1.8 of the reviewed terms limit use to personal, noncommercial purposes and restrict reproduction, display, extraction, automated access, code insertion, interference with service elements and circumvention without explicit authorization. Violations can result in restricted or terminated access. A subscription, readable response or browser permission alone does not authorize this experiment. Obtain explicit authorization covering the titles, region, account, response observation, temporary processing and overlay display before live testing.

1. Run `npm run build:edge:netflix` from the project root. The separate WXT configuration writes `.output/netflix/edge-mv3`. Normal builds remain loopback-only.
2. In a dedicated Edge profile, open `edge://extensions`, enable Developer mode, choose **Load unpacked** and select that directory. After rebuilding, reload the extension and refresh the watch tab.
3. Load an authorized numeric `https://www.netflix.com/watch/<id>` directly. Refresh once if you arrived via Browse without a full page load. Open DevTools in that tab and keep it open. Expand **Bilingual subtitles** and check **Observe Netflix subtitles**. Each episode starts with observation off.
4. In the native player menu select one language, wait for its entry in the overlay, then select another. Choose the registered entries in **Track 1** and **Track 2**. Uncheck observation to stop new reads and retain the current tracks. Turn native subtitles off through the player if available to avoid overlap.
5. Seek to overlapping cues and check pause, seek and container fullscreen. Open another tab to check isolation. Changing episodes should clear both selections and reset observation. Reloading clears the in-memory registry. Closing DevTools stops new observation.

### Reading the rejection counters

Each rejection records the first failed check. The panel shows totals only. The DevTools observer never requests a body for a response rejected by the request, resource or initial context checks.

1. **Before policy checks**, the observer rejects unsupported methods, statuses outside 2xx and 304, then invalid URLs (including non-HTTP schemes or embedded credentials).
2. **During policy checks**, Netflix requires status 200, then checks the origin, presence of size and MIME metadata, size range, pathname and MIME type in order. The unsupported status counter includes both stages. For example, a 206 increments policy checks and unsupported status once each. No candidate is counted.
3. **After a candidate passes the context check**, readable TTML is checked for namespace and required fields, exact movieID equality, language validity and caption type. A present, unambiguous ID for another episode counts as a content identity mismatch. Malformed XML counts as a parsing failure. Unidentified tracks is a summary that includes these failures. Do not add it to the individual reasons.

#### Metadata identification

The former **Invalid metadata namespace or fields** counter combined the following conditions. Each candidate now reports only its first failure.

| Counter | Meaning |
| --- | --- |
| Disallowed DOCTYPE | The pre-parse guard found a DOCTYPE marker. |
| Missing root language | The root lacks a nonblank XML-namespaced lang attribute. A plain lang attribute or a language on a descendant does not qualify. |
| Invalid or undetermined language | The trimmed root language is `und` or cannot be canonicalized by Intl. |
| Conflicting publisher values | At least one of movieID, packageID, textType or uuid has multiple distinct, nonblank trimmed values in accepted locations. Identical repeats are allowed. |
| Missing publisher metadata | No recognized publisher field names were found in supported locations. |
| Publisher namespace mismatch | No usable movieID was found and a movieID or all recognized fields in supported locations use a different or absent namespace. |
| Unsupported movieID location | A movieID in the expected namespace occurs elsewhere in the TTML head, such as on a nested wrapper. It cannot establish identity. |
| Missing movieID | Other publisher fields exist without the required movieID, or a scoped movieID is blank. |

Publisher field names are case-sensitive. Prefix spelling is irrelevant. The namespace URI must match exactly. Accepted locations are attributes on the TTML root or direct head/metadata containers, and direct leaf elements of those containers. Diagnostic checks of other locations never supply values. Only movieID and the root language are required for identification. A present textType must map to a supported category. The four earlier aggregate rejections cannot be attributed to one of these causes retrospectively.

For the reported 73 completions, 2 policy checks and 0 candidates, 71 completions stopped before the Netflix identifier and 2 stopped within its resource checks. The previous build did not record the specific reasons. No caption type was evaluated in that run.

#### Interpreting pathname rejections

The supplied redacted subtitle sample uses the exact root pathname `/` with MIME type `text/xml`. The identifier accepts that combination after the usual origin, status and size checks. MIME parameters such as charset are ignored. No other root MIME type qualifies. TTML metadata and episode identity still have to match. The identifier also accepts a case-insensitive `.ttml` or `.dfxp` suffix or the exact case-sensitive path `/range/0-` followed by digits. A query string cannot supply a missing extension. A directory prefix, trailing slash or nonzero start fails the range rule.

In the 19-completion run, all four policy checks passed the origin, status, metadata presence and size checks. All four stopped before MIME validation. The same counts can result from unrelated media requests. The synthetic test paths document what the code accepts, but they cannot establish the live subtitle path format. The root-path rule was added after that run.

#### Caption type compatibility

The confirmed **Spanish (Latin America)** selection had no CC, SDH or forced marker and supplied `textType="SUBS"`. Its normalized value `subs` maps to regular subtitles alongside `subtitles`, `subtitle` and `regular`. Unknown explicit types still count as **Unrecognized caption type**.

The same selection supplied only `xml:lang="es"`. The overlay preserves that code, so the selector may display Spanish without the regional label shown in Netflix. The extension does not infer `es-419` or any other region from `es`. An explicit regional tag is preserved when supplied.

### Diagnostics and limits

After rebuilding, reload the unpacked experiment, close and reopen DevTools for the watch tab and refresh the page. Expand **Bilingual subtitles**, select **Tracks** and open **Observation diagnostics**. The DevTools page sends an aggregate status update to the inspected tab's top frame every second. The content script checks the extension ID, sender page and current episode before replying. Observation starts only after the switch is enabled and the reply arrives. Wait for **Connected / Listening / Enabled** before selecting a language. The overlay marks the connection disconnected after four seconds without an update. Background timer throttling can delay updates.

| Panel reading | Interpretation |
| --- | --- |
| Disconnected | No recent valid message from devtools.html. Check the loaded build, inspected tab and extension errors. This alone cannot distinguish startup failure from undelivered messages. |
| Connected / Idle / Off | The DevTools page reached this tab. No listener is requested. |
| Pending | The overlay has yet to receive confirmation for the new epoch. |
| Failed | Listener installation threw an error. Toggle off and on to retry. |
| Listening, zero completed requests | Listener installation returned successfully. No completion events have arrived for this observation session. |
| Completed requests, zero policy checks | No completed GET with eligible status and a valid URL reached the identifier. |
| Policy checks, zero candidates | No response passed the existing resource rules. A player selection may also use cached data. |
| Candidates, zero registrations | Check context rejections, unavailable bodies, unidentified tracks, parsing failures, declined registrations and observer errors. Invalid metadata XML also counts as unidentified. Duplicate registrations count as declined. |

Switching off immediately blocks new context and registration messages. The next update removes the listener. Switching on resets observation counters. Registered tracks stay in memory for the current episode. Reopening DevTools restarts its counters. Episode changes reset the panel and switch. The panel displays aggregate values only. The DevTools console is separate from the watch tab console.


Enable Verbose messages in the watch tab console and filter for `[Bilingual subtitles]`. Expect `overlay mounted`, `video discovered`, `observation enabled`, then `TTML parsed` and `track registered` for each eligible document. `duplicate track` means the same XML already exists for that language and type. `two tracks synchronized` requires simultaneous active cues. A parse failure can indicate unsupported timing. The parser expects a tick rate and tick-based cues.

For earlier failures, inspect the extension's devtools.html view from Edge's extension inspection tools when available. Look for `response matched`, then `registration accepted`. A match only indicates a candidate. `context rejected` can indicate disabled observation or navigation. `body unavailable` means no usable text was returned. `track unidentified` means the document failed metadata checks. A missing receiver can produce `observation failed`. Record only diagnostic labels. Never export HAR files, signed URLs, headers, credentials or subtitle text.

The experimental policy accepts completed HTTPS GET 200 responses from subdomains of `nflxvideo.net` with a reported size of 1 to 1,000,000 bytes. It accepts the root path only with `text/xml`, or a .ttml, .dfxp or /range/0-N path with an allowed TTML/XML MIME type. Plain text requires a named subtitle file. Generic binary and media responses are skipped before body access. No requests are issued or altered. The observer cannot distinguish a native selection from a player preload with identical metadata. Cached selections may generate no new response. There is no history scan or retry.

The required metadata namespace is `http://www.netflix.com/ns/ttml#metadata`. The earlier URI missing the /ns segment is rejected. The identifier requires a usable root xml:lang, no conflicting candidate fields and movieID equal to the active numeric watch key. Missing textType defaults to regular. Unknown types are rejected. Neither packageID nor uuid establishes identity. Incompatible delivery formats or identifiers can leave both selectors empty.
