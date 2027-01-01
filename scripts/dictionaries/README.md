# Offline pack tools

Run from this directory with Python 3.13 and Node 24.5. Only fetch.py, pilot.py and acquire_common.py access the network. Skip these commands when using cached sources. snapshot.py checks the 60 pinned inputs against sources.json. Do not replace those pins on drift. All data output goes under ignored work/.

```powershell
$env:PYTHONUTF8='1'
python fetch.py
python prepare.py --runs 1 de es en
python snapshot.py
python -m unittest test_prepare test_pack
node --test verify.ts
python pack.py de es en
python pilot.py
python pack.py --pilot de es en
python coverage.py
Get-FileHash work/*.dict
```

The first pack command needs only the named M12.1 sources. The optional pilot adds the first 8 MiB through the last complete LF from each deprecated Kaikki language export. The publisher lists approximately 1.0, 1.0 and 3.2 GB uncompressed respectively. No comparable compressed size was verified. We request bounded ranges of plain JSONL, read at most 24 MiB total, and pin each prefix in pilot.py. Expect under 100 MB of development disk for these source and pack files plus browser staging and profiles. A changed export requires review or a cached copy. No full or multilingual dump is needed.

To generate other packs supply English-edition JSONL at work/CODE/*.jsonl with adjacent .json metadata as in sources.json (Kaikki URL, retrieved date, modified date or null and lowercase SHA-256). Use canonical language codes such as fr and run `python pack.py fr`. Verify Wiktionary codes, English gloss language and segmentation before use. Region-specific sources must carry the exact requested code. Region tags on subtitles can fall back to a generic pack. Scripts and variants are preserved. The three test languages have explicit absent-pack states. Other tags need an installed compatible pack to be recognized.

## Format 1, lexical schema 1

A .dict file starts with eight ASCII decimal digits giving the UTF-8 manifest length, 64 lowercase ASCII hex digits giving its SHA-256, then the manifest and contiguous blocks with no padding. The manifest digest identifies the version. pack.py prints a separate SHA-256 over the entire file. Same inputs, metadata (including retrieval dates) and names produce identical bytes. Verify a trusted external digest before importing. Integrity checks cannot establish authorship or that prose is English.

The compact sorted JSON manifest has format and schema 1, id enwiktionary-CODE, language, target en, attribution, license, changes, sources by filename, entries, senses, forward (form_of), inflections (reverse), duplicates, invalid and ordered blocks of [byte length, SHA-256]. Source modification times and hashes identify snapshots. The pilot prefix is a partial file. The exact article revisions and individual extraction times are unavailable. See [provenance](../../docs/milestone-12.1.md) for page-level dates.

Blocks contain LF-terminated UTF-8 JSON records, each wholly inside one block. Limits are 4 MiB of manifest, 32,768 blocks, 256 KiB per block, 4,096 forms, 1,024 senses and 256 links per entry. Limits are defensive ceilings, not tested capacity. The legacy prepare.py study format remains separate. pack.py calls its extract, key and encoding logic. Entry fields follow lookup.ts with a full SHA-256 ID over retained fields excluding filename and ID. SQLite in the Python standard library stages only unique IDs in a temporary file. Identical normalized exports retain the first source in sorted order. Oversized raw lines (>5,000,000 bytes), malformed records and records without POS or senses are counted and skipped. Input hash failure leaves previous output intact. Memory scales with the largest permitted record and bounded manifest plus file inventory. coverage.py is a separate small-sample audit that loads its index in memory.

## Data notice

English Wiktionary contributors via [Kaikki](https://kaikki.org/dictionary/) and Tatu Ylonen, Wiktextract, LREC 2022. Eligible adapted text is offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). We selected fields, normalized keys, filtered paradigms, deduplicated records and indexed relationships. See each entry's article URL for contributor history. No endorsement or warranties. Keep original notices, source links, license, changes and prior credits, apply share-alike to adaptations and impose no extra restrictions. Review exceptions, third-party imports, database rights and store terms before redistribution. Media, examples and quotations are excluded as separate fields. This local study does not clear all articles for redistribution or change the software license.


## M12.5 local common vocabulary

From scripts/dictionaries in PowerShell with Python 3.13 and UTF-8 enabled. Use the cached files if present. The acquisition command verifies existing pins and downloads missing files only. The English flag refers to the approved 534,186,395-byte input. Do not use it for a new acquisition without approval.

```powershell
$env:PYTHONUTF8='1'
python acquire_common.py de es en --approved-english
python frequency.py de es en
python expand.py de es en
python -m unittest discover
Get-FileHash work/*-top3000.dict
```

The first step locks six files against frequency.json. The language archives are work/German.gz, Spanish.gz and English.gz. The 50k frequency files are work/de.txt, es.txt and en.txt. The second step streams the archives, retaining selected fields in work/CODE.short.gz. The third verifies the uncompressed intermediate against shortlist.json, sums fractional counts, writes a ranking **before** checking coverage, retains direct relationships and runs pack.py. No SQLite runtime dependency. To replay from an already verified shortlist start at expand.py with the count files present. Do not replace hashes on upstream drift. The language archive URLs are mutable and deprecated.

For each CODE in de/es/en the stem is work/CODE-top3000. The .targets.json contains ranked spellings and rational scores. The .jsonl and .json are selected lexical input and provenance, .dict is installable and .report.json includes a missing array with ranks and reasons, incomplete target links and bands. The optional vocabulary object in the format-1 header carries target, resolved, defined, auxiliary and distinct indexed spelling counts plus the frequency notice and target manifest hash. The validation packs still use their original headers. The installer checks bounds and attribution. Use the pinned local audit to verify counts against the actual ranking. Keep artifacts in ignored work/.

Run the installed comparison and read the manual checklist in [M12.5 acceptance](../../docs/milestone-12.5-acceptance.md). The browser harness needs the older six packs too. evaluate.mjs uses conversation.json independently of demo/*.ttml. It writes work/{chrome,edge}-{sample,pilot,expanded}.json. --sweep additionally writes work/CODE-sweep.json. Only authored fixtures and vocabulary are passed to this offline test. No subtitle or lookup logging is added to the extension.

Data credits also include [Hermit Dave, FrequencyWords](https://github.com/hermitdave/FrequencyWords/tree/525f9b560de45753a5ea01069454e72e9aa541c6), based on OPUS OpenSubtitles 2018. The adapted counts and selection are under CC BY-SA 4.0 where applicable. See the [method, source versions, license limits and measured results](../../docs/milestone-12.5.md). No redistribution clearance.

## M20.2 local generation

Default CLI, ranking, report, source names, canonical output and format remain unchanged. The ranking pass keeps queried spellings, title variants and English contraction paths plus the forward graph. The optional pack audit uses its existing temporary SQLite connection for spelling counts. It flushes at 8,192 distinct pending keys and computes count and maximum before close. Callers of the internal Audit hook must let generate manage its lifecycle. Only the historical feasibility.py diagnostic requests an additional full in-memory ID index. Never redirect experiments to the controls.

Run the focused tests with `python -B -m unittest test_pipeline`. See [M20.2 reproduction](../../docs/milestone-20.2.md#reproduction) for scratch-only Windows profiling, input pins, resource gates and comparison order. The optional --pipeline mode of feasibility.mjs uses local files and fake IndexedDB only. No browser or download is part of these diagnostics.
