# M12.4 manual acceptance

The user accepted M12.4 as complete. No individual passes are inferred. All 64 checks remain available for optional verification. Record browser, build directory, pack versions, check number and observed outcome. Skip F without authorization.

## Setup

Use Windows PowerShell from the repository root, Node 24, Python 3.13 and installed npm dependencies. Use npm.cmd ci on a fresh checkout. The local work directory already has the six packs and fixture.webm. If missing, follow [pack preparation](../scripts/dictionaries/README.md) for the named inputs and small packs. Never change hashes to bypass drift. To recreate just the silent video with ffmpeg and generate synthetic files, run the following.

```powershell
npm.cmd run build
npm.cmd run build:edge
$dir='scripts/dictionaries/work'
if (!(Test-Path "$dir/fixture.webm")) {
  ffmpeg -f lavfi -i color=blue:s=320x180:d=60:r=2 -c:v libvpx "$dir/fixture.webm"
}
$tracks=@{de='gegangen ging Häusern'; es='fui fueron banco'; en='saw bank zzzunknown'; fr='bonjour'; und='test'; 'en-US'='bank went children working mice better read saw<br/>saw extraordinarilylongsyntheticword bank'}
foreach ($code in $tracks.Keys) {
  $xml='<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttp="http://www.w3.org/ns/ttml#parameter" ttp:tickRate="1000" xml:lang="{0}"><body><div><p begin="0t" end="45000t">{1}</p><p begin="45000t" end="59000t">bank</p></div></body></tt>' -f $code,$tracks[$code]
  Set-Content -Encoding utf8 "$dir/$code.ttml" $xml
}
npm.cmd run dev:preview
```

Enable Developer mode at chrome://extensions or edge://extensions. Load unpacked .output/chrome-mv3 or .output/edge-mv3. Reload an existing install and refresh playback tabs. Under Details → Extension options install de.dict, es.dict and en.dict from scripts/dictionaries/work. Repeat A–E in each browser.

Open http://localhost:5173/overlay-test.html using the actual printed port. Choose fixture.webm. In Bilingual subtitles → Tracks enable interaction and load de.ttml as Primary and en.ttml as Secondary. Use the first 45 seconds. Change Secondary to the named file for each test. The root URL is the separate synthetic preview.

## A · Basic interaction

1. Hover saw below and check the background highlight.
2. Wait two seconds. No panel should open.
3. Repeat during playback. Time should advance.
4. Click saw and expect a nearby dictionary.
5. Move away. Check solid underline and selected background.
6. Hover and click upper gegangen. No lookup should occur.
7. Play and select below. Expect default pause.
8. Disable pause on selection and repeat. Time should advance. Restore pause.
9. Clear Primary and repeat. Expect the same result.

## B · Presentation

10. Load de.ttml below. Select gegangen for English senses of gehen.
11. Load es.ttml and select fui for English definitions.
12. Load en.ttml and select saw for independent saw and see readings.
13. Check saw stays in the header when navigating to see.
14. Return to fui and use both ir and ser entry shortcuts.
15. Check several numbered senses under ir.
16. Select bank in English and check long text wraps.
17. Scroll to the last entry and inspect grammatical disclosures where present.
18. Expand Source article. Check the Wiktionary URL and contributor credit.
19. Select zzzunknown. Expect absence from the installed dictionary.
20. Remove English in options. Retry the selected word. Expect installation guidance. Restore en.dict.
21. Load fr.ttml without a French pack. Expect unsupported on bonjour.
22. Load und.ttml. Check Tracks for unknown language and inert words.
23. In the standalone preview select en. Try Slow, error, unpacked, installing, unavailable and Dense. Check loading, failure, distinct pack states and access to sense 40.

## C · Positioning

24. Return to playback and load en-US.ttml. Check the pointer tracks the selected word where space permits.
25. Adjust font size until the first line fills most of the player. Select the leftmost word and check the left margin.
26. Select the rightmost word and check the right margin.
27. Raise captions in appearance settings and select again. Check placement below when space allows.
28. Select saw on each line. Verify the correct occurrence is highlighted.
29. Select bank and scroll. Header and close must remain reachable.
30. Narrow the window to about 340 CSS pixels. Check compact scrolling.
31. Resize wider while open. Check realignment.
32. Try 80%, 125% and 175% browser zoom. Reset with Ctrl+0.
33. Use Fullscreen player and open a definition. Check the bounds.
34. Exit fullscreen and verify lookup still works. Browser Escape may also dismiss.
35. Change font, spacing and lift, then reopen. Check placement.
36. Compare line breaks and caption positions before and after opening.

## D · Dismissal and lifecycle

37. Click ×. Expect dismissal and focus back on the word.
38. Reopen and press Escape while focused on the word.
39. Click an empty page margin. Expect dismissal.
40. Click a definition. Expect the panel to remain.
41. Drag across definition text, copy and paste into a local editor.
42. Scroll the results without scrolling the page.
43. Close after auto-pause. Playback should stay paused.
44. Resume while selected. Check the highlight and dictionary clear.
45. Seek while selected. Check dismissal.
46. Add German above English and swap. Check dismissal and German lookup below.
47. In preview select Slow then bank. Wait two seconds. Only bank should remain.
48. On overlay-test.html click Replace video element while selected. Check dismissal.
49. On netflix-test.html load the same video and local Secondary, select a word and choose Next episode. Check tracks and panel clear.

## E · Regression and accessibility

50. Return to overlay-test.html. Check native play, volume and seeking.
51. Play two synthetic tracks across 45 seconds. Both should change together.
52. Adjust caption colors, size, background and opacity. Check the selected word remains legible.
53. Restart the browser with the same profile. Check installed packs.
54. Disconnect external networking while retaining loopback. Reload local fixtures and verify fui.
55. Tab to a lower word. Use arrows, Home, End, Enter and Space. Tab to close, scroll region, entry shortcuts and disclosures. Check keyboard scrolling and activation.
56. Check visible focus on each control.
57. Enable reduced motion. Check opening and repositioning have no animation.
58. Repeat open, retry, switch and close 30 times. Check responsiveness and absence of orphan panels.

## F · Authorized experimental integration only

Run `npm.cmd run build:edge:netflix`. Load .output/netflix/edge-mv3 in a dedicated Edge profile and install packs separately. Follow [authorized setup](netflix-integration.md#experimental-edge-build). Do not record real subtitle documents or signed URLs.

59. Verify existing DevTools observation and track registration.
60. Select a known covered lower word. Expect a real English definition. Record blocked if no covered word is available.
61. Check alignment during ordinary playback.
62. Check placement and dismissal in fullscreen.
63. Swap tracks and verify the lower source language follows the swap.
64. Seek and navigate episodes. Verify stale selections disappear.

## Troubleshooting

Check the extension ID, loopback path, time, visible Secondary, language metadata and interaction toggle. Try the named controls before diagnosing a missing entry. Reload unpacked builds and refresh tabs after rebuilding. Use player-container fullscreen so the overlay can join the fullscreen tree. If the fixture is too short vertically, enlarge the window or reduce zoom.
