"""Independent evidence from pinned archives, scratch reports and CC0 texts."""
import gzip
import hashlib
import json
import sys
import unicodedata
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path

from expand import PINS, ROOT, checksum, encode, key, MORPH, SKIP

production = sys.argv[3:] == ['--production']
es_study = sys.argv[3:] == ['--spanish'] and sys.argv[1] == 'es'
german = production or sys.argv[3:] == ['--german']
assert not sys.argv[3:] or es_study or (german and sys.argv[1] == 'de')
base = ROOT / ('m203' if german else 'm202')
if es_study:
    base = ROOT/'m204'
if production:
    assert __debug__ and sys.argv[2] in ('text', 'compare')
    base = ROOT / 'prod203'
code = sys.argv[1]
pins = dict(de='eac94f242545140e5cc575f2dd7f210f42fa2e0427d3f3de7ee0419bff74dd74',
            es='dafe5c30896c311e7010781b45bdf40f14f061bc60e8027c3e6dd59cb0d051db',
            en='d86513515c844d8ce02f00930137a703da585ca5062f6386701dd9fc2a4bdf7e')

class Sections(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == 'h3' and dict(attrs).get('id') == 's'+str(len(self.parts)+1):
            self.parts.append([])
        elif tag in ('li', 'p', 'br') and self.parts:
            self.parts[-1].append(' ')

    def handle_data(self, data):
        if self.parts:
            self.parts[-1].append(data)

def corpus():
    if german or es_study:
        import xml.etree.ElementTree as ET
        play = base/'play.xml' if es_study else ROOT / 'm203/play.xml'
        assert checksum(play) == ('b8ddab923afdbebd94305463df2501c5143ad912fbe1b6a21b0f698c015db51e' if es_study else
                                  '65021f1ab582707caf3c98bd14dd1e9bb8c03df9ba33f7a0571f431ea44eaeea')
        lines = []
        for p in ET.parse(play).findall('.//{*}sp/{*}p'):
            assert all(child.tag.split('}')[-1] in ('stage', 'pb', 'hi') for child in p)
            text = (p.text or '') + ''.join((''.join(child.itertext()) if child.tag.endswith('}hi') else '') +
                                             (child.tail or '') for child in p)
            lines.append(' '.join(text.split()))
        assert len(lines) == (193 if es_study else 835)
        assert max(map(len, lines)) <= 8192
        (base / 'play.json').write_bytes(encode(lines))
        keys = set()
        with (base / 'new'/code/'3000/trial.dict').open('rb') as stream:
            stream.read(int(stream.read(8)) + 64)
            for line in stream:
                entry = json.loads(line)
                keys.add(entry['key'])
                keys.update(f['key'] for f in entry['forms'])
        assert len(keys) == (111656 if es_study else 26818)
        (base / 'keys.json').write_bytes(encode(sorted(keys)))
    html = ROOT / 'm202' / ('cc-'+code+'.html')
    assert checksum(html) == pins[code]
    parser = Sections()
    text = html.read_text('utf8')
    parser.feed(text[:text.index('<div class="notice-bottom"')])
    sections = [' '.join(''.join(p).split()) for p in parser.parts]
    assert len(sections) == 8 and all(0 < len(p) <= 8192 for p in sections)
    (base / (code+'.sections.json')).write_bytes(encode(sections))

def bare(w):
    return ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if not unicodedata.combining(c))

