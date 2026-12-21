# M12.5 manual acceptance

**Milestone accepted and completed by user decision. Individual checks remain unverified.** None of the following 64 checks has a recorded user pass. Repeat A–E for each browser. Record browser, build, language, version digest, check number, actual outcome and any failure stage. Automated evidence is separate in the [report](milestone-12.5.md).

## Setup

Run from the repository root in Windows PowerShell with Node 24, Python 3.13 and installed dependencies. Use npm.cmd ci on a clean checkout. The local files are already generated. To reproduce the data from verified cached archives, run the following. For missing inputs see [pinned acquisition and legacy packs](../scripts/dictionaries/README.md).

```powershell
$env:PYTHONUTF8='1'
Push-Location scripts/dictionaries
python frequency.py de es en
python expand.py de es en
python -m unittest discover
Get-FileHash work/*-top3000.dict | Format-List
Pop-Location
npm.cmd run build
npm.cmd run build:edge
npm.cmd run build:edge:netflix
npm.cmd run build:preview
```

With all six validation packs and ffmpeg available, these optional local checks also generate work/fixture.webm and the invalid test packs. No live streaming platform is involved.

```powershell
node scripts/dictionaries/browser.mjs --chrome --expanded --popover --sweep
node scripts/dictionaries/browser.mjs --expanded --popover
node scripts/dictionaries/browser.mjs --chrome --expanded --fresh
```

Enable Developer mode at chrome://extensions or edge://extensions. Load unpacked .output/chrome-mv3 or .output/edge-mv3. Reload existing installations and refresh playback tabs. Run `npm.cmd run dev:preview` and open http://localhost:5173/overlay-test.html on the printed port. Choose scripts/dictionaries/work/fixture.webm. Under Bilingual subtitles → Tracks enable interaction. Use the Secondary file picker with no Primary initially. Load scripts/dictionaries/demo/de.ttml, es.ttml or en.ttml. Each has four 15-second cues. Seek to 2, 17, 32 or 47 seconds and pause for inspection. The standalone preview at / uses synthetic results.

## A · Management

1. Open Details → Extension options. Install scripts/dictionaries/work/de.dict as a baseline, then de-top3000.dict from that folder.
2. Install es-top3000.dict.
3. Install en-top3000.dict. Expect three rows.
4. Compare Version against the manifest digest in bytes 8–71, distinct from the entire file hash. Use the PowerShell snippet below.
5. Check 3,000 targets each, with 2,790 / 2,790 / 2,993 resolved and defined in de/es/en order.
6. Verify 29,726 / 111,656 / 18,474 indexed spellings.
7. Inspect Source details for English Wiktionary, Kaikki, FrequencyWords, licenses, changes and hashes.
8. Replace English with en-pilot.dict, then restore en-top3000.dict. Installing it twice should report Already installed.
9. Observe progress during replacement. Keep the page open until Installed.
10. Try broken.dict, incompatible.dict and bad-credit.dict. Verify clear errors and unchanged German version and lookup. Close options mid-import of de-pilot.dict and reopen for recovery. Restore the expanded version if the import finished.
11. Remove German, check Spanish still works, then reinstall German.

```powershell
Get-ChildItem scripts/dictionaries/work/*-top3000.dict | ForEach-Object {
  $s=$_.OpenRead()
  try { $b=New-Object byte[] 72; [void]$s.Read($b,0,72); $_.Name; [Text.Encoding]::ASCII.GetString($b,8,64) }
  finally { $s.Dispose() }
}
```

## B · Conversation

12. German cue 2, select Bank. Look for bench and financial readings.
13. Select gehen in cue 1.
14. Select du and mit in cue 1.
15. Spanish cue 1, select tiempo and dinero.
16. Select tengo and find tener.
17. Select para and el.
18. English cue 1, select coffee and water.
19. Select need and like.
20. Select or and a.
21. In English cue 2 check went, home, saw, children and house. Compare the pilot using the same cue. The current pilot even misses coffee. No claim about the prior user's exact session follows.
22. Check German in all cues. Known missing or definitionless spellings are Kommst, zur, Wo, Er, Die, Das and Hast. Other ordinary demo spellings yielded definitions in the automated check.
23. Check Spanish across cues, including café, banco and tiempo. Expect definitions throughout ordinary Spanish and English demo text.
24. Select zzzxqv in each final cue. Expect a missing word with language and selected spelling.

