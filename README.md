# Bilingual Subtitle Overlay

**Interactive bilingual subtitles, offline dictionaries and spaced repetition for language learning.**

A personal software engineering project built around a Chromium Manifest V3 extension and a standalone video preview. It combines synchronized TTML subtitles with interactive word lookup, multilingual dictionary preprocessing, personal vocabulary management and FSRS-based review.

The ordinary Chrome and Edge builds operate on local loopback test pages. A separate experimental Edge integration targets Netflix watch pages; it is not an official Netflix product or a supported public integration.

## Features

- Two independently selectable subtitle tracks synchronized to the same video clock, with adjustable size, color, weight, spacing and position.
- Interactive words in the lower subtitle slot, with anchored dictionary results, keyboard navigation and optional playback pausing.
- Offline German, Spanish and English dictionaries with English definitions, source-supported inflections and multiple lexical interpretations where available.
- Explicit vocabulary saving, search, language filtering and duplicate prevention.
- Local spaced repetition using FSRS 6.0, with Again, Hard, Good and Easy ratings.
- Local-first storage: no dictionary API calls, telemetry or viewing-history persistence in the documented implementation.

## Try the demonstration

Run `npm run dev:preview` and open the loopback URL printed by Vite. The standalone preview uses synthetic subtitles and a small synthetic dictionary; it does not require the extension. Choose Spanish and select **fui**, or English and select **bank**, to explore multiple interpretations.

For video playback, open `/overlay-test.html` on the same local server and select a local video and the synthetic TTML fixtures. The simulated streaming player is available at `/netflix-test.html`.

## Engineering results

The following figures are reported in the project verification records; they are not claims of independent certification or public-release readiness.

| Metric | Reported result |
| --- | ---: |
| Dictionary target lemmas | 9,000 |
| Target lemmas with definitions | 8,605 (95.61%) |
| Indexed spellings | 156,948 |
| Automated tests | 209/209 |
| Successful build targets | 4 |
| Identical generated file hashes in reproducibility checks | 69/69 |
| Reconstructed candidate archives matching byte-for-byte | 3/3 |
| Known dependency advisories at the last audit | 0 |
| Confirmed exposed project credentials in the inspected scope | 0 |
| Unresolved confirmed medium, high or critical vulnerabilities in the assessed scope | 0 |

Evidence: [dictionary coverage](docs/milestone-12.5.md), [release assessment](docs/milestone-16.md), [build integrity](docs/release-builds.md) and [security assessment](docs/security-review.md). The dictionary coverage figure measures definitions for the selected target lemmas, not coverage of arbitrary subtitle text.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Extension | Chromium Manifest V3, WXT |
| Interface | Vue 3, TypeScript |
| Build and preview | Vite, Node.js, npm |
| Subtitle processing | TTML, HTML video APIs, word segmentation |
| Dictionary pipeline | Python, local dictionary packs |
| Persistence | IndexedDB, extension storage |
| Scheduling | FSRS 6.0 via ts-fsrs |
| Verification | Vitest, Python tests, TypeScript checks, Gitleaks |

## Architecture

```mermaid
flowchart TD
    T[Local TTML tracks] --> P[TTML parser and track state]
    V[HTML video clock] --> S[Playback synchronization]
    P --> S
    S --> O[Vue subtitle overlay]
    O --> W[Lower-track word interaction]
    W --> B[MV3 background worker]
    B --> D[(Offline dictionary IndexedDB)]
    K[Python dictionary preprocessing] --> F[Local dictionary packs]
    F --> I[Options: validated pack installation]
    I --> D
    B --> W
    W --> E[Explicit vocabulary save]
    E --> A[(Personal vocabulary and review stores)]
    A <--> R[Options: vocabulary and FSRS review]
```

The overlay mounts in a closed shadow root. Subtitle documents and unsaved lookup state remain in memory. Appearance and interaction preferences use extension storage; dictionaries and explicitly saved vocabulary use separate extension-origin IndexedDB databases. Review scheduling operates on saved vocabulary snapshots, including after dictionary removal.

## Local development and testing

Verified development environment: Node 24.5.0 and npm 11.4.2.

```sh
npm ci --ignore-scripts
npm test
npm run typecheck
npm run dev:preview
```

| Target | Build command | Raw development output |
| --- | --- | --- |
| Chrome (loopback) | `npm run build` | `.output/chrome-mv3` |
| Edge (loopback) | `npm run build:edge` | `.output/edge-mv3` |
| Standalone preview | `npm run build:preview` | `dist` |
| Experimental Edge watch-page build | `npm run build:edge:netflix` | `.output/netflix/edge-mv3` |

