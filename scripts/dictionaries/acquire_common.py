"""Explicit, capped retrieval of the approved M12.5 inputs only."""
import argparse
import tempfile
from pathlib import Path
from urllib.request import urlopen

from frequency import PINS, ROOT, URL, checksum


def fetch(path, url, size, expected):
    if path.exists():
        if checksum(path) != expected:
            raise ValueError(f"cache mismatch: {path}")
        return
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        with tempfile.NamedTemporaryFile(dir=tmp, delete=False) as stream, urlopen(url, timeout=90) as response:
            remaining = size
            while remaining:
                block = response.read(min(remaining, 1024 * 1024))
                if not block:
                    raise ValueError("short input")
                stream.write(block)
                remaining -= len(block)
            if response.read(1):
                raise ValueError("oversized input")
        data = Path(stream.name)
        if checksum(data) != expected:
            raise ValueError(f"publisher drift: {url}")
        data.replace(path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("languages", nargs="+", choices=PINS)
    parser.add_argument("--approved-english", action="store_true", help="allow the 534 MB English download")
    args = parser.parse_args()
    ROOT.mkdir(exist_ok=True)
    sizes = {"de": (662497, 99294210), "es": (658626, 102536460), "en": (622749, 534186395)}
    for code in dict.fromkeys(args.languages):
        pin = PINS[code]
        name = pin["name"]
        source = ROOT / f"{name}.gz"
        if code == "en" and not source.exists() and not args.approved_english:
            parser.error("English needs explicit approval")
        fetch(ROOT / f"{code}.txt", URL+f"{code}/{code}_50k.txt", sizes[code][0], pin["frequency"])
        fetch(source, f"https://kaikki.org/dictionary/{name}/kaikki.org-dictionary-{name}.jsonl.gz",
              sizes[code][1], pin["dictionary"])
        print("verified", code)
