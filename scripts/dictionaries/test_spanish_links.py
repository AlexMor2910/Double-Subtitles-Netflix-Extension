import unittest
from copy import deepcopy

from prepare import extract
from spanish_links import reviewed_link


def imperative():
    target = 'decir combined with indirect object me and direct object lo'
    return dict(word='dímelo', lang_code='es', pos='verb', senses=[dict(
        id='en-dímelo-es-verb-EDlM-GtD', form_of=[dict(word=target)],
        tags=['form-of', 'imperative', 'second-person', 'singular'],
        links=[[w, w+'#Spanish'] for w in ('decir', 'me', 'lo')],
        glosses=['second-person singular imperative of '+target], examples=[{}])])


class SpanishLinksTests(unittest.TestCase):
    def test_link_only_keeps_the_original_note(self):
        row = imperative()
        original = deepcopy(row)
        revised = reviewed_link(row)
        self.assertEqual(row, original)
        self.assertNotIn('examples', revised['senses'][0])
        e = extract(revised, 'es', 'fixture')
        self.assertFalse(e['lexical'])
        sense = e['senses'][0]
        self.assertEqual(sense['definitions'], [])
        self.assertEqual(sense['notes'], row['senses'][0]['glosses'])
        self.assertEqual(sense['links'], [dict(kind='form_of', word='decir', key='decir')])

    def test_no_inference_from_spelling(self):
        for field, value in [('word', 'dimelo'), ('lang_code', 'en'), ('pos', 'noun'), ('word','dímela')]:
            self.assertIsNone(reviewed_link(dict(imperative(), **{field:value})))

    def test_mismatched_evidence_blocks_extraction(self):
        for field in ('form_of','links','tags','glosses','id'):
            row = imperative()
            del row['senses'][0][field]
            with self.subTest(field=field), self.assertRaises(ValueError):
                reviewed_link(row)
