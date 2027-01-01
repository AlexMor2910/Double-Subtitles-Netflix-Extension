# Graph Report - doublesubnetflixextension  (2026-12-31)

## Corpus Check
- 267 files · ~201,314 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .ttml 21, (none) 5, .csv 2)

## Summary
- 1745 nodes · 4479 edges · 99 communities (94 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 153 edges (avg confidence: 0.87)
- Token cost unavailable. Agent usage was not reported.
- Coverage excludes 13 screenshots. The parser reported no symbols for 16 code files.
- Diagnostics flagged 219 dangling edges, 6 self-loops and 563 undirected edge collapses (520 under directed counting).
- Git shows graphify-out/ as untracked. Ignore the directory or commit only selected outputs.

## Community Hubs (Navigation)
- Vocabulary storage
- Review scheduling
- Backup regression checks
- Overlay positioning
- Recovery execution
- Dictionary feasibility benchmarks
- Subtitle parsing security
- Extension entrypoints
- Subtitle observation
- Backup controls
- Caption layout
- Dictionary investigation
- Local subtitle detection
- Dictionary source parsing
- Integrated dictionary tests
- Overlay interaction checks
- Extension architecture
- Dictionary management actions
- Video playback adapter
- Pilot dictionary import
- English dictionary audit
- Review state
- Dictionary feasibility evidence
- Offline pack generation
- Package dependencies
- Node test utilities
- Backup planning
- Dictionary data licensing
- Expansion audit
- Recovery acceptance criteria
- Backup creation
- Installed dictionary access
- Word dictionary queries
- Popup navigation
- Source integrity checks
- Dictionary preparation
- Language test utilities
- Local subtitle catalog
- Backup inspection checks
- Source acquisition
- Flashcard acceptance
- Storage compatibility
- Release licensing blockers
- Dictionary providers
- Backup format validation
- Backup parsing limits
- Vocabulary screen
- Subtitle preview page
- Word segmentation
- Privacy compliance
- Integrated storage tests
- Word cue lookup
- Popover positioning
- Subtitle request logging
- User troubleshooting
- Dictionary cards
- Vocabulary saving
- Benchmark capture
- Local track selection
- TypeScript configuration
- Options navigation
- Release integrity
- Backup syntax parser
- Subtitle provider registration
- German vocabulary corrections
- Build scripts
- Learning backup schema
- Dictionary storage feasibility
- Review acceptance
- Active recall cards
- Technical debt
- Review keyboard controls
- Player test fixtures
- Read benchmarks
- Options shell tests
- Spanish link tests
- Local vocabulary acceptance
- Options shortcuts
- Dictionary management tests
- Repository assurance
- Session completion
- Dictionary inspection
- Social media icons
- German lookup tests
- Interactive subtitle tests
- Backup export checks
- MVP assurance
- Third-party notices
- Options and popup
- Subtitle customization
- Integrated UI tests
- Proposed licensing
- Lightning logos
- Overlay customization tests
- Offline testing rules
- Layer illustration
- Recovery replacement
- Vue logo

## God Nodes (most connected - your core abstractions)
1. `vitest` - 47 edges
2. `vue` - 44 edges
3. `transaction()` - 39 edges
4. `SHA-256` - 34 edges
5. `canonicalJSON()` - 32 edges
6. `createRecoveryPreview()` - 32 edges
7. `read()` - 31 edges
8. `preview()` - 24 edges
9. `rate()` - 24 edges
10. `createBackup()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `useDictionaries` --references--> `useDictionaries()`  [INFERRED]
  docs/milestone-17.md → entrypoints/options/useDictionaries.ts
- `lexicalIdentity` --references--> `lexicalIdentity()`  [INFERRED]
  docs/milestone-19.1.md → src/services/vocabulary.ts
- `requestBackupDownload` --references--> `requestBackupDownload()`  [INFERRED]
  docs/milestone-19.2.md → src/services/backupDownload.ts
- `createBackupExporter` --references--> `createBackupExporter()`  [INFERRED]
  docs/milestone-19.2.md → src/services/backupExport.ts
- `validateBackup` --references--> `validateBackup()`  [INFERRED]
  docs/milestone-19.1.md → src/services/backupFormat.ts

## Import Cycles
- None detected.

## Communities (99 total, 5 thin omitted)

### Community 0 - "Vocabulary storage"
Cohesion: 0.10
Nodes (46): refresh(), fake-indexeddb, vitest, execute(), mark(), seed(), now, sample() (+38 more)

### Community 1 - "Review scheduling"
Cohesion: 0.07
Nodes (45): FSRS-6, Learning, M18.1 · Review dashboard and session configuration, New words, queue, 30,000 ms, aria-keyshortcuts, M18.3 · Rating controls and keyboard shortcuts (+37 more)

### Community 2 - "Backup regression checks"
Cohesion: 0.11
Nodes (37): canonicalJSON, lexicalIdentity, M19.1 · Backup format and data contract, safe merge, validateBackup, Assessment, M19.3 · Backup inspection and validation, M19.5 · Backup & recovery in Options (+29 more)

### Community 3 - "Overlay positioning"
Cohesion: 0.08
Nodes (41): appearance, shared, Appearance, appearanceKey, AppearanceStore, bounded(), ControlPosition, defaults() (+33 more)

### Community 4 - "Recovery execution"
Cohesion: 0.08
Nodes (34): BackupArtifact, createBackupExporter, M19.2 · Database export engine, requestBackupDownload, Files and handoff, M19.4 · Transactional database recovery, Measurements, Verification (+26 more)

### Community 5 - "Dictionary feasibility benchmarks"
Cohesion: 0.05
Nodes (34): begin, checks, controlKeys, controlMiss, controlTotals, defined, end, extra (+26 more)

### Community 6 - "Subtitle parsing security"
Cohesion: 0.09
Nodes (28): Dependency evidence, Security review · M16 · 2026-12-21, wxt, captions, clearPlayerSubtitles(), episode(), insertVideo(), renderPlayerCaptions() (+20 more)

### Community 7 - "Extension entrypoints"
Cohesion: 0.10
Nodes (23): Local subtitle registration, send(), subscribe(), main(), localStore(), report(), toggleObservation(), emptyCounts() (+15 more)

### Community 8 - "Subtitle observation"
Cohesion: 0.09
Nodes (19): identifyNetflixSubtitle(), reject(), types, RegistrationDiagnostic, CompletedRequest, maxObservedSubtitleLength, ObservationContext, ObservedTrack (+11 more)

### Community 9 - "Backup controls"
Cohesion: 0.08
Nodes (33): actions, advance(), artifact, busy, change(), choose(), confirmation, counts (+25 more)

### Community 10 - "Caption layout"
Cohesion: 0.07
Nodes (27): vue, { appearance, reset, unavailable }, area, captionLabels, captionStyle, cueKeys, dismiss(), duration (+19 more)

### Community 11 - "Dictionary investigation"
Cohesion: 0.16
Nodes (11): Investigation verification before production authorization, Historical investigation verification, Checkpoint results, build(), links(), rows(), checksum(), compact() (+3 more)

### Community 12 - "Local subtitle detection"
Cohesion: 0.11
Nodes (19): identifyLocalSubtitle(), isLoopback(), isSubtitleSimulator(), detectPlatform(), localVideoAdapter, netflixAdapter, PlatformAdapter, simulatorAdapter (+11 more)

### Community 13 - "Dictionary source parsing"
Cohesion: 0.13
Nodes (13): bare(), classify(), compare(), corpus(), Sections, spanish(), archive(), check() (+5 more)

### Community 14 - "Integrated dictionary tests"
Cohesion: 0.12
Nodes (22): absent(), active, bases, content(), faults(), fileFor(), get, install() (+14 more)

### Community 15 - "Overlay interaction checks"
Cohesion: 0.09
Nodes (27): Dragging, Focus, fullscreen, M17.1 · Owner verification supplement, Dictionary sources and notices, linguaScopeAppearance, M17.1 · Dictionary cards and movable controls, Pointer capture (+19 more)

### Community 16 - "Extension architecture"
Cohesion: 0.14
Nodes (27): Architecture and next decision, Automated verification, Chrome Web Store, DevTools, Manual Edge procedure, Milestone 9 · DevTools-independent acquisition, Netflix Terms of Use, ObserverDiagnostics (+19 more)

### Community 17 - "Dictionary management actions"
Cohesion: 0.20
Nodes (26): useDictionaries(), manage(), refresh(), run(), check(), discardStaging(), erase(), fallbackKeys() (+18 more)

### Community 18 - "Video playback adapter"
Cohesion: 0.09
Nodes (7): HTMLVideoAdapter, update(), observeVideo(), findVideo(), playbackEvents, VideoPlaybackState, OverlaySurface

### Community 19 - "Pilot dictionary import"
Cohesion: 0.09
Nodes (26): M12.3 manual acceptance, Offline and persistence, pilot import, M12.3 · Offline dictionary integration, Manifest V3 worker, multiEntry index, NFC spelling, Web Locks (+18 more)

### Community 20 - "English dictionary audit"
Cohesion: 0.19
Nodes (13): compare(), folder(), signatures(), summarize(), entries(), load(), peak(), preflight() (+5 more)

### Community 21 - "Review state"
Cohesion: 0.08
Nodes (23): atLimit, busy, card, Choice, choices, count, data, descriptions (+15 more)

### Community 22 - "Dictionary feasibility evidence"
Cohesion: 0.10
Nodes (24): Evidence on lookup and quality, Implementation constraints, M20.1 · Dictionary feasibility decision, Performance and storage, Record and byte audit, Reproduction, What the additional bytes buy, Candidate identity and regression (+16 more)

### Community 23 - "Offline pack generation"
Cohesion: 0.17
Nodes (7): What changed, document(), rows(), batches(), digest(), generate(), PackTests

### Community 24 - "Package dependencies"
Cohesion: 0.11
Nodes (21): dependencies, ts-fsrs@5.4.2, vue@^3.5.46, devDependencies, fake-indexeddb@^6.2.4, jsdom@^29.1.1, typescript@^6.0.3, vite@^8.4.0 (+13 more)

### Community 25 - "Node test utilities"
Cohesion: 0.09
Nodes (11): cases, chrome, expanded, extension, profile, server, timing, video (+3 more)

### Community 26 - "Backup planning"
Cohesion: 0.26
Nodes (21): compare(), currentBackup(), failure(), index(), previewRecovery(), stateOf(), createRecoveryPreview(), authorize() (+13 more)

### Community 27 - "Dictionary data licensing"
Cohesion: 0.25
Nodes (23): CC BY-SA 4.0, form_of, FrequencyWords, Kaikki, OpenSubtitles, Source inventory and approval boundary, Wiktextract, Controlled measurements (+15 more)

### Community 28 - "Expansion audit"
Cohesion: 0.16
Nodes (7): Audit, eligible(), rank(), roots(), FrequencyTests, row(), PipelineTests

### Community 29 - "Recovery acceptance criteria"
Cohesion: 0.17
Nodes (20): Execution rules, M18 retained one to one, M19.6 · Owner decisions and consolidated V1 checklist, M19 owner workflows, Original ID to consolidated ID, Decisions requested, Deferred V1 addendum, M20.1 · Owner decision and verification (+12 more)

### Community 30 - "Backup creation"
Cohesion: 0.17
Nodes (18): createBackup, createBackup, byId(), createBackup(), fixture(), populate(), mixed(), empty() (+10 more)

### Community 31 - "Installed dictionary access"
Cohesion: 0.16
Nodes (13): allowed(), allowedVocabulary(), installedDictionary, LookupMessage, overlaySender(), VocabularyMessage, message, sender (+5 more)

### Community 32 - "Word dictionary queries"
Cohesion: 0.13
Nodes (9): Query, data, previewDictionary, PreferenceStore, Interaction, interactionKey, useInteraction(), validateInteraction() (+1 more)

### Community 33 - "Popup navigation"
Cohesion: 0.18
Nodes (14): openSection, failed, launch(), paths, pending, openSection(), optionsError, initialSection() (+6 more)

### Community 34 - "Source integrity checks"
Cohesion: 0.18
Nodes (19): SHA-256, CC0, Pre-acquisition decision, 29 December 2026, Historical alternatives and owner selection, de-top20000.dict, es-top20000.dict, Production verification · 30 December 2026, Evaluation (+11 more)

### Community 35 - "Dictionary preparation"
Cohesion: 0.25
Nodes (9): build(), encode(), extract(), items(), main(), string(), texts(), translations() (+1 more)

### Community 36 - "Language test utilities"
Cohesion: 0.14
Nodes (11): language(), OfflineDictionary, Pack, languages, packs, [sourceLanguage, word], codes, db (+3 more)

### Community 37 - "Local subtitle catalog"
Cohesion: 0.18
Nodes (5): catalog, LocalCatalogSubtitleProvider, AvailableSubtitleTrack, SubtitleProvider, fixtures

### Community 38 - "Backup inspection checks"
Cohesion: 0.14
Nodes (18): Engineering evidence, M19.3 inspection and validation acceptance, Owner checks at V1 after M21, UUID, lexical identity, M19.4 handoff · design only, M19.4 · Recovery acceptance, V1 owner checklist after M21 (+10 more)

### Community 40 - "Flashcard acceptance"
Cohesion: 0.12
Nodes (12): Flashcard interaction, M14 user acceptance, Persistence and conflicts, due learning, M14 · Local spaced repetition, personal-vocabulary, preview age, M16 · Personal-use MVP (+4 more)

### Community 41 - "Storage compatibility"
Cohesion: 0.16
Nodes (17): TD-01, FSRS-6, IndexedDB, Measurements, Validation and errors, Verification, Storage and upgrade, Offline verification (+9 more)

### Community 42 - "Release licensing blockers"
Cohesion: 0.17
Nodes (17): esbuild, FrequencyWords, GPL-3.0-only, Historical register · 2026-12-21, Kaikki, Personal release decisions, 0.1.0.2, CC BY-SA 4.0 (+9 more)

### Community 43 - "Dictionary providers"
Cohesion: 0.15
Nodes (14): DictionaryProvider, Entry, Form, Link, Match, Relation, Result, Sense (+6 more)

### Community 44 - "Backup format validation"
Cohesion: 0.22
Nodes (15): BackupPayload, checkEntry(), checkIdentities(), checkRecords(), checkRelationships(), checkReview(), compatibility, Envelope (+7 more)

### Community 45 - "Backup parsing limits"
Cohesion: 0.24
Nodes (16): backupLimits, Byte and syntax boundary, canonicalJSON, inspectBackup, Numbers, Service and ownership, validateBackup, confirmMerge (+8 more)

### Community 46 - "Vocabulary screen"
Cohesion: 0.15
Nodes (15): busy, error, language, languages, limit, load(), matches, notice (+7 more)

### Community 47 - "Subtitle preview page"
Cohesion: 0.15
Nodes (11): Bilingual Subtitle Preview, clock, duration, example(), overlay, pause(), play(), player (+3 more)

### Community 48 - "Word segmentation"
Cohesion: 0.21
Nodes (11): AbortSignal, Intl.Segmenter, Milestone 12.2 · Interactive word architecture and segmentation, WordCue, WordDictionary, segmentationMessage, cache, segmentWords() (+3 more)

### Community 49 - "Privacy compliance"
Cohesion: 0.19
Nodes (15): extension ID, dictionary packs, Draft privacy policy and data inventory, IndexedDB, Archived public checklist (superseded, no active requirements), Chrome · local only, Edge · local only, Experimental Edge · blocked without independent authorization (+7 more)

### Community 50 - "Integrated storage tests"
Cohesion: 0.15
Nodes (12): begin(), db, index, insert, limits, query, report(), rows() (+4 more)

### Community 51 - "Word cue lookup"
Cohesion: 0.22
Nodes (10): current, emit, keydown(), parts, pick(), props, DictionaryResult, WordSelection (+2 more)

### Community 52 - "Popover positioning"
Cohesion: 0.23
Nodes (10): Box, localBox(), placement(), usePopover(), schedule(), update(), convert(), bounds (+2 more)

### Community 53 - "Subtitle request logging"
Cohesion: 0.22
Nodes (9): CompletedRequests, decodeBody(), NavigationEvents, observeCompletedSubtitles(), listener(), log(), receive(), register() (+1 more)

### Community 54 - "User troubleshooting"
Cohesion: 0.26
Nodes (13): Offline dictionaries, Saved vocabulary, 30 seconds, C · Repeat in each ordinary build, Review preview expired, Troubleshooting without erasing data, Word lookup, Look up and keep a word (+5 more)

### Community 55 - "Dictionary cards"
Cohesion: 0.21
Nodes (11): choose(), emit, picker, primary, props, errors, explain(), Language (+3 more)

### Community 56 - "Vocabulary saving"
Cohesion: 0.19
Nodes (10): emit, layer, messages, props, activate(), props, refresh(), state (+2 more)

### Community 57 - "Benchmark capture"
Cohesion: 0.20
Nodes (6): run(), capture(), overlay(), page(), send(), stats()

### Community 58 - "Local track selection"
Cohesion: 0.29
Nodes (12): chooseFile(), chooseTrack(), useLocalSubtitleTracks(), cancelLoads(), clear(), dispose(), load(), refreshCatalog() (+4 more)

### Community 59 - "TypeScript configuration"
Cohesion: 0.17
Nodes (11): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+3 more)

### Community 60 - "Options navigation"
Cohesion: 0.20
Nodes (10): Changes and ownership, problem(), Service, execute(), executing, page, result, status (+2 more)

### Community 61 - "Release integrity"
Cohesion: 0.29
Nodes (11): loopback, SubtitleObservation, Candidate verification, Environment and isolation, Local release builds and integrity, Personal test builds · 2026-12-21, SHA-256, Verified pack SHA-256 (+3 more)

### Community 62 - "Backup syntax parser"
Cohesion: 0.45
Nodes (11): limit(), parseBackup(), digit(), number(), digits(), space(), string(), take() (+3 more)

### Community 63 - "Subtitle provider registration"
Cohesion: 0.27
Nodes (3): RegisteredSubtitleProvider, observerFixture(), resource()

### Community 64 - "German vocabulary corrections"
Cohesion: 0.20
Nodes (9): Exact spelling, German counts, ﻿# M12.5 German correction — accepted for the MVP (individual checks unverified), possible cue start, 3,000 target lemmas, English Wiktionary, FrequencyWords, M12.5 · Common vocabulary for offline subtitles (+1 more)

### Community 65 - "Build scripts"
Cohesion: 0.20
Nodes (10): scripts, build, build:edge, build:edge:netflix, build:preview, dev, dev:preview, preview (+2 more)

### Community 66 - "Learning backup schema"
Cohesion: 0.22
Nodes (7): FSRS-6, lexicalIdentity, LinguaScope personal learning backup · version 1, portable database schema, SHA-256, validateBackup, FSRS-6.0

### Community 67 - "Dictionary storage feasibility"
Cohesion: 0.22
Nodes (8): CC BY-SA 4.0, Extension IndexedDB, FreeDict, Kaikki, Milestone 12.1 — Dictionary feasibility, Open English Wordnet, Unicode NFC, Wiktextract

### Community 68 - "Review acceptance"
Cohesion: 0.22
Nodes (9): Counts, M18.1 · Owner acceptance, Two windows, Expiry, M18.3 · Owner validation, Numeric keys, Known limitation, M18.5 · Engineering acceptance and V1 contribution (+1 more)

### Community 69 - "Active recall cards"
Cohesion: 0.25
Nodes (8): Concealment, M18.2 · Owner acceptance, Snapshot independence, M18.2 · Flashcard experience and active recall, saved snapshot, languages, meaning, props

### Community 70 - "Technical debt"
Cohesion: 0.22
Nodes (9): LinguaScope technical debt · M20.6 consolidation, TD-01 · observed defect, TD-02 · observed timing concern, cause unknown, TD-03 · German source gaps, TD-04 · Spanish source gaps, TD-05 · intentional English query bound, TD-06 · English source and ranking gaps, TD-07 · existing fallback and segmentation limits, possible enhancement (+1 more)

### Community 71 - "Review keyboard controls"
Cohesion: 0.25
Nodes (9): explain(), handleKey(), home(), load(), refresh(), resetSession(), reveal(), start() (+1 more)

### Community 72 - "Player test fixtures"
Cohesion: 0.28
Nodes (8): Fullscreen container, Local video, Next episode, Replace video element, Simulated Streaming Player, Fullscreen player, Playback speed, Subtitle Overlay Test

### Community 73 - "Read benchmarks"
Cohesion: 0.25
Nodes (7): cases, dictionary, first, init, open(), queries, read()

### Community 74 - "Options shell tests"
Cohesion: 0.28
Nodes (7): vocabularyView(), action(), active(), intent, open(), tabs(), word

### Community 75 - "Spanish link tests"
Cohesion: 0.46
Nodes (3): reviewed_link(), imperative(), SpanishLinksTests

### Community 76 - "Local vocabulary acceptance"
Cohesion: 0.25
Nodes (8): M13 user acceptance, Save vocabulary, Saved vocabulary, M13 · Local vocabulary, personal-vocabulary, Snapshot schema 1, vocabulary.save, vocabulary.status

### Community 77 - "Options shortcuts"
Cohesion: 0.25
Nodes (8): gear, M17.4 · Quick access owner checklist, Popup, Widget, M17.4 · Quick access to Options, options.open, optionsSections, tabs.create

### Community 78 - "Dictionary management tests"
Cohesion: 0.46
Nodes (7): button(), choose(), find(), pack, populate(), settle(), status()

### Community 79 - "Repository assurance"
Cohesion: 0.29
Nodes (7): Personal M16 acceptance · user only, same-directory update, Single-page navigation, Double Subtitles Netflix Extension --- Repository Review, Gitleaks, Mandatory API key and secret audit, single-page navigation

### Community 80 - "Session completion"
Cohesion: 0.29
Nodes (7): Exhaustion, M18.4 · Owner validation, Totals, IndexedDB, M18.4 · Session progress and completion, progressbar, Reload queue

### Community 81 - "Dictionary inspection"
Cohesion: 0.33
Nodes (6): { cards, selected, busy, ready, failed, status, progress, refresh, manage }, inspect(), notices, unavailable, versions, metadata()

### Community 82 - "Social media icons"
Cohesion: 0.29
Nodes (7): Bluesky icon, Discord icon, Documentation icon, GitHub icon, Social icon, SVG icon sprite, X icon

### Community 83 - "German lookup tests"
Cohesion: 0.38
Nodes (6): pick(), possibleGermanInitial(), useWordLookup(), close(), request(), lookup()

### Community 84 - "Interactive subtitle tests"
Cohesion: 0.33
Nodes (5): setup(), find(), load(), panel(), xml()

### Community 85 - "Backup export checks"
Cohesion: 0.33
Nodes (6): Canonical UTF-8, M19.1 · Backup contract acceptance, One-to-one pairs, Concurrency, M19.2 · Database export engine acceptance, Request and cleanup

### Community 86 - "MVP assurance"
Cohesion: 0.33
Nodes (6): FSRS, Historical version decision and earlier candidate record, Standalone preview, Standalone preview · isolated, Personal MVP assurance · 2026-12-21, STRIDE

### Community 87 - "Third-party notices"
Cohesion: 0.53
Nodes (6): MIT License, Third-party software notices, ts-fsrs 5.4.2, Vite 8.4.2 module preload helper, Vue 3.5.47 including runtime-core, runtime-dom, shared and reactivity, WXT 0.21.5 runtime helpers and @wxt-dev/browser 0.1.43

### Community 89 - "Subtitle customization"
Cohesion: 0.40
Nodes (4): linguaScopeAppearance, Milestone 10 · Subtitle customization, Reset appearance, linguaScopeInteraction

### Community 90 - "Integrated UI tests"
Cohesion: 0.50
Nodes (5): service(), button(), mount(), answer(), settle()

### Community 91 - "Proposed licensing"
Cohesion: 0.50
Nodes (4): GPL-3.0-only, MIT notices, Proposal only · no license granted, GPL-3.0-only

### Community 92 - "Lightning logos"
Cohesion: 0.50
Nodes (4): Gaussian blur highlights, Purple lightning favicon, Theme adaptive parentheses, Vite lightning logo

### Community 93 - "Overlay customization tests"
Cohesion: 0.67
Nodes (3): mount(), edit(), find()

### Community 94 - "Offline testing rules"
Cohesion: 0.67
Nodes (3): browser verification, Offline tests, Permanent restrictions

### Community 95 - "Layer illustration"
Cohesion: 0.67
Nodes (3): Exploded layers illustration, Outlined upper platform, Violet lower platform

## Knowledge Gaps
- **165 isolated node(s):** `Offline tests`, `browser verification`, `Chromium Manifest V3`, `TTML`, `Validation Checkpoint V1` (+160 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 625 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Security review · M16 · 2026-12-21` connect `Subtitle parsing security` to `Vocabulary storage`, `Review scheduling`, `Overlay positioning`, `Extension entrypoints`, `Subtitle observation`, `Local subtitle detection`, `Dictionary source parsing`, `Extension architecture`, `Dictionary management actions`, `Review state`, `Installed dictionary access`, `Word dictionary queries`, `Release licensing blockers`, `Dictionary providers`, `Backup format validation`, `Vocabulary screen`, `Word segmentation`, `Privacy compliance`, `Word cue lookup`, `Vocabulary saving`, `Options navigation`, `Release integrity`, `MVP assurance`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **What connects `Offline tests`, `browser verification`, `Chromium Manifest V3` to the rest of the system?**
  _165 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Vocabulary storage` be split into smaller, more focused modules?**
  _Cohesion score 0.09672131147540984 - nodes in this community are weakly interconnected._
- **Why does `vue` connect `Caption layout` to `Review scheduling`, `Overlay positioning`, `Subtitle parsing security`, `Extension entrypoints`, `Subtitle observation`, `Backup controls`, `Video playback adapter`, `Review state`, `Package dependencies`, `Backup creation`, `Installed dictionary access`, `Word dictionary queries`, `Popup navigation`, `Local subtitle catalog`, `Flashcard acceptance`, `Vocabulary screen`, `Subtitle preview page`, `Word cue lookup`, `Popover positioning`, `Dictionary cards`, `Vocabulary saving`, `Options navigation`, `Active recall cards`, `Options shell tests`, `Dictionary management tests`, `Dictionary inspection`, `Options and popup`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Should `Review scheduling` be split into smaller, more focused modules?**
  _Cohesion score 0.07268170426065163 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Vocabulary storage` to `Review scheduling`, `Backup regression checks`, `Overlay positioning`, `Recovery execution`, `Subtitle parsing security`, `Extension entrypoints`, `Subtitle observation`, `Local subtitle detection`, `Video playback adapter`, `Package dependencies`, `Recovery acceptance criteria`, `Backup creation`, `Installed dictionary access`, `Word dictionary queries`, `Popup navigation`, `Local subtitle catalog`, `Word segmentation`, `Popover positioning`, `Options shell tests`, `Dictionary management tests`, `German lookup tests`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Backup regression checks` be split into smaller, more focused modules?**
  _Cohesion score 0.11058823529411765 - nodes in this community are weakly interconnected._