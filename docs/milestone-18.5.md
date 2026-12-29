# M18.5 · Milestone-wide automated regression verification

**Provisionally accepted by explicit owner confirmation.** [Acceptance and V1 crosswalk](milestone-18.5-acceptance.md) · [M18 summary and handoff](milestone-18.md)

## Baseline and method

On master, HEAD and local origin/master were 86c97f1. Prior unstaged README, both 18.3 documents, Review.vue and reviewUI.test.ts and two untracked 18.4 documents were retained. The fresh baseline below preceded edits. No fetch, profile access, pack preparation, browser or dependency installation. M18.4 acceptance was recorded explicitly. This work verifies the existing experience without production changes.

The supplied requirements, [dashboard](milestone-18.1.md), [recall](milestone-18.2.md), [ratings](milestone-18.3.md), [progress](milestone-18.4.md), their checklists and the checkout define the audit. Standalone original 18.1–18.3 prompts were unavailable. M14 defines the persistence contract, M16 the security baseline and M17 the separate dictionary lifecycle and Options styling.

## Requirements traceability

IDs start with the originating M18 submilestone. R = entrypoints/options/Review.vue, F = ReviewFlashcard.vue, O = Options.vue, Q = src/services/review.ts, DB = vocabularyStore.ts. Existing test references are filenames under tests with .test extension and identifying scenario. U = reviewUI, S = review, OTest = optionsShell, P = vocabularyPacks. New evidence is exclusively reviewLifecycle.test.ts. A = automated, I = inspected, H = prior owner acceptance, B = build/manifest. V numbers refer to pending manual checks in the crosswalk. H applies to the original dashboard checks only. DOM tests exercise jsdom. No A classification establishes browser delivery, layout or physical durability.

