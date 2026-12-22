# Personal M16 acceptance · user only

**PENDING USER VERIFICATION** for every item. Record target, version, date, result and redacted error category. No screenshots. M14 approval remains separate.

1. **Integrity**. From the project root run `python -B scripts/release_local.py --compare` and `Get-FileHash -Algorithm SHA256 personal-local/*.zip`. Compare [hashes and scope](release-builds.md). Inspect manifest and notices after extracting the chosen ZIP. Test build 0.1.0.2, storage only. Repeat with newly calculated checksums and the owner-selected stable version after approval and rebuild.
2. **Fresh test**. Test Chrome and Edge separately where used. Extract the corresponding loopback ZIP into its own permanent directory, enable developer mode in chrome://extensions or edge://extensions and load unpacked there in a separate test profile. Expect empty personal data and no installed dictionaries. Never swap in the watch experiment. Its acceptance here is static scope and checksum only. No live test requested.
3. **Update**. Record existing ID, profile, directory, settings, pack versions, a saved word and next due state. Follow the [same-directory update](user-guide.md). Reload the existing card and playback tabs. Confirm unchanged ID, dictionaries, settings, vocabulary and progress. Stop on mismatch. Never uninstall to update.
4. **Playback**. Run `npm.cmd run dev:preview` and visit http://localhost:5173/overlay-test.html using the printed port. Choose a permitted local video and scripts/dictionaries/demo/en.ttml and de.ttml. Check two independent tracks through seek, swap and appearance changes. Malformed local XML must report an error and retain the previous track. On the standalone root preview verify synthetic interaction without personal storage.
5. **Dictionaries**. On a test profile install trusted scripts/dictionaries/work/{de,es,en}-top3000.dict individually. Check lower-track lookup, pausing, dismissal, no upper-track interaction and a missing word. Try replacing a working pack with a truncated copy made separately. Expect rejection and continued lookup. Keep original files intact.
6. **Personal data**. Save a supported German verb. Verify another inflection shares its entry, inspect the snapshot, search and filter. Review with a hidden answer, reveal, check intervals and rate. Try rating the same card in a second options page. Expect a stale warning and only one committed change. Reload options and restart the browser. Verify the saved entry and new due state.
7. **Offline**. With external networking disconnected and loopback available, check local lookup and review. Remove a test dictionary only in a disposable profile. The saved snapshot and review should remain. Reinstall and check recognition. Remove a disposable saved word and verify only its review disappears.

## Single-page navigation · user only · PENDING USER VERIFICATION

On the ordinary loopback simulator at /netflix-test.html, select tracks, use Next episode and navigate back and forward. Check that the previous episode's cues and registrations clear on content changes and the overlay is mounted at most once. This exercises lifecycle behavior only.

The watch experiment is separate. Skip live checks unless independently authorized. If authorized, compare a direct numeric watch-page load to starting on Browse and entering playback in the same tab without a full reload. Record only whether the overlay appears and whether refreshing once on the watch page restores it. An initial Browse document is outside the manifest and may lack the content script after a same-document transition. Do not assume this occurred without observation.

With the script already loaded, switch episodes, leave playback, then return via Back and Forward. Check for stale captions, duplicate overlays or observation remaining enabled across episode changes. Stop if old content persists. Record the route category, transition and outcome only. Keep URLs, IDs, traces and subtitle text private. No additional site access is required for this checklist.

Report remaining differences before accepting the personal build. No public launch or store checks.