def classify():
    missing = {}
    for n in tiers:
        report = json.loads((base/('new' if german or es_study else 'old')/code/str(n)/'report.json').read_bytes())
        missing[n] = {item['lemma'] for item in report['missing']}
    words = set.union(*missing.values())
    near = defaultdict(list)
    for w in words:
        near[bare(w)].append(w)
    evidence = defaultdict(set)
    archive = ROOT / (PINS[code]['name']+'.gz')
    assert checksum(archive) == PINS[code]['dictionary']
    with gzip.open(archive) as f:
        for line in f:
            row = json.loads(line)
            if row.get('lang_code') != code:
                continue
            spelling = row.get('word','')
            w = key(spelling)
            if es_study and (w in {'dímelo','hacerlo','diciéndoselo','quepo','tenés','tenéis','si','sí','término','termino','terminó','ordenador','computadora'}
                             or any(f['form'] in {'dímelo','hacerlo','diciéndoselo'} for f in row.get('forms',[]))):
                print('source',w,row.get('pos'),[(s.get('form_of'),s.get('tags')) for s in row.get('senses',[])][:3],flush=True)
            if german and (w.startswith('irgendwelch') or w in {'Höhle','Enttäuschung','Schwarm','Oberteil'}
                           or any(key(f['form']) == 'irgendwelchen' for f in row.get('forms', []))):
                print(w, row['pos'], [s.get('glosses') for s in row.get('senses', [])],
                      [f['form'] for f in row.get('forms', [])], flush=True)
            if w in words:
                flags = evidence[w]
                flags.add('filtered')
                if w != spelling:
                    flags.add('NFC')
                if row.get('pos') == 'name':
                    flags.add('name')
                for s in row.get('senses',[]):
                    if s.get('form_of'):
                        flags.add('inflected')
                    if s.get('alt_of'):
                        flags.add('variant')
            for candidate in near.get(bare(w), ()):
                if w != candidate:
                    evidence[candidate].add('name' if row.get('pos') == 'name' and w.lower()==candidate.lower() else 'neighbor')
            for form in row.get('forms', []):
                k = key(form['form'])
                if k in words and w != k:
                    tags = set(form.get('tags', []))
                    evidence[k].add('unsupported' if tags & SKIP or not tags & (MORPH|{'alternative'}) else
                                    'variant' if 'alternative' in tags else 'inflected')
    order = 'NFC name inflected variant unsupported filtered neighbor absent'.split()
    for n, group in missing.items():
        primary = defaultdict(list)
        flags = Counter()
        for w in sorted(group):
            labels = evidence[w] or {'absent'}
            flags.update(labels)
            primary[next(x for x in order if x in labels)].append(w)
        print(code,n,[(x,len(primary[x]),primary[x][:2]) for x in order],dict(flags),flush=True)

def spanish():
    for n in tiers:
        path = base/('new' if es_study else 'old')/'es'/str(n)/'trial.dict'
        stats = Counter()
        surfaces = set()
        with path.open('rb') as f:
            f.seek(72+int(f.read(8)))
            for line in f:
                e = json.loads(line)
                forms = e['forms']
                if e['pos']=='verb':
                    stats['verbRecords'] += len(forms)
                stats['lex' if e['lexical'] else 'rel'] += len(line)
                for k in ('source','article','id','word','key','pos','senses','forms'):
                    stats[k] += len(encode(e[k]))
                stats['struct'] += len(line)-sum(len(encode(v)) for v in e.values())
                assoc = set()
                unique = set()
                for form in forms:
                    surfaces.add(form['key'])
                    assoc.add(form['key'])
                    raw = encode(form)
                    unique.add(raw)
                    stats['verb' if e['pos']=='verb' else 'other'] += len(raw)
                    if form['word'] == form['key']:
                        stats['echo'] += len(encode(form['key']))
                    stats['tags'] += len(encode(form['tags']))
                stats['assoc'] += len(assoc)
                stats['records'] += len(forms)
                stats['duplicates'] += len(forms)-len(unique)
        print(n,len(surfaces),dict(stats),flush=True)