| ID | Requirement | Implementation | Existing evidence | New evidence | Status and limits |
| --- | --- | --- | --- | --- | --- |
| 1.01 | Named dashboard, loading, readiness and navigation to saved entries | O, R setup | OTest named sections and empty navigation, U unavailable statistics | Mixed dashboard | A/H, V01 |
| 1.02 | Exclusive due review, eligible learning/relearning, fresh and due totals at equality | Q queue indexed counts | S inclusive boundaries and priority | Mixed schedules at exact due | A/H, V01 |
| 1.03 | Language filter, focus refresh and late results | R home, refresh, load token | U rapid changes, late language | Mixed return | A/H, V01 |
| 1.04 | Default 20, only 10/20/50, retain settings | R limits and start | U unsupported value and retry, OTest selection | Three cap cases | A/H, V02 |
| 1.05 | No vocabulary, empty selection, future only, errors and retry | R setup branches | U deletion/rescheduling, late language and unavailable reads | Restart after competing write | A/H, V01 |
| 1.06 | Recheck start, guard doubles and ignore stale reads | R start/load | U starts once, S changes between reads | Delayed start | A/H, V01 |
| 1.07 | Read-only readiness on initialized database | Q queue, DB readonly | S inclusive counts and unchanged stores | Mixed before/after | A/I, first open can migrate, V17 |
| 2.01 | Prominent lemma, original case, language and part of speech | F header, scoped CSS | U recall DOM | Ähre and language fixtures | A/I, geometry V03 |
| 2.02 | No answers before explicit reveal, duplicate guard | F v-if, R reveal | U concealment, keyboard routes | Each mixed prompt | A, V03/V05 |
| 2.03 | Definitions, grouped senses, supplied translations, optional metadata and attribution | F list/footer | U senses, attribution and absent metadata | Two senses, Español, absent analyses | A, V04 |
| 2.04 | Unicode, text-only rendering, snapshot independence | F interpolation, DB entries | U hostile markup, vocabulary NFC, P replacement/removal | Mixed without installed pack | A/I, V04 |
| 2.05 | Reveal and refresh without saving, recover calculation errors with correct timestamp | R reveal, Q preview | U failed preview/refresh, S untouched memory | Mixed snapshots | A, V05/V09 |
| 2.06 | New concealed state for repeats and different same-lemma senses, focus | F post-watch, R load | U repeat and same prompt, OTest Space | Mixed, cap and navigation | A, V05/V10 |
| 3.01 | Four grades, exact descriptions, intervals and shortcut hints | R descriptions, ratings, Q grades | OTest pairs, U routes each digit, S engine comparison | Mixed rendered Easy and real commit | A, V06 |
| 3.02 | Semantic colors, visible focus, responsive control columns | R data-rating, options.css, ui-tokens.css | CSS inspection only | — | I, V06/V16 |
| 3.03 | Space and digits 1–4, keypad with matching key | R handleKey | U routes including Numpad4, OTest Space | — | A/I, hardware V07 |
| 3.04 | Ignore modifiers, repeat, IME, canceled, editable, controls and dialogs | R handleKey | U modified/composing/modal and button repeat | — | A/I, native behavior V07/V08 |
| 3.05 | Review-only listener and lifecycle | O v-if, R section and focus cleanup | OTest tab switches, U exit and completion | Delayed start unmount | A/I, V08 |
| 3.06 | Shared synchronous busy guard, mixed input, old controls, pending answer and disabled state | R submit | U routes, detached controls and waits for commit | Mixed competing clicks | A, V08 |
| 3.07 | Validate age below/at/above 30000 ms and negative age, stale and premature rejection | Q rate, preview | S 500 ms submits, exact boundary, interruption and race | Competing writes | A, V09/V13 |
| 3.08 | Manual refresh, failed refresh retains timestamp, no automatic retry, focus | R reveal, submit | U failed refresh and keyboard expiry | Mixed refresh | A, V09/V15 |
| 4.01 | Ordinal separate from completed count, bounded percentage and progressbar values | R count, percent, atLimit | U expectProgress, expiry, failure, pending and tie | All three limits | A/I, V10 |
| 4.02 | Distinct UUIDs, repeats, identical prompts, four counts and sum | R reviewed and ratings | U expectSummary, returning prompts | Mixed and real repeats | A, V10/V11 |
| 4.03 | Proportional segments, zeros, omit empty graphic | R track and distribution | U rejection and mixed totals | Concurrent rejection | A/I, geometry V11 |
| 4.04 | Limit, exhaustion, tie precedence, future exclusion, scoped reasons | R done, Q queue | U simultaneous, restart and filtered exhaustion | Mixed, caps | A, V02/V11 |
| 4.05 | Exit, start failure and rating failure distinct from completion | R home/load/submit | U exits, startup retries, uncertain write | Concurrent deletion and rating | A, V12/V13 |
| 4.06 | Post-commit read failure and queue-only retry | R submit/load | U acknowledged read failure | Real commit, injected read error, reopened stores | A, browser failure V14 |
| 4.07 | Dashboard refresh, guarded restart, eligibility and statistics reset | R home/start/resetSession | U fresh restart and retained filter | Mixed and competing final rating | A, V12 |
| 4.08 | Isolation on unmount and late success/failure including pending persistence and focus | R generation, nextTick | U late commit and late failure | Delayed start and reload | A/I, V12/V15 |
| 4.09 | Completion heading focus and inactive shortcuts | R heading and phase guard | U digit routes and held key | — | A, V08/V15 |
| 4.10 | No analytics, schema additions or extra rating writes | R local state, DB, Q | S unchanged stores, source diff | Whole-store and revision comparisons | A/I, V17/V18 |
| All | Registration, permissions, packaging and identity | WXT configs, background | release-inputs, personal-security | Three fresh byte comparisons | B/I, no runtime claim |

### Coverage boundaries

No installed Vitest coverage provider or configured coverage script. Line, function and branch percentages are unavailable. Requirements evidence above combines service unit checks, mocked component races, real service integration and static inspection. The jsdom suite does not synthesize screen reader output. No independent historical browser run was made.

