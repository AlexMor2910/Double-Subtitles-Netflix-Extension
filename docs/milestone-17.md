# M17 · Offline dictionary management

See [M17.2](milestone-17.2.md) for the shared Options presentation and current palette.

M16 remains accepted. This record describes the initial M17 Options implementation. [M17.1](milestone-17.1.md) supersedes the card layout, totals and source disclosure described below and adds movable overlay controls. [Owner acceptance](milestone-17-acceptance.md) is pending. No new package or release.

## Design and architecture

The old single picker implicitly selected a language from a pack and could replace or remove without confirmation. Options now keeps Dictionaries mounted when visiting other sections. DictionaryCard renders each supported language and exposes a labeled native file picker through a button. Native confirmations identify the previous version. The primary action is the focus destination after removal unless focus has moved elsewhere.

useDictionaries coordinates initial recovery, refresh, file selection, confirmation, waiting, byte import, finalization, outcome and retry. A single busy guard blocks overlapping actions within the page. Block callbacks report the fraction of file bytes processed after each block transaction. After the last callback the indicator becomes indeterminate until count checks and the final transaction finish. Fast operations may skip visible phases. A separate read error hides stale controls and preserves the write outcome.

The background worker handles lookup and vocabulary messages only. Options already owns the File and calls dictionaryStore directly. Moving imports to the worker would add transfer and lifecycle risks. No worker progress channel or communication error is applicable. No polling, additional permissions, network services or new dependencies.

## Metadata and performance

The dashboard reads active records. It never scans entries for statistics. Source details fetch the version manifest on demand, omit block arrays and ignore late responses for superseded versions. Target coverage uses defined / targets from validated vocabulary metadata. It describes a selection, not the entire language. English definitions and attribution remain visible. The displayed short version expands to the full manifest digest.

New activations include optional packBytes from File.size. The pack format and IndexedDB version stay unchanged. Original manifest serialization length cannot reliably be recovered from older records. Missing figures are omitted and totals require complete data across installed supported cards. MB uses decimal units and excludes index overhead. No production timing, capacity or visual benchmarks were run. Existing block processing still runs in Options and large packs may cause pauses.

## Security and recovery

The file extension check is a convenience. Management passes the expected language and active version (including absence) to install. Under the existing exclusive write lock the validated manifest must match a supported card and the current active version must match the expectation. Removal retains its existing version guard. Existing two-argument store callers remain compatible. Other windows can show old data until Refresh or a write attempt. Operations can wait behind the lock.

Manifest and block limits, SHA-256 checks, schema and row validation, quota estimation, staging cleanup and atomic activation remain in place. Lookup can read the prior active version while staging. Normal transaction contention can delay reads. Closing Options may leave uncommitted staging for the next recovery. Refresh checks current state, it cannot reconstruct a lost operation history. No cancellation or persistent failure log. Failed writes leave the prior active version in place. Personal snapshots, UUIDs and FSRS state live separately. Synthetic IndexedDB tests compare saved and rated data across failure, successful replacement and removal.

Pack strings are text, including provenance URLs. Error messages use known categories or a generic retry message. No raw exceptions are displayed. Hashes cannot authenticate publishers or verify reported linguistic accuracy. Large valid inputs can still consume quota and CPU. A pack outside the three supported language codes is outside dashboard scope. No changes to packs, lookup, review, export, subtitle acquisition or language coverage.

## Offline verification

Started clean on master at 02fb24e. Baseline npm test passed 192 tests in 26 files. An intermediate run exposed a missing focus step in a new keyboard test and a timeout in observer diagnostics. The test now focuses Remove before activating it. A three-worker rerun passed without changing timeouts. Final npm test -- --maxWorkers=3 passed 211 tests in 27 files including 19 new tests, zero failed or skipped (90.28 s). Existing pack-security coverage was extended as well.

Python unittest discovery passed 12 tests and node --test verify.ts passed five in scripts/dictionaries. The isolated TypeScript check from M12.5 passed. npm ls --all passed. Dependency manifests are unchanged. No online advisory scan under the offline constraint. Browser behavior, native dialogs, screen-reader output and actual profile persistence require owner verification. No automated result grants acceptance.

Extension typecheck, Chrome build, Edge build, Edge Netflix build, preview build and git diff --check passed. No browser was launched.