def compare():
    original = set()
    root = base/'new'/code
    def checks(folder):
        if es_study:
            with (folder/'results.jsonl').open('rb') as stream:
                return dict(json.loads(line) for line in stream)
        return dict(json.loads((folder/'checks.json').read_bytes()))
    before = checks(root/'3000')
    previous = None
    for n in tiers:
        folder = root / str(n)
        after = before if n == 3000 else checks(folder)
        if es_study:
            added = affected = ambiguous = shared = 0
            for word, old in before.items():
                current = {row[0]:row[2:] for row in after[word]}
                plus = current.keys() - {row[0] for row in old}
                added += len(plus)
                affected += bool(plus)
                ambiguous += len(old)==1 and len(current)>1
                for row in old:
                    if row[0] in current:
                        assert current[row[0]] == row[2:], (word,row[0])
                        shared += 1
            print('control hits/shared associations/added/affected/new ambiguity',len(before),shared,added,affected,ambiguous)
            paired = json.loads((folder/'paired.json').read_bytes())
            if previous:
                for old,new in zip(previous,paired,strict=True):
                    assert [x[0] for x in old] == [x[0] for x in new]
                    counts = Counter(w for w,_ in new)
                    gains = {w for (w,a),(_,b) in zip(old,new) if b and not a}
                    losses = {w for (w,a),(_,b) in zip(old,new) if a and not b}
                    print('gain/loss types, singletons, examples',len(gains),len(losses),
                          sum(counts[w]==1 for w in gains),sorted(gains)[:6])
                    assert not losses
            previous = paired
        required = set()
        differences = []
        for word, items in before.items():
            current = {a[0]:a[1] for a in after[word]}
            for ident, signature, _, _ in items:
                if current.get(ident) != signature:
                    differences.append((word,ident,ident in current))
                    required.update(current)
                    required.add(ident)
        matched = set()
        details = {}
        incoming = set()
        changed_words = {word for word, _, retained in differences if retained}
        forms = 0
        lemmas = set()
        with (folder/'trial.dict').open('rb') as f:
            size = int(f.read(8))
            f.read(64)
            header = json.loads(f.read(size))
            for line in f:
                entry = json.loads(line)
                ident = entry['id']
                forms += len(entry['forms'])
                if (german or es_study) and entry['lexical']:
                    lemmas.add(entry['key'])
                if (german or es_study) and ident not in original and entry['key'] in changed_words:
                    for sense in entry['senses']:
                        for link in sense['links']:
                            incoming.add((entry['key'], link['key'], entry['pos']))
                if ident in required:
                    details[ident] = entry
                if production or es_study or n == 3000 or ident in original:
                    content = encode({k:v for k,v in entry.items() if k not in ('source','id')})
                    assert hashlib.sha256(content).hexdigest() == ident
                    if n == 3000:
                        original.add(ident)
                    if ident in original:
                        matched.add(ident)
        assert matched == original
        if es_study:
            assert len(matched)==69511
        if production:
            assert len(matched) == 23975 and len(before) == 26818
        if german or es_study:
            print('lexical keys', len(lemmas))
        reasons = Counter()
        for word,ident,retained in differences:
            e = details[ident]
            destinations = {link['key'] for sense in e['senses'] for link in sense['links']}
            linked = any(details[a[0]]['key'] in destinations and details[a[0]]['lexical']
                         and details[a[0]]['pos']==e['pos'] and a[0] not in original for a in after[word])
            if linked and (retained or not e['lexical']):
                reasons['evidence' if retained else 'resolved'] += 1
            elif retained and e['lexical'] and (word, e['key'], e['pos']) in incoming:
                reasons['incoming'] += 1
            else:
                print('review',word,e['word'],e['pos'],retained,destinations)
                reasons['review'] += 1
        print(code,n,header['entries'],header['senses'],forms,len(matched),dict(reasons),flush=True)
        assert not reasons['review'], 'unexplained candidate change'
        del after

tiers = (3000,5000,10000) if code=='es' else (3000,5000,10000,20000)
if es_study and (base/'new/es/20000/report.json').exists():
    tiers += (20000,)
if production:
    tiers = (3000, 20000)
if sys.argv[2] == 'compare':
    compare()
elif sys.argv[2] == 'text':
    corpus()
elif sys.argv[2] == 'source':
    classify()
else:
    assert code == 'es'
    spanish()
