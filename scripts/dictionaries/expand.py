"""Rank subtitle lemmas and audit the exact records emitted by pack.py."""
import gzip
import json
import re
import sys
import time
from collections import Counter, defaultdict
from fractions import Fraction
import hashlib
from pathlib import Path

from frequency import ROOT, URL, REV, WORD, EXCLUDE, PINS, counts, checksum
from pack import generate
from prepare import encode, key, LICENSE, MORPH, SKIP


def rows(code):
    with gzip.open(ROOT / f"{code}.short.gz") as f:
        for line in f:
            yield json.loads(line)


def links(row):
    for sense in row["senses"]:
        for field in ("form_of", "alt_of"):
            for target in sense.get(field, []):
                yield key(target["word"])


def eligible(row):
    return row.get("pos") not in EXCLUDE and any(
        not (s.get("form_of") or s.get("alt_of") or
             set(s.get("tags", [])) & {"form-of", "alt-of", "abbreviation", "initialism", "acronym"})
        for s in row["senses"])


def rank(tokens, records, code, limit=3000):
    alternatives = defaultdict(set)
    excluded = set()
    lexical = set()
    forward = defaultdict(set)
    contractions = defaultdict(set)
    for row in records:
        w = key(row["word"])
        if not WORD.fullmatch(w):
            continue
        if row["pos"] in EXCLUDE:
            excluded.add(w.lower())
            continue
        if code == "en" and w.endswith("n't"):
            for sense in row["senses"]:
                for t in sense.get("alt_of", []):
                    if WORD.fullmatch(t["word"]):
                        contractions[w[:-2]].add(key(t["word"]))
        for lemma in (key(t["word"]) for s in row["senses"] for t in s.get("form_of", [])):
            if WORD.fullmatch(lemma):
                alternatives[w].add(lemma)
                forward[w].add(lemma)
        if not eligible(row) or (code == "en" and w == "i"):
            excluded.add(w.lower())
            continue
        lexical.add(w)
        alternatives[w].add(w)
        for form in row.get("forms", []):
            tags = set(form.get("tags", []))
            if code == "en" and row["pos"] == "noun" and len(form["form"]) <= 2:
                continue
            if tags & MORPH and not tags & SKIP:
                alternatives[key(form["form"])].add(w)
    if code == "en":
        # FrequencyWords splits n't after n. Only restore attested spellings.
        for fragment, lemmas in contractions.items():
            alternatives[fragment].update(lemmas)
        for spelling in list(alternatives):
            if spelling.endswith("n't"):
                alternatives[spelling[:-2]].update(alternatives[spelling])
    def roots(candidate, visited):
        if candidate in lexical or candidate not in forward:
            return {candidate}
        if candidate in visited or len(visited) >= 8:
            return set()
        return set().union(*(roots(t, visited | {candidate}) for t in forward[candidate]))

    scores = Counter()
    for w, count in tokens.items():
        if not WORD.fullmatch(w) or re.search(r"(.)\1{3}", w):
            continue
        candidates = alternatives.get(w, set())
        if code == "en" and w == "i" and "I" in lexical:
            candidates = {"I"}
        if code == "de" or not candidates:
            candidates = candidates | alternatives.get(w[:1].upper()+w[1:], set())
        if not candidates and w.lower() not in excluded:
            candidates = {w}
        candidates = set().union(*(roots(t, set()) for t in candidates))
        for lemma in candidates:
            scores[lemma] += Fraction(count, len(candidates))
    ordered = sorted(scores, key=lambda w: (-scores[w], w))[:limit]
    if len(ordered) != limit:
        raise ValueError("insufficient eligible lemmas")
    return [dict(rank=i, lemma=w, score=str(scores[w])) for i, w in enumerate(ordered, 1)]


