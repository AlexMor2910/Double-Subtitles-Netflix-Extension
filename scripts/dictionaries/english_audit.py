"""Offline, read-only English tier comparisons. Write summaries only to fresh trial folders."""
import hashlib
import json
import sys
from collections import Counter, defaultdict

from english_study import BASE, TIERS, encode, entries, load, preflight, write


def folder(n):
    return BASE/'new/en'/str(n)


def signatures(n):
    with (folder(n)/'indexed.jsonl').open('rb') as f:
        for line in f:
            w, candidates = json.loads(line)
            yield w, {i: (full, identity, senses) for i, full, identity, senses in candidates}


def compare(n, prior):
    old = dict(signatures(prior))
    stats = Counter(success=len(old), associations=sum(map(len, old.values())))
    added, changes = [], []
    required = set()
    for word, current in signatures(n):
        if word not in old:
            continue
        before = old.pop(word)
        stats['newAmbiguity'] += len(before) == 1 < len(current)
        stats['plusQueries'] += bool(current.keys()-before.keys())
        for i in current.keys()-before.keys():
            added.append((word, i))
            required.add(i)
        for i, value in before.items():
            if i in current:
                assert value[1:] == current[i][1:], (word, i)
                stats['shared'] += 1
                if value[0] == current[i][0]:
                    continue
            changes.append((word, i, i in current, list(current)))
            required.update(current)
            required.add(i)
    assert not old, ('lost prior hits', len(old), list(old)[:10])
    original = {e['id'] for e in entries(folder(prior)/'trial.dict')}
    stats.update(ids=len(original), additions=len(added))
    if prior == 3000:
        assert len(original) == 24584 and stats['success'] == 18470
    relevant = {w for w, *_ in changes+added}
    details, incoming = {}, set()
    matched = 0
    for e in entries(folder(n)/'trial.dict'):
        i = e['id']
        assert hashlib.sha256(encode({k:v for k,v in e.items() if k not in ('source','id')})).hexdigest() == i
        matched += i in original
        if i in required:
            details[i] = e
        if e['key'] in relevant:
            for sense in e['senses']:
                for link in sense['links']:
                    incoming.add((e['key'], link['key'], e['pos'], i in original))
    assert matched == len(original)
    for w, i in added:
        e = details[i]
        if e['key'] == w:
            stats['head' if e['lexical'] else 'placeholder'] += 1
        elif any(f['key']==w for f in e['forms']):
            stats['form'] += 1
        else:
            edge = w, e['key'], e['pos']
            assert e['lexical'] and any((*edge, old) in incoming for old in (False, True)), (w, i)
            stats['linked'] += 1
    for w, i, retained, current in changes:
        e = details[i]
        targets = {l['key'] for s in e['senses'] for l in s['links']}
        resolved = any(j not in original and details[j]['lexical'] and details[j]['pos']==e['pos']
                       and details[j]['key'] in targets for j in current)
        if resolved and (retained or not e['lexical']):
            stats['outgoing' if retained else 'retired'] += 1
        elif retained and e['lexical'] and (w, e['key'], e['pos'], False) in incoming:
            stats['incoming'] += 1
        else:
            raise ValueError((w, i, retained, targets))
    print(prior, n, dict(stats), flush=True)
    return stats


def summarize(n):
    report = load(folder(n)/'report.json')
    targets = {r['lemma'] for r in load(BASE/'rank.json')[:n]}
    lexical, heads, edges = set(), set(), set()
    forms = 0
    for e in entries(folder(n)/'trial.dict'):
        w = e['key']
        heads.add(w)
        if e['lexical']:
            lexical.add((w,e['pos']))
        forms += len(e['forms'])
        if w in targets:
            for s in e['senses']:
                for link in s['links']:
                    edges.add((w,link['key'],e['pos']))
    unresolved = sorted((w,k,p) for w,k,p in edges if (k,p) not in lexical)
    assert sorted({w for w,k,p in unresolved}) == report['incomplete']
    resolved = {k for k,p in lexical}
    incomplete = defaultdict(list)
    for w,k,p in unresolved:
        label = ('other POS' if k in resolved else 'nonlexical only' if k in heads else
                 'multiword' if any(c.isspace() for c in k) else 'absent head')
        incomplete[label].append((w,k,p))
    hits = dict(signatures(n))
    info = dict(forms=forms, success=len(hits), ambiguous=sum(len(c)>1 for c in hits.values()),
                missing=Counter(x['reason'] for x in report['missing']),
                incomplete={k:[len(v), v[:2]] for k,v in incomplete.items()})
    del hits
    pos = TIERS.index(n)
    info['compare'] = {prior:compare(n, prior) for prior in sorted({3000,TIERS[max(0,pos-1)]})}
    paired = load(folder(n)/'paired.json')
    info['corpora'] = []
    for before, after in zip(load(folder(TIERS[max(0,pos-1)])/'paired.json'), paired, strict=True):
        assert [w for w,_ in before] == [w for w,_ in after]
        gains = [w for (w,a),(_,b) in zip(before,after) if b and not a]
        lost = [w for (w,a),(_,b) in zip(before,after) if a and not b]
        assert not lost, lost[:10]
        misses = Counter(w for w,b in after if not b)
        info['corpora'].append([len(gains),len(set(gains)),list(dict.fromkeys(gains))[:4],misses.most_common(5)])
    print(info['success'],info['incomplete'],info['corpora'])
    write(folder(n)/'summary.json', info)


if __name__ == '__main__':
    n = int(sys.argv[1])
    assert n in TIERS
    preflight(n)
    summarize(n)