For a fresh local extension test, use the verified nonzero-version candidate ZIP described in the [build guide](docs/release-builds.md). Extract it into a dedicated directory, enable Developer mode in `chrome://extensions/` or `edge://extensions/`, and select **Load unpacked** with the folder containing `manifest.json`.

For an existing installation, retain the same directory, browser profile and extension identity. Reload the existing extension rather than uninstalling it. See the [user guide](docs/user-guide.md) and [troubleshooting](docs/troubleshooting.md).

### Offline dictionaries and review

Generate trusted local packs using the [dictionary pipeline instructions](scripts/dictionaries/README.md). Install `scripts/dictionaries/work/{de,es,en}-top3000.dict` individually through Extension options. These development artifacts are excluded from builds and have incomplete coverage.

Load a lower TTML track with a known language, select a word and choose **Save vocabulary** for the desired interpretation. In Extension options, use **Saved vocabulary** to manage entries or **Review** to start a 10-, 20- or 50-presentation FSRS session.

## Security and privacy

- Ordinary content-script access is restricted to loopback fixtures; the separate experimental build matches only Netflix watch routes.
- The documented extension API permission is `storage`; the DevTools observer is declared separately through `devtools_page`.
- Subtitle rendering uses text rather than HTML insertion. Input validation, bounded subtitle processing, dictionary installation checks and transactional storage protections are documented in the security assessment.
- The December 21, 2026 local audit used Gitleaks 8.30.1 and supplementary inspection of Git history, generated artifacts and ignored project files. No genuine exposed project credentials were reported.
- No subtitle documents or viewing history are persisted. Vocabulary and review data are saved locally only through explicit user actions and review interactions.

See [security assessment](docs/security-review.md), [dependency inventory](docs/dependency-inventory.csv) and [draft privacy policy](docs/privacy-policy-draft.md). The assessment is moderate, scope-limited assurance, not a formal security certification. Report issues privately using synthetic examples; never include credentials, signed URLs, real subtitle payloads or profile data.

## Status and limitations

The project is a personal-use MVP. M14 is accepted; M16 candidate builds and automated security checks have been reported as verified, with final browser acceptance and stable-release decisions still pending in the supplied records. The documented candidate version is `0.1.0.2`; raw development metadata is `0.0.0`. No stable version is asserted here.

- Dictionary coverage is incomplete, and publisher authenticity depends on trusted sources.
- Uninstallation, profile deletion or extension identity changes can erase personal data; portable backup is not implemented.
- Native video-only fullscreen and Picture-in-Picture are outside the supported overlay surface.
- The experimental Edge integration requires separate platform authorization. New track acquisition depends on DevTools and explicit observation; missing response bodies are not recovered or replayed. Browse-to-watch navigation may require refreshing the watch page.
- M9 and M11 remain deferred; M15 was removed. Public package distribution, dictionary redistribution and browser-store submission are outside scope.

See [manual release checks](docs/milestone-16-acceptance.md), [open decisions](docs/release-blockers.md) and [experimental integration](docs/netflix-integration.md). This README does not authorize live platform testing or distribution.

## Development documentation

| Topic | Documentation |
| --- | --- |
| Appearance and controls | [M10](docs/milestone-10.md) |
| Interactive words | [M12.2](docs/milestone-12.2.md) |
| Offline dictionary installation | [M12.3](docs/milestone-12.3.md) |
| Anchored lookup interface | [M12.4](docs/milestone-12.4.md) |
| Multilingual dictionary coverage | [M12.5](docs/milestone-12.5.md) |
| Vocabulary management | [M13](docs/milestone-13.md) |
| Spaced repetition | [M14](docs/milestone-14.md) |
| Release and security assurance | [M16](docs/milestone-16.md) |
| Detailed historical test procedures | [README development reference](docs/readme-development-reference.md) |

## License

Consult the repository's current root `LICENSE` file for the applicable project license. The maintainer has reported selecting a Creative Commons license, but the exact variant has not been verified in the supplied materials. The earlier GPL-3.0-only proposal is historical and is not an assertion of the current license grant.

Third-party dependencies, dictionaries and upstream datasets retain their respective terms. See [third-party notices](docs/third-party-notices.md) and [release compliance](docs/release-compliance.md). No additional license grant is made by this README.
