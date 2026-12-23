# M17.4 · Quick access owner checklist

The owner confirmed that the existing Options UI was sufficient and basic dragging worked before M17.4. This does not establish fullscreen, persistence, accessibility or earlier milestone acceptance. Every case below is pending.

Record date, browser version, profile, build, tester and extension ID ______. Use the matching unpacked loopback build at the same path. Never uninstall or clear data. Use a separate test profile for empty states. Use trusted sample packs and a disposable review entry. Do not load a live watch page.

Follow the [user guide](user-guide.md). From the repository run `npm.cmd run dev:preview`. Use `http://localhost:5173/overlay-test.html` with the printed port and scripts/dictionaries/work/fixture.webm. Load scripts/dictionaries/demo/en.ttml as Primary and de.ttml as Secondary. The standalone preview is the root URL. Use the fixture’s Fullscreen player button for container fullscreen.

|ID|Preconditions|Reproduction steps|Expected result|Actual result|Pass/fail|
|---|---|---|---|---|---|
|M17.4-01|Matching unpacked M17.4 build|Record ID, stored data and settings. Reload the existing extension in place without uninstalling.|Same ID and data. No new permissions.|____|Pending|
|M17.4-02|Edge|Open the Extensions menu (puzzle piece).|Bilingual Subtitle Overlay is listed.|____|Pending|
|M17.4-03|Extension listed|Choose Show in toolbar in Edge or the pin in Chrome.|The browser shows its toolbar icon.|____|Pending|
|M17.4-04|Pinned extension|Activate the icon.|A compact popup opens with three clearly named choices.|____|Pending|
|M17.4-05|Popup visible|Inspect at ordinary scaling and increased zoom.|Sky-blue accents, legible dark text, distinct icons and complete labels.|____|Pending|
|M17.4-06|Popup visible|Choose Offline dictionaries.|Options opens with Offline dictionaries selected.|____|Pending|
|M17.4-07|Reopen popup|Choose Saved vocabulary.|Saved vocabulary appears directly.|____|Pending|
|M17.4-08|Reopen popup|Choose Review.|Review setup appears without submitting a grade.|____|Pending|
|M17.4-09|No packs or words in separate test profile|Try each choice.|Navigation remains available. Empty states work.|____|Pending|
|M17.4-10|No Netflix tabs|Use the toolbar on an unrelated blank tab.|All shortcuts remain available.|____|Pending|
|M17.4-11|No video or subtitles|Open Saved vocabulary from the extensions menu.|Options opens without a player.|____|Pending|
|M17.4-12|Offline|Disconnect external network and open each shortcut.|Local navigation and stored data remain available.|____|Pending|
|M17.4-13|Keyboard only|Focus the toolbar icon, open popup, Tab and Shift+Tab. Activate with Enter or Space.|Focus moves in reading order. One activation opens one tab.|____|Pending|
|M17.4-14|Screen reader and keyboard|Inspect shortcut names and focus indicators.|Labels match Options, icons are silent and focus remains visible.|____|Pending|
|M17.4-15|Each destination|Compare its fragment and current tab label.|dictionaries, vocabulary and review correspond to the three labels.|____|Pending|
|M17.4-16|Directly opened Options|Switch between sections using ordinary controls.|Navigation works normally.|____|Pending|
|M17.4-17|All Options pages closed after work is saved|Use browser Extensions → Details → Extension options.|Existing management route still works.|____|Pending|
|M17.4-18|Options URL without fragment|Open the URL in a new tab.|Offline dictionaries is selected.|____|Pending|
|M17.4-19|Reopen popup repeatedly|Choose the same destination twice in separate launches.|Each deliberate launch creates a fresh tab. Earlier tabs remain intact.|____|Pending|
|M17.4-20|One shortcut activation|Attempt rapid repeat activation before popup closes.|Pending navigation blocks repeated submissions.|____|Pending|
|M17.4-21|Active test review with answer revealed|Open another section via popup. Return to the original tab.|Session and revealed answer survive. No automatic grade.|____|Pending|
|M17.4-22|Large trusted dictionary installing|Open another Options page from popup. Return to original tab.|First tab continues. A new dictionary list may wait for the write lock.|____|Pending|
|M17.4-23|Existing extension Options URL|In a new tab load the same URL with #unknown or #%zz appended.|Offline dictionaries appears. No external navigation or command.|____|Pending|
|M17.4-24|Loopback build|Open the synthetic fixture and load the local video and two demo tracks.|Existing overlay appears.|____|Pending|
|M17.4-25|Overlay visible|Inspect the gear and tooltip.|Open extension options is available next to existing controls.|____|Pending|
|M17.4-26|Overlay visible|Click the gear.|New Options tab opens at Offline dictionaries.|____|Pending|
|M17.4-27|Known widget position|Compare before and after clicking the gear.|No drag begins and placement stays the same.|____|Pending|
|M17.4-28|Fixture playing|Drag grip toward each corner and center.|All controls stay reachable, including the gear.|____|Pending|
|M17.4-29|Dragging|Release over the gear area without a separate click.|No Options tab opens.|____|Pending|
|M17.4-30|Moved widget|Activate the gear, return to the fixture and use it again.|One new tab per deliberate click.|____|Pending|
|M17.4-31|Saved placement|Refresh fixture after the setting settles.|Widget returns to its relative placement.|____|Pending|
|M17.4-32|Tracks panel|Use existing language and file selection after returning.|Selections and controls remain available.|____|Pending|
|M17.4-33|Two tracks selected|Swap twice.|Order reverses and returns.|____|Pending|
|M17.4-34|Overlay active|Switch Off, open Options via gear and popup, then switch On.|Both routes work with captions off. Returning does not toggle them.|____|Pending|
|M17.4-35|Custom appearance|Open Appearance after visiting Options.|Existing settings and controls remain.|____|Pending|
|M17.4-36|German dictionary and demo|Select gegangen near 17 seconds. Open the gear while paused, return and retry lookup.|Lookup for gehen works. Opening alone does not dismiss the paused selection or change tracks.|____|Pending|
|M17.4-37|Player-container fullscreen|Use gear, return to fixture and re-enter fullscreen as needed.|Gear available and reachable. Record any browser-driven fullscreen exit or playback changes.|____|Pending|
|M17.4-38|Keyboard and grip|Enter move mode, use arrows, confirm. Tab to gear and activate with Enter or Space.|Position saves. Gear activation does not move controls.|____|Pending|
|M17.4-39|Moved test widget|Use Appearance → Reset control position.|Default upper right restored. Other appearance settings stay intact.|____|Pending|
|M17.4-40|Standalone preview|Visit the Vite root page and use the synthetic overlay.|Extension-only gear omitted. Other controls still work.|____|Pending|
|M17.4-41|Installed packs|Compare languages, counts and credits with baseline.|Packs are still available.|____|Pending|
|M17.4-42|Saved vocabulary|Search a known word and inspect its snapshot.|Word, definition and saved details remain.|____|Pending|
|M17.4-43|Existing rated test word|Open Review without grading. Compare scheduling with baseline allowing elapsed time.|Existing progress retained. Opening does not save a rating.|____|Pending|
|M17.4-44|Customized captions|Compare colors, size and spacing with baseline.|Preferences persist.|____|Pending|
|M17.4-45|Settled settings and no active writes|Reload the extension in place and refresh the fixture.|Popup, gear, saved placement and personal data remain available.|____|Pending|
|M17.4-46|Chrome and Edge loopback builds|Repeat toolbar, direct destinations and fixture gear checks in each browser.|Record separate results. Both builds have equivalent entry points.|____|Pending|

