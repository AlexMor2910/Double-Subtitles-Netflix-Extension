"""Verify local outputs and create private test ZIPs. No build or network calls."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "personal-local"
VERSION = "0.1.0.2"
BUILDS = {"chrome": ".output/chrome-mv3", "edge": ".output/edge-mv3",
          "experiment": ".output/netflix/edge-mv3", "preview": "dist"}
CATALOG = {"subtitle-catalog/" + name + ".ttml" for name in
           ("ar", "ar-episode-2", "ja-cc", "ja-sdh", "pt-BR", "pt-BR-sdh", "pt-PT-forced")}
LOCAL = [f"http://{host}/{page}" for host in ("127.0.0.1", "localhost")
         for page in ("netflix-test.html*", "overlay-test.html")]


def check(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def validate(m, live, version):
    expected = dict(manifest_version=3, version=version, permissions=["storage"],
                    background={"service_worker": "background.js"}, devtools_page="devtools.html",
                    options_ui={"open_in_tab": True, "page": "options.html"},
                    name="Bilingual Subtitle Overlay", description="Preview two local subtitle tracks on the supported video test page.",
                    content_scripts=[{"matches": LOCAL, "js": ["content-scripts/overlay.js"]}])
    if live:
        expected.update(name="Bilingual Subtitle Overlay - Netflix Experiment",
                        description="Unofficial experimental overlay for authorized subtitle testing.",
                        content_scripts=[{"matches": ["https://www.netflix.com/watch/*"], "js": ["content-scripts/overlay.js"]}])
    else:
        expected["web_accessible_resources"] = [{"resources": ["subtitle-catalog/*.ttml"],
                                                 "matches": ["http://localhost/*", "http://127.0.0.1/*"]}]
    check(m == expected, "Manifest changed. Re-audit scope and version.")


def files_at(folder):
    root = ROOT / folder
    files = {}
    for path in root.rglob("*"):
        check(not path.is_symlink() and path.resolve().is_relative_to(root.resolve()), "Unexpected link")
        if path.is_file():
            files[path.relative_to(root).as_posix()] = path.read_bytes()
    check(files and root.resolve().is_relative_to(ROOT), "Missing or unexpected output")
    return files


def inspect(files, target):
    code = b"\n".join(data for name, data in files.items() if name.endswith(".js"))
    check(not any(token in code for token in [b"m14-synthetic-", b"representative synthetic definition",
                                             b"fake-indexeddb", b"sourceMappingURL=", b"@vite/client"]), "Unexpected development code")
    if target == "preview":
        check(b"personal-vocabulary" not in code and b"bank saw Slow" in code, "Preview cross-over")
        return
    live = target == "experiment"
    validate(json.loads(files["manifest.json"]), live, "0.0.0")
    check(b"bank saw Slow" not in code and b"personal-vocabulary" in code and b"Open Spaced Repetition" in code, "Wrong extension build")
    check(not re.search(rb"\beval\(|new Function\(|import\([\"']https?:", code), "Review dynamic code")
    names = {"manifest.json", "background.js", "content-scripts/overlay.js", "devtools.html", "options.html"}
    for prefix, suffix in (("chunks/devtools","js"), ("chunks/options","js"), ("chunks/modulepreload-polyfill","js"), ("assets/options","css")):
        matches = [f for f in files if re.fullmatch(prefix + r"-[\w-]+\." + suffix, f, re.ASCII)]
        check(len(matches) == 1, "Unexpected chunk set")
        names.update(matches)
    for page in ("options.html", "devtools.html"):
        refs = re.findall(r'(?:src|href)="([^"]+)"', files[page].decode())
        check(refs and all(ref.startswith("/") and ref[1:] in names for ref in refs), "Unexpected page reference")
    ignored = set()
    if not live:
        names.update(CATALOG)
        for name in CATALOG:
            check(files[name] == (ROOT / "public" / name).read_bytes(), "Changed catalog")
        ignored = {"icons.svg", "favicon.svg"} | {f"registered-subtitles/{i}/{name}.ttml"
                  for i in (1, 2) for name in ("de-DE.regular", "es-419.cc")}
    check(set(files) == names | ignored, "Unexpected output files")
    selected = {name: files[name] for name in names}
    m = json.loads(selected["manifest.json"])
    m["version"] = VERSION
    selected["manifest.json"] = json.dumps(m, sort_keys=True, separators=(",", ":")).encode()
    selected["THIRD-PARTY-NOTICES.txt"] = (ROOT / "docs/third-party-notices.md").read_text("utf8").encode()
    return selected


def archive(files, live):
    buffer = io.BytesIO()
    with ZipFile(buffer, "w") as z:
        for name, data in sorted(files.items()):
            info = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(buffer) as z:
        check(z.testzip() is None and z.namelist() == sorted(files), "ZIP contents failed verification")
        check(all(z.read(name) == data for name, data in files.items()), "ZIP differs from selection")
        validate(json.loads(z.read("manifest.json")), live, VERSION)
    return buffer.getvalue()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--compare", action="store_true")
    args = parser.parse_args()
    check(DEST.resolve().parent == ROOT and not DEST.is_symlink(), "Unexpected destination")
    DEST.mkdir(exist_ok=True)
    products = {}
    report = {}
    for target, folder in BUILDS.items():
        files = files_at(folder)
        selected = inspect(files, target)
        report[target] = {k: digest(v) for k, v in sorted(files.items())}
        if selected:
            label = 'edge-watch-experimental' if target == 'experiment' else target + '-loopback'
            name = f"{label}-{VERSION}-local-only.zip"
            blob = archive(selected, target == 'experiment')
            products[name] = blob
            print(name, len(selected), sum(map(len, selected.values())), len(blob), digest(blob))
    products["build-hashes.json"] = (json.dumps(report, indent=2) + "\n").encode()
    products["SHA256SUMS.txt"] = "".join(f"{digest(v)}  {k}\n" for k,v in products.items()).encode()
    for name, data in products.items():
        path = DEST / name
        if not args.compare and not path.exists():
            with path.open("xb") as f:
                f.write(data)
        check(not path.is_symlink() and path.read_bytes() == data, "Missing or different artifact: " + name)
    print("Verified all four output trees and three private archives")


if __name__ == "__main__":
    main()
