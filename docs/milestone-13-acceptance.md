# M13 user acceptance

**M13 accepted and completed by user decision.** No individual manual results are inferred. Unreported checks remain pending user verification. Only the user performs browser actions. Record browser, build, profile, check number and outcome. Screenshots are optional. Use a disposable profile for removal tests. Extension uninstall or clearing profile data can permanently erase personal vocabulary.

## Quick start

In PowerShell at the project root with dependencies installed, run the build for your browser and start the local fixture server. If dependencies are missing use `npm.cmd ci --ignore-scripts` first.

```powershell
npm.cmd run build
npm.cmd run build:edge
npm.cmd run dev:preview
```

1. Enable developer mode in chrome://extensions or edge://extensions. Load unpacked `.output/chrome-mv3` or `.output/edge-mv3`. Reload if already installed. Keep the same profile and extension ID throughout.
2. In Details → Extension options, use **Install or replace** for each of `scripts/dictionaries/work/de-top3000.dict`, `scripts/dictionaries/work/es-top3000.dict` and `scripts/dictionaries/work/en-top3000.dict`. Existing matching installations can stay. These ignored local artifacts are required.
3. Open http://localhost:5173/overlay-test.html using the port printed by Vite. Refresh an existing tab after extension reload. Choose `scripts/dictionaries/work/fixture.webm`. Use **Bilingual subtitles → Tracks** to enable interaction and load `scripts/dictionaries/demo/de.ttml` as Secondary. Leave Primary empty initially. The standalone root preview uses synthetic data and cannot save.
4. At 17 seconds select **gegangen**. Choose **Save vocabulary** for **gehen**. Expect **Saved**, a paused video and the open popover. Check **ging** at 32 seconds. Find the single entry under **Extension options → Saved vocabulary**. Search for **gegangen** and inspect the snapshot.

Optional build commands are `npm.cmd run build:preview` (standalone dist) and `npm.cmd run build:edge:netflix` (`.output/netflix/edge-mv3`, existing authorized watch-page procedure only). The checklist requires no live service. Repeat loopback checks separately for Chrome and Edge. Profiles and builds do not share saves.

## A. Saving

1. Play the German fixture from 16 seconds. Select a lower word and check the dictionary opens.
2. Confirm a usable interpretation shows **Save vocabulary** after the status check. Close without saving and verify options has no new entry.
3. Save **gegangen → gehen** at 17 seconds, or verify the quick-start entry.
4. Switch Secondary to `scripts/dictionaries/demo/es.ttml`. Save **tiempo** at 2 seconds.
5. Load `scripts/dictionaries/demo/en.ttml`. Save **went → go** at 17 seconds.
6. Expect **Saved** only after the write completes. Repeated activation should leave one entry.
7. Check saving leaves the popover open without moving subtitles.
8. Confirm playback remains paused.
9. Confirm save clicks and keyboard activation do not trigger video controls.
10. Select **zzzxqv** at 47 seconds in English. Expect no save action. Verify unavailable results likewise.

## B. Identity

11. In German verify the saved **gehen** entry retains **gegangen**.
12. Check **ging** at 32 seconds and **gehen** at 2 seconds.
13. Expect **Saved** on the matching verb and one row retaining the first form.
14. In Spanish at 17 seconds select **fui** and save only **ir**.
15. Check **ser** is still unsaved in a fresh profile. Verify the section labels and jump buttons.
16. Explicitly save **ser** and expect separate entries.
17. Verify German, Spanish and English rows retain their dictionary languages. Compare other readings of **saw** in English.
18. Check **año** at 47 seconds in Spanish. In `scripts/dictionaries/demo/de-corrections.ttml` at 47 seconds compare **Morgen** and **morgen**. Save both separately and check case and accents in options.

## C. Management

19. Open Extension options → Saved vocabulary. Use Refresh if the page was already visible.
20. Check lemma, language, selected spelling when different, part of speech, gloss and local save date.
21. Expand Entry details and compare definitions, available grammar, explicit translations, credit and dictionary version with the saved reading.
22. Search **gehen**.
23. Search **gegangen**, then a nonexistent string. Check no matches and clear the field.
24. Filter by **de** and verify only German entries.
25. Filter by **es** and verify only Spanish entries.
26. Filter by **en**, then restore All languages.
27. Choose Alphabetical and check lemma ordering.
28. Compare Recently saved and Oldest saved.
29. Cancel a removal first. Then confirm removal of **tiempo** while keeping **gehen**.
30. Verify other entries and packs remain. Refocus playback and reopen **tiempo** to check the unsaved state.

## D. Persistence

31. Refresh playback and reload the fixture and German secondary track as needed.
32. Check **gehen** still shows Saved.
33. Restart the browser in the same profile.
34. Verify the list, definitions and original forms persist.
35. Open another loopback playback tab using the same extension.
36. Check saved state after refocusing. Try saving the same previously unsaved interpretation in both tabs. Refresh options and expect one row.
37. Replace German with `scripts/dictionaries/work/de-pilot.dict` through Install or replace.
38. Compare the saved **gehen** snapshot and original version with the pre-replacement values. Changed lexical content can be a different identity.
39. Remove the installed German dictionary with **Remove de** in dictionary management.
40. Check saved German details still work. A fresh German lookup should show no installed pack and no save action.
41. Reinstall `scripts/dictionaries/work/de-top3000.dict`.
42. Reopen **ging** and verify the original **gehen** is recognized.

## E. Regression

43. Load both tracks. Only the lower one should be interactive.
44. Verify hover highlighting and unchanged subtitle positions.
45. Verify selecting a playing word pauses playback.
46. Verify close, Escape and outside dismissal, with no automatic resume.
47. Check fullscreen placement near edges, scrolling and collision handling.
48. Seek and resume. Check timing on both tracks.
49. Change appearance and verify preferences survive reload.
50. Check play, seek and volume controls outside the popover.
51. Rapidly switch words and interpretations. Verify no stale status or accidental saves.
52. Use Tab, Enter and Space. Check focus indicators, nonmodal navigation, announcements for saving and errors, and readable detail and removal controls with a screen reader.
