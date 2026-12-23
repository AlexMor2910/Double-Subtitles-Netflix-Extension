# M17.1 · Dictionary cards and movable controls

The owner confirmed basic dragging and was satisfied with the dictionary improvements. Other manual checks remain pending. [M17.2](milestone-17.2.md) updates Options styling only.

M16 remains accepted. M17 and this supplement await owner acceptance. Work started on master at 02fb24e with the uncommitted M17 implementation in place. No release or version change.

## Dictionary presentation

The existing three cards use language codes, native names, status text, rounded surfaces and buttons with lower-edge depth. Scoped variables define accent, success, danger, text and surface colors, borders and corner radius. Options retains its light surface. The player uses its existing dark styling. No remote icons, fonts or branded assets.

The main figures are defined words from the selected headwords and indexed spellings including word forms. Entries and known file sizes are secondary. Older installations can omit size and some packs lack word statistics. The overview shows the installation count. The previous totals, targets, coverage and version display are removed from the dashboard. Confirmations retain a short version identifier. Full digests still guard replacements and removals.

Shared Dictionary sources and notices below the cards preserves English Wiktionary, Kaikki/Wiktextract and frequency notices, license reference and transformation and provenance metadata. Manifest reads are deferred until disclosure. Untrusted text stays escaped. See the [existing release assessment](release-compliance.md) for redistribution limitations. No new license decision.

The [M17 pipeline](milestone-17.md) still verifies files, stages replacements and commits before success. Import percentages come from the existing block callback. No dictionary data, schema, lookup behavior or personal storage changes in M17.1.

## Controls

The toolbar lives in SubtitleOverlay. The host follows the video and moves into the player container during fullscreen. The default remains eight pixels from the player’s upper right. A moved panel uses fixed positioning independent of the caption area. A pointer-transparent fixed reference supplies the current containing rectangle, including its origin. A normalized fraction of available travel on each axis maps to the same percentage of the containing block minus that percentage of the panel itself via CSS translation. This adapts to panel size, zoom and viewport changes without a polling loop. Oversized panels wrap or scroll. Native video-only fullscreen still hides the host.

Drag the grip or unused toolbar space. Pointer capture belongs to the toolbar. Interactive buttons are excluded. A four-pixel threshold filters jitter. Release commits, cancellation or lost capture restores the saved position and teardown releases capture. The keyboard alternative uses Enter or Space, arrows in 12-pixel steps and Enter or Space to save. Escape or focus loss cancels. No global movement shortcuts.

The optional controls field in the existing version-1 linguaScopeAppearance preference stores only numeric x and y from zero through one. Malformed coordinates fall back to original placement. Appearance → Reset control position removes only this field. Reset appearance preserves placement. The existing 250 ms preference debounce and pagehide/unmount flush apply. The standalone preview has no extension store. Storage failures can leave changes local to the page.

Geometry is read at drag start. Pointer updates paint CSS directly without dictionary queries, per-move writes, new timers, animation loops or player subscriptions. Live resize during capture can change the pointer offset until the next drag. Existing stacking keeps dictionary popovers above controls. An overlapping panel can be moved aside. Browser layout and device behavior remain unverified.

## Verification

|Suite|Fresh baseline|Final|
|---|---:|---:|
|Extension Vitest|211|234|
|Python dictionary|12|12|
|Isolated Node dictionary|5|5|
|Total|228|251|

Both Vitest runs used npm test -- --maxWorkers=3. Final run passed 28 files in 102.01 seconds. Added 22 movement and preference cases and one dictionary presentation case. Updated assertions for the revised labels and shared notices. A focused run caught the former heading-only Spanish label expectation. The corrected test checks both names separately. No final failures or skips.

Extension typecheck, isolated dictionary TypeScript check, Chrome, Edge, Edge Netflix and preview builds, npm ls --all and git diff --check passed. No new dependencies, permissions, host access, network services, telemetry, acquisition or scheduling changes. No live browser checks or performance benchmarks.

Complete the [M17 owner checklist](milestone-17-acceptance.md) and [44 supplementary cases](milestone-17.1-acceptance.md) before acceptance. Synthetic geometry and jsdom cannot certify layout, real pointer capture, fullscreen, screen-reader behavior or restart persistence.
