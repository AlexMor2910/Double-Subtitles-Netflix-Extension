import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from expand import Audit, rank
from pack import digest, encode, generate


class PipelineTests(unittest.TestCase):
    def test_german_requires_attested_forms(self):
        rows = [dict(word='irgendwelche', pos='pron', senses=[{}]),
                dict(word='Höhle', pos='noun', senses=[{}],
                     forms=[dict(form='Höhlen', tags=['plural'])]),
                dict(word='aufstehen', pos='verb', senses=[{}],
                     forms=[dict(form='aufgestanden', tags=['participle']),
                            dict(form='steht auf', tags=['multiword-construction'])])]
        tokens = ['irgendwelchen', 'ho\u0308hlen', 'hoehlen', 'aufgestanden', 'steht', 'strasse']
        expected = ['irgendwelchen', 'Höhle', 'hoehlen', 'aufstehen', 'steht', 'strasse']
        for token, lemma in zip(tokens, expected):
            with self.subTest(token=token):
                from prepare import key
                self.assertEqual(rank({key(token): 1}, rows, 'de', 1)[0]['lemma'], lemma)

    def test_rank_reaches_unqueried_roots_and_contractions(self):
        rows = [dict(word='saw', pos='verb', senses=[dict(form_of=[dict(word='seen')])]),
                dict(word='seen', pos='verb', senses=[dict(form_of=[dict(word='see')])]),
                dict(word="don't", pos='verb', senses=[{}]),
                dict(word='Haus', pos='noun', senses=[{}], forms=[dict(form='Häuser', tags=['plural'])])]
        self.assertEqual([r['lemma'] for r in rank({'saw': 4, 'don': 2}, iter(rows), 'en', 2)], ['see', "don't"])
        self.assertEqual(rank({'häuser': 1}, rows, 'de', 1)[0]['lemma'], 'Haus')

    def test_spill_and_ambiguity(self):
        audit = Audit({'ir','ser'}, {})
        with sqlite3.connect(':memory:') as db:
            self.addCleanup(db.close)
            audit.begin(db)
            for i in range(16400):
                w = str(i)
                audit.record(dict(key=w, lexical=False, forms=[], senses=[]))
                self.assertLess(len(audit.pending), 8192)
            for w in ('ir','ser'):
                audit.record(dict(key=w, lexical=True, pos='verb', forms=[dict(key=k) for k in (w,'1','fui','fui')],
                                  senses=[dict(definitions=['x'], links=[])]))
            audit.finish()
            self.assertEqual((audit.forms,audit.maximum), (16403,3))
            self.assertEqual(db.execute("select n from fanout where k='fui'").fetchone(), (2,))
            self.assertFalse(audit.pending)
            self.assertIsNone(audit.index)

    def test_repeat_identity_and_failed_write(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)/'sample.jsonl'
            out = src.with_suffix('.dict')
            def row(word):
                return dict(lang_code='es', word=word, pos='noun', senses=[dict(glosses=['fixture'])],
                            forms=[dict(form='años', tags=['plural']),dict(form='an\u0303os', tags=['plural','masculine'])])
            data = b'bad\n'+b''.join(encode(row(w))+b'\n' for w in ('año','ano','año'))
            src.write_bytes(data)
            src.with_suffix('.json').write_bytes(encode(dict(sha256=digest(data))))
            targets = {'año','ano'}
            audit = Audit(targets, {}, retain_ids=True)
            m = generate('es',[src],out,audit)
            self.assertEqual((m['duplicates'],m['invalid'],m['inflections']), (1,1,4))
            self.assertEqual(audit.forms,len(audit.index))
            self.assertEqual(audit.maximum,len(audit.index['años']))
            before = out.read_bytes()
            entries = [json.loads(line) for line in before[72+int(before[:8]):].splitlines()]
            self.assertEqual([e['key'] for e in entries], ['año','ano'])
            for e in entries:
                self.assertEqual(e['id'], digest(encode({k:v for k,v in e.items() if k not in ('source','id')})))
            generate('es',[src],out,Audit(targets,{}))
            self.assertEqual(before,out.read_bytes())
            files = set(Path(tmp).iterdir())
            for target in ('expand.Audit.flush','pack.shutil.copyfileobj'):
                with patch(target, side_effect=OSError('disk full')), self.assertRaises(OSError):
                    generate('es',[src],out,Audit(targets,{}))
                self.assertEqual(before,out.read_bytes())
                self.assertEqual(files,set(Path(tmp).iterdir()))
