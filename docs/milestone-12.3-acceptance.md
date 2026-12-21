# M12.3 manual acceptance

The user accepted M12.3 without requiring all 54 checks. No individual checklist passes are inferred. The user saw a real definition for coffee and misses for other words. Limited coverage is plausible but has not been established as the sole cause. For optional retesting record browser version, build, pack version and outcome. Use synthetic subtitles.

Follow the [pack commands](../scripts/dictionaries/README.md). Build from the repository root with `npm.cmd run build` and `npm.cmd run build:edge`. With the six packs ready, run `node scripts/dictionaries/browser.mjs --chrome --compare` from the root to generate the negative fixtures and local video (Windows, Chrome and ffmpeg required). In chrome://extensions or edge://extensions enable Developer mode and load unpacked `.output/chrome-mv3` or `.output/edge-mv3` respectively. Reload if already installed, then refresh the test tab. Repeat A–D separately in each browser. Run `npm.cmd run dev:preview` and open http://localhost:5173/overlay-test.html using the printed port. Load a local video at least a minute long. The browser regression creates scripts/dictionaries/work/fixture.webm if needed.

Create local fixtures with PowerShell from the repository root. They are synthetic. Open Bilingual subtitles → Tracks. Enable interactive subtitles. Load de.ttml as Secondary without a Primary, then use the language named in each test below. Use the first 45 seconds unless checking cue expiration. Keep the Vite server running when disconnecting external networking.

```powershell
$tracks = @{de='gearbeitet gegangen ging Häusern Äpfel möchte besser Schloss Bank Straße aufstehen zzzunknown'; es='tuvimos fui fueron hablando mejores casas niños comiéndolo banco año ano'; en='went running children better saw read mice bank working'; fr='bonjour'; und='test'}
$tracks['es-MX']=$tracks.es
foreach ($code in $tracks.Keys) {
  $xml = '<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttp="http://www.w3.org/ns/ttml#parameter" ttp:tickRate="1000" xml:lang="{0}"><body><div><p begin="0t" end="45000t">{1}</p><p begin="45000t" end="59000t">fui</p></div></body></tt>' -f $code,$tracks[$code]
  Set-Content -Encoding utf8 "scripts/dictionaries/work/$code.ttml" $xml
}
```

## A · Management

1. Open extension Details → Extension options. Expect Offline dictionaries. Choose scripts/dictionaries/work/de.dict and click Install or replace. Expect 25 entries.
2. Repeat for es.dict. Expect 31.
3. Repeat for en.dict. Expect 68. Select saw afterward to confirm the English senses.
4. Verify all three installed language rows survive reloading options.
5. Check three version digests, progress on larger installs, license and Source details. Reinstall the same file and expect Already installed.
6. Use broken.dict from the browser checks or a text file renamed .dict. Expect rejection and unchanged versions.
7. Select incompatible.dict from browser.mjs (schema 2, valid header digest). Expect incompatible version.
8. Install de-pilot.dict to replace de.dict. Expect 1,357 entries.
9. Try broken.dict, confirm the version and lookup still work. Restore de.dict for B. Also close options during a pilot import and reopen to check recovery.
10. Remove English. Expect German and Spanish to remain. Select saw and expect the missing-pack message. Reinstall en.dict and verify it appears.

## B · Real entries

11. Hover gearbeitet. Only highlight should appear. Click and check English senses concerning work.
12. Select gegangen and ging. Both should show gehen. Check Häusern → Haus and Äpfel → Apfel.
13. Load es.ttml and select casas. Check the house sense under casa.
14. Select fui and fueron. Expect both ir and ser.
15. Load en.ttml. Check children for child.
16. Check saw for see and independent saw readings.
17. Scroll bank and German Schloss for multiple senses.
18. Spanish año should show a year sense. ano should miss in the small sample.
19. Load es-MX.ttml. Select fui and expect the generic Spanish pack, both candidates and the es-MX label.
20. German zzzunknown should show No entry.
21. Remove es, select fui and expect a pack installation message. Reinstall es.
22. Load fr without a French pack. Select bonjour and expect unsupported.
23. Load und and inspect Tracks for the unknown-language warning. Words should be inert.
24. Load Secondary en and add Primary de. Select children and verify English definitions with either German or Spanish above.

