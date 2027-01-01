"""Offline M20.1. Run from scripts/dictionaries with a fresh ignored output."""
import gzip
import hashlib
import json
import sys
import time
from collections import Counter
from pathlib import Path

from expand import Audit, ROOT, PINS, WORD, counts, checksum, encode, generate, key, links, rank, rows

clock = time.perf_counter
code = sys.argv[1]
assert code in ('de', 'en', 'es')
out = ROOT / 'm201' / code
out.mkdir(parents=True)
old = ROOT / f'{code}-top3000'
pin = PINS[code]
assert checksum(ROOT / (pin['name'] + '.gz')) == pin['dictionary']
with gzip.open(ROOT / f'{code}.short.gz') as stream:
    assert hashlib.file_digest(stream, 'sha256').hexdigest() == json.loads(Path('shortlist.json').read_bytes())[code]
baseline = json.loads(old.with_suffix('.targets.json').read_bytes())
assert baseline['dictionary'] == pin
start = clock()
tokens = counts(code)
ranking = rank(tokens, rows(code), code, 10000)
assert ranking[:3000] == baseline['ranking']
print(code, 'rank seconds', clock()-start, flush=True)
positions = {r['lemma']: r['rank'] for r in ranking}
surfaces = positions.copy()
gaps = 'Höhle Oberteil Enttäuschung Schwarm irgendwelchen'.split() if code == 'de' else []
start = clock()
for row in rows(code):
    word = key(row['word'])
    if word in gaps:
        print(word, positions.get(word), tokens[word.lower()], row['pos'], list(links(row))[:6], any(s.get('glosses') for s in row['senses']))
    if word in positions:
        for form in row.get('forms', []):
            if WORD.fullmatch(form['form']):
                k = key(form['form'])
                surfaces[k] = min(surfaces.get(k, 10001), positions[word])
    for target in links(row):
        if target in positions:
            surfaces[word] = min(surfaces.get(word, 10001), positions[target])
print('selection seconds', clock()-start, flush=True)
original = set()
for n in (3000, 5000, 10000):
    start = clock()
    base = out / str(n)
    subset = ranking[:n]
    targets = {r['lemma'] for r in subset}
    frequency = baseline['frequency'].copy()
    frequency['manifestHash'] = hashlib.sha256(encode(dict(baseline, ranking=subset))).hexdigest()
    if n == 3000:
        assert frequency['manifestHash'] == checksum(old.with_suffix('.targets.json'))
    selected = base.with_suffix('.jsonl')
    with selected.open('xb') as dest:
        for row in rows(code):
            if surfaces.get(key(row['word']), 10001) <= n:
                dest.write(encode(row)+b'\n')
    meta = json.loads(old.with_suffix('.json').read_bytes())
    if n == 3000:
        assert checksum(selected) == meta['sha256']
    selected.with_suffix('.json').write_bytes(encode(dict(meta, sha256=checksum(selected))))
    audit = Audit(targets, frequency, retain_ids=True)
    path = base.with_suffix('.dict')
    packed = clock()
    m = generate(code, [selected], path, audit)
    elapsed = clock()
    if n == 3000:
        path = old.with_suffix('.dict')
        assert checksum(path) == json.loads(old.with_suffix('.report.json').read_bytes())['sha256']
    stats = Counter()
    current = set()
    with path.open('rb') as f:
        header = 72 + int(f.read(8))
        f.seek(header)
        for line in f:
            e = json.loads(line)
            current.add(e['id'])
            stats['lex'] += e['lexical']
            stats['forms'] += len(e['forms'])
            stats['translatedEntries'] += bool(e['translations'] or any(s['translations'] for s in e['senses']))
            stats['formBytes'] += len(encode(e['forms']))
            stats['senseBytes'] += len(encode(e['senses']))
            stats['verbForms'] += len(e['forms']) if e['pos'] == 'verb' else 0
    if n == 3000:
        original = current
    assert original <= current and current == set().union(*audit.index.values())
    fan = list(map(len, audit.index.values()))
    report = audit.report(subset)
    print(n, checksum(path), path.stat().st_size, header, 'select/pack', round(packed-start,2), round(elapsed-packed,2),
          {k:m[k] for k in ('entries','senses','inflections','invalid','duplicates')}, dict(stats),
          report['defined'], Counter(x['reason'] for x in report['missing']), len(report['incomplete']),
          'keys edges 2+ 4+ max', len(fan), sum(fan), sum(i>1 for i in fan), sum(i>=4 for i in fan), max(fan), flush=True)
    del audit, current
