"""Retrieve only the named public examples. No extension or user inputs."""
import hashlib
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
from urllib.error import HTTPError, URLError

root = Path("work")
root.mkdir(exist_ok=True)
cases = json.loads(Path("cases.json").read_text("utf8"))
failed = False
for code, (language, queries, context) in cases.items():
    folder = root / code
    folder.mkdir(exist_ok=True)
    for word in (queries + " " + context).split():
        file = folder / (word + ".jsonl")
        if file.exists():
            continue
        path = "/".join(map(quote, [language, "meaning", word[0], word[:2], word]))
        url = f"https://kaikki.org/dictionary/{path}.jsonl"
        time.sleep(0.4)
        try:
            with urlopen(url, timeout=25) as response:
                data = response.read(5000001)
                if len(data) > 5000000 or not data.strip():
                    raise ValueError("unexpected size")
                records = [json.loads(line) for line in data.splitlines() if line.strip()]
                if not any(row.get("word") == word and row.get("lang_code") == code for row in records):
                    raise ValueError("wrong entry")
                info = dict(url=url, retrieved=datetime.now(timezone.utc).date().isoformat(),
                            modified=response.headers.get("Last-Modified"), sha256=hashlib.sha256(data).hexdigest())
                file.with_suffix(".json").write_text(json.dumps(info), "utf8")
                file.write_bytes(data)
                print(word, len(data), len(records), flush=True)
        except (HTTPError, URLError, TimeoutError, ValueError) as error:
            print("unavailable", url, error, flush=True)
            failed = True
if failed:
    raise SystemExit("Incomplete sample. Retry to fill missing inputs.")
