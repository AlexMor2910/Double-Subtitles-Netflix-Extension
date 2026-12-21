"""Build a local, content-pinned shortlist from English-edition language streams."""
import gzip
import hashlib
import json
import re
import sys
import time
from collections import Counter
from pathlib import Path

from prepare import encode, key

ROOT = Path("work")
REV = "525f9b560de45753a5ea01069454e72e9aa541c6"
URL = f"https://raw.githubusercontent.com/hermitdave/FrequencyWords/{REV}/content/2018/"
WORD = re.compile(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*")
EXCLUDE = {"name", "symbol", "character", "abbrev", "prefix", "suffix", "punct", "letter", "infix", "confix", "root"}
PINS = json.loads(Path(__file__).with_name("frequency.json").read_text())


def checksum(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def counts(code):
    path = ROOT / f"{code}.txt"
    if checksum(path) != PINS[code]["frequency"]:
        raise ValueError("frequency drift")
    result = Counter()
    for line in path.read_text("utf8").splitlines():
        token, n = line.rsplit(" ", 1)
        if WORD.fullmatch(key(token)) and int(n) > 0:
            result[key(token)] += int(n)
    return result


def compact(row):
    result = {k: row[k] for k in ("lang_code", "word", "pos", "tags", "forms", "senses", "translations") if k in row}
    result["senses"] = [{k: s[k] for k in ("tags", "form_of", "alt_of", "translations", "glosses") if k in s}
                        for s in row.get("senses", [])]
    return result


def scan(code):
    pin = PINS[code]
    path = ROOT / (pin["name"] + ".gz")
    if checksum(path) != pin["dictionary"]:
        raise ValueError("dictionary drift")
    tokens = counts(code)
    size = kept = 0
    start = time.perf_counter()
    with gzip.open(path) as source, gzip.open(ROOT / f"{code}.short.gz", "wb", compresslevel=1) as out:
        for line in source:
            size += len(line)
            row = json.loads(line)
            if row.get("lang_code") != code:
                continue
            w = key(row.get("word", ""))
            if not WORD.fullmatch(w):
                continue
            if (w.lower() in tokens or (code == "en" and w.endswith("n't"))
                    or any(key(f["form"]).lower() in tokens for f in row.get("forms", []))
                    or any(key(t["word"]).lower() in tokens for s in row.get("senses", []) for t in s.get("form_of", []))):
                out.write(encode(compact(row)) + b"\n")
                kept += 1
    print(code, size, kept, round(time.perf_counter()-start, 2), flush=True)


if __name__ == "__main__":
    for language in sys.argv[1:]:
        scan(language)
