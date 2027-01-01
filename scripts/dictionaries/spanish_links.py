"""M20.4 offline supplement. Match reviewed Wiktextract senses only."""
import gzip
import json

from frequency import PINS, ROOT, checksum, compact
from prepare import encode


# Surface, sense suffix, indirect object and grammatical evidence in Spanish.gz.
EVIDENCE = {
    'dímelo': ('EDlM-GtD', 'me', 'imperative'),
    'decírmelo': ('mER2NiVv', 'me', 'infinitive'),
    'diciéndoselo': ('TSuwYrcl', 'le/les', 'gerund'),
}


def reviewed_link(row):
    word = row.get('word')
    if word not in EVIDENCE or row.get('lang_code') != 'es' or row.get('pos') != 'verb':
        return None
    suffix, indirect, grammar = EVIDENCE[word]
    sense, = row['senses']
    phrase = f'decir combined with indirect object {indirect} and direct object lo'
    parts = ['decir', *indirect.split('/'), 'lo']
    if (sense.get('id') != f'en-{word}-es-verb-{suffix}'
            or sense.get('form_of') != [{'word': phrase}]
            or sense.get('links') != [[p, p+'#Spanish'] for p in parts]
            or not {'form-of', grammar}.issubset(sense.get('tags', []))
            or not any(g.endswith(' of '+phrase) for g in sense.get('glosses', []))
            or row.get('forms') or sense.get('alt_of')):
        raise ValueError('Spanish relationship evidence changed')
    # compact copies the sense dictionary and excludes examples. The original
    # grammatical note and pronouns remain available to the resolver.
    result = compact(row)
    result['senses'][0]['form_of'] = [{'word': 'decir'}]
    return result


if __name__ == '__main__':
    archive = ROOT/'Spanish.gz'
    meta = json.loads((ROOT/'es-top3000.json').read_bytes())
    if checksum(archive) != PINS['es']['dictionary'] or meta['gzipHash'] != PINS['es']['dictionary']:
        raise ValueError('archive drift')
    rows = []
    with gzip.open(archive) as stream:
        for line in stream:
            if b'decir combined with indirect object' in line:
                result = reviewed_link(json.loads(line))
                if result:
                    rows.append(result)
    if sorted(r['word'] for r in rows) != sorted(EVIDENCE):
        raise ValueError('missing or duplicate evidence')
    out = ROOT/'m204/z-decir-links.jsonl'
    with out.open('xb') as stream:
        for row in rows:
            stream.write(encode(row)+b'\n')
    with out.with_suffix('.json').open('xb') as stream:
        stream.write(encode(dict(meta, sha256=checksum(out))))
    print(checksum(out))