class Audit:
    def __init__(self, targets, frequency):
        self.targets = targets
        self.frequency = frequency
        self.lexical = Counter()
        self.exact = set()
        self.defined = set()
        self.index = defaultdict(set)
        self.edges = set()
        self.pos = set()
        self.auxiliary = 0

    def record(self, e):
        w = e["key"]
        self.exact.add(w)
        self.index[w].add(e["id"])
        for f in e["forms"]:
            self.index[f["key"]].add(e["id"])
        if e["lexical"]:
            self.lexical[w] += 1
            self.pos.add((w, e["pos"]))
            if any(s["definitions"] for s in e["senses"]):
                self.defined.add(w)
        if not e["lexical"] or w not in self.targets:
            self.auxiliary += 1
        for s in e["senses"]:
            for link in s["links"]:
                self.edges.add((w, link["key"], e["pos"]))

    def summary(self):
        return dict(targets=len(self.targets), resolved=len(self.targets.intersection(self.lexical)),
                    defined=len(self.targets & self.defined), forms=len(self.index),
                    auxiliary=self.auxiliary, frequency=self.frequency)

    def report(self, ranking):
        missing = []
        for item in ranking:
            w = item["lemma"]
            if w not in self.defined:
                reason = "no definition" if w in self.lexical else "relationship only" if w in self.exact else "no headword"
                missing.append({**item, "reason": reason})
        incomplete = sorted({w for w, t, p in self.edges if w in self.targets and (t, p) not in self.pos})
        return dict(**self.summary(), missing=missing, incomplete=incomplete,
                    exact=len(self.targets & self.exact), multiple=sum(self.lexical[w] > 1 for w in self.targets),
                    maxFanout=max(map(len, self.index.values()), default=0),
                    bands=[sum(r["lemma"] in self.defined for r in ranking[a:b])
                           for a, b in [(0, 100), (100, 500), (500, 1000), (1000, 2000), (2000, 3000)]])


def build(code):
    start = time.perf_counter()
    pins = json.loads(Path(__file__).with_name("shortlist.json").read_text())
    with gzip.open(ROOT / f"{code}.short.gz") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != pins[code]:
            raise ValueError("shortlist drift")
    pin = PINS[code]
    name = pin["name"]
    frequency = dict(url=URL+f"{code}/{code}_50k.txt", revision=REV, sha256=pin["frequency"],
                     attribution="Hermit Dave, FrequencyWords, OPUS OpenSubtitles 2018", license=LICENSE,
                     method="NFC single words, equal split over Wiktextract candidates, rational sum then Unicode order")
    if code == "de":
        frequency["method"] += ", include initial-capital candidates alongside lowercase"
    ranking = rank(counts(code), rows(code), code)
    targets = {r["lemma"] for r in ranking}
    base = ROOT / f"{code}-top3000"
    manifest = base.with_suffix(".targets.json")
    manifest.write_bytes(encode(dict(language=code, frequency=frequency.copy(), dictionary=pin, ranking=ranking)))
    frequency["manifestHash"] = checksum(manifest)
    surfaces = set(targets)
    for row in rows(code):
        if key(row["word"]) in targets:
            surfaces.update(key(f["form"]) for f in row.get("forms", []) if WORD.fullmatch(f["form"]))
        if targets.intersection(links(row)):
            surfaces.add(key(row["word"]))
    selected = base.with_suffix(".jsonl")
    with selected.open("wb") as out:
        for row in rows(code):
            if key(row["word"]) in surfaces:
                out.write(encode(row)+b"\n")
    url = f"https://kaikki.org/dictionary/{name}/kaikki.org-dictionary-{name}.jsonl.gz"
    meta = dict(url=url,
                retrieved="2026-12-21", modified="2026-10-30", sha256=checksum(selected), gzipHash=pin["dictionary"])
    selected.with_suffix(".json").write_bytes(encode(meta))
    audit = Audit(targets, frequency)
    pack = base.with_suffix(".dict")
    paths = [selected]
    info = generate(code, paths, pack, audit)
    report = audit.report(ranking)
    report.update({k: info[k] for k in ("entries", "senses", "invalid", "duplicates", "inflections")})
    report.update(bytes=pack.stat().st_size, sha256=checksum(pack))
    base.with_suffix(".report.json").write_bytes(encode(report))
    print(code, round(time.perf_counter()-start, 2), {k:v for k,v in report.items() if k not in ("frequency","missing","incomplete")},
          len(report["incomplete"]), [x["lemma"] for x in report["missing"][:20]], flush=True)


if __name__ == "__main__":
    for language in sys.argv[1:]:
        build(language)
