# Personal release recovery

If the extension ID changes, stop writing and return to the original profile, build target and exact path. Keep any surviving profile intact. Never uninstall, reset IndexedDB or downgrade across schema versions as a repair. If a migration is blocked close other extension pages and reopen with a compatible build. Reinstalling a dictionary cannot recover personal records.

An offline copy of a closed profile may help if your browser and OS support restoring it. Keep it private and encrypted. OS-bound keys, locks, ID mappings and browser versions can make selective restores unusable. There is no supported portable restore. Profile deletion, uninstall or clearing extension storage can permanently erase words and schedules.

## Troubleshooting without erasing data

|Symptom|First checks and safe recovery|
|---|---|
|Toolbar shortcut missing|Use the Extensions menu and select Bilingual Subtitle Overlay. Pin in Chrome or choose Show in toolbar in Edge. Check that you reloaded the M17.4 build in place. Older packages lack this popup.|
|Unable to open extension options|Retry once. After an extension update, refresh the fixture to reconnect its controls. Use Details → Extension options as a fallback. Let active imports finish before reloading the extension.|
|Gear absent|The standalone preview omits extension-only navigation. Use the extension on the supported loopback fixture.|
|Several Options tabs or unexpected section|Each launch creates its own tab. Return to the original for ongoing work. A missing or invalid fragment starts at Offline dictionaries. Use the navigation buttons to switch manually.|
|Extension missing or manifest rejected|Confirm browser, extraction, root manifest, version and profile. Raw 0.0.0 is a development placeholder. For a fresh test use the separate nonzero loopback ZIP. Preserve the original path and ID for any existing data. Do not uninstall to fix an update.|
|No overlay|Use the extension fixture path with the printed localhost port and refresh after reload. The standalone root is synthetic. An unrelated website is outside scope. Check visibility and video selection.|
|File rejected or captions absent|Use a trusted UTF-8 TTML file with root language, positive tick rate and valid tick ranges matching the video. No DTD, nested paragraphs, more than 50,000 cues, excessive nesting or files larger than 8 MiB. VTT and SRT are unsupported.|
|Lookup unavailable|Check Secondary, Word lookup, verified track language, and the installed language in this profile. Installation in another browser, extension ID or profile is independent. Refresh after installation.|
|Dictionary not installed|Use Extension options → Offline dictionaries → Install on the matching language card with a trusted local pack. No automatic download.|
|Wrong language or duplicate|Choose the matching card and a different supported version. Renaming a file does not convert it.|
|Changed in another window|Use Refresh, check the installed language and counts and reconsider the action before confirming again.|
|Interrupted or uncertain result|Reopen Options and refresh. Check the active version before retrying. Closing Options can interrupt imports. A failed list read after a completed write does not undo it.|
|Controls cover text or appear in an unexpected place|Drag the grip or choose Appearance → Reset control position. The default follows the player. Use container fullscreen for the overlay. Video-only fullscreen hides it.|
|Movement did not persist|Release the pointer or confirm the keyboard move. Check for a storage warning and verify the same extension ID and profile. Use the extension fixture, not the standalone preview.|
|Missing size or word counts|Older installations can lack size and some packs omit word statistics. Keep working dictionaries installed.|
|Missing definition|Check lemma, case, accents and segmentation. Höhle and Schwarm are outside the German 3,000. Irgendwelchen lacks a verified form link even though the base is covered. Try another supported word. No online fallback.|
|Invalid, corrupted or incompatible dictionary|Verify the original trusted file and independently obtained digest. Keep the existing dictionary. Do not edit headers or bypass integrity checks.|
|Installation or replacement failed|Close duplicate installation pages and reopen options to recover staged data. Check the active version. Already installed can indicate a matching version. If the previous version is active, retry only with a verified file.|
|Insufficient quota|Free unrelated storage or remove a known replaceable dictionary only if its trusted source is available. Staging needs room for both versions. Never clear extension storage as a first response.|
|Vocabulary seems empty|Check selected language, search, profile and original extension ID. Return to the original intact installation. A new ID has its own storage. Deleted data may be irrecoverable.|
|Migration blocked or interrupted|Close stale options pages in other tabs and reopen the current compatible version. Retry. An aborted database upgrade should roll back. Leave the profile intact and report recurring errors.|
|Unsupported database, vocabulary or scheduler version|Use the same or a compatible newer build with the same ID. An older build cannot necessarily read newer storage. No supported downgrade, reset or export.|
|Save failed or uncertain|Refocus or reopen the selection, check local storage, dictionary version and Saved vocabulary. A matching saved record is reused on retry.|
|Review preview expired|Refresh intervals and rate within 30 seconds. Check the clock is accurate. Do not change it for testing.|
|Concurrent review or removed entry|Reload queue. Another tab may already have committed. A removed entry cannot be rated. Do not resave to recover progress.|
|No due cards|Check the language and next local due time. Use Refresh when due or explicitly save another word. Exiting alone does not advance a schedule.|
|Experimental registration unavailable|Authorization is unresolved. Do not use the experiment without permission. Its design requires a watch page, explicit observation, open DevTools and readable completed official track responses. Cached bodies and unsupported metadata may be unavailable. Use loopback fixtures for diagnosis. Never replay signed requests.|

For assistance provide browser and package versions, operation, error category and synthetic reproduction steps. Omit subtitle text, saved words, profile paths, signed URLs, credentials, storage dumps, HAR and private activity. A private security contact must be designated before release.
