# M18.3 · Rating controls and keyboard shortcuts

**Implemented. Awaiting explicit provisional owner acceptance.** The [manual checklist](milestone-18.3-acceptance.md) is deferred to Validation Checkpoint V1 under the [roadmap](../README.md#quick-access-and-roadmap). M18.1 remains achieved and M18.2 is provisionally accepted.

## Interaction

Previously each native button combined the grade and interval on one line with a description beneath. The buttons now separate name, key hint, prominent preview and description. Existing semantic tints and four/two/one column breakpoints give the four choices equal weight. M18.2 recall and M18.1 setup are unchanged apart from the reveal hint.

| Key | Action | Description |
| --- | --- | --- |
| Space | Reveal answer | Only during recall |
| 1 | Again | I couldn't recall it. |
| 2 | Hard | I recalled it with difficulty. |
| 3 | Good | I recalled it correctly. |
| 4 | Easy | I recalled it effortlessly. |

Hard explicitly denotes successful recall. Each numeric label and handler uses the actual grade of the displayed preview. Keypad digits work when KeyboardEvent.key produces the matching digit. Native controls keep their own Tab, Enter and Space behavior. Visible keycaps are decorative for screen readers and aria-keyshortcuts supplies the mapping.

## Scope and focus

Review.vue extends the existing Vue section keydown handler. Options mounts Review only on its active tab. The handler requires a live card in an idle session. It checks phase, focused target, modifiers, prior cancellation, composition, repeat, editable and interactive ancestors and open dialogs or modals. Only handled Space cancels scrolling. The previous repeat guard still suppresses held Enter or Space on buttons. No document, window or manifest shortcut registration exists. Focus outside the section or on a control intentionally suspends shortcuts. Assistive technology can intercept keys before delivery. Native buttons remain available.

Reveal focuses English meaning. Submission focuses the rating heading before disabling controls and identifies the pending grade. Failure keeps the answer and focuses the alert. Refresh returns focus to the rating heading. Advancement focuses the new session heading. Deferred focus checks the generation. Unmount invalidates outstanding work and drops the card reference.

## Persistence and timing

Both inputs pass the current preview object to submit. Identity checks reject obsolete choices. The synchronous busy guard prevents overlapping writes, including mixed input. The existing transaction checks vocabulary existence, revision, language, eligibility and age. A rating can commit at 30,000 ms. A negative age or an age above 30,000 ms fails. Refresh is explicit, changes the timestamp only after successful preview calculation and requires another deliberate rating. No timer, automatic resubmission or optimistic progress. An existing pending transaction may finish after exit, but its late response cannot advance a replacement session.

No changes to scheduler, storage, dependencies, identity or permissions. FSRS-6 via ts-fsrs 5.4.2 retains 90% retention, 21 default weights, 1 and 10 minute learning, 10 minute relearning, 36,500 day maximum, disabled fuzz and no personalization. Grade semantics, intervals, queue priority, language filters, 10/20/50 presentation caps and default 20 remain intact. No key logging, persistent shortcut state, network requests or additional writes.

## Verification and files

On master at 756c14a with the M18.1 and M18.2 changes present, Vitest passed 283 before and 292 after in 30 files. Python discovery passed 12 and isolated Node verify.ts passed five each time, totaling 300 then 309. Both TypeScript checks, Chrome, Edge, experimental Edge Netflix and preview builds and git diff --check passed. All three generated manifest SHA-256 values matched baseline. Browser input, geometry and assistive output await V1.

- entrypoints/options/Review.vue, ReviewFlashcard.vue and options.css implement the interaction and key hints.
- tests/reviewUI.test.ts adds seven cases. tests/review.test.ts adds the expiry boundary. tests/optionsShell.test.js adds tab isolation and updates the expected descriptions.
- README.md records the acceptance strategy. docs/milestone-18.2.md and its acceptance checklist record provisional acceptance. docs/milestone-18.3.md and docs/milestone-18.3-acceptance.md document this change and deferred checks.
