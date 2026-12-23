# M17 owner acceptance

Also complete the [M17.1 supplement](milestone-17.1-acceptance.md). For version comparisons use trusted packs with distinct counts or read the installed version prefix from the Remove prompt and cancel. No version hash is displayed on a card.

All browser checks are pending. Record browser, build, profile, date and tester here ______. Use a test profile with the same extension ID and unpacked path across upgrades. Never uninstall or clear storage. Keep trusted copies for every pack you intend to remove. Use a separate test profile for empty slots or destructive scenarios if necessary. Prepare a saved and rated test word before upgrading. Record only nonsensitive results.

Follow the [user guide](user-guide.md) for the loopback build. Run `npm.cmd run dev:preview` and use `http://localhost:5173/overlay-test.html` (adjust port as printed), local fixture.webm and demo/en.ttml primary plus demo/de.ttml secondary under scripts/dictionaries (video in work/). Use the extension fixture, not the standalone preview. Use existing work/de-top3000.dict and a different compatible German sample or pilot for swaps. Use disposable copies only for corruption tests. Restore test prerequisites between cases as needed.

|ID|Precondition|Steps|Expected|Actual|Pass/fail|
|---|---|---|---|---|---|
|M17-01|Same profile and unpacked path|Record extension ID, installed versions, saved item and review state before reloading M17. Open Details → Extension options.|ID and existing data match the baseline.|____|Pending|
|M17-02|Options open|Visit Review then Offline dictionaries.|Dashboard opens and the active navigation button changes.|____|Pending|
|M17-03|Dashboard ready|Read each heading.|German / Deutsch, Spanish / Español and English appear once each.|____|Pending|
|M17-04|Known install list|Compare badges and overview to baseline.|Correct count and Install or Replace actions.|____|Pending|
|M17-05|Wide window|Inspect spacing, status text and controls.|Headings, figures and actions remain distinct and aligned.|____|Pending|
|M17-06|Known pack installed|Expand Dictionary sources and notices below the cards. Compare attribution and visible counts with the trusted pack report.|Counts and notices match. Legacy gaps show no invented values.|____|Pending|
|M17-07|Empty language|Choose Install from file for that language and select a matching trusted pack.|No confirmation. Success and changed badge follow completion.|____|Pending|
|M17-08|Another empty language|Install a large matching pack. Observe while it runs.|Busy feedback, disabled writes, byte progress when available, then committed metadata.|____|Pending|
|M17-09|Empty slot or replaceable test pack|Select a plain text copy named bad.dict. Confirm if replacing.|Invalid format, no changed version.|____|Pending|
|M17-10|Previous failure|Read error and select a valid file again.|Actionable text without paths. A retry is possible.|____|Pending|
|M17-11|German card|Choose a Spanish pack and confirm if prompted.|Mismatch message. Neither language changes.|____|Pending|
|M17-12|German installed|Choose a different trusted German pack and cancel confirmation.|Prompt identifies current version and preservation. Original remains.|____|Pending|
|M17-13|Two compatible German packs|Repeat and confirm replacement.|Version changes after success. New metadata matches selected pack.|____|Pending|
|M17-14|Installed German|Choose a damaged copy of a different German pack with a changed last byte. Confirm.|Integrity failure. Prior version remains.|____|Pending|
|M17-15|Failed replacement|Retry a known German word on the fixture.|Prior pack still returns the expected entry.|____|Pending|
|M17-16|Installed German|Click Remove and cancel.|Current version and lookup remain.|____|Pending|
|M17-17|Trusted reinstall file available|Remove German and confirm.|Prompt names German and preservation. Removal reported. Install becomes available and lookup reports absent.|____|Pending|
|M17-18|German absent|Reinstall trusted German pack.|Metadata and lookup return.|____|Pending|
|M17-19|Saved item recorded|Compare Saved vocabulary during absence and after reinstall.|Same word, context available in the saved record and definition snapshot. No duplicate.|____|Pending|
|M17-20|Rated item recorded|Compare Review and saved scheduling information during absence and after reinstall without rating again.|Visible history and scheduling remain consistent with elapsed time.|____|Pending|
|M17-21|Same unpacked path|Reload extension in place. Reopen Options.|Same extension ID, no reset or reinstall prompt.|____|Pending|
|M17-22|After reload|Compare versions and counts then look up a known word.|Installed dictionaries persist.|____|Pending|
|M17-23|Local files available|Disconnect external network. Refresh, inspect sources and install an available test pack.|Management works offline without downloads.|____|Pending|
|M17-24|Keyboard only|Tab and Shift+Tab through actions. Activate file picker and summary with keyboard.|Logical order, readable names and native keyboard behavior.|____|Pending|
|M17-25|Keyboard and screen reader|Inspect focus outlines. Cancel native confirmation then confirm a removal. Listen for result.|Visible focus, cancel retains control, removal returns to Install and status is announced.|____|Pending|
|M17-26|Narrow window|Test 320 CSS pixels and 200% zoom. Expand details.|Text and controls wrap. No page-level horizontal scroll or obscured focus.|____|Pending|
|M17-27|Large import|Rapidly activate Install and other management controls.|Single submission. Conflicting writes disabled until completion.|____|Pending|
|M17-28|German demo loaded|Near 17 seconds select gegangen in lower subtitle.|Entry for gehen appears with English definitions.|____|Pending|
|M17-29|Demo playing|Seek, pause, resume and close lookup with Escape.|Both tracks stay aligned. Closing lookup leaves playback paused.|____|Pending|
|M17-30|Options open|Visit Saved vocabulary and Review, then return.|Lists and normal controls remain usable.|____|Pending|
|M17-31|Two Options windows on same version|Replace in A. Attempt stale removal or another replacement in B.|B reports change and reloads list. A’s version survives.|____|Pending|
|M17-32|Two Options windows on empty slot|Install in A. Submit different pack for same slot from stale B.|B cannot replace without new confirmation.|____|Pending|
|M17-33|New installation with known byte count|Compare the card size with the original file size divided by one million.|Correct rounded MB, or bytes for small samples. Unknown legacy sizes omitted.|____|Pending|
|M17-34|Noncritical fixture profile|Close Options mid-import, reopen and refresh.|After recovery only a committed version is active. No partial dictionary or invented success.|____|Pending|
|M17-35|Installed version|Select the identical file again and confirm.|Already installed message. Version unchanged.|____|Pending|

Owner decision and date ______
