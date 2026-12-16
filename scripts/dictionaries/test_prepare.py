import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from prepare import build, encode, extract


class PrepareTests(unittest.TestCase):
    def test_extract(self):
        word = "an\u0303o"
        entry = extract(dict(lang_code="es", word=word, pos="noun", senses=[
            {"glosses": ["first"], "tags": ["masculine"], "translations": [
                {"code": "en", "word": "sample"}, {"code": "fr", "word": "ignore"}]},
            {"glosses": ["second"]},
        ], forms=[{"form": "test", "tags": ["plural"]}, {"form": "strong", "tags": ["table-tags"]}]), "es", "fixture")
        self.assertEqual(entry["word"], word)
        self.assertEqual(entry["key"], "año")
        self.assertEqual(entry["source"], "fixture")
        self.assertEqual(len(entry["senses"]), 2)
        self.assertEqual([t["word"] for t in entry["senses"][0]["translations"]], ["sample"])
        self.assertEqual(entry["senses"][1]["tags"], [])
        self.assertEqual(len(entry["forms"]), 1)

    def test_ambiguous(self):
        senses = [{"tags": ["form-of", tag], "form_of": [{"word": lemma}], "glosses": ["form note"]}
                  for tag, lemma in [("past", "one"), ("present", "two")]]
        entry = extract(dict(word="example", lang_code="en", senses=senses), "en", "sample")
        self.assertFalse(entry["lexical"])
        self.assertEqual([s["links"][0]["word"] for s in entry["senses"]], ["one", "two"])
        self.assertEqual(entry["senses"][0]["definitions"], [])
        self.assertEqual(entry["senses"][1]["tags"], ["form-of", "present"])

    def test_stream(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "test.jsonl"
            valid = dict(word="test", lang_code="de")
            data = b"broken\n" + b"\n".join(map(encode, [
                valid, valid, dict(valid, lang_code="xx"), {}, dict(valid, senses=[{"tags": "invalid"}]),
                dict(valid, forms=[None]), dict(valid, senses=[{"form_of": [{}]}]),
            ]))
            path.write_bytes(data)
            path.with_suffix(".json").write_bytes(encode(dict(sha256=hashlib.sha256(data).hexdigest(),
                                                            url="https://example.org", retrieved="today", modified=None)))
            pack = build([path], "de")
            self.assertEqual(encode(pack), encode(build([path], "de")))
            self.assertEqual(pack["sources"]["test.jsonl"]["url"], "https://example.org")
            self.assertEqual(pack["entries"][0]["senses"], [])
            stats = pack["stats"]
            self.assertEqual([stats[k] for k in ["raw", "filtered", "rejected", "duplicate", "incomplete"]], [8, 1, 5, 1, 1])
            path.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                build([path], "de")


if __name__ == "__main__":
    unittest.main()
