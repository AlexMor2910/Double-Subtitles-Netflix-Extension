# M19.6 · Owner decisions and consolidated V1 checklist

**M19.6 provisionally accepted and M19 provisionally closed by the owner.** [Verification report](milestone-19.6.md). The owner provisionally accepted M19.5 and explicitly chose A during reconciliation. No V1 results have been supplied.

## Execution rules

Only the owner runs V1 after M21 and before M22 or M23. All rows below are **deferred**, including any checks that cannot be safely reproduced. Preserve the 17 actual [M18.1 owner passes](milestone-18.1-acceptance.md) outside this count. Resolve TD-01 separately with authorization before V1 closure. Never infer successful scheduling of every valid stored interval.

1. Start with disposable offline profiles, synthetic multilingual data, paired schedules in every state, two windows, a separate empty profile and old-version test copies. Use only disposable synthetic profiles for destructive actions, fault injection, corruption, interruption, downgrade attempts or recreation. Never deliberately damage or delete owner data.
2. Before upgrading a populated profile, retain independently usable backups where available. Close older contexts. No reset or downgrade. Use real profiles for ordinary non-destructive observation only by default. Any real replacement needs a separate explicit owner decision and an independently saved, reopened, verified current safety backup first. Stop on uncertainty and inspect current data. Do not automatically retry.
3. For each ID keep private notes with build, browser/version, profile class, preconditions, observed result vs expected, anomalies and retry outcome. Record only redacted evidence indicated below. Never share records, files, paths, digests or IDs. No profile-size or timing threshold. Record a result only after owner observation.

## M18 retained one to one

