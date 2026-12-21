import json
import tempfile
import unittest
from pathlib import Path
from pack import digest, encode, generate


class PackTests(unittest.TestCase):
    def test_batches(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "fixture.jsonl"
            out = path.with_suffix(".dict")
            row = dict(lang_code="es", word="an\u0303o", pos="noun", senses=[dict(glosses=["example"])],
                       forms=[dict(form="años", tags=["plural"])])
            data = b"bad\n" + (encode(row) + b"\n") * 2
            path.write_bytes(data)
            path.with_suffix(".json").write_bytes(encode(dict(sha256=digest(data))))
            m = generate("es", [path], out)
            first = out.read_bytes()
            generate("es", [path], out)
            self.assertEqual(first, out.read_bytes())
            self.assertEqual((m["format"], m["schema"], m["target"]), (1, 1, "en"))
            self.assertEqual((m["entries"], m["duplicates"], m["invalid"], m["inflections"]), (1, 1, 1, 1))
            self.assertEqual(m["sources"][path.name]["sha256"], digest(data))
            offset = 72 + int(first[:8])
            self.assertEqual(digest(first[72:offset]), first[8:72].decode())
            self.assertEqual(m["blocks"], [[len(first)-offset, digest(first[offset:])]])
            self.assertEqual(json.loads(first[offset:])["key"], "año")
            path.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                generate("es", [path], out)
            self.assertEqual(first, out.read_bytes())

    def test_language(self):
        for language in ("und", "../de", "German"):
            with self.assertRaises(ValueError):
                generate(language, [], Path("invalid.dict"))