## M17.4 supplementary toolbar layout checks

The owner confirmed that both quick-access mechanisms worked before this correction. The expanded toolbar placed the gear on a second row. Verify the updated layout on the same loopback fixture after reloading the extension and refreshing the page. The following checks remain pending.

|ID|Preconditions|Reproduction steps|Expected result|Actual result|Pass/fail|
|---|---|---|---|---|---|
|L01|Ordinary player width|Collapse the panel.|Grip, subtitle icon, plus, swap, On/Off and gear share one row.|____|Pending|
|L02|Ordinary player width|Expand the panel.|Grip, subtitle icon, LinguaScope, minus, swap, On/Off and gear share one aligned row.|____|Pending|
|L03|Both states|Toggle On/Off and inspect its neighbor.|Gear stays immediately after On/Off and remains fully visible.|____|Pending|
|L04|Moved widget|Expand and collapse repeatedly.|One gear remains. The widget retains its relative position.|____|Pending|
|L05|Collapsed at right edge|Expand and collapse.|Toolbar grows inward. All controls remain reachable.|____|Pending|
|L06|Collapsed at left edge|Expand and collapse.|Left edge stays in bounds. No page scrolling.|____|Pending|
|L07|Both states|Drag the grip horizontally, vertically and diagonally.|Movement and boundary enforcement work without opening Options.|____|Pending|
|L08|Both states|Activate the gear, return to the fixture and repeat in the other state.|Options opens each time without starting a drag.|____|Pending|
|L09|Expanded widget|Resize from ordinary to narrow and back. Repeat after moving.|The label yields space first. Very narrow widths can wrap controls. All remain accessible without horizontal page scrolling.|____|Pending|
|L10|Two tracks and custom appearance|Check selection, swap, visibility and Appearance after toggling the panel.|Controls work and existing caption preferences are preserved.|____|Pending|

Owner decision and date ______
