# M17.2 · Shared Options design acceptance

The owner reported that basic dragging worked in M17.1 and that the dictionary improvements were satisfactory. This observation does not cover fullscreen, persistence, accessibility or acceptance of any milestone. All checks below are pending, including the post-update drag regression.

Record browser, build, profile, date and tester ______. Use a test profile with trusted packs, sample saved words and a disposable review entry. Record the widget position and appearance before updating. Reload the matching unpacked loopback build in place, retaining the extension ID. Open Details → Extension options. For overlay checks use the [user guide](user-guide.md) and the existing local overlay-test.html fixture with demo English and German tracks.

This supplements [M17](milestone-17-acceptance.md) and [M17.1](milestone-17.1-acceptance.md). Continue using those checklists for detailed replacement recovery, fullscreen and keyboard movement checks.

|ID|Precondition|Steps|Expected|Actual|Pass/fail|
|---|---|---|---|---|---|
|M17.2-01|Options open|Visit Offline dictionaries, Saved vocabulary and Review.|One application shell, consistent headings, surfaces and navigation.|____|Pending|
|M17.2-02|Three tabs available|Compare Install or Replace, Show more when available, and Start review.|Sky blue is the dominant action color.|____|Pending|
|M17.2-03|Options open|Inspect headings, navigation, controls and focus outlines.|No teal or greenish-blue primary accent. Green marks positive states.|____|Pending|
|M17.2-04|Each tab|Switch by keyboard and pointer.|Only the current page has persistent blue selection styling and is announced as current.|____|Pending|
|M17.2-05|Available actions|Hover, press and focus primary actions on all pages. Observe a busy operation.|Consistent navy text, rounded edges, visible depth and clearly disabled controls.|____|Pending|
|M17.2-06|Trusted test data|Compare Refresh and Remove across tabs. Cancel removal prompts.|Secondary controls are neutral. Destructive actions are visibly distinct. Confirmation identifies the action.|____|Pending|
|M17.2-07|All three pages populated|Compare cards, headings, borders, tile sizes and spacing.|Consistent rhythm and readable hierarchy without clipping.|____|Pending|
|M17.2-08|Installed and empty language cards|Inspect both, then open shared notices.|Correct counts when known. No targets, coverage, version hashes or per-card source disclosure. Credits remain accessible.|____|Pending|
|M17.2-09|Trusted sample packs|Install then replace with a different same-language pack.|Busy and progress feedback remain legible. Only replacement asks for confirmation. Counts refresh after success.|____|Pending|
|M17.2-10|Multilingual saved entries|Search by lemma and selected form. Change language and each sort order.|Correct matches and order. Empty results have a clear message.|____|Pending|
|M17.2-11|Saved words with long text|Open details, inspect definitions and translations, use Show more with over 50 entries.|Readable labels, wrapping text and accessible next entries.|____|Pending|
|M17.2-12|Review home|Inspect counts, language and session size. Select an available language and start.|Controls and summary tiles match the other tabs. Selected setup applies.|____|Pending|
|M17.2-13|Active test session|Reveal an answer and inspect all four ratings, descriptions and intervals.|Readable choices distinguished by names and colors. Answer is hidden before reveal.|____|Pending|
|M17.2-14|Disposable test entry|Rate once, complete or leave the session and reopen Review.|One saved response. Queue and next-review feedback remain consistent with existing scheduling.|____|Pending|
|M17.2-15|320 CSS pixels and 200% zoom|Visit every page. Expand long details and reveal a review card.|Navigation, controls and ratings wrap. No page-level sideways scroll or clipped content.|____|Pending|
|M17.2-16|Keyboard only|Tab forward and backward. Activate tabs, inputs, notices, details and reveal.|Focus remains visible, ordered and clear of sticky feedback.|____|Pending|
|M17.2-17|Normal mode and available high-contrast settings|Inspect text, focus, selected, pressed, disabled and error states.|Legible labels, visible boundaries and meaningful text independent of color.|____|Pending|
|M17.2-18|Local synthetic overlay|Drag the grip diagonally, then use track swap and On/Off.|Basic dragging and ordinary controls still work.|____|Pending|
|M17.2-19|Recorded widget position|Reload the existing extension and refresh the same fixture.|Prior relative placement is retained in the same profile.|____|Pending|
|M17.2-20|Recorded custom subtitle colors, size and spacing|Replay the two synthetic tracks after the update.|Subtitle appearance and settings remain intact.|____|Pending|

Owner decision and date ______