## Scheduling and integrity

The existing suite already covers transition states through direct engine comparisons, due boundaries, language filters, race serialization, interrupted puts, atomic deletion and v1 upgrade rollback. Its UI fixtures mock service calls. The gap was demonstrating these layers working together and preserving a real synthetic commit across a later read failure.

New tests mount the actual Vue controller and flashcard in jsdom with an isolated IDBFactory per case. They observe service promises rather than sleep. The mixed case seeds five German identities sharing a lemma plus Spanish and English entries, selects German and 10, checks two due learning/relearning heads in UUID order, mature review then new, excludes future work, checks concealment and definitions, double clicks, actual intervals, summary and dashboard refresh. Both stores are compared after read-only steps and after returning, including unchanged unrelated rows. Three cap cases advance the clock to one minute for a real repeat, leaving one eligible item. A separate transaction consumes that item before restart. Existing tie and shorter-queue tests supply the complementary boundaries.

Two competing-connection scenarios change or delete the displayed record before submission and compare both stores after rejection. An injected queue rejection follows real persistence and reload checks the exact saved row and single invocation. Delayed initialization and post-save reads test unmount and replacement-session focus respectively. Synthetic rollback and connection reopening do not establish browser crash durability.

A local comparison with 083e540 (M17) found the first 76 lines of review.ts through rate identical, including scheduler construction, validation, preview and interval formatting. The only service diff adds readiness fields and the empty-vocabulary check. reviewState, storage, package and lockfile were unchanged. This establishes source equivalence, not an independently executed historical build. The pinned engine was separately exercised with six Easy submissions exactly at due times from 2026-06-02 UTC. Observed scheduled days were 8, 66, 397, 1875, 7265 and 23933. Each committed due timestamp matched the engine. Existing S tests compare all four previews through learning, review, lapse and relearning.

**Inherited maximum-interval limitation.** At the next due time the pinned engine yields 0, 36500, 36501 and 36502 scheduled days. Its grade ordering applies minimum separation after capping (ts-fsrs dist/index.mjs). The unchanged validator requires every proposal to be at most 36500. Generating all four choices fails, including for an otherwise valid grade. A new characterization test verifies rejection and preservation of the last valid record. This is a functional limitation for extreme schedules, not a new M18 change. No invalid row was written. Any change to this protected behavior needs separate owner authorization.

## Accessibility, security and dependencies

The heading hierarchy, native buttons, labels, select, radio legend, visible hints, aria-keyshortcuts, status/alert regions and named progressbar were inspected. Tab is not intercepted. Heading focus uses the current generation and conditional rendering. The stylesheet includes focus-visible outlines, wrapping, responsive rating grids and reduced-motion overrides. Actual accessibility, contrast, zoom and geometry remain open. No WCAG determination.

Compared with M17, production changes are confined to Options, Review, ReviewFlashcard, options.css and readiness fields in queue. No change to background dispatch, overlaySender, allowedVocabulary or allowed guards, extension identity configuration, schemas, migrations, dictionary format, dependencies or lockfile. Review uses escaped Vue interpolation, no HTML injection, remote assets, messaging, telemetry, key or vocabulary logging, session storage or additional write path. The only window listener here refreshes dashboard focus and is removed on unmount. Keyboard handling is scoped to the section. Manifest comparisons cover even absent keys. No online dependency audit or vulnerability assurance.

## Synthetic scalability

Run from the repository root in PowerShell with `.\node_modules\.bin\vitest.cmd bench --run --reporter=verbose scripts/review.bench.ts -t 'mixed review sessions'`. This selects the new workload in scripts/review.bench.ts. The original M14 migration, save, race and removal benchmark remains available separately and was excluded by the name filter. The original workload was also run separately. No historical comparison or performance threshold.

