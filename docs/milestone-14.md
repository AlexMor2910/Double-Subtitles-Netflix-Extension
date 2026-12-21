# M14 · Local spaced repetition

**Accepted and completed by user decision.** See the 24 reported results below the linked checklist heading. [Quick start and all 54 checks](milestone-14-acceptance.md). M13 is accepted by user decision without inferring individual manual passes. The MVP retains 3,000 dictionary targets per language. No acquisition, dictionary regeneration or vocabulary selection changes. M15 stays removed and M16 covers release preparation only.

## Workflow

Extension options has separate Offline dictionaries, Saved vocabulary and Review views. Review reads only the user's saved snapshots. Select a language and 10, 20 (default) or 50 presentations. Recall the English meaning from the lemma, language and part of speech. Reveal answer shows definitions, available translations, grammar, encountered form, attribution and article. Only revealed cards offer ratings. Tab and Shift+Tab move between controls. Space or Enter activates focused buttons. Held-key repeats on buttons are suppressed. No global shortcuts or numeric handlers. Headings receive focus on advancement and reveal, status changes are announced and errors have alert text.

Again records failure to recall. Hard records a correct answer with substantial effort. Good records ordinary correct recall. Easy records immediate confident recall. The buttons use the library's Rating enum (1 through 4 in that order). No automatic ratings. Closing or exiting discards the in-memory session and any unsubmitted answer. A submitted transaction can finish after exit. Committed ratings survive. The summary counts committed presentations, indicates remaining eligibility and offers another session or a return to Review. It is never persisted.

## Scheduler selection

