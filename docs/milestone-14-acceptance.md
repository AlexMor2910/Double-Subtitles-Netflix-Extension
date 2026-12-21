# M14 user acceptance

**M14 accepted and completed.** The user reported the following 24 essential outcomes as passed. Parentheses identify clear corresponding checklist outcomes only. No inference of a specific browser, dataset, timing, extra substeps or 54 individual passes.

1. Existing vocabulary remained intact (2).
2. Existing vocabulary appeared as new.
3. Newly saved vocabulary became eligible (5).
4. Inflections did not create duplicates (6).
5. Sessions started.
6. English answers were initially hidden.
7. Revealed definitions matched snapshots.
8. All four rating buttons worked.
9. Calculated intervals appeared.
10. Successful ratings advanced the session.
11. Again gave a short learning interval.
12. Easy excluded the card from the immediate queue.
13. Learning cards became eligible when due.
14. Language filtering worked.
15. Session size was respected.
16. Session completion worked.
17. Committed reviews survived exit (31).
18. Unrated cards remained eligible (32).
19. Progress survived browser restart.
20. Concurrent reviews could not overwrite newer progress.
21. Review worked without an installed dictionary.
22. Vocabulary removal removed its review card.
23. Resaving a deleted word created a new card (45).
24. Existing subtitle and dictionary functionality worked.

Unreported details remain pending user verification. Record browser, profile, build and observed outcomes as useful. No screenshots required. Ratings change real schedules. Use disposable entries for destructive or repeated tests. Keep an existing M13 installation for migration verification. Do not uninstall it, clear storage or change the system clock.

## Quick start