Windows x64 10.0.26300, Node 24.5.0, Vitest 5.1.2, fake-indexeddb 6.2.4, ts-fsrs 5.4.2. Each tier uses a fresh in-memory IDBFactory released on replacement or teardown. One synthetic definition per entry, fixed UUIDs and creation order. Zero-based row modulo 3 selects German, Spanish and English in order (DE/ES/EN counts are 34/33/33, 334/333/333, 1667/1667/1666 and 3334/3333/3333). Modulo 5 assigns equal fifths to new, due learning, due relearning, due review and future review. The service clock is fixed at 2026-06-02 UTC. Easy moves each selected row into the future. No user or subtitle data.

Each tier and limit has one untimed warm-up session then three measured sessions. Original affected rows are restored between runs outside timing. Fixture creation and verification are excluded. performance.now measures elapsed milliseconds. Each run begins with a separate German queue call (de), then an all-language call (all) within session timing. Each queue call includes readiness counts, initial selection and snapshot retrieval through the production service. There is no separate dashboard aggregation API. Session totals include first queue, previews, validated persistence including recalculation of the chosen preview, commit, all queue reloads including the final read and small harness checks. They exclude Vue rendering, thinking and human input. Single-operation samples are pooled across limits. Median averages the middle pair for even samples. Nearest-rank p95 is given only for 240 observations. The three-decimal timer output is for reproduction, not a claim of accuracy.

| Rows | Operation | n | Min ms | Median ms | p95 ms | Max ms |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 100 | de | 9 | 1.038 | 1.750 | — | 2.352 |
| 100 | all | 9 | 1.211 | 2.211 | — | 3.520 |
| 100 | preview | 240 | 0.092 | 0.199 | 0.365 | 1.020 |
| 100 | rate | 240 | 0.547 | 1.113 | 2.062 | 4.633 |
| 100 | reload | 240 | 1.141 | 2.081 | 3.771 | 6.453 |
| 100 | session10 | 3 | 34.393 | 41.202 | — | 42.856 |
| 100 | session20 | 3 | 51.783 | 68.686 | — | 72.091 |
| 100 | session50 | 3 | 151.668 | 152.278 | — | 247.440 |
| 1000 | de | 9 | 5.243 | 6.781 | — | 11.249 |
| 1000 | all | 9 | 12.124 | 14.219 | — | 22.046 |
| 1000 | preview | 240 | 0.206 | 0.303 | 0.536 | 2.383 |
| 1000 | rate | 240 | 4.520 | 5.198 | 7.723 | 14.825 |
| 1000 | reload | 240 | 10.738 | 13.369 | 17.978 | 27.397 |
| 1000 | session10 | 3 | 217.095 | 259.003 | — | 270.476 |
| 1000 | session20 | 3 | 383.516 | 397.675 | — | 444.838 |
| 1000 | session50 | 3 | 962.277 | 985.250 | — | 1032.055 |
| 5000 | de | 9 | 19.032 | 19.380 | — | 21.215 |
| 5000 | all | 9 | 54.066 | 54.526 | — | 58.808 |
| 5000 | preview | 240 | 0.132 | 0.261 | 0.326 | 2.496 |
| 5000 | rate | 240 | 12.964 | 21.711 | 24.810 | 29.861 |
| 5000 | reload | 240 | 28.606 | 55.797 | 59.361 | 70.454 |
| 5000 | session10 | 3 | 843.172 | 848.959 | — | 854.327 |
| 5000 | session20 | 3 | 1430.592 | 1621.653 | — | 1706.923 |
| 5000 | session50 | 3 | 3948.554 | 3959.302 | — | 3963.953 |
| 10000 | de | 9 | 12.454 | 39.167 | — | 57.962 |
| 10000 | all | 9 | 26.090 | 107.910 | — | 146.569 |
| 10000 | preview | 240 | 0.050 | 0.238 | 0.341 | 1.009 |
| 10000 | rate | 240 | 9.950 | 43.388 | 56.070 | 132.011 |
| 10000 | reload | 240 | 20.368 | 105.165 | 131.078 | 234.553 |
| 10000 | session10 | 3 | 924.758 | 1273.010 | — | 1531.879 |
| 10000 | session20 | 3 | 3216.395 | 3309.987 | — | 3443.527 |
| 10000 | session50 | 3 | 1928.566 | 4681.212 | — | 7036.084 |

