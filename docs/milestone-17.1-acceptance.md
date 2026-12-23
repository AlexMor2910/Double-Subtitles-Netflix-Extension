# M17.1 · Owner verification supplement

Complete alongside the [M17 checklist](milestone-17-acceptance.md). All results pending. Record browser/build, profile, date and tester ______.

Use the matching rebuilt loopback extension at the same unpacked path and ID, never uninstall. Follow the [user guide](user-guide.md). Run `npm.cmd run dev:preview` and open `http://localhost:5173/overlay-test.html` using the printed port. Use scripts/dictionaries/work/fixture.webm with scripts/dictionaries/demo/en.ttml as Primary and de.ttml as Secondary. Use the player container for fullscreen. Native video-only fullscreen hides the overlay by design.

Prepare trusted local German packs with different counts, a Spanish pack, an empty slot in a test profile and a disposable damaged copy. Keep originals. Restore prerequisites between rows. Wait for writes to settle and check for storage warnings. Report actual results and any unavailable hardware.

|ID|Precondition|Steps|Expected|Actual|Pass/fail|
|---|---|---|---|---|---|
|M17.1-01|Options open|Scan from heading through all languages.|Hierarchy is clear, consistent and easy to scan.|____|Pending|
|M17.1-02|Cards visible|Inspect rounded surfaces. Hover, press and release Refresh.|Buttons show depth, focus and pressed feedback without layout jumps.|____|Pending|
|M17.1-03|Installed pack|Inspect its tile, labels and status.|Correct code, English and native names, Installed, Replace and Remove.|____|Pending|
|M17.1-04|Empty slot|Inspect the uninstalled card.|Not installed, brief guidance, Install and no figures.|____|Pending|
|M17.1-05|Pack with trusted report|Compare both tiles, entries and known file size.|Defined selected words, indexed spellings and entries match their respective counts.|____|Pending|
|M17.1-06|Installed cards|Read every card.|No target lemma total.|____|Pending|
|M17.1-07|Installed cards|Inspect figures and labels.|No target coverage percentage.|____|Pending|
|M17.1-08|Installed cards|Scan secondary metadata.|No version hash on any card.|____|Pending|
|M17.1-09|Installed cards|Inspect controls.|No per-card Wiktionary or source disclosure.|____|Pending|
|M17.1-10|Installed packs|Expand Dictionary sources and notices below cards.|Wiktionary credit, license, provenance and applicable frequency credits remain accessible.|____|Pending|
|M17.1-11|Empty slot|Install a trusted matching .dict file.|Busy state ends with correct installed figures.|____|Pending|
|M17.1-12|Installed pack|Choose a different valid same-language pack and confirm.|New figures appear after success.|____|Pending|
|M17.1-13|Working pack|Confirm replacement with a damaged test copy. Retry known word.|Error is legible. Old figures and lookup survive.|____|Pending|
|M17.1-14|Reinstall file available|Cancel Remove then confirm once. Reinstall.|Cancellation changes nothing. Confirmed removal restores empty state. Reinstall works.|____|Pending|
|M17.1-15|Large test pack|Watch import, attempt repeated actions and then test wrong language.|Reported progress and busy states are readable. No duplicate write. Useful mismatch error.|____|Pending|
|M17.1-16|Options at 320 CSS pixels|View all states and expand notices.|Actions wrap, figures stay readable, no page-wide sideways scroll.|____|Pending|
|M17.1-17|Keyboard and screen reader|Tab through cards, notices and file actions. Cancel confirmation.|Visible focus, named language actions and announced outcomes.|____|Pending|
|M17.1-18|Existing Options and overlay themes|Inspect text, buttons and focus with normal system appearance settings.|Light Options and dark overlay remain readable.|____|Pending|
|M17.1-19|Fixture running|Drag grip toward top left and release.|Upper left reached with all controls accessible.|____|Pending|
|M17.1-20|Fixture running|Drag to top right.|Upper right reached.|____|Pending|
|M17.1-21|Fixture running|Drag to bottom left.|Lower left reached.|____|Pending|
|M17.1-22|Fixture running|Drag to bottom right.|Lower right reached.|____|Pending|
|M17.1-23|Fixture running|Move near the center and release.|Placement stays without snapping.|____|Pending|
|M17.1-24|Fixture running|Trace all four edges, including outside the video rectangle.|Both axes move freely across visible content.|____|Pending|
|M17.1-25|Fixture running|Pull beyond each edge. Release outside the grip.|Widget stays reachable. Page does not scroll or select text.|____|Pending|
|M17.1-26|Fixture running|Repeat fast diagonal moves using dots and blank toolbar space. Try a tiny jitter.|No stuck drag or unintended action. Tiny movement ignored.|____|Pending|
|M17.1-27|Moved widget|Open panel and select tracks. Use other toolbar buttons.|Controls work normally and do not start dragging.|____|Pending|
|M17.1-28|Playing fixture|Drag over adjacent buttons and release. Click player outside widget.|No incidental toggling, opening or swapping. Player receives outside interaction.|____|Pending|
|M17.1-29|Saved off-center location|Reload fixture. Reselect local video if needed.|Relative placement restored.|____|Pending|
|M17.1-30|Saved location|Reload the existing extension card and refresh fixture.|Placement retained without uninstalling.|____|Pending|
|M17.1-31|Saved location|Restart browser using the same profile. Reopen fixture.|Placement restored.|____|Pending|
|M17.1-32|Widget at edge|Resize to narrow and wide. Expand and collapse panel.|Entire compact bar reachable. Long settings scroll. Placement adapts.|____|Pending|
|M17.1-33|Known saved location|Enter fixture player-container fullscreen.|Widget is accessible inside fullscreen at corresponding location.|____|Pending|
|M17.1-34|Container fullscreen|Drag between opposite corners and release off-center.|Full visible area available and final position kept.|____|Pending|
|M17.1-35|Moved in fullscreen|Exit fullscreen.|Relative placement retained in ordinary content.|____|Pending|
|M17.1-36|Widget at edge|Change browser zoom up and down. Expand Appearance.|Bounds follow zoom and panel dimensions.|____|Pending|
|M17.1-37|Custom font size and moved widget|Open Appearance, Reset control position, collapse and reload.|Player upper-right default restored. Font and other settings unchanged.|____|Pending|
|M17.1-38|Grip focused|Enter, arrows, Escape. Repeat with Space, arrows, Enter. Try inactive arrow.|Cancel restores prior position. Confirm persists. Focus remains. Inactive arrows are not captured by the grip.|____|Pending|
|M17.1-39|Both demo tracks visible|Drag while observing a paused cue then resume.|Subtitle alignment and synchronization unchanged.|____|Pending|
|M17.1-40|German installed and interaction enabled|Choose gegangen near 17 seconds after moving controls away from cue.|Anchored lookup for gehen, pause preference and Escape work.|____|Pending|
|M17.1-41|Both tracks loaded|Use Swap twice after moving.|Order reverses then returns. Widget stays placed.|____|Pending|
|M17.1-42|Both tracks loaded|Switch Off and On after dragging.|Captions hide and return without repositioning.|____|Pending|
|M17.1-43|Saved location|Navigate between supported loopback fixtures, then return.|Same profile uses saved relative position across supported pages.|____|Pending|
|M17.1-44|Touch or pen available|Drag grip, interrupt with a system gesture if possible, then drag again.|Cancelled movement rolls back. No stuck capture or scrolling during drag.|____|Pending|

Owner decision and date ______
