import json
import unittest

from expand import Audit, rank, ROOT
from frequency import compact, counts, PINS, REV, checksum


def row(word, **kwargs):
    return dict(word=word, pos="verb", senses=[{}], **kwargs)


class FrequencyTests(unittest.TestCase):
    def test_split_duplicates_and_ties(self):
        records = [row(w, forms=[dict(form="fui", tags=["preterite"])]) for w in ("ser", "ir", "ir")]
        result = rank({"fui": 5, "ir": 1, "ser": 1}, records, "es", 2)
        self.assertEqual(result, rank({"ser": 1, "ir": 1, "fui": 5}, reversed(records), "es", 2))
        self.assertEqual([(r["lemma"], r["score"]) for r in result], [("ir", "7/2"), ("ser", "7/2")])
        with self.assertRaises(ValueError):
            rank({"fui": 5}, records, "es", 3)

    def test_forward_relation(self):
        entry = compact(dict(word="went", lang_code="en", pos="verb", senses=[dict(form_of=[dict(word="go")])]))
        self.assertEqual(rank({"went": 4, "go": 2}, [entry], "en", 1)[0]["score"], "6")

    def test_case_and_marks(self):
        records = [row("Haus"), row("Häuser", forms=[])]
        self.assertEqual(rank({"haus": 5}, records, "de", 1)[0]["lemma"], "Haus")
        records = [row("an\u0303o"), row("ano")]
        self.assertEqual([x["lemma"] for x in rank({"año": 2, "ano": 1}, records, "es", 2)], ["año", "ano"])

    def test_chain(self):
        records = [dict(word=w, pos="pron", senses=[dict(form_of=[dict(word=t)])])
                   for w, t in [("los", "ellos"), ("ellos", "él")]]
        self.assertEqual(rank({"los": 10, "ellos": 4}, records, "es", 1), [{"lemma":"él", "rank":1, "score":"14"}])

    def test_missing(self):
        targets = rank({"unresolved": 1}, [], "en", 1)
        report = Audit({"unresolved"}, {}).report(targets)
        self.assertEqual(report["missing"], [{**targets[0], "reason": "no headword"}])

    def test_local_packs(self):
        for code in PINS:
            base = ROOT / (code + "-top3000")
            if not base.with_suffix(".dict").exists():
                self.skipTest("generate local packs to verify data")
            self.assertTrue(counts(code))
            manifest = base.with_suffix(".targets.json")
            ranking = json.loads(manifest.read_bytes())["ranking"]
            self.assertEqual(len({r["lemma"] for r in ranking}), 3000)
            self.assertEqual([r["rank"] for r in ranking], list(range(1, 3001)))
            report = json.loads(base.with_suffix(".report.json").read_bytes())
            self.assertEqual(sum(report["bands"]), 3000 - len(report["missing"]))
            self.assertEqual(report["frequency"]["revision"], REV)
            self.assertEqual(report["frequency"]["manifestHash"], checksum(manifest))
            self.assertEqual(checksum(base.with_suffix(".dict")), report["sha256"])
            self.assertEqual(report["invalid"], 0)
            self.assertLessEqual(report["maxFanout"], 64)

    def test_german_case_competition(self):
        records = [row("blau"), row("Blau")]
        self.assertEqual(rank({"blau": 10}, records, "de", 2),
                         [dict(rank=1, lemma="Blau", score="5"), dict(rank=2, lemma="blau", score="5")])