## C · Morphology and interpretation

25. Check ging and gegangen → gehen.
26. Check Häuser → Haus and Kinder → Kind.
27. Check besser → gut among alternatives.
28. Check Tienes and tengo → tener.
29. Check niños and niñas, including gender and plural evidence where provided.
30. Check comiéndolo → comer with the attached pronoun preserved.
31. Check went → go.
32. Check children → child.
33. Check better and best for good among the alternatives.
34. Navigate fui to ir and ser. Neither is identified as contextually correct.
35. Navigate saw for tool, cutting and see readings.
36. Check año, Sí and café. In a local copy replace año with ano. Expect no año match.
37. Verify Tienes retains its spelling, Don’t accepts its curly apostrophe and Bank keeps capital B. Try COFFEE in a copy, expecting no title-case fallback.
38. Inspect numbered English glosses and expand grammar and article details. Report questionable source readings separately.

## D · Offline and persistence

39. Disconnect external connectivity, keeping loopback running. Select familiar words.
40. Refresh and reload video and TTML. No previous selection or subtitle document should reappear.
41. Restart the browser using the same profile and reload the fixture.
42. Verify all versions and lookups again.
43. Stop the extension service worker in browser service-worker tools. Close worker inspection if necessary. Click fui and expect both readings.
44. In two tabs select different languages. Neither selection should affect the other.
45. Inspect page and worker network activity during lookup. Expect no external dictionary requests.

## E · Player and presentation

46. Hover lower words without lookup. Click near an edge and confirm an anchored panel within player bounds. Upper words remain inert.
47. Use arrow keys and Enter on a focused cue, navigate alternative readings and dismiss with Escape.
48. Scroll a dense result such as English go. Confirm all definitions and grammar remain reachable.
49. Verify loading then a clear miss for zzzxqv. Loading may be brief.
50. Remove English, look up coffee and verify the absent-pack state. Reinstall.
51. Start playback and click a lower word. Confirm default pause. Disable pause and repeat, then restore it.
52. Close with × or outside click and confirm no automatic resume. Resume manually and verify selection clears.
53. Enter and exit fullscreen and try 125% browser zoom. Check clipping and dismissal.
54. Load two languages, swap tracks and check only the new logical lower track responds with its own language.
55. Select several words rapidly. Only the last result should remain.
56. Use native play, volume and seek controls while the panel is present.
57. Change subtitle size, color and vertical position. Check anchoring and preference persistence.
58. Seek across 15, 30 and 45 seconds. Confirm text and selection follow the current cue.

## F · Authorized experimental integration only

Skip without platform authorization. Use .output/netflix/edge-mv3 and the [existing manual procedure](netflix-integration.md) in a separate profile. Install packs there separately. Do not save platform documents, URLs or credentials.

59. Verify existing subtitle acquisition on an authorized watch page.
60. Select ordinary lower words and inspect real definitions.
61. Check de, es and en metadata where available. Unknown language must stay unknown.
62. Exercise fullscreen positioning and dismissal.
63. Swap tracks and verify interaction follows the lower track.
64. Seek and navigate episodes. Verify synchronization and clearing of stale selections.

## Troubleshooting

Confirm build, profile, version and installed language first. For unknown language inspect xml:lang and actual selected track. Check word boundaries separately, especially hyphens. Compare exact NFC spelling, case and accents with work/CODE-top3000.targets.json, then inspect work/CODE-top3000.report.json and work/CODE-sweep.json. A headword can be present with only unresolved links. A missing dictionary, unavailable worker and failed request each require separate diagnosis. For a read error regenerate into the normal work directory. For quota errors free space safely. Reopen options to clear staging and compare the old version before retrying. Never disable integrity checks.
