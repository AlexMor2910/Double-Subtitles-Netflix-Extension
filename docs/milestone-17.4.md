# M17.4 · Quick access to Options

M16 remains accepted. The owner considered the existing UI sufficient and confirmed basic widget dragging. Earlier acceptance cases are independent. M17.3 vocabulary CSV export was skipped at the owner's request and remains unscheduled. M17.4 awaits [owner verification](milestone-17.4-acceptance.md).

## Entry points

Select the extension from the Extensions menu or pin it manually using the Chrome pin or Edge Show in toolbar control. The 320 CSS pixel action popup provides three native buttons. It needs no website access, video, subtitle session, dictionary or network. See the [user guide](user-guide.md). The gear in the floating extension toolbar opens Offline dictionaries. A fourth popup action would duplicate this default.

|Popup label|Initial fragment|
|---|---|
|Offline dictionaries|#dictionaries|
|Saved vocabulary|#vocabulary|
|Review|#review|

WXT discovers entrypoints/popup/index.html and registers the Manifest V3 action. The popup and Options share the local src/ui-tokens.css root values. Popup layout, original inline SVGs, focus outlines and interaction styles stay separate. The overlay keeps its own CSS. No remote fonts or icon dependencies.

## Navigation and state

The popup and worker use openSection. It resolves an exact identifier from optionsSections, obtains the registered /options.html path with runtime.getURL and appends only the matched constant. tabs.create opens a new tab. No caller provides a URL. The extension does not read the active tab or enumerate browsing history. The ordinary runtime.openOptionsPage mechanism does not provide a section argument.

Options reads the exact fragment once at startup. It does not decode or render arbitrary parameters. Missing, malformed or unknown values fall back to Offline dictionaries. Query parameters are ignored. Manual tab changes keep the existing in-memory navigation behavior. Reloading a direct link selects its original destination. To test invalid input, load a copy of the Options URL in a new tab with #unknown.

A tab URL cannot reliably identify the screen currently shown or whether a session is in progress. Navigating an existing page could destroy a mounted review or interrupt an installation. Each intentional launch therefore opens its own tab. Pending buttons block repeated submission. No existing page is closed, reloaded or redirected. The popup closes only after tab creation succeeds. A successful response means the browser accepted tab creation. It does not confirm page rendering.

## Widget boundary and security

The extension content script injects a callback into the closed shadow-root overlay. The standalone preview supplies none and omits the button. The callback ignores untrusted clicks. The only message is `{ "type": "options.open" }`. The worker requires that exact single own field and the existing overlay sender policy for the extension ID, a tab, frame zero and the build-specific fixture or numeric watch URL. Requests with a destination, arbitrary URL or extra fields are rejected. No page message bridge or general navigation command exists. A valid request always opens dictionaries. Unknown replies, runtime invalidation and failed launches produce a generic retry message without raw errors.

The gear stops pointer-down propagation. The toolbar's existing capture and drag implementation is unchanged. The popup dismissal handler for word lookup exempts gear clicks so an in-progress selection can remain visible. The shortcut never calls playback, settings or data mutation methods. The destination still performs normal initialization including existing dictionary recovery. Player behavior, focus and fullscreen can change when the browser switches tabs. No unsupported playback guarantee is made.

## Build and test record

Started on master at 02fb24e with uncommitted M17 through M17.2 changes. The fresh baseline was 238 Vitest, 12 Python and five isolated Node tests. Final npm test -- --maxWorkers=3 passed 265 tests in 30 files (43.13 seconds), plus 12 Python and five isolated tests. Total 282 passed, 27 added, zero failed or skipped. Coverage includes mocked popup and worker APIs, trusted activation boundary, malformed requests, direct Options selection, pending guards, failure recovery, standalone omission, lookup preservation and movement regressions. The extension and isolated TypeScript checks, npm ls --all and git diff --check passed.

Chrome loopback, Edge loopback, experimental Edge watch and standalone preview builds passed. For each extension target the only manifest difference from the initial output was action.default_popup = popup.html and action.default_title = Bilingual Subtitle Overlay. options_ui still declares options.html with open_in_tab true. Both loopback builds retain the same four local fixture patterns and local catalog exposure. The experiment retains only the www.netflix.com watch path. Permissions remain storage only, with no tabs, activeTab or added host permissions. Neither baseline nor final manifests declare custom icons. Names and versions are unchanged.

Static output checks found the popup and Options pages and their local scripts, module preloads and stylesheets in all three extension builds. Both stylesheets include the sky-blue accent. Vue namespace and error-reference strings are not external asset loads. No data migration, dependency change, export, review algorithm change or acquisition work. No browser or live testing was performed. Real popup rendering, trusted keyboard and pointer activation, tab creation, persistence and fullscreen remain owner checks.
