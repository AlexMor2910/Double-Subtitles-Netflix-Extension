"""Verify downloaded data against the research snapshot and export a tiny excerpt."""
import json
from pathlib import Path

work = Path("work")
current = json.loads((work / "sources.json").read_text("utf8"))
pinned = json.loads(Path("sources.json").read_text("utf8"))


def identity(index):
    return {(code, name, meta["url"], meta["sha256"]) for code, files in index.items() for name, meta in files.items()}


if identity(current) != identity(pinned):
    raise SystemExit("Source drift. Review work/sources.json before comparing measurements.")

samples = []
for code, words in {"de": ["gearbeitet"], "es": ["fui", "niño", "niños"], "en": ["children"]}.items():
    pack = json.loads((work / (code + ".json")).read_text("utf8"))
    del pack["stats"]
    pack["entries"] = [e for e in pack["entries"] if e["word"] in words]
    pack["sources"] = {e["source"]: pack["sources"][e["source"]] for e in pack["entries"]}
    samples.append(pack)
(work / "examples.json").write_text(json.dumps(samples, ensure_ascii=False, indent=2) + "\n", "utf8")
print("Matched", len(identity(current)), "source hashes. Wrote work/examples.json.")
