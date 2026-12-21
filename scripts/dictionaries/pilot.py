"""Optional bounded prefix of each English-edition language export."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

pins = {
    "de": "01774542f595b7ca635752280b213a5f0fdebbbab290e14ba7acb7538c8763a0",
    "es": "d92a7837a1a15697bb981f867fd33eec5f8094b4a30c47daa917b0d46048fa70",
    "en": "78c1e10703c39ca15362464f00a9b0f28d7a1ee2f229332b94f672710ea476be",
}

for code, (name, *_) in json.loads(Path("cases.json").read_text("utf8")).items():
    directory = Path("work/pilot") / code
    directory.mkdir(parents=True, exist_ok=True)
    file = directory / "prefix.jsonl"
    if file.exists():
        if hashlib.sha256(file.read_bytes()).hexdigest() != pins[code]:
            raise ValueError("pilot source drift")
        continue
    url = f"https://kaikki.org/dictionary/{name}/kaikki.org-dictionary-{name}.jsonl"
    with urlopen(Request(url, headers={"Range": "bytes=0-8388607"}), timeout=60) as response:
        data = response.read(8388608)
        data = data[:data.rindex(b"\n")+1]
        if hashlib.sha256(data).hexdigest() != pins[code]:
            raise ValueError("pilot source drift")
        meta = dict(url=url, retrieved=datetime.now(timezone.utc).date().isoformat(),
                    modified=response.headers.get("Last-Modified"), sha256=hashlib.sha256(data).hexdigest())
        file.with_suffix(".json").write_text(json.dumps(meta), "utf8")
        file.write_bytes(data)
        print(code, len(data), meta)
