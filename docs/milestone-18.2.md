# M18.2 · Flashcard experience and active recall

**Provisionally accepted by the project owner.** [Manual checks](milestone-18.2-acceptance.md) are deferred to Validation Checkpoint V1 after M21. M18.1 remains achieved. Scope covers active recall and answer presentation only.

## Presentation

Review previously placed a compact prompt, answer and ratings in one article. ReviewFlashcard.vue now presents the saved lemma, language name, available part of speech and recall question in a centered header. The native Reveal answer button uses the shared primary style. A successful reveal keeps the header and replaces the instruction and action with a numbered list of senses. Definitions lead within each sense. Sense tags and translations stay associated with that sense. Entry translations, selected spelling, lexical tags, analyses, attribution, license notice and source retain their snapshot context. Ratings remain in Review.vue below the card.

Vue conditionals exclude answer text, metadata and ratings from the recall DOM. Text interpolation keeps untrusted content inert. Language attributes identify the prompt, selected spelling and English definitions. A post-render watcher focuses the short English meaning heading without reading the entire answer through a live region. The shared focus and reduced-motion styles remain active. Content wraps without a fixed height, nested scrolling or flip animation.

## Lifecycle and preservation

The typed presentation component receives the snapshot and visibility and emits reveal. Review.vue owns the existing preview, queue, submission and generation checks. The local preview is synchronous. Duplicate reveals are ignored once choices exist. A failed reveal leaves the prompt available for retry. Refresh replaces the timestamp only after calculation succeeds, so failure cannot renew old intervals.

Every queue load clears choices and reveal time, even for a repeated UUID. A confirmed transaction advances the count and reloads the queue. Failure retains the answer. Late requests and deferred heading focus check the current generation. An already submitted transaction may still commit after navigation.

No service, database, permission, dependency or network changes in M18.2. Recall and reveal use the saved snapshot independently of installed packs. Only the existing rating path writes scheduling progress. FSRS-6 via ts-fsrs 5.4.2 retains 90% retention, 21 default weights, 1 and 10 minute learning steps, 10 minute relearning, 36,500 day maximum, disabled fuzz and no optimization. Queue ordering, presentation limits, 30 second preview expiry, revision and due checks and atomic persistence are unchanged.

Distinct entries with the same language, lemma and part of speech can have identical prompts. Their answers and scheduling records remain separate. Browser geometry, assistive output and real-profile behavior await owner checks.

## Verification and files

On master at 756c14a with the accepted M18.1 changes present, Vitest passed 275 before and 283 after across 30 files. Python discovery passed 12 and Node verify.ts passed five each time, totaling 292 then 300. Both TypeScript checks, Chrome, Edge, experimental Edge Netflix and preview builds and git diff --check passed. SHA-256 matched for all three generated manifests.

- entrypoints/options/Review.vue and new ReviewFlashcard.vue implement the interaction.
- tests/reviewUI.test.ts adds seven cases and preview instrumentation. tests/review.test.ts adds one storage case.
- docs/milestone-18.1.md and docs/milestone-18.1-acceptance.md record owner acceptance.
- docs/milestone-18.2.md and docs/milestone-18.2-acceptance.md document implementation and pending checks.
