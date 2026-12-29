# M18.5 · Engineering acceptance and V1 contribution

**Owner confirmed M18.5 provisional acceptance and M18 provisional closure.** Date __________

## Engineering criteria

| Criterion | Status | Evidence |
| --- | --- | --- |
| Preserve prior work and acceptance records | Pass | Cleanly separated existing unstaged M18.4 work. Only its decision fields and README status changed for acceptance. |
| Trace all four stages, classify evidence and limitations | Pass | [Matrix and methodology](milestone-18.5.md) |
| Exercise Vue, real FSRS, synthetic transactions, competing writes, failures and limits | Pass | reviewLifecycle, review, reviewUI and optionsShell suites |
| Preserve pinned scheduling and state | Pass for equivalence | Historical source comparison and direct engine tests. Existing extreme interval limitation below. |
| Review an extreme schedule when proposals exceed the cap | Known limitation | Pre-M18 validation fails closed. No invalid write. Separate owner decision required for changes. |
| Verify synthetic preservation, migration and dictionary independence | Pass | Store comparisons, rollback and pack lifecycle tests |
| Complete four workload tiers | Pass | Diagnostic timings only, no performance threshold |
| Full offline suites, type checks, four builds, whitespace and manifest comparison | Pass | [Final results](milestone-18.5.md#engineering-results) |
| Prepare M19 without implementation | Pass | [Closure and handoff](milestone-18.md) |
| Browser, real-profile and assistive verification | Deferred | V1 after M21 |

No M18 regression identified. The extreme interval finding is an inherited scheduling limitation outside the authorized correction scope. Do not treat a passing preservation test as evidence that the extreme card can be reviewed.

## Consolidated manual work for V1

[M18.1](milestone-18.1-acceptance.md) retains all 17 owner passes. These are historical evidence, outside the deferred count. Source prefixes below refer to original Check labels in [2](milestone-18.2-acceptance.md), [3](milestone-18.3-acceptance.md) and [4](milestone-18.4-acceptance.md). Use the linked steps for details. The 17 pending, 20 deferred and 15 deferred rows total 52. They map to 18 consolidated checks plus one new performance check, 19 pending overall. No browser check was executed.

| ID | Owner action and expected result | Source labels | Status |
| --- | --- | --- | --- |
| V01 | Refresh and filter readiness, check empty and future states, guarded start and return from Saved vocabulary. | 2 Dashboard, 3 Setup, 4 Setup | Deferred |
| V02 | Try default 20, 10 and 50, including fewer cards and exact exhaustion. Limit wins ties and never inserts a card. | 2 Sessions, 4 Limit | Deferred |
| V03 | Inspect prominent original word, language, POS and question. Confirm no answer, selected form or ratings in recall, including assistive navigation. | 2 Appearance, Recall, Concealment, 3 Recall | Deferred |
| V04 | Compare grouped senses, sparse metadata, translations, Unicode, capitalization, source and attribution against saved snapshots, including previously replaced or unavailable packs. | 2 Senses, Sparse entries, Languages, Snapshot independence, 4 Recall | Deferred |
| V05 | Reveal once by click, native controls and scoped Space. Verify focus, no repeated reveal or write and concealed next prompt after commit. | 2 Reveal, Focus, Advancement, 3 Space | Deferred |
| V06 | Inspect four equal controls, colors, hints, descriptions and preview association with the scheduled time. Hard reads “I recalled it with difficulty.” | 2 Ratings, 3 Appearance, Descriptions, Intervals | Deferred |
| V07 | Try 1–4 and Num Lock keypad, modifiers, IME, arrows, editable fields, dialogs and native Tab, Shift+Tab, Space and Enter. | 3 Numeric keys, Keypad, Native controls, Modifiers | Deferred |
| V08 | Mix clicks and held digits during saving. Confirm pending feedback, one advancement and inactive shortcuts after tab change, exit and completion. | 3 Held keys, Mixed activation, Isolation, 4 Ratings | Deferred |
| V09 | Expire intervals, reject mouse and key submissions, refresh and require a new action. Check unchanged progress and focus. | 3 Expiry | Deferred |
| V10 | Compare counter, ordinal, percent and track from zero. Repeat a due learning step, confirm concealment, fresh intervals and separate advancement. | 2 Learning repeat, 3 Repeats, 4 Progress | Deferred |
| V11 | Inspect completion reason, selected scope, next due and restart availability. Compare distinct senses, repeats, exact counts and proportional bar. | 4 Exhaustion, Totals | Deferred |
| V12 | Return, check readiness and settings. Restart with fresh statistics. Exit early and while pending. Late results must not change replacement sessions. | 4 Navigation, Exit | Deferred |
| V13 | On synthetic records only, test two windows, stale revisions and removal. Reject without advancement and refresh eligibility. | 2 Concurrency, 4 Rejections | Deferred |
| V14 | With safe synthetic fault conditions, check failed writes, alert focus and retained answer. Recover after failed post-save read with no duplicate. | 3 Recovery, 4 Recovery | Deferred |
| V15 | Verify heading focus, button order, screen reader labels, progress, status and error announcements. No trapped focus or held-key restart. | 3 Focus, Screen reader, 4 Focus, Assistive technology | Deferred |
| V16 | Check long words, sources and meanings, zoom, narrow widths, rating columns, contrast, forced colors, visible focus and reduced motion. | 2 Long content, 3 Width and zoom, 4 Layout | Deferred |
| V17 | Verify reveal and unrated exit preserve snapshots, eligibility and prior progress. | 2 Preservation, 3 Preservation | Deferred |
| V18 | Reopen Options and restart the browser in the same profile. Committed FSRS and vocabulary survive, session statistics disappear. | 4 Preservation | Deferred |
| V19 | At owner-chosen population, assess readiness, filtering, start, preview, rating, advancement and completion responsiveness during ordinary use. | New in M18.5 | Deferred |

No minimum profile size. Avoid destructive scenarios on real records and keep words, IDs and rating histories out of reports. Leave unavailable scenarios pending.

V1 owner __________   Date __________   Browser and version __________   Outstanding issues __________   Outcome __________
