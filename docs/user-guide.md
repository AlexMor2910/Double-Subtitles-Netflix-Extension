# Personal MVP user guide

Use personal-local/ for current private 0.1.0.2 tests. The older release-local/ candidates are archived. Leave the separate watch-page build unused unless independently authorized. Personal use cannot establish that permission.

For an in-place ZIP update, first test a fresh profile. Close the browser after recording the ID, profile and exact unpacked directory. Preserve the previous code separately. Extract the matching verified ZIP to staging, check the manifest at its root, then replace only unpacked extension code in the same dedicated directory. Never copy into a browser profile, overwrite project source or mix targets. Reopen, reload the existing extension card and check ID and stored data before saving or reviewing. Stop on a mismatch. For a path managed by a build tool, avoid rebuilding over your installation and follow the same version and identity checks.

## Install or update

1. Use the Chrome or Edge **loopback** package matching the browser. The [build guide](release-builds.md) lists the checksums, paths and local prerequisites. A package alone does not supply the test server, video or dictionaries.
2. For a separate fresh test, extract the ZIP into a dedicated stable directory. In chrome://extensions or edge://extensions enable Developer mode, choose Load unpacked and select the folder containing manifest.json. Use a test profile. Never install from an untrusted source.
3. For an existing installation keep the same browser profile, extension ID and directory. Record the ID first. Close options pages. Use Reload on the existing card after rebuilding that directory and refresh playback tabs. Do not uninstall or switch to a newly extracted path to update a profile holding important data. The raw development version is all zeros. If rejected, stop and consult [troubleshooting](troubleshooting.md). Test the ZIP separately. There is no backup feature.
4. At the repository root run `npm.cmd run dev:preview` with the installed development dependencies. Use http://localhost:5173/overlay-test.html with the printed port. The root URL is a separate synthetic preview without personal storage.

## Read two subtitle tracks

Choose your permitted local video or the existing local fixture `scripts/dictionaries/work/fixture.webm`. Under **Bilingual subtitles → Tracks** select one UTF-8 TTML file for each slot. Try `scripts/dictionaries/demo/en.ttml` as Primary and `scripts/dictionaries/demo/de.ttml` as Secondary. Track timelines are evaluated separately against the same playback clock. Seeking should update both. Swap exchanges the contents while keeping the slot styling. Only Secondary supports word interaction, even by itself.

Use Appearance to choose size, color, weight, spacing, height and backdrop. Reset appearance leaves word settings unchanged. Use Tracks → Word lookup to enable interaction and optional automatic pause. Files must use the supported TTML namespace and tick timing. No DTDs or nested cues. Local files are limited to 8 MiB and 50,000 cues. Use container fullscreen when available.

## Look up and keep a word

Open Details → Extension options → Offline dictionaries. In the [M17.1 working build](milestone-17.1.md), choose Install on the German, Spanish or English card and select a **trusted** local .dict file. Installation starts immediately. Keep Options open until the result appears. For an installed language choose Replace, select a different version and confirm, or choose Remove and confirm to stop offline lookup. Neither action deletes saved vocabulary or review progress. Use Refresh after changes in another window.

Words with definitions counts the selected headwords that have definitions. Indexed spellings include word forms. Entry counts are separate. Older installations can lack file size or statistics. Open **Dictionary sources and notices** below the cards for attribution and provenance. File size excludes database overhead.

### Move the subtitle controls

In the M17.1 extension build drag the six-dot grip or empty toolbar space. Release to save. To move with a keyboard, focus the grip and press Enter or Space. Use the arrow keys in 12-pixel steps. Press Enter or Space to save or Escape to cancel. Moving focus away cancels an unconfirmed keyboard move.

The position follows the available space as the window, player fullscreen mode or panel size changes. Choose **Bilingual subtitles → Appearance → Reset control position** to return to the upper right of the player. Reset appearance leaves the control position alone. Use the extension on the loopback fixture for persistence checks. The standalone preview has no extension settings store.

### Local pack examples

The archived M16 packages use Install or replace. Existing developer copies are `scripts/dictionaries/work/de-top3000.dict`, `es-top3000.dict` and `en-top3000.dict` in the same directory. Install separately. Confirm the installed language and counts. A checksum detects corruption but cannot identify the publisher. Replacing or removing a language affects future lookups. It does not remove saved snapshots.

Choose a lower word by click or keyboard. Tab to the cue, navigate words with arrows and press Enter or Space. Check all interpretations. For example, select gegangen in the German demo near 17 seconds and choose Save vocabulary next to gehen. Wait for Saved. Closing with Escape does not resume playback automatically. The first saved form is kept. Another inflection resolving to the same reading does not add another copy.

Three thousand targets per language is a selection limit. Definitions cover 2,822 German, 2,790 Spanish and 2,993 English targets. Out-of-vocabulary words, incomplete source morphology such as irgendwelchen and approximate ranks remain expected. Meanings are English dictionary entries without automatic contextual selection.

## Quick access in the M17.4 working build

Open the browser’s Extensions menu (puzzle piece) and select **Bilingual Subtitle Overlay**. To keep the extension visible in Chrome, click the pin beside its name. In Edge, use the show-in-toolbar icon beside its name or open its menu and select **Show in toolbar**. Pinning is optional.

Click the extension icon and choose **Offline dictionaries**, **Saved vocabulary** or **Review**. The shortcuts work offline, without a video, and with subtitles switched off. In the floating subtitle controls, click the gear **Open extension options** or focus it and press Enter or Space. It opens Offline dictionaries. The standalone preview omits this extension-only button.

Each launch opens a new Options tab. Return to an existing tab to continue a review or monitor an import. Keep it open until its operation completes. Switching browser tabs may affect playback or fullscreen. The shortcut does not pause or resume your video.

## Options navigation

Open Details → Extension options. The pale blue tab marks the current page. Choose **Offline dictionaries** to manage packs, **Saved vocabulary** to find saved words or **Review** to practise. The tabs and filters stack on smaller screens. The [shared styling](milestone-17.2.md) leaves overlay colors, placement and scheduling unchanged.

## Manage and review

In **Saved vocabulary**, search by lemma or original spelling, filter by language, sort by date or alphabetically and expand details. Removing an entry also deletes its progress after confirmation. Saving again starts fresh. Changing dictionaries does not rewrite saved definitions.

In **Review**, choose all languages or German, Spanish or English. Start with 10, 20 or 50 presentations. Recall the meaning before Reveal answer. Again means missed, Hard means difficult but correct, Good means normal recall and Easy means immediate recall. FSRS calculates future intervals from your rating. Refresh intervals after 30 seconds. Short steps can return when due. Each committed rating counts toward this session. Exit leaves unrated cards unchanged. Refresh to check eligibility later. There are no reminders or daily quotas.

Personal information stays with this extension and profile. Clearing data, deleting the profile or uninstalling can permanently lose it. Read the [privacy draft](privacy-policy-draft.md) and [recovery guidance](troubleshooting.md).
