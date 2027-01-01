# M20.2 · Offline generation and verification

## Pre-acquisition decision, 29 December 2026

Approved for this diagnostic only under Genaro's conditional authorization. [Official Journal L 2024/1689, 12 July 2024](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=OJ%3AL_202401689), original Regulation (EU) 2024/1689, CELEX 32024R1689, German, Spanish and English. © European Union. The [EUR-Lex copyright notice](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html?locale=en) says “Unless otherwise specified, you can re-use the legal documents published in EUR-Lex for commercial or non-commercial purposes.” Reuse basis is the legal-document provision, distinct from licensing of site editorial content. Use only the EU legislative text, exclude third-party works and annotations, check for special terms before processing. Local download, parsing and derived aggregate counts only. Credit EU, original reference and link, label changes, no endorsement or republication. No special conditions identified for this regulation. Stop on challenge, unexpected content or exceptions.

Official HTML URLs for a bounded retrieval of each language (one request per language, 30 s, 5 MiB cap each)

* [DE](https://eur-lex.europa.eu/legal-content/DE/TXT/HTML/?uri=CELEX:32024R1689)
* [ES](https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32024R1689)
* [EN](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1689)

This is an out-of-domain legal stress test, independent of subtitle ranking by publication date and provenance. Formulaic overlap with other laws and dictionary examples remains possible. No use for ranking. Parallel versions are correlated.

EUR-Lex was unreachable inside sandbox. The authorized scoped network retry returned HTTP 202 and zero bytes on DE. Stopped without attempting a bypass or other versions.

Second pre-acquisition review, same date. Creative Commons Attribution 4.0 International legal code, official [German](https://creativecommons.org/licenses/by/4.0/legalcode.de), [Spanish](https://creativecommons.org/licenses/by/4.0/legalcode.es) and [English](https://creativecommons.org/licenses/by/4.0/legalcode.en) translations, snapshot by response hash. [Official legal text policy](https://creativecommons.org/policies/) expressly dedicates legal codes to [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en) for reuse for any purpose. Download, local analysis, transformation and redistribution of that text permitted without required attribution. Credit Creative Commons voluntarily. No trademark license, use only code prose, exclude branding and site chrome. No data redistribution. Three official documents, 512 KiB and 30 seconds each, as a small out-of-domain diagnostic only.

## Verdict

M20.1 remains provisionally accepted. Genaro provisionally accepted [M20.2](milestone-20.2-acceptance.md), including variable generation time and scratch disk costs, and authorized [bounded German M20.3 investigation](milestone-20.3.md) through 20k only. All 11 matched input sets produced identical pack bytes and audit reports. Generation used less resident memory in every comparison. File savings are zero. SQLite adds work and can increase scratch usage. No production targets or thresholds chosen. No browser or live service measurements.

## What changed

[expand.py](../scripts/dictionaries/expand.py) previously indexed every linked spelling and tagged paradigm into Python sets during ranking, even spellings that could never be queried. It now limits that reverse mapping to input keys, initial-capital forms and English contraction spellings. All forward links, excluded keys and lexical roots remain available to recursive resolution. The graph is released before sorting rational scores. A full lexical sort is retained for deterministic ties. Streaming rows alone could not bound the retained graph. External sorting and an entirely disk-backed ranking graph would add more I/O and failure paths, without a demonstrated need on these snapshots.

Previously the audit retained a Python set of SHA IDs for each indexed key. [pack.py](../scripts/dictionaries/pack.py) has already eliminated duplicate entry IDs in temporary SQLite. For one accepted entry, deduplicate spelling keys locally and count one contribution per distinct spelling. Flush at 8,192 pending keys into a primary-key count table in the same temporary database, then query cardinality and maximum. Hash IDs and order never depend on SQLite traversal. Store only target-specific audit detail except the full lexical POS set needed for link checks. The historical feasibility diagnostic can explicitly request its full ID sets. Windows copy failures now close the temporary file before unlink. Final file replacement remains a same-directory rename after validation and copy. Sidecar files are still separate, so use isolated directories for trials.

The live accumulator is bounded independently of association count. Global graph, target, POS, surface-selection and sort memory still scale. Existing line, form, sense, link, 256 KiB block, 32,768 block-count and 4 MiB header limits remain. No compression, schema change or relaxed validation. Remaining work includes repeated JSON parsing, NFC mapping, canonical serialization for both ID and body, disk writes and body copy. Timings below include these pack costs together. No separate allocator or serialization CPU trace was taken.

## Controlled measurements

Windows x64, i5-12450H, 8.24 GB RAM, Python 3.13.6, Node 24.5.0, fake-indexeddb 6.2.4. Decimal MB. Free memory samples approximately 0.65–0.94 GB, initially ~155 GB free disk. Fresh process per phase. Some processes overlapped, including archive scans. Treat time differences as descriptive only.

Pinned [frequency and compressed source hashes](../scripts/dictionaries/frequency.json) and [decompressed shortlist hashes](../scripts/dictionaries/shortlist.json) verified in both rank passes. English Wiktionary via Kaikki/Wiktextract modified 2026-10-30, retrieved 2026-12-21. Preserve article history, credits, changes and [CC BY-SA terms](https://creativecommons.org/licenses/by-sa/4.0/) under the [M20.1 source review](milestone-20.1.md#source-inventory-and-approval-boundary). No source switch.

Rank 20,000 once each with original and optimized functions, no warmup. Includes count loading and streamed shortlist decoding. Full source pin verification precedes timing. Peak working set includes setup. Entire ordered ranking JSON including scores matched across versions. Every original target manifest prefix matched at 3k and every tier manifest digest reproduced through byte comparison.

| Language | Old → new seconds | Old → new peak MB |
|---|---:|---:|
| German | 9.043 → 6.486 | 192.5 → 105.1 |
| Spanish | 4.789 → 3.925 | 250.1 → 123.8 |
| English | 7.292 → 5.869 | 100.7 → 82.1 |

Reused existing selected inputs through 10k, always the original source filename at 3k. Scratch 3k names from M20.1 have different per-row source length. Using them would invalidate byte comparisons. Rebuilt 20k selection once using the original two streaming scans for target forms and incoming links. German took 8.49 s for 146,508,384 input bytes, English 18.31 s for 320,422,179. Retained the same selection and filenames for all three generation runs. Selection is outside pack timings. Original 20k process RSS also includes selection.

Suffix = thousands of ranked slots. Entries include auxiliary records. Senses include relationships, forms count tagged records, keys count distinct NFC spellings. Defined requires an exact lexical key with a populated definition. Missing stays in denominator. Gain is extra defined slots per additional MB versus the preceding tier.

| Tier | Defined | Missing | % | Entries | Senses | Forms | Keys | File B | Gain/MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| de3 | 2822 | 178 | 94.07 | 23975 | 43613 | 84650 | 26818 | 25770487 | - |
| de5 | 4518 | 482 | 90.36 | 36459 | 66145 | 129893 | 40823 | 39289759 | 125.5 |
| de10 | 8454 | 1546 | 84.54 | 61485 | 110400 | 223359 | 70780 | 67045236 | 141.8 |
| de20 | 14806 | 5194 | 74.03 | 94217 | 168460 | 358012 | 112574 | 105040538 | 167.2 |
| es3 | 2790 | 210 | 93.0 | 69511 | 79998 | 159047 | 111656 | 60031731 | - |
| es5 | 4423 | 577 | 88.46 | 92031 | 105709 | 222721 | 157171 | 80586708 | 79.4 |
| es10 | 8142 | 1858 | 81.42 | 128284 | 146803 | 338997 | 241647 | 116296298 | 104.1 |
| en3 | 2993 | 7 | 99.77 | 24584 | 62804 | 27425 | 18474 | 19416496 | - |
| en5 | 4978 | 22 | 99.56 | 35469 | 86438 | 37511 | 26640 | 26917005 | 264.6 |
| en10 | 9864 | 136 | 98.64 | 55975 | 126667 | 55281 | 42618 | 40605425 | 356.9 |
| en20 | 19039 | 961 | 95.19 | 85016 | 176105 | 78745 | 66826 | 58528497 | 511.9 |

Single original run and two optimized runs, cold process starts, no discarded warmups. Seconds measure generate including audit, verification of the selected input and temporary cleanup. New pair shows both endpoints. RSS is process-lifetime peak working set from Windows GetProcessMemoryInfo, not Python heap. Disk is the largest observed sum of file lengths under the trial folder sampled every 50 ms including output in progress but excluding inputs and cached rank files. It can miss short-lived coexistence, even a completed file. Triples show old/new/repeat. Reduction compares median new RSS against old. Repeat used final Windows cleanup fix. Byte and report comparisons passed again.

| Tier | Old s | New s | Median new s | RSS MB | Sampled disk MB | RSS saved % |
|---|---:|---:|---:|---:|---:|---:|
| de3 | 3.514 | 2.452/3.163 | 2.808 | 49.7/34.3/34.4 | 27.2/27.5/27.5 | 31.0 |
| de5 | 3.973 | 3.538/3.923 | 3.731 | 62.5/36.5/36.9 | 41.4/42.3/76.0 | 41.3 |
| de10 | 6.857 | 8.533/7.997 | 8.265 | 81.7/39.3/38.9 | 113.2/97.5/134.1 | 52.1 |
| de20 | 14.496 | 16.816/12.103 | 14.459 | 113.7/46.3/46.0 | 196.3/183.7/210.1 | 59.4 |
| es3 | 5.248 | 6.134/6.788 | 6.461 | 96.4/34.4/34.7 | 97.8/103.0/120.1 | 64.2 |
| es5 | 7.086 | 8.224/8.644 | 8.434 | 123.7/36.2/36.9 | 148.8/129.9/161.2 | 70.4 |
| es10 | 10.626 | 11.022/14.214 | 12.618 | 166.6/40.0/39.4 | 200.2/220.1/232.6 | 76.2 |
| en3 | 4.543 | 4.066/4.16 | 4.113 | 52.0/41.2/39.2 | 20.6/20.5/33.1 | 22.7 |
| en5 | 3.936 | 6.357/5.748 | 6.053 | 59.2/42.4/42.3 | 29.1/29.7/39.5 | 28.5 |
| en10 | 9.145 | 5.744/6.688 | 6.216 | 74.2/48.3/47.2 | 44.0/45.6/45.6 | 35.7 |
| en20 | 9.845 | 13.241/11.611 | 12.426 | 96.5/45.1/56.4 | 105.7/117.1/117.1 | 47.4 |

Pack memory gain is largest for Spanish. Its 10k median time rose from a single 10.626 s reference to 12.618 s. No universal speedup. Approximately 2.40 GB retained under ignored work/m202. No preexisting files deleted. Trials required >4 GB free disk at generation start, selection stop at 500 MB for new subsets, one tier per generator loop. Memory and time were monitored between trials, without OS hard limits. Reassess before any larger run. Spanish 10k Node peak 590 MB left little margin relative to observed free RAM. No Spanish 20k pack or 50k packs. Ranking to 20k alone does not establish 50k eligibility. No inference beyond completed tiers.

## Ranking and missing targets

[FrequencyWords pinned README](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/README.md) separates MIT code and CC BY-SA 4.0 content. Credit Hermit Dave, OPUS and OpenSubtitles 2018. Retain source links, transformations, license and share-alike for adaptations. Underlying rights and public distribution remain uncleared. Existing local control only.

Raw ranks represent surface counts. NFC positive single words, internal apostrophes and hyphens allowed, duplicate tokens summed. Exclude repeated four-character runs of the same character, names and nonlexical categories from eligible candidates, filter form tags, retain direct form links and lexical roots through depth eight with cycle checks. English I and attested split contractions get special handling. German always unions exact and initial-capital alternatives. Others consult initial capitals only on miss. Accents and lexical case stay distinct. Divide frequency equally among distinct roots and sum exact fractions, then sort descending with Unicode key ties. Unknown nonexcluded tokens can rank unchanged, so these are candidate lemmas. Unchanged membership and scores, zero substitutions. [M20.1 raw sensitivity comparison](milestone-20.1.md) found only 1,170/1,730/2,398 identical strings shared with raw top 3k. No alternative ranking proposed for production.

Full compressed language archives scanned for each missing NFC key. First matching evidence wins, from left to right. Rightmost column counts overlapping flags independently in the same order. Labels describe observations, not proven causal exclusions.

1. NFC means a differently encoded headword with the same normalized key. No evidence of normalization failure.
2. Name means matching name POS directly or with lowercased spelling. For example Spanish dia has name evidence. Names lacking source evidence stay unclassified.
3. Inflected means a form_of link or a retained-tag paradigm spelling on another headword, e.g. English activated.
4. Variant means alt_of or a tagged alternative such as Spanish atras. A spelling can have several uses.
5. Unsupported means another headword lists the spelling with skipped or unrecognized tags, e.g. German hierüber.
6. Exact means a source headword exists but no counted definition survives, e.g. Spanish personarse. Filtering, relationship-only data and no gloss can overlap. See generator reports for emitted-row reasons.
7. Near means another case or accent spelling after lowercasing and stripping combining marks. Unresolved, no assumed equivalence.
8. Absent means none of those signals in the language snapshot, e.g. German abby. It does not imply absence from the language or from examples.

| Tier | NFC | Name | Inflected | Variant | Unsupported | Exact | Near | Absent | Overlapping flags |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| de3 | 0 | 0 | 1 | 4 | 0 | 0 | 1 | 172 | 0/0/1/4/1/3/2/172 |
| de5 | 0 | 0 | 3 | 7 | 0 | 0 | 7 | 465 | 0/0/3/8/2/5/11/465 |
| de10 | 0 | 1 | 6 | 23 | 0 | 0 | 19 | 1497 | 0/1/6/25/5/18/32/1497 |
| de20 | 0 | 1 | 10 | 51 | 2 | 0 | 79 | 5051 | 0/1/10/54/8/39/102/5051 |
| es3 | 0 | 1 | 2 | 11 | 0 | 1 | 19 | 176 | 0/1/2/12/0/14/24/176 |
| es5 | 0 | 2 | 3 | 15 | 0 | 2 | 61 | 494 | 0/2/3/16/0/18/67/494 |
| es10 | 0 | 3 | 7 | 34 | 0 | 8 | 194 | 1612 | 0/3/7/37/1/42/207/1612 |
| en3 | 0 | 2 | 0 | 2 | 0 | 0 | 0 | 3 | 0/2/0/4/0/4/0/3 |
| en5 | 0 | 4 | 4 | 6 | 0 | 0 | 1 | 7 | 0/4/4/10/0/14/3/7 |
| en10 | 0 | 13 | 13 | 28 | 0 | 0 | 3 | 79 | 0/13/13/41/0/53/12/79 |
| en20 | 0 | 29 | 29 | 79 | 1 | 2 | 38 | 783 | 0/29/29/109/1/133/60/783 |

## Candidate identity and regression

Fresh 3k direct resolver hits include ambiguous and unresolved results. The worker's single-segment gate can exclude some strings, especially English hyphens. Replayed every 3k target, compared candidate record IDs and SHA-256 of full JSON including analyses. Every original ID was present in every larger pack and its canonical content excluding source filename rehashed to the identical ID. Confirmed same-tier whole-file identity including metadata. Different tiers intentionally have different selected source paths, hashes, counts and target manifest hashes.

| Tier | 3k hits | Added candidates | Queries with additions | Retired placeholders | Changed evidence |
|---|---:|---:|---:|---:|---:|
| de3 | 2826 | 0 | 0 | 0 | 0 |
| de5 | 2826 | 17 | 16 | 6 | 4 |
| de10 | 2826 | 27 | 26 | 12 | 7 |
| de20 | 2826 | 35 | 31 | 13 | 11 |
| es3 | 2803 | 0 | 0 | 0 | 0 |
| es5 | 2803 | 24 | 23 | 23 | 0 |
| es10 | 2803 | 31 | 29 | 27 | 1 |
| en3 | 2997 | 0 | 0 | 0 | 0 |
| en5 | 2997 | 62 | 34 | 13 | 17 |
| en10 | 2997 | 147 | 85 | 38 | 30 |
| en20 | 2997 | 229 | 133 | 68 | 41 |

Zero lost hits. Every missing old candidate was a nonlexical relationship with a newly present, returned lexical destination of the same POS. For example the Spanish archivo verb link now reaches archivar. Every changed surviving candidate had an unchanged ID and a newly matched link destination, explaining changes to unresolved analyses. No unexplained loss observed. Additional readings may be obscure. This check does not score ranking quality or claim that all ambiguity improved.

German nouns Höhle #4306, Enttäuschung #5608, Schwarm #7700, Oberteil #14161 returned at 5/10/10/20k respectively, the last with two noun candidates. The token irgendwelchen ranks independently at #6161 but still has no headword or hit through 20k. The pronoun irgendwelche #1362 has no corresponding indexed form. Ranking alone cannot repair it. Morgen/morgen, Essen/essen and Sie/sie retain their distinct direct readings. Possible-initial capitalization combines alternatives, including noun and lowercase readings. Spanish año versus ano, té versus te, hablas versus hablás and fui→ir/ser retain accent and ambiguity behavior. English went→go, saw→see/saw, mice→mouse, children→child and colour/color, centre/center remain source-backed. No context scoring or fabricated morphology.

## Spanish byte audit

Compact reserialization per field in bytes. Lexical and relational totals partition body lines including LF. Structure counts outer field names, separators, braces and LF after subtracting serialized field values. Other columns overlap. Form arrays include brackets and commas, verb objects exclude array punctuation. Association = distinct (entry ID, NFC form key) excluding standalone headword indexing. Identical encoded form objects within the same entry numbered zero at every tier.

| Targets | Form records | Distinct forms | Associations | Lexical B | Relational B | Form arrays B | Verb objects B | Tags B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 3000 | 159047 | 108597 | 112772 | 26072756 | 33939655 | 23539286 | 22819201 | 12579119 |
| 5000 | 222721 | 152662 | 158328 | 36473320 | 44087841 | 32987847 | 31971484 | 17589659 |
| 10000 | 338997 | 233780 | 241622 | 55635858 | 60624249 | 50234701 | 48649668 | 26693138 |

| Targets | Outer structure B | Source string B | Article B | ID B | Repeated form key values equal to word B |
|---|---:|---:|---:|---:|---:|
| 3000 | 7298655 | 1251198 | 3054759 | 4587726 | 1833824 |
| 5000 | 9663255 | 1104372 | 4051648 | 6074046 | 2598542 |
| 10000 | 13469820 | 1667692 | 5659148 | 8466744 | 4019641 |

At 3k the M20.1 verb share of form records was 153,719/159,047 (96.7%). Verb form objects occupy about 38% of the file. The 46,275 form records beyond unique associations can convey different analyses. Count associations once for audit, keep every record. A future schema might derive NFC keys and intern source names, addressing about 3.09 MB of baseline values before new references and decoder costs. No such savings claimed. Even shortening the source filename changes provenance bytes. No definition, conjugation or metadata removed.

## Independent evaluation and licensing

| Candidate | Applicability, rights and decision |
|---|---|
| Existing cached FrequencyWords 2018, DE/ES/EN | Pinned, directly relevant dialogue counts with title repetition, segmentation and case bias. Under 1 MB per local token list. Retain as control. |
| [wordfreq 3.1.1](https://pypi.org/project/wordfreq/3.1.1/) | Mixed-source surface frequencies, Unicode tokenizer and rounded Zipf scores, DE/ES/EN. Includes OpenSubtitles 2018 and SUBTLEX, so unsuitable as independent evidence. Apache software notice and BY-SA data with upstream credits including SUBTLEX authors. [Current project](https://github.com/rspeer/wordfreq) also states use restrictions. Hold for owner rights review. Estimated tens of MB. |
| Universal Dependencies PUD [German](https://universaldependencies.org/treebanks/de_pud/index.html), [Spanish](https://universaldependencies.org/treebanks/es_pud/index.html), [English](https://universaldependencies.org/treebanks/en_pud/index.html) | Proposed r2.15 test splits, 1,000 parallel news/wiki sentences per language from CoNLL 2017. CoNLL-U token and lemma fields permit lemma scoring but cross-language annotation methods differ. CC BY-SA 3.0 treebank credit and share-alike, underlying news rights uncertain. No download. Estimated few MB each. |
| EUR-Lex and CC0 | See pre-acquisition record above. Only CC0 succeeded. No subtitle corpus license established. |

Creative Commons BY 4.0 legal code snapshot acquired 2026-12-29 from official language links above. No credentials, accounts, uploads or dependency installations. Local SHA-256 pins, no publisher checksum found.

| Language | HTML bytes | SHA-256 |
|---|---:|---|
| DE | 53847 | eac94f242545140e5cc575f2dd7f210f42fa2e0427d3f3de7ee0419bff74dd74 |
| ES | 53518 | dafe5c30896c311e7010781b45bdf40f14f061bc60e8027c3e6dd59cb0d051db |
| EN | 49542 | d86513515c844d8ce02f00930137a703da585ca5062f6386701dd9fc2a4bdf7e |

All eight sections including headings, whitespace collapsed, ending before bottom notice. One parallel document per language. No random sampling, seed inapplicable. Separate publishers and acquisition paths from ranking, no tuning on these texts. Standard phrases or quoted material may overlap subtitles or dictionary sources. No underlying subtitle documents to deduplicate. Production segmentWords per section, letter-bearing ICU words only, NFC, case and diacritics retained. No eligible word exceeded message length. Resolve with possibleInitial false for consistent type-level comparison. Repeated words count each occurrence, types count unique NFC spellings. No exclusions for unknown words. Same corpus for all tiers. Same-tier identical pack bytes make separate old/new lookup replays redundant.

A/I/D counts overlap. A = multiple candidate records. I = returned explicit inflection analysis, a morphological support proxy over all tokens or types. D = exact returned headword with definition. Gold inflected-token recall and contextual precision remain unmeasured. These results describe legal prose only, with highly repeated words and no meaningful language-wide confidence interval. No conversational, subtitle or sense accuracy claim.

| Tier | Token hits | Token A/I/D | Type hits | Type A/I/D | Added token hits/MB |
|---|---|---|---|---|---:|
| de3 | 1110/1796 (61.8%) | 674/678/748 | 281/609 (46.1%) | 121/207/174 | - |
| de5 | 1203/1796 (67.0%) | 701/768/802 | 335/609 (55.0%) | 133/258/205 | 6.88 |
| de10 | 1368/1796 (76.2%) | 729/920/890 | 408/609 (67.0%) | 149/326/246 | 5.94 |
| de20 | 1432/1796 (79.7%) | 736/983/934 | 452/609 (74.2%) | 156/369/271 | 1.68 |
| es3 | 1680/2106 (79.8%) | 1209/664/1122 | 382/598 (63.9%) | 193/239/201 | - |
| es5 | 1849/2106 (87.8%) | 1314/790/1167 | 438/598 (73.2%) | 211/273/233 | 8.22 |
| es10 | 1960/2106 (93.1%) | 1339/852/1219 | 513/598 (85.8%) | 230/314/264 | 3.11 |
| en3 | 1504/1865 (80.6%) | 1416/377/1125 | 273/467 (58.5%) | 230/124/203 | - |
| en5 | 1582/1865 (84.8%) | 1471/407/1178 | 321/467 (68.7%) | 263/146/238 | 10.4 |
| en10 | 1698/1865 (91.0%) | 1534/451/1265 | 386/467 (82.7%) | 296/173/284 | 8.47 |
| en20 | 1783/1865 (95.6%) | 1589/484/1309 | 431/467 (92.3%) | 324/189/313 | 4.74 |

## Validator and synthetic timings

Node dry pass runs actual dictionaryStore.install including version, integrity, shape, record, surface and count checks. A process-local entries.add sink verifies unique IDs and counts serialized bytes in lieu of full writes. No validator changes. Reader stores offsets for probe keys and one-hop links, reads rows on demand and enforces 64 records and production resolution bounds. Restored normal fake IndexedDB writes for probe subsets. Timed one replacement after a warm install and deliberate interrupted attempt, verified old pointer retention and new activation. Stage includes validation up to final progress. Activation includes switch and erase. Fixture sizes differ, so no full-import projection.

All times ms. Rotate Haus/casa/house, qzxmissing, Bank/fui/saw, gegangen/tuvimos/went for five warmup cycles then 40 measured, median/p95. Memory is sampled V8 heapUsed / whole-process peak RSS MB including analysis. Logical MB = JSON UTF-8 stored rows, primary keys and index key/primary key pairs summed. No pages, journal, compression or quota prediction.

| Tier | Dry ms | Rows/B | Stage/activate | Hit | Miss | Ambiguous | Inflected | Heap/RSS | Logical |
|---|---:|---|---|---|---|---|---|---|---:|
| de3 | 948.3 | 29/70686 | 18.27/8.52 | 0.305/0.569 | 0.180/0.374 | 0.314/0.908 | 0.668/1.294 | 118.0/308.6 | 43.9 |
| de5 | 1156.0 | 30/71830 | 11.05/4.91 | 0.161/0.388 | 0.070/0.152 | 0.162/0.403 | 0.365/0.712 | 169.1/353.3 | 66.8 |
| de10 | 1640.0 | 32/75232 | 7.94/8.17 | 0.194/0.554 | 0.085/0.351 | 0.188/0.612 | 0.414/1.058 | 237.8/433.2 | 113.8 |
| de20 | 3754.8 | 34/77863 | 9.29/6.51 | 0.274/0.738 | 0.132/0.430 | 0.318/0.802 | 0.593/1.156 | 339.3/554.2 | 177.5 |
| es3 | 1578.0 | 36/226821 | 18.78/18.85 | 1.745/3.206 | 0.089/0.268 | 1.890/3.346 | 0.947/1.876 | 257.7/412.1 | 124.8 |
| es5 | 2075.4 | 37/227004 | 27.32/34.94 | 3.854/6.334 | 0.281/0.594 | 4.054/7.024 | 1.892/3.406 | 310.1/478.0 | 169.1 |
| es10 | 3140.0 | 37/227042 | 18.37/17.39 | 2.363/3.824 | 0.209/0.309 | 2.194/4.120 | 1.347/2.184 | 410.8/589.6 | 246.0 |
| en3 | 705.5 | 58/100090 | 6.42/6.55 | 0.280/0.707 | 0.070/0.337 | 0.499/1.184 | 1.050/2.187 | 119.8/294.1 | 36.6 |
| en5 | 952.2 | 58/99736 | 13.72/9.42 | 0.682/1.033 | 0.214/0.362 | 1.149/1.532 | 2.164/2.905 | 140.2/325.1 | 51.4 |
| en10 | 1156.4 | 60/100970 | 7.77/4.04 | 0.284/0.391 | 0.066/0.103 | 0.530/0.664 | 0.998/1.281 | 171.8/360.6 | 78.6 |
| en20 | 3069.2 | 60/101031 | 9.97/10.08 | 0.373/0.913 | 0.094/0.311 | 0.742/1.449 | 1.323/2.697 | 236.3/413.6 | 115.6 |

## Reproduction

In a fresh isolated copy under scripts/dictionaries with the pinned local M20.1 inputs, preserve work/CODE-top3000.*, work/CODE-sweep.json, work/m201/CODE/{5000,10000}.{json,jsonl,dict}, count files, gz archives and compact lists. Use a fresh work/m202 only. Do not clear prior runs. Before editing, copied expand.py, pack.py and shortlist.json to work/m202/old. For replay get those files from d988788 without changing checkout. Place approved CC HTML at work/m202/cc-CODE.html. The scoped acquisition used curl.exe --fail --max-time 30 --max-filesize 524288 --silent --show-error --output work/m202/cc-CODE.html --write-out "%{http_code} %{size_download}" https://creativecommons.org/licenses/by/4.0/legalcode.CODE for lowercase language codes. Verify pins before use. The checks below group commands by dependency. Stop on any nonzero exit. No production CLI invoked.

~~~powershell
foreach ($c in 'es','de','en') {
  foreach ($mode in 'old','new') {
    foreach ($phase in 'rank',3000,5000,10000) { python -B profile_pipeline.py $mode $c $phase }
  }
}
foreach ($c in 'de','en') {
  foreach ($mode in 'old','new') { python -B profile_pipeline.py $mode $c 20000 }
}
foreach ($c in 'es','de','en') {
  python -B audit_pipeline.py $c text
  foreach ($n in 3000,5000,10000,20000) {
    if ($c -eq 'es' -and $n -eq 20000) { continue }
    python -B profile_pipeline.py repeat $c $n
    node feasibility.mjs $c $n --pipeline
  }
  python -B audit_pipeline.py $c compare
  python -B audit_pipeline.py $c source
}
python -B audit_pipeline.py es bytes
~~~

Original timing order was old then new across languages, adding German and English 20k after smaller runs. Full input checks use pinned hashes, binary comparisons use filecmp with shallow disabled. Scratch folders fail on existing generation destinations. Keep local caches and trial evidence for review. Only newly created work/m202 and m202base.local/m202final.local logs are disposable after review. No raw downloaded text or generated data in Git.

| Tier | Pack SHA-256 all three runs | Selected JSONL SHA-256 |
|---|---|---|
| de3 | 803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17 | 6202190a23039ebf9849c24b549b08201cc2366d35d80b7316c7cd71ff4e4719 |
| de5 | a082e743898d88a3b1046d939e65c42a8da908f18489b6f7197a7762301f36dd | 643726addee67a4a5a9ea646d952bb622bc033ff097a3c6ce0ac0a1752b91f9c |
| de10 | bb71bed291c0c3de5d65e2cdcb5b15c6ac9a84161b625a4da2893446d49c82aa | 15e4fc8aa0d617d48b0d5b26f2cbedd34ae879efd6c6d35b86adfa1934a2592f |
| de20 | e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f | f2b1a337d36b86a103498aea151fd4e267ebb31dd0af169c8f5ca38a6bc8c6e9 |
| es3 | d85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2 | 6486b3ed8d07cbca00c11baff58f1aa1a92ff444e4960609297946e7cf0a572a |
| es5 | b8b6fb3674604f5f666df2362635db41522a6dee8dc7768b3c8fb1c64db090fe | 22f67969c8d185fdde53a01f48adbc80b008fa48ac6178b2026e9fc465c33737 |
| es10 | 94e732a5a1e53c27d6e625464a0b5aa1ef28ca7963aa57ddae2abb6b780797bc | aae9f71ada6a038679e7518049627cd2a61f89075b7e5f0505fcf67d6b366603 |
| en3 | 4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208 | a0d6dd14384bd5c598265bf1750d2f8d4fafdb1a76b9ef8ad67612c975da592b |
| en5 | 3a2ab80d9e7c06b7944bf89a8efdfe207111b2c6c3178a0c48a3df0f198a8dbf | 673bfe34b1d0f4e4182a875424ca8c88b59eb571a7a9533b54bff41b771c4607 |
| en10 | a8aa6ade190356ee0fa064f61de7542b3d67568c8d7992e960acfb89be0d6763 | c9a562696f43d3313f266acde332cb7dffc5e2a9caf5ed8190e5dd09fe323354 |
| en20 | 228fd838f4ffb7fce636c383ca48f492e9da9599111db21b0921732eaec6c192 | 8196cd287c52847b913fc5c3d88e71b8f566e0d21afcea4a88f94aba8f993c23 |
