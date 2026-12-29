# M18.4 · Session progress and completion

**Provisionally accepted by explicit owner confirmation.** [Owner checks](milestone-18.4-acceptance.md) remain deferred to V1. See the [roadmap](../README.md#quick-access-and-roadmap).

## Review flow

Previously the heading gave the current ordinal and the finish view showed presentations, remaining availability and next due information. Review.vue now labels the ordinal only while a card exists. A compact static progress bar and text report completed presentations against the selected maximum. The guarded choices of 10, 20 (default) and 50 make every step an exact whole percent. The cap counts repeats and makes no promise about queue size.

The existing count remains authoritative. The readwrite transaction resolves after IndexedDB completion. Only a current-generation rate acknowledgment adds the review UUID to a local Set, increments the chosen grade and advances count, synchronously before the queue read. Two senses with different IDs count separately. Reveals, interval changes, pending or uncertain writes and rejections add nothing. No additional persistence or analytics is involved.

The summary uses a definition list for exact totals. Each segment grows in proportion to its grade count from zero basis. Their sum is the presentation count. All four labels remain visible at zero and the decorative bar disappears when the total is zero. There is no correctness score.

## Boundaries and recovery

- The existing queue read runs after each save. At the limit, completion takes precedence even when eligibility also ends. Otherwise an empty result means caught up now within the selected scope. Future steps do not keep a session open.
- An empty or failed start returns to setup. A rating error retains the answer. A failed post-save read leaves the acknowledged totals and notice intact with no actionable old card. Reload queue retries only the read. A successful read decides whether to continue or finish.
- Exit session returns directly to the dashboard without a summary or confirmation. Dashboard return clears totals and refreshes readiness with unchanged settings. Restart appears only with an eligible head and uses the same busy-guarded start read. Availability is a snapshot and can change in another window.
- Start resets statistics when the read resolves, including when eligibility disappears. Failed starts, dashboard return and unmount also discard them. A pending transaction can still commit after exit. Generation checks prevent late responses and deferred focus from affecting replacement sessions. Reloading Options cannot restore a session.

## Presentation and preservation

The existing heading receives focus after completion. Review shortcuts still require an idle active card. Native navigation remains available. A named progressbar exposes bounds and current value alongside visible text without an extra live region. Shared tokens, wrapping grids and a motionless track support narrow layouts and reduced motion. Browser geometry, keyboard delivery, assistive output and real-profile durability await V1.

Only the existing controller needs the session lifecycle. No new service, scheduler, schema, storage, network, permission or dependency changes. The pinned ts-fsrs 5.4.2 configuration, scheduling steps, queue order, revision checks and inclusive 0–30,000 ms preview age remain in the unchanged services.

## Files

- entrypoints/options/Review.vue and tests/reviewUI.test.ts contain the implementation and synthetic regressions.
- README.md and docs/milestone-18.3.md and its acceptance checklist record roadmap and owner decisions.
- docs/milestone-18.4.md and docs/milestone-18.4-acceptance.md document this work.

## Offline verification

Clean master at 86c97f1 matched local origin/master. Vitest passed 292 then 297 cases in 30 files. Five new cases and eleven updated cases cover progress, recovery, summaries and navigation. Python discovery passed 12 and isolated Node verify.ts passed five both times, totaling 309 then 314. Both TypeScript checks, Chrome, Edge, experimental Edge Netflix and standalone preview builds and git diff --check passed. All three generated manifests matched the fresh baseline byte for byte. No browser or real-profile checks were run.
