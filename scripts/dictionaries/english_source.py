"""Read the pinned English archive once. Keep only diagnostic flags and probe evidence."""
import gzip
import json
import sys
from collections import Counter, defaultdict

from english_study import BASE, PIN, ROOT, TIERS, checksum, key, load, preflight, write, entries
from prepare import MORPH, SKIP

assert __debug__
last = int(sys.argv[1])
preflight(last)
ranking = load(BASE/'rank.json')[:last]
targets = {r['lemma'] for r in ranking}
probes = {p['word'] for p in load(BASE/'new/en/3000/probes.json')} | {"don't", 'goose', 'oneself', 'café', 'would', 'would have'}
probes.discard('qzxmissing')
flags = defaultdict(set)
evidence = []
destinations = set()
for e in entries(BASE/'new/en'/str(last)/'trial.dict'):
    if e['key'] in targets:
        destinations.update((l['key'],e['pos']) for s in e['senses'] for l in s['links'])
wanted = targets | probes | {w for w,p in destinations}
source_pos = set()
archive = ROOT/'English.gz'
assert checksum(archive) == PIN['dictionary']
with gzip.open(archive) as stream:
    for line in stream:
        row = json.loads(line)
        if row.get('lang_code') != 'en':
            continue
        w = key(row['word'])
        pos = row.get('pos')
        senses = row.get('senses', [])
        if (w,pos) in destinations:
            source_pos.add((w,pos))
        if w in wanted:
            flags[w].add('exact')
            if pos=='name':
                flags[w].add('name')
            for s in senses:
                if s.get('form_of'):
                    flags[w].add('inflection')
                if s.get('alt_of'):
                    flags[w].add('variant')
                if {'abbreviation','initialism','acronym'} & set(s.get('tags',[])):
                    flags[w].add('abbreviation')
        lower = w.lower()
        if w != lower and lower in wanted:
            flags[lower].add('caseName' if pos=='name' else 'case')
        matches = []
        for form in row.get('forms', []):
            k = key(form['form'])
            if k in probes:
                matches.append(form)
            if k in targets and k != w:
                tags = set(form.get('tags', []))
                flags[k].add('unsupported' if tags & SKIP or not tags & (MORPH|{'alternative'})
                             else 'variant' if 'alternative' in tags else 'inflection')
        if w in probes or matches:
            evidence.append(dict(word=w,pos=pos,forms=matches,senses=[
                {k:s[k] for k in ('id','tags','form_of','alt_of','links','glosses') if k in s} for s in senses]))
write(BASE/'source-probes.json', evidence)
order = 'name abbreviation inflection variant unsupported exact caseName case absent'.split()
for n in TIERS[:TIERS.index(last)+1]:
    path = BASE/'new/en'/str(n)
    selected = {r['lemma'] for r in ranking[:n]}
    group = defaultdict(list)
    for item in load(path/'report.json')['missing']:
        word = item['lemma']
        group[next(k for k in order if k in flags[word] or k=='absent')].append(word)
    signals = {k:sum(k in flags[w] for w in selected) for k in order[:-1]}
    signals['hyphen'] = sum('-' in w for w in selected)
    signals['apostrophe'] = sum("'" in w or '’' in w for w in selected)
    lex, edges = set(), set()
    for e in entries(path/'trial.dict'):
        if e['lexical']:
            lex.add((e['key'],e['pos']))
        if e['key'] in selected:
            edges.update((e['key'],l['key'],e['pos']) for s in e['senses'] for l in s['links'])
    absent = Counter('source POS present' if (k,p) in source_pos else 'other source POS' if 'exact' in flags[k]
                     else 'no exact source' for w,k,p in edges if (k,p) not in lex)
    summary = dict(signals=signals,primary={k:[len(group[k]),group[k][:2]] for k in order},edges=absent)
    print(n,summary,flush=True)
    write(path/'source.json', summary)