From the repository root in PowerShell, install locked dependencies only if missing. Build the desired browser target.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run build
npm.cmd run build:edge
```

Reload the existing unpacked extension with the same profile and ID at chrome://extensions or edge://extensions. Chrome uses `.output/chrome-mv3` and Edge uses `.output/edge-mv3`. Close old options pages before reload. Open Details → Extension options → Review. Check the new count, select All languages and 20 presentations, then Start review. Recall the English meaning, Reveal answer, choose a rating and verify the next due time. Exit and reopen Review to check persistence. No dictionary installation is needed for an existing vocabulary collection.

The other outputs are `npm.cmd run build:edge:netflix` at `.output/netflix/edge-mv3` and `npm.cmd run build:preview` at `dist`. The standalone preview is isolated from personal data. No live service is needed.

## Fixture setup for additional cards

Use **Offline dictionaries** to install any missing local packs from `scripts/dictionaries/work/` using **Install or replace**. Files are `de-top3000.dict`, `es-top3000.dict` and `en-top3000.dict`. Matching M13 packs can stay. Start `npm.cmd run dev:preview` and open http://localhost:5173/overlay-test.html using the printed port. Refresh existing tabs. Choose `scripts/dictionaries/work/fixture.webm`, enable lower word interaction in Bilingual subtitles → Tracks and load a Secondary file from `scripts/dictionaries/demo/`.

- **de.ttml** at 17 and 32 seconds gives gegangen and ging. Save gehen only once.
- **es.ttml** at 17 seconds gives fui. Save ir and ser separately. At 47 seconds try año.
- **en.ttml** at 17 seconds gives went and saw. Save go and desired readings of saw.
- **de-corrections.ttml** at 47 seconds gives Morgen and morgen. Save additional distinct entries until at least eleven are eligible for limit testing.

For day-scale scheduling use an Easy preview on a new test entry, compare the committed time with the displayed interval and confirm immediate exclusion. For automatic long-interval transitions run `npm.cmd test -- tests/review.test.ts`. This non-browser suite advances explicit timestamps across learning, reviews and relearning in isolated fake IndexedDB. No production clock override or fixture import exists.

## A. Existing vocabulary

1. Reload the existing extension without uninstalling. Keep the profile, build path and ID.
2. Compare Saved vocabulary with M13 entries, including original spellings and dates.
3. Open Review and check the language and session controls.
4. Before rating anything, compare All languages new count with the pre-upgrade collection. Expect zero prior reviews.
5. Explicitly save an additional entry from playback. Refocus Review or press Refresh. Expect one more new card.
6. Select ging after saving gegangen. The same gehen reading should show Saved and leave counts unchanged.
7. Check that saving ir and ser for fui increases the count separately.

## B. Flashcard interaction

8. Start a session with at least four eligible cards.
9. Check the front shows the lemma, language and part of speech.
10. Check definitions and ratings are absent.
11. Choose Reveal answer.
12. Compare definitions, available translations, grammatical details, selected spelling and attribution with the snapshot in another options page.
13. Check Again, Hard, Good and Easy and their explanations.
14. Check the four calculated intervals. If more than 30 seconds elapse, refresh intervals before rating.
15. Choose Again on a new card when recall fails. Note its local due time.
16. Choose Hard on another card for difficult but correct recall.
17. Choose Good on another card for normal correct recall.
18. Choose Easy on another card for immediate recall.
19. Check each successful save advances to a hidden answer or completion and reports the scheduled time.
20. Try a double click on one rating. Expect a single advancement and no rating on the next card.

## C. Scheduling

21. Check rated entries leave the new count, including after reopening Review.
22. Compare next due times with previews anchored to answer reveal or interval refresh. Check the Easy day-scale example above.
23. Start another session immediately. Future cards should stay excluded.
24. After the short Again interval, refresh or rate the current card. A due learning card should take priority over new words. No waiting screen should appear.
25. Select German, Spanish and English individually. Verify sessions contain only that language and other counts are unchanged by filtering.
26. With at least eleven eligible items select 10. Check completion after ten rated presentations, including any repeats. Confirm 20 is the initial default and 50 is selectable.
27. Check completion reports the session count and remaining eligibility. Try Start another session and Return to Review.
28. Exhaust a small filtered queue. Expect no start action until eligible, and the earliest future time when scheduled. Refresh when due.

## D. Persistence and conflicts

29. Rate one card then exit with another answer revealed but unrated.
30. Reopen Review and start again.
31. Confirm the committed card retains its schedule.
32. Check the unrated entry remains eligible.
33. Restart the browser using the same profile.
34. Check counts, next due time and saved vocabulary. Reloading options should also preserve committed ratings.
35. Open two options pages on the same due card. Reveal both. Rate one, then submit in the other within 30 seconds. Expect a conflict and Reload queue. No overwrite should occur.
36. In a test profile replace German with `scripts/dictionaries/work/de-pilot.dict`.
37. Check the existing German snapshot and due state remain unchanged except for elapsed time.
38. Remove the German pack from Offline dictionaries.
39. Review an eligible saved German card without the pack. Compare its saved definition and credit.
40. Reinstall `scripts/dictionaries/work/de-top3000.dict`. Verify no schedule reset.

## E. Removal

41. In one options page present a disposable entry. In another, remove it through Saved vocabulary. Check that confirmation mentions progress.
42. Try rating the removed card. Expect a removal warning. Reload the queue and verify absence.
43. Verify unrelated saved cards and schedules remain.
44. Save the deleted lexical interpretation again from the popover.
45. Verify one new card and no restored schedule.

## F. Accessibility and regressions

46. Navigate controls using Tab and Shift+Tab. Check screen-reader status announcements and errors.
47. Use Enter or Space on Reveal answer. Check focus moves to the answer heading.
48. Activate a focused rating button with Enter or Space. Hold Enter and verify no second rating. Numeric shortcuts are intentionally absent.
49. Verify visible focus and understandable non-color feedback on question, answer and completion.
50. Check vocabulary search, language filtering, sorting, details and canceled deletion.
51. Check dictionary ambiguity navigation, saving and popover dismissal.
52. Verify lower-track-only interaction, hover, pause, synchronization, seeking and fullscreen.
53. Change appearance and check settings persist.
54. Verify native playback controls still work outside the popover.