The preview median stayed below 0.4 ms. Queue counts and writes became much more expensive with size. At 10,000 rows median reload was about 105 ms versus 43 ms for a validated write. Filtered reads typically cost less. The 50-presentation range at the largest tier was roughly 1.9–7.0 seconds. Investigate index counts, transaction costs and variability in real browsers before considering optimization. Timings include Node scheduling and emulated indexes. Machine contention, garbage collection and small session samples limit inference. No memory profiling or browser performance claim. Synthetic sizes set no V1 population requirement.

### Original M14 workload

The same bench command with `-t 'isolated scheduler measurements'` completed independently. One migration observation per size and seven-trial medians in ms for remaining operations, with review JSON bytes separately labeled. The original workload uses equal quarters of new, future learning, due review and due learning. Its distribution, setup and machine load differ. Do not interpret these as before/after deltas.

```text
review 100 migration 69.00 bytes 28551 new=1.044 due=2.031 queue=4.792 preview=0.392 rate=2.728 race=4.423 remove=2.012
review 1000 migration 349.63 bytes 285501 new=0.829 due=7.973 queue=23.287 preview=0.306 rate=5.972 race=6.603 remove=6.930
review 5000 migration 1777.02 bytes 1427501 new=1.014 due=38.711 queue=107.140 preview=0.311 rate=27.761 race=28.260 remove=38.169
```

## Engineering results

| Check | Before | Final |
| --- | --- | --- |
| npm.cmd test | 297 in 30 files | 307 in 31 files |
| Python unittest discovery | 12 | 12 |
| Isolated Node verify.ts | 5 | 5 |
| Total passing cases | 314 | 324 |
| npm.cmd run typecheck and dictionary tsc | Both passed | Both passed |
| build, build:edge, build:edge:netflix, build:preview | Four passed | Four passed |
| git diff --check | Passed | Passed |

From scripts/dictionaries run `python -B -m unittest discover`, `node --test verify.ts` and `../../node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --strict --skipLibCheck --target es2022 --module nodenext --allowImportingTsExtensions --types node lookup.ts verify.ts bench.ts query.ts`. Use npm.cmd run from the root for each named build. Compare Base64 of the raw manifest.json bytes under .output/chrome-mv3, .output/edge-mv3 and .output/netflix/edge-mv3 before and after. All three were identical including permissions, host access, content scripts, identity settings, metadata, Options, popup and commands.

No existing case was edited. Ten new cases include the inherited cap characterization. The first development run checked the alert before rejection settled. Awaiting the actual rejected queue promise fixed the test. After three successful focused runs, the 50-card case took 5158 ms under full parallel load and exceeded the 5000 ms runner default. Only the new parameterized cap cases received a 30 second runner allowance. The full rerun passed. No product behavior or assertions changed to accommodate timing.

Files changed for M18.5 are README.md, both M18.4 documents and scripts/review.bench.ts. Added tests/reviewLifecycle.test.ts, docs/milestone-18.5.md, docs/milestone-18.5-acceptance.md and docs/milestone-18.md. No changes to earlier unstaged implementation files.

Focused command `npm.cmd test -- tests/review.test.ts tests/reviewUI.test.ts tests/reviewLifecycle.test.ts tests/optionsShell.test.js` passed 64 cases in four files on each of four runs, three before the timeout adjustment and one afterwards. Repetitions and both benchmark workloads are excluded from the totals. This gives limited stability evidence only.
