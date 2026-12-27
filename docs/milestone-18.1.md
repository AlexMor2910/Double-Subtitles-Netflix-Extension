# M18.1 · Review dashboard and session configuration

**Achieved by [owner acceptance](milestone-18.1-acceptance.md).** Scope ends when recall begins. M17.3 remains skipped.

## Preparing a session

Previously Review offered two selects, Refresh, new and combined due totals and a start button. It entered the session phase before the start read completed. An empty result could lead directly to completion.

Review vocabulary now groups readiness, configuration and Start review in one Options card. The shared M17.2 styles supply the palette, controls, statistics, focus and reduced motion. Scoped rules handle layout and radio selection. Native language selection defaults to All languages with German, Spanish and English available. The limit is a radio group with 10, 20 (default) and 50. The previous select constrained options in markup. Start now also checks the allowed values. Limits count committed presentations, including repeats. Configuration stays in component memory.

## One source of eligibility

The existing readonly queue transaction exposes the three counts it already computes on the queue or language index. Each review row belongs to one bucket.

| Display | Indexed rows |
| --- | --- |
| Due for review | Bucket 1, Review with at <= query time in milliseconds |
| Learning | Bucket 0, Learning or Relearning with at <= query time |
| New words | Bucket 2, unrated and without memory. Creation time orders these words without delaying eligibility. |

The existing due total remains the sum of buckets 0 and 1. Priority remains 0, 1, 2 with timestamp then primary key ordering. Counts precede the session cap. A missing queue head across all three buckets triggers a vocabulary count in the same transaction to distinguish an empty collection from an empty filter. This relies on the existing atomic entry/review pairing. Future-only selections show the earliest scheduled time locally. Failed reads show an alert and Retry, with counts withheld.

Mount, language change, idle dashboard window focus, Refresh and return from review query current storage. Generation checks discard late results. Start locks controls and repeats the query before entering recall. Missing eligibility returns to setup. Failure retains both choices and Retry refreshes availability. No frozen queue, polling or live cross-window updates. Changes after a read can leave the display stale until another query. Rating still validates the current revision and eligibility transactionally.

## Preservation

No changes to FSRS-6, pinned ts-fsrs 5.4.2, 90% retention, 21 default weights, 1 and 10 minute learning steps, 10 minute relearning, 36,500 day maximum, disabled fuzz or absence of personalization. Preview calculations, 30 second validity and commit logic are unchanged. No new writes, messages, dependencies, permissions, migrations, logging or network access. Existing database opening and legacy upgrade behavior remains in place.

## Files

- entrypoints/options/Review.vue implements setup and guarded start. Options.vue handles the Saved vocabulary event through the existing page selection.
- src/services/review.ts exposes indexed results.
- tests/review.test.ts, tests/reviewUI.test.ts and tests/optionsShell.test.js cover storage, setup and navigation.
- docs/milestone-18.1.md and docs/milestone-18.1-acceptance.md record implementation and completed owner checks.

## Offline verification

Clean master at 756c14a matched origin/master. Before and after, npm test -- --maxWorkers=3 passed 266 then 275 tests in 30 files. Python discovery passed 12 and isolated Node verify.ts passed five on each run. Totals rose from 283 to 292. Nine additional cases comprise two service, six Review UI and one Options shell case. Existing heading and limit assertions and queue fixtures were adapted. The focused three-file run passed 32 tests.

Both runs passed extension and isolated dictionary TypeScript checks, Chrome, Edge, experimental Edge Netflix and standalone preview builds and git diff --check. SHA-256 matched baseline for each of the three generated extension manifests. The owner subsequently confirmed all 17 manual checks passed.