Use the original steps in [M18.5](milestone-18.5-acceptance.md#consolidated-manual-work-for-v1). Prefixes 2, 3 and 4 refer to [18.2](milestone-18.2-acceptance.md), [18.3](milestone-18.3-acceptance.md) and [18.4](milestone-18.4-acceptance.md). Their 52 source checks remain traceable through V01–V18, with V19 added by M18.5. Use fresh and due synthetic cards and disposable sessions for boundary and failure checks. Capture control state, focus, counts, eligibility and preservation before and after as applicable.

| Original and retained ID | Action and expectation | Earlier source labels | Status |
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

## M19 owner workflows

Each row includes its own preconditions, steps, expected outcomes and evidence in addition to the common rules. The source column maps consolidated IDs back to every contributing check. Retain the detailed scenarios at the linked originals in the reverse index.

| ID | Setup, action and expected result | Redacted evidence | Sources | Status |
| --- | --- | --- | --- | --- |
| C01 | On isolated fresh, empty and populated v1/v2 copies test v3 upgrade, blocked old pages, close/reload/retry and older v2 refusal. Compare paired rows, indexes, filters, schedules and valid legacy seeding. Observe normal populated upgrade only after precautions above. No data reset. | Versions, blocked/retry and preservation | R10 U12 | Deferred |
| C02 | In Chrome and Edge open #backup, legacy and invalid fragments, popup and floating gear. Confirm fourth position, default and original destinations. Test keyboard-only navigation, focus, zoom, narrow widths, long names, forced colors and reduced motion. | Routes, wrapping and focus sequence | B07 U01 R09 | Deferred |
| C03 | With assistive technology follow loading, refresh, stages, file summaries, conflict counts, warnings, cancellations, separate confirmations and results. Check readable plaintext and authenticity notices, labels, disabled states, progress, error focus, stale selection handling and no automatic destructive focus. | Announcements and keyboard order | B07 I05 R09 U02 | Deferred |
| C04 | Offline, prepare empty and populated multilingual exports across filters and pages. Verify whole counts, plaintext consent, exclusions and no automatic download. Overlap saves, removal, rating and pack changes from another window. Expect one coherent before or after snapshot and fresh subsequent counts. | Counts and snapshot consistency | B01 E01 E04 U03 B06 | Deferred |
| C05 | In both browsers explicitly download after long preparation, repeat same names, cancel and block requests. Check collisions, actual file creation and URL cleanup after consumption and page departure. Repeat safety download with delayed metadata checks. Missing file must stop replacement. | Activation, cancellation, cleanup and observed file availability | B02 E02 U03 U06 R03 | Deferred |
| C06 | Independently reopen actual empty and populated files offline in compatible installations, including absent or changed packs. Compare raw size, integrity, counts, combining and supplementary text, sense order, attribution, license, source/version, identity, UUIDs, timestamps, revisions, queue, absent memory, future due and every memory field. Expect source unchanged. | Field comparisons and pack independence | B01 B02 B04 E03 I02 U03 R07 | Deferred |
| C07 | Select misleading names/types, cancel, clear, reselect the same file and retry. Try BOM, bad UTF-8, duplicate decoded keys, invalid numbers, malformed, incompatible, tampered, rehashed invalid and whitespace-oversize fixtures. Require early size refusal, no partial summary, no database or file changes. | Rejection classes, read boundary and retry | B03 I01 I03 I06 U04 | Deferred |
| C08 | Safely simulate blocked storage, interrupted reads, unavailable crypto and resource errors. Discard during work, reselect and leave/reopen the tab. Ignore late feedback, expose no private diagnostics, provide no partial artifact and retry successfully once resolved. | Focus, error and stale-result behavior | E05 I04 U04 R09 B06 | Deferred |
| C09 | On matched datasets inspect the default merge. Test new, identical, empty, identity-only and divergent pairs. Compare all overlapping reasons. UUID-only and crossed ownership must each block the whole attempt including unrelated new pairs. Otherwise confirm and execute separately, preserving current schedules. Repeat for idempotence. | Projected vs actual counts, block and no-op | B04 B05 R01 U05 | Deferred |
| C10 | Choose advanced replacement explicitly. Prepare and download current data. Cancel at each boundary or change file/policy. Try missing, wrong, stale and corrupted safety evidence. Require independent reopening, exact match, possession, separate permanent confirmation and execution. Recheck actual activation. | Gated controls and rejected attempts | B05 R03 U06 U07 | Deferred |
| C11 | With packs missing compare populated, empty, identical and colliding replacements, including empty current. Require full C10 safeguards for each. Check removed/changed/inserted/final counts and exact restored data or no-op through fresh export. | Counts and paired-field equality | B04 B05 R02 U07 U08 | Deferred |
| C12 | Wait past ten minutes. Across windows change, rate at equal count, delete, save and reverse changes after planning, safety and confirmation. Reject every stale attempt, requiring a fresh plan and evidence. | Stage reached and absence of replay | B06 R04 R05 U09 | Deferred |
| C13 | Repeat restorations with equal and divergent same-revision cards. Try delayed ratings, deletes and saves across generation change and disposable database recreation. Restart worker and evict tickets. Require fresh status, valid new previews and no phantom progress. | Rejections and fresh operations | B06 R05 R11 U09 U12 | Deferred |
| C14 | Switch sections during execution, repeat clicks and return. Require one submission, no false cancellation, visible settlement, refreshed vocabulary and readiness. On page loss inspect authoritative state before further action. | Result, counts and fresh dashboard | B06 U10 R09 | Deferred |
| C15 | Where safe on test copies interrupt connections, force abort and later mutation during verification. Distinguish rollback, unknown, exact commit, superseded, recreated, mismatch and unavailable. No automatic retry. Inspect state and retry only after resolution with fresh evidence. | Terminal evidence, retained file and recovery advice | B06 R06 U11 E05 | Deferred |
| C16 | Reopen Options and restart the browser. Compare vocabulary, future reviews, scheduling, language filters, queue, packs and settings. Check generation isolation, fresh status and accessible outcomes on subsequent actions. No persistent result history expected. | Persistence and fresh intent | B04 R07 R11 U10 | Deferred |
| C17 | At owner-selected scale observe preparation, download cleanup, large-file reading, validation, planning, safety, commit and verification in safe profiles. Note blocking, accessible stage feedback, transient/peak memory if observable and release after leaving. | Scale band, latency, memory limitations and release | B07 E06 I06 R08 U12 | Deferred |

## Original ID to consolidated ID

| Original document | Each original ID and its destinations |
| --- | --- |
| [18.5](milestone-18.5-acceptance.md) | V01-V19 map individually to the identical IDs above. |
| [19.1](milestone-19.1-acceptance.md) | B01 -> C04, C06 / B02 -> C05, C06 / B03 -> C07 / B04 -> C06, C09, C11, C16 / B05 -> C09, C10, C11 / B06 -> C04, C08, C12, C13, C14, C15 / B07 -> C02, C03, C17 |
| [19.2](milestone-19.2-acceptance.md) | E01 -> C04 / E02 -> C05 / E03 -> C06 / E04 -> C04 / E05 -> C08, C15 / E06 -> C17 |
| [19.3](milestone-19.3-acceptance.md) | I01 -> C07 / I02 -> C06 / I03 -> C07 / I04 -> C08 / I05 -> C03 / I06 -> C07, C17 |
| [19.4](milestone-19.4-acceptance.md) | R01 -> C09 / R02 -> C11 / R03 -> C05, C10 / R04 -> C12 / R05 -> C12, C13 / R06 -> C15 / R07 -> C06, C16 / R08 -> C17 / R09 -> C02, C03, C08, C14 / R10 -> C01 / R11 -> C13, C16 |
| [19.5](milestone-19.5-acceptance.md) | U01 -> C02 / U02 -> C03 / U03 -> C04, C05, C06 / U04 -> C07, C08 / U05 -> C09 / U06 -> C05, C10 / U07 -> C10, C11 / U08 -> C11 / U09 -> C12, C13 / U10 -> C14, C16 / U11 -> C15 / U12 -> C01, C13, C17 |

Before consolidation there were 19 + 7 + 6 + 6 + 11 + 12 = 61 source checks. The 42 M19 sources now map to 17 workflows. With 19 retained review checks there are 36 deferred owner checks. Zero manual results were added. Append [M20.3 German checks](milestone-20.3-acceptance.md#deferred-owner-checks) alongside M20.1 D01-D06 and M20.2 P01-P04 and [Spanish checks](milestone-20.4-acceptance.md#deferred-owner-checks) without renumbering this matrix. See the [M20.6 traceability audit](milestone-20.6-acceptance.md) for English EN01?EN03 and integrated checks.
