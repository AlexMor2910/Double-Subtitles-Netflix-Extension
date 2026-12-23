# M17.2 · Shared Options design

M16 remains accepted. M17, M17.1 and M17.2 await owner acceptance. The owner was satisfied with the M17.1 dictionary improvements and confirmed basic widget dragging. The remaining request was to carry the visual language into all three tabs with a sky-blue accent.

## Presentation architecture

Before this change, Dictionaries defined its own design variables, the shell used inline and scoped styles and the other two tabs maintained separate control styles. The Options entrypoint now imports options.css once. Its light palette, typography, spacing, radii, button depth, focus and motion rules are local to the Options page. Shared selectors cover navigation, headings, articles, filters, statistic tiles, badges, details, feedback and button variants. Component styles keep only page-specific layout or meaning. There is no additional framework, remote asset or new theme. Native confirmation dialogs keep the system appearance.

- **Offline dictionaries** retains the three code tiles, two primary figures, secondary metadata, real import feedback, confirmation prompts and shared attribution. No technical metadata returned to cards.
- **Saved vocabulary** uses the same filter panel and card treatment, with prominent headwords, secondary badges, wrapping definitions, translation markers, disclosures and clearly marked removal. Existing search, sorting, 50-entry pagination, storage and confirmation behavior continue.
- **Review** uses shared setup controls, tiles for the existing new and due counts, recall and answer cards and completion feedback. Ratings retain names, descriptions and computed intervals. Again uses red, Hard amber, Good green and Easy blue. The existing session heading continues to show progress. Scheduling, limits, queue logic and persistence are unchanged.

No M17.2 edits to widget CSS, movement, settings, captions, lookup, pack handling, permissions or storage. Overlay files in the combined working tree belong to earlier work. All dictionary and saved text continues through Vue interpolation.

## Palette and accessibility

|Use|Colors|Calculated ratio|
|---|---|---|
|Page text|#1E293B on #F8FAFC|13.98:1|
|Primary action|#082F49 on #38BDF8|6.48:1|
|Primary hover|#082F49 on #0EA5E9|5.01:1|
|Selection and Easy|#0369A1 on #E0F2FE|5.17:1|
|Focus on white cards|#0369A1 on #FFFFFF|5.93:1|
|Secondary text on tiles|#475569 on #F1F5F9|6.92:1|
|Disabled text|#475569 on #E2E8F0|6.15:1|
|Success and Good|#166534 on #F0FDF4|6.81:1|
|Error and Again|#B91C1C on #FEF2F2|5.91:1|
|Hard|#92400E on #FFF7ED|6.68:1|
|Control border on white|#64748B on #FFFFFF|4.76:1|
|Blue edge on page|#0284C7 on #F8FAFC|3.91:1|
|Progress against track|#0284C7 on #E2E8F0|3.32:1|

These are static relative luminance calculations for solid colors. The suggested #0C4A6E measured 4.42:1 on the primary fill, so the button uses a darker navy. Sky blue also marks selection with an inset stripe. The stronger blue edge maintains control contrast. Current-page semantics, keyboard focus, reduced motion and forced-color selection styles complement text labels. Filters and navigation stack at 38rem. Rating choices use four, two or one column as space decreases. Long text wraps without fixed card heights.

## Verification

Started on master at 02fb24e with M17 and M17.1 in the working tree. Fresh baseline passed 234 extension tests, 12 Python tests and five isolated Node tests. Final npm test -- --maxWorkers=3 passed 238 tests across 29 files in 90.58 seconds. The dictionary suites passed again for a combined 255 tests with no failures or skips. Four new jsdom cases cover current-page navigation, saved-word filtering and pagination, busy states, and session selection with rating descriptions and interval previews. The focused five-file run passed 56 tests including movement regressions.

Both TypeScript checks, Chrome, Edge, Edge Netflix and preview builds, npm ls --all and git diff --check passed.

See the [20 pending owner checks](milestone-17.2-acceptance.md) for layout, visual quality, keyboard focus, contrast and browser behavior. Static checks cannot establish rendered accessibility or fullscreen compatibility. The separate FSRS interaction redesign remains deferred.
