"""Stream M12.1 lexical records into independently verified install batches."""
import argparse
import gzip
import hashlib
import json
import re
import shutil
import sqlite3
import tempfile
import time
import tracemalloc
from pathlib import Path
from prepare import encode, extract, LICENSE

LIMIT = 262144


def digest(data):
    return hashlib.sha256(data).hexdigest()


def batches(paths, language, db, manifest, audit=None):
    db.execute("create table seen(id text primary key) without rowid")
    block = bytearray()
    for path in paths:
        meta = json.loads(path.with_suffix(".json").read_text("utf8"))
        if path.name in manifest["sources"]:
            raise ValueError("duplicate source")
        manifest["sources"][path.name] = meta
        sha = hashlib.sha256()
        with path.open("rb") as stream:
            while line := stream.readline(5000001):
                sha.update(line)
                if len(line) > 5000000:
                    while line and not line.endswith(b"\n"):
                        line = stream.readline(5000001)
                        sha.update(line)
                    manifest["invalid"] += 1
                    continue
                try:
                    row = json.loads(line.decode())
                    entry = extract(row, language, path.name)
                    if entry is None:
                        continue
                    # Raw and postprocessed exports can differ only in discarded fields.
                    entry["id"] = digest(encode({k: v for k, v in entry.items() if k != "source"}))
                    data = encode(entry) + b"\n"
                    if (not entry["pos"] or not entry["senses"] or len(data) > LIMIT
                            or len(entry["forms"]) > 4096 or len(entry["senses"]) > 1024
                            or sum(len(s["links"]) for s in entry["senses"]) > 256):
                        raise ValueError("invalid entry")
                except (ValueError, RecursionError, OverflowError):
                    manifest["invalid"] += 1
                    continue
                if not db.execute("insert or ignore into seen values (?)", (entry["id"],)).rowcount:
                    manifest["duplicates"] += 1
                    continue
                if len(block) + len(data) > LIMIT:
                    yield bytes(block)
                    block.clear()
                block.extend(data)
                if audit:
                    audit.record(entry)
                manifest["entries"] += 1
                manifest["senses"] += len(entry["senses"])
                manifest["inflections"] += sum(f["kind"] == "inflection" for f in entry["forms"])
                manifest["forward"] += sum(link["kind"] == "form_of" for s in entry["senses"] for link in s["links"])
        if sha.hexdigest() != meta["sha256"]:
            raise ValueError("source digest mismatch")
    if block:
        yield bytes(block)


def generate(language, paths, output, audit=None):
    if not re.fullmatch(r"[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?", language) or language == "und":
        raise ValueError("language")
    manifest = dict(format=1, schema=1, language=language, target="en", id=f"enwiktionary-{language}",
                    license=LICENSE, attribution="English Wiktionary contributors via Kaikki/Wiktextract",
                    changes="Selected fields, NFC keys, filtered paradigms and indexed relationships",
                    entries=0, senses=0, inflections=0, forward=0, invalid=0, duplicates=0, sources={}, blocks=[])
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        db = sqlite3.connect(Path(tmp)/"seen")
        try:
            if audit:
                audit.begin(db)
            body = Path(tmp)/"body"
            with body.open("wb") as stream:
                for block in batches(sorted(paths), language, db, manifest, audit):
                    if len(manifest["blocks"]) >= 32768:
                        raise ValueError("pack too large")
                    manifest["blocks"].append([len(block), digest(block)])
                    stream.write(block)
            if audit:
                audit.finish()
        finally:
            db.close()
        if audit:
            manifest["vocabulary"] = audit.summary()
            manifest["changes"] += ", ranked subtitle vocabulary and retained related spellings"
        header = encode(manifest)
        if not manifest["entries"] or len(header) > 4194304:
            raise ValueError("empty or excessive manifest")
        # Inherit the output directory ACL, not TemporaryDirectory's private Windows ACL.
        stream = tempfile.NamedTemporaryFile(dir=output.parent, delete=False)
        result = Path(stream.name)
        try:
            # Windows requires a closed handle before replacement or failure cleanup.
            with stream, body.open("rb") as source:
                stream.write(f"{len(header):08d}{digest(header)}".encode() + header)
                shutil.copyfileobj(source, stream)
            result.replace(output)
        finally:
            result.unlink(missing_ok=True)
    return manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("languages", nargs="+")
    parser.add_argument("--pilot", action="store_true")
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()
    for code in args.languages:
        files = sorted((Path("work") / code).glob("*.jsonl"))
        if args.pilot:
            files.append(Path("work/pilot") / code / "prefix.jsonl")
        out = Path("work") / (code + ("-pilot" if args.pilot else "") + ".dict")
        start = time.perf_counter()
        tracemalloc.start()
        info = generate(code, files[:args.limit], out)
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
        print(out, round((time.perf_counter()-start)*1000), "ms peak", peak,
              {k: v for k, v in info.items() if isinstance(v, int)})
        with out.open("rb") as src:
            print(hashlib.file_digest(src, "sha256").hexdigest(), out.stat().st_size)
        with tempfile.TemporaryFile() as temp, out.open("rb") as src:
            with gzip.GzipFile(fileobj=temp, mode="wb", mtime=0) as compressed:
                shutil.copyfileobj(src, compressed)
            print("gzip", temp.tell())