Pinned [ts-fsrs 5.4.2](https://www.npmjs.com/package/ts-fsrs/v/5.4.2), published 2026-09-01 by the [Open Spaced Repetition project](https://github.com/open-spaced-repetition/ts-fsrs), implements **FSRS-6.0**. The project is active. npm also offered 6.0.1 dated 2026-11-22, requiring Node 24 and a separate srs-kit package. The chosen 5.x release has no runtime dependencies, supports Node 20+ and ships a self-contained ES module. No assumption of indefinite 5.x support. Inspect future upgrades for state and parameter compatibility.

The published archive was checked before installation. MIT license, copyright 2026 Open Spaced Repetition. The notice and permission text are included in the Review screen. The project license is unchanged. The module uses local computation without network requests, runtime code downloads, dynamic code evaluation or a required service. It augments Date.prototype in its importing realm. Runtime scheduling is imported only in extension options. The worker shares the compact row initializer and version string. No content-script scheduling. Static MV3 inspection passed. Real-browser compatibility remains to be verified.

The app calls createEmptyCard and fsrs().repeat, using the library's built-in 21 weights, desired retention 0.90, short-term scheduling enabled, learning steps 1 and 10 minutes, relearning step 10 minutes, maximum 36,500 days and fuzz disabled. No training, manual intervals or retrievability promises. The library rounds long intervals to days and learning steps to minutes and enforces rating-specific ordering. Initial card state is New with no past observation. The scheduler supplies Learning, Review and Relearning transitions.

## Persistence and migration

The extension-owned personal-vocabulary database is now version 2. Entries, lexical schema 1, UUIDs, snapshots and the unique identity index are unchanged. The upgrade transaction creates reviews keyed by the same UUID and indexes queue on [bucket, at] and language on [language, bucket, at]. A cursor adds one compact unreviewed row per existing valid entry. Fresh installations create both stores. The cursor never rewrites vocabulary. Failed upgrades roll back together. A blocked upgrade asks for other pages to close, and connections close on version change and after each operation. Reload the upgraded extension using the same ID and profile. Old v1 clients cannot open a v2 database. No downgrade or reset is attempted.

New vocabulary and its review row are added in one transaction. Duplicates return the existing entry without changing review state. Removing a UUID deletes both records atomically after confirmation. A subsequent save receives a new UUID and starts fresh. Dictionary installation and cleanup still use a separate database. A removed pack is unnecessary for reviews. The existing single-word content messages and their validation are unchanged.

|Review field|Storage and lifecycle|
|---|---|
|id, language|Vocabulary UUID and language copied for index selection|
|schema, scheduler|1 and FSRS-6.0/ts-fsrs@5.4.2/defaults-v1|
|revision|0 for New, incremented for every committed rating|
|bucket, at|2 for New ordered by creation time, 0 for Learning/Relearning and 1 for Review ordered by due time|
|memory|Absent until the first rating. Contains state, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps, lapses and last_review|

For scheduled cards at is the scheduler's due timestamp. at and last_review use UTC epoch milliseconds. The adapter restores Date objects before scheduling. A New row has no fake due date or prior performance. Its empty card is instantiated for calculation without a write. Unsupported versions and invalid loaded state fail closed. Future versions should migrate explicitly in a versioned transaction, preserving UUIDs and state. Never reinterpret an unknown schedule as New.

## Eligibility, timing and concurrency

Each queue refresh uses indexed counts and at most three index heads, with one lexical snapshot read. Due means at less than or equal to the supplied current timestamp. Due learning and relearning share priority, then due reviews, then new entries. Earlier timestamps precede later ones within each group. Equal keys follow IndexedDB primary-key order (UUID). Filter by all, de, es or en. A session advances after each confirmed save by querying again. A short step can reappear when due, using another presentation. The cap counts rated presentations, including repeats, with no daily quota. Early exit leaves unrated cards eligible. Future cards never fill spare capacity. The earliest future due time is shown when nothing is eligible. Refresh, focus on the Review home screen, start and progression recalculate availability. There are no alarms or continuous timers.

Reveal or Refresh intervals captures a single review instant. Four previews are calculated without writing. At rating time a readwrite transaction checks vocabulary existence, current scheduler version, UUID-keyed revision, language, due eligibility and preview age. It recomputes the chosen branch deterministically at that same instant. Future-dated or older-than-30-second previews are rejected. Refresh intervals to continue. The committed due instant exactly matches the branch from the preview. The elapsed time remaining after a click may be up to 30 seconds shorter when checked, plus write latency. Display uses minutes, hours or days. The app compares absolute milliseconds, with local formatting only for display. The library uses UTC calendar-day differences for elapsed_days and fixed minutes or 24-hour days for due offsets. Timezone or daylight-saving changes affect display. System clock jumps affect eligibility on refresh. No independent trusted time source exists.

Only transaction completion advances a rating. Serialized transactions reject stale retries, concurrent losers and deleted entries. On a write failure the answer remains available. Reload queue after an uncertain result or stale revision. The same revision cannot commit twice. Changing navigation invalidates late UI responses. Storage or migration errors should be retried after closing other pages, checking available space and verifying the installed version. No automatic deletion or repair is performed. Sessions run in options independently of worker lifetime. Reopening reconstructs the queue.

## Data boundaries

Only current scheduler state is retained. No historical review logs, rating-event stream, sessions, mastery fields or analytics. No unsaved vocabulary, subtitle text beyond the explicitly saved word, viewing data, playback times, URLs from playback, credentials or signed requests. No accounts, synchronization, telemetry or external scheduling calls. Removing the extension or clearing local data can erase both stores.

## Non-browser measurements

Windows, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4. Reproduce with `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/review.bench.ts`. One v1 migration per size including opening and count. Other values are median milliseconds over seven iterations. Synthetic snapshots use three languages and one definition. The mixed review population uses equal groups of New, future Learning, due Review and due Learning. New includes saving a prepared vocabulary snapshot. Race includes two conflicting submissions with exactly one success. Due counts only scheduled groups. Queue includes counts and one lexical read. Bytes estimate UTF-8 JSON review rows only.

|Entries|Upgrade ms|New ms|Due ms|Queue ms|Preview ms|Rate ms|Race ms|Delete ms|Review bytes|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|100|29.66|0.480|0.607|2.216|0.099|0.873|1.213|0.946|28,551|
|1,000|163.79|0.388|3.362|10.374|0.065|2.537|2.819|3.555|285,501|
|5,000|990.58|0.475|21.828|55.016|0.084|16.086|17.932|27.758|1,427,501|

Simulation excludes real browser storage, index overhead, rendering and startup. The 5,000-entry migration and counts are the most important operations to check with actual data. No guarantee of device latency.

## Verification

Baseline 167 Vitest and 12 Python tests passed. Final 181 Vitest tests in 23 files and 12 Python tests passed. Fixed-time tests compare all branches with the library's next API through learning, long review, lapses and relearning. Coverage includes supported grades, expiration, early exclusion, clock rollback, migration and rollback, index preservation, concurrent writes, aborts, stale submissions, unsupported state, language priority, deletion, dictionary lifecycle, session limits, no-due state, late UI replies, repeat activation and retention of failed answers.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
git diff --check
Push-Location scripts/dictionaries
python -B -m unittest discover
Pop-Location
```

TypeScript, four builds and whitespace checks passed. Git emitted line-ending warnings. Chrome and Edge remain loopback-only, experimental Edge matches only Netflix watch pages. All three retain storage only with no host_permissions. Static checks found no new network path, raw pack, synthetic study records or fake IndexedDB in the production extensions. Preview retains synthetic words and lacks the personal database. Chrome output increased from 237,237 to 271,026 bytes including UI, notice and storage changes. An isolated minified Rolldown export bundle of createEmptyCard, fsrs, State and Rating measured 20,966 bytes (6,629 gzip). This is an estimate of the dependency contribution.

Manual installation, migration against a real profile, storage after restart, actual tab conflicts, accessible navigation, layout and playback remain pending user verification.
