# M18 · Review experience and engineering handoff

**Provisionally closed by explicit owner confirmation.** The [README roadmap](../README.md#quick-access-and-roadmap) remains authoritative. All 19 consolidated manual checks remain deferred to V1.

M18 aimed to make the local review workflow clear from choosing a session through understanding the result, preserving the M14 scheduler and the owner's saved data.

| Stage | Delivered | Decision |
| --- | --- | --- |
| [18.1](milestone-18.1.md) | Dashboard, mutually exclusive readiness counts, language and limits | Owner manually accepted all 17 checks |
| [18.2](milestone-18.2.md) | Concealed recall and saved linguistic answers | Provisionally accepted |
| [18.3](milestone-18.3.md) | Interval controls, scoped shortcuts and pending safeguards | Provisionally accepted |
| [18.4](milestone-18.4.md) | Committed progress, unique entries and session breakdown | Provisionally accepted |
| [18.5](milestone-18.5.md) | Integrated transactions, traceability, benchmarks and V1 consolidation | Provisionally accepted |

## Engineering baseline

Reported historical passing totals were M16 209, M17.4 283, M18.1 292, M18.2 300, M18.3 309 and M18.4 314. The last total was freshly reproduced. M18.5 adds ten tests for 324 total (307 Vitest across 31 files, 12 Python and five isolated Node). Net increase since M17.4 is 41. Both type checks, all four builds and whitespace checks passed. Three generated manifests match the fresh baseline byte for byte.

Options mounts Review on its active tab. Review owns configuration, phase, guarded asynchronous work and the committed count. ReviewFlashcard renders saved text conditionally. Local Set membership and grade counts disappear on exit, reset or unmount. Queue eligibility is recalculated after each validated save. No session history, cross-window synchronization, keyboard telemetry, network access or new permissions were added.

FSRS-6 uses ts-fsrs 5.4.2, 90% retention, 21 default weights, 1/10 minute learning, 10 minute relearning, 36,500 day maximum and no fuzzing or optimization. The inherited extreme interval case documented in [M18.5](milestone-18.5.md#scheduling-and-integrity) prevents preview when any grade exceeds that maximum. No scheduler correction is authorized by this milestone.

## TD-01 — FSRS maximum-interval boundary handling

**Open.** Inherited from pre-M18 and discovered during M18.5. FSRS-6 through ts-fsrs 5.4.2 proposed Hard 36,500, Good 36,501 and Easy 36,502 days at the configured 36,500-day maximum. Validation rejects excessive proposals so combined preview fails. The reproduced case preserved the last committed record. Keep the characterization in tests/reviewLifecycle.test.ts intact. Imported states may already be near this boundary. TD-01 does not block M19. Separate investigation and an explicitly authorized correction are targeted before V1 closure.

## V1 contribution

See the [19 deferred checks](milestone-18.5-acceptance.md). After M21, validate native keyboard and assistive behavior, visual layout, concurrent use, restart durability and owner-selected profile scale. Synthetic results cannot settle these questions. V1 precedes M22 and M23. M23 remains independent of M22 feasibility.

## M19 read-only handoff

### Confirmed in source

- src/services/vocabularyStore.ts opens personal-vocabulary version 2. Entries live in entries keyed by id (UUID v4), with a unique identity index. The reviews key is the same id. No foreign-key engine enforces the pair.
- src/services/vocabulary.ts validates lexical schema 1. Identity hashes the JSON representation of language, NFC lemma, part of speech, sorted normalized tags and sorted senses built from sorted normalized definitions and tags. Case and accents matter. Encountered spelling, translations, analysis, source pack version and timestamps do not determine identity. Duplicate saves return the existing snapshot.
- Preserve id, identity, schema, language, version, lemma, encountered, pos, tags, senses with definitions and translations, entry translations, analyses, source, attribution, license, created and updated. Do not reconstruct them from the current pack.
- src/services/reviewState.ts and review.ts define schema 1, scheduler FSRS-6.0/ts-fsrs@5.4.2/defaults-v1, id, language, revision, bucket and at. New rows have bucket 2, creation order and no memory. Learning/relearning use 0 and review uses 1. Scheduled at and memory.last_review are epoch milliseconds. Memory also holds state, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps and lapses. Indexes are queue [bucket, at] and language [language, bucket, at]. Unknown versions fail closed.
- Fresh open creates both stores. Version 1 upgrade validates entries and inserts one initial review per UUID in the upgrade transaction. Failed upgrades abort. Blocked or incompatible opens do not reset data. Operations use short connections closed after use. Add and removal update both stores atomically. Rating verifies existence, revision, language, eligibility and preview age before updating one review. Success awaits transaction completion.
- Dictionary packs live separately in dictionary version 1 (dictionaryStore.ts). The review path uses saved snapshots independently. Dashboard figures, choices, session counts, unique UUID Set, breakdown and focus state have no persistent records.

### Historical handoff questions (policy subsequently approved for M19)

M19 must address consistent reads during concurrent activity, one-to-one relationships, mismatched languages, duplicate identities or conflicting UUIDs, preservation of revisions and timestamps, unsupported schemas or scheduler versions, corrupt and oversized input, privacy of personal data, interrupted transactions, quota errors, recovery and prevention of silent data loss. Consider how to demonstrate a failed operation leaves the prior collection intact and how to retain dictionary independence. See the approved [backup contract](backup-format-v1.md). No export, import, profile inspection or recovery mechanism was created in M18.