## C · Offline and persistence

25. Disable external networking while keeping loopback reachable.
26. Select gegangen in de.ttml and verify English senses.
27. Refresh, reload video and Secondary es, then select fui. Both candidates should remain.
28. Quit all browser processes normally. Reopen the same profile offline and repeat 27.
29. Open another fixture tab, load Secondary en, select saw. No reinstall required.
30. Select fui in the first tab and verify independent selections and panels.
31. Close worker inspectors. Stop the extension worker via chrome://serviceworker-internals or edge://serviceworker-internals, or wait for inactive status on the extensions page. Select fui again and expect both candidates.
32. Inspect the page and worker Network panels during clicks. Expect no outgoing dictionary traffic. Verify only pack data in extension IndexedDB and preference keys in local extension storage.

## D · Playback

33. Load Primary de and Secondary en. Hover and click the upper track. Expect no word interaction.
34. Load only Secondary de. Check that gegangen is clickable and resolves to gehen.
35. Enable pause on selection, play, select a lower word. Confirm actual playback pauses.
36. Disable it, play, select again and verify time advances.
37. Re-enable, select during playback and close. Expect paused playback.
38. Select again, then resume. Highlight and panel clear.
39. Select then seek. Check clearing, including across 45 s. Select then replace Secondary or swap. Check clearing. Hide captions, then separately disable interaction. Both should clear selection.
40. Swap Primary de and Secondary en. Verify German now resolves below, English is inert above and any selection cleared.
41. Clear Primary and verify a lower lookup still works.
42. Load Secondary en. Rapidly select went, mice, saw. Only saw should remain.
43. Adjust color, font size and spacing. Verify both tracks and highlighting. Reload. Verify interaction and pause choices persist while tracks and selections do not.
44. Reload the video and tracks. Enter Fullscreen player. Select and close a word. Tab to a lower word, navigate with arrows, Home and End, activate with Enter or Space, dismiss with Escape.
45. On netflix-test.html load video and Secondary es. Click Replace video element during a lookup. Expect no stale panel. Select again and click Next episode. Expect previous tracks and panel to clear. Return to overlay-test.html and reload the fixtures.
46. Verify native play, volume and seek controls still operate.
47. Play two tracks at different rates across 45 s. Both should change together and an expired selection must disappear. Repeat during a pilot installation in another window.

## E · Authorized users only

Build `npm.cmd run build:edge:netflix`, load `.output/netflix/edge-mv3` in a dedicated Edge profile, install the matching packs there and follow the existing [authorized procedure](netflix-integration.md#experimental-edge-build). Skip without authorization. Do not capture, export or log real documents or URLs.

48. Enable observation and use DevTools and the native menu. Verify normal registration.
49. Select two registered official tracks and verify simultaneous rendering.
50. Select a lower word covered by the installed pack. Expect an English definition. If none is available, record blocked.
51. Verify selecting a lower word pauses with the default preference. Dismiss and confirm it stays paused.
52. Swap registered tracks and verify the dictionary language follows Secondary.
53. Select and dismiss a covered word in fullscreen.
54. Seek while selected. Expect both tracks synchronized and selection cleared. Navigate to another episode. Previous subtitle and lookup state must clear. Check options for retained packs.

## Troubleshooting

Refresh the playback tab after reloading the extension. Check the profile, extension ID and Secondary language before reinstalling. If import fails, compare Get-FileHash with trusted output, check available disk and reopen options to discard staging. Never edit pins to hide source drift. For a miss try the named controls before diagnosing a storage fault.
