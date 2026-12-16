"""Offline English-edition Wiktextract JSONL -> small research packs."""
import argparse
import gzip
import hashlib
import json
import math
import re
import statistics
import time
import tracemalloc
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import quote

LICENSE = "https://creativecommons.org/licenses/by-sa/4.0/"
MORPH = set("singular plural nominative accusative genitive dative imperative infinitive indicative subjunctive subjunctive-i subjunctive-ii preterite imperfect future conditional past present participle gerund comparative superlative first-person second-person third-person".split())
GRAMMAR = MORPH | set("masculine feminine neuter countable uncountable transitive intransitive reflexive strong weak irregular auxiliary modal copulative".split())
SKIP = set("table-tags inflection-template class error-unrecognized-form auxiliary diminutive includes-article multiword-construction".split())


def key(text):
    return unicodedata.normalize("NFC", text)


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def string(value):
    if not isinstance(value, str) or not value.strip() or len(value) > 16384 or "\0" in value:
        raise ValueError("bad text")
    value.encode()
    return value


def items(row, name):
    values = row.get(name, [])
    if not isinstance(values, list) or not all(isinstance(v, dict) for v in values):
        raise ValueError(name)
    return values


def texts(row, name):
    values = row.get(name, [])
    if not isinstance(values, list):
        raise ValueError(name)
    return [string(v) for v in values]


def translations(row):
    result = []
    for t in items(row, "translations"):
        if t.get("code") == "en":
            result.append(dict(word=string(t.get("word")), tags=texts(t, "tags"),
                               sense=string(t["sense"]) if "sense" in t else None))
    return result


def extract(row, language, source):
    if not isinstance(row, dict):
        raise ValueError("not object")
    if string(row.get("lang_code")) != language:
        return None
    word = string(row.get("word"))
    pos = string(row["pos"]) if row.get("pos") else None
    senses = []
    for i, s in enumerate(items(row, "senses")):
        tags = texts(s, "tags")
        links = []
        for field in ("form_of", "alt_of"):
            for target in items(s, field):
                spelling = string(target.get("word"))
                links.append(dict(kind=field, word=spelling, key=key(spelling)))
        glosses = texts(s, "glosses")
        relational = bool(links or set(tags) & {"form-of", "alt-of", "no-gloss"})
        senses.append(dict(id=i, definitions=[] if relational else glosses, notes=glosses if relational else [],
                           tags=tags, links=links, translations=translations(s)))
    lexical = not senses or any(not s["links"] and not set(s["tags"]) & {"form-of", "alt-of"} for s in senses)
    forms = []
    seen = set()
    for f in items(row, "forms"):
        tags = texts(f, "tags")
        spelling = string(f.get("form"))
        if not lexical or set(tags) & SKIP or spelling in {"-", "—", "–", "?"} or re.search(r"\s", spelling):
            continue
        if not set(tags) & (MORPH | {"alternative"}):
            continue
        identity = (spelling, tuple(sorted(tags)))
        if identity not in seen:
            seen.add(identity)
            forms.append(dict(word=spelling, key=key(spelling), tags=tags,
                              kind="alternative" if "alternative" in tags else "inflection"))
    return dict(word=word, key=key(word), pos=pos, lexical=lexical, senses=senses, forms=forms,
                tags=texts(row, "tags"), translations=translations(row), source=source,
                article="https://en.wiktionary.org/wiki/" + quote(word, safe=""))


def build(paths, language):
    entries, sources, seen = [], {}, set()
    counts = Counter(raw=0, rejected=0, filtered=0, duplicate=0, incomplete=0)
    for file in sorted(paths, key=lambda path: path.name):
        source = file.name
        if source in sources:
            raise ValueError("duplicate source filename")
        meta = json.loads(file.with_suffix(".json").read_text("utf8"))
        digest = hashlib.sha256()
        with file.open("rb") as stream:
            for line in stream:
                digest.update(line)
                counts["raw"] += 1
                try:
                    if len(line) > 5000000:
                        raise ValueError("oversized record")
                    row = json.loads(line.decode("utf8"))
                    entry = extract(row, language, source)
                    if entry is None:
                        counts["filtered"] += 1
                        continue
                    identity = hashlib.sha256(encode(row)).hexdigest()
                except (ValueError, RecursionError, OverflowError):
                    counts["rejected"] += 1
                    continue
                if identity in seen:
                    counts["duplicate"] += 1
                    continue
                seen.add(identity)
                entry["id"] = identity[:24]
                if not entry["pos"] or not entry["senses"] or any(not (s["definitions"] or s["links"]) for s in entry["senses"]):
                    counts["incomplete"] += 1
                entries.append(entry)
        if digest.hexdigest() != meta["sha256"]:
            raise ValueError("input digest mismatch")
        sources[source] = {k: meta[k] for k in ("sha256", "retrieved", "modified", "url")}
    stats = dict(counts, entries=len(entries), lemmas=len({e["key"] for e in entries if e["lexical"]}),
                 surfaces=len({f["key"] for e in entries for f in [e, *e["forms"]]}),
                 senses=sum(len(e["senses"]) for e in entries),
                 forward=sum(l["kind"] == "form_of" for e in entries for s in e["senses"] for l in s["links"]),
                 reverse=sum(f["kind"] == "inflection" for e in entries for f in e["forms"]),
                 definitions=sum(any(s["definitions"] for s in e["senses"]) for e in entries),
                 translations=sum(bool(e["translations"]) or any(s["translations"] for s in e["senses"]) for e in entries),
                 pos=sum(bool(e["pos"]) for e in entries),
                 grammar=sum(any(set(s["tags"]) & GRAMMAR for s in [e, *e["senses"], *e["forms"]]) for e in entries))
    return dict(version=1, language=language, target="en", sources=sources, license=LICENSE,
                attribution="English Wiktionary contributors via Kaikki/Wiktextract. Filtered, normalized and indexed by LinguaScope.",
                entries=entries, stats=stats)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("languages", nargs="+")
    parser.add_argument("--runs", type=int, default=7)
    args = parser.parse_args()
    lock = {}
    for language in args.languages:
        if not re.fullmatch("[a-zA-Z0-9-]+", language):
            raise ValueError("invalid language")
        files = list((Path("work") / language).glob("*.jsonl"))
        if not files:
            raise ValueError("missing input")
        out = Path("work") / (language + ".json")
        elapsed = []
        for _ in range(args.runs):
            start = time.perf_counter()
            pack = build(files, language)
            data = encode(pack)
            out.write_bytes(data)
            elapsed.append(round(1000 * (time.perf_counter() - start), 2))
        tracemalloc.start()
        check = encode(build(files, language))
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
        if data != check:
            raise ValueError("non-deterministic output")
        lock[language] = pack["sources"]
        print(language, pack["stats"], "bytes raw/json/gzip/peak", sum(f.stat().st_size for f in files),
              len(data), len(gzip.compress(data, compresslevel=9, mtime=0)), peak,
              "ms median/p95/max", statistics.median(elapsed), sorted(elapsed)[math.ceil(len(elapsed) * 0.95) - 1], max(elapsed))
    Path("work/sources.json").write_bytes(encode(lock))


if __name__ == "__main__":
    main()
