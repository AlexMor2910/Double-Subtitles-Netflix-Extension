"""English investigation only. Run one phase per fresh Python process, from scripts/dictionaries."""
import ctypes
import filecmp
import gzip
import hashlib
import json
import shutil
import sys
import threading
import time
from pathlib import Path

from expand import Audit, PINS, ROOT, WORD, checksum, counts, encode, generate, key, links, rank, rows

BASE = ROOT/'m205'
TIERS = [3000, 5000, 10000, 20000, 30000, 40000, 50000]
CONTROL = ROOT/'en-top3000'
OLD = ROOT/'m202/old/en'
PIN = PINS['en']


def preflight(n):
    if not __debug__ or ctypes.sizeof(ctypes.c_void_p) != 8:
        raise RuntimeError('Use 64-bit Python with assertions enabled')
    m = (ctypes.c_ulonglong * 8)()
    m[0] = 64
    assert ctypes.windll.kernel32.GlobalMemoryStatusEx(m)
    free = shutil.disk_usage(ROOT).free
    print('RAM, commit, address space, disk', m[2], m[4], m[6], free, flush=True)
    assert min(m[2], m[4], m[6]) > 850_000_000 + n * 5000
    assert free > 4_000_000_000 + n * 20000


def peak():
    values = (ctypes.c_size_t * 12)()
    assert ctypes.windll.psapi.GetProcessMemoryInfo(ctypes.c_void_p(-1), values, ctypes.sizeof(values))
    return values[1]


def write(path, data):
    with path.open('xb') as stream:
        stream.write(encode(data))


def load(path):
    return json.loads(path.read_bytes())


def prepare():
    assert checksum(ROOT/'English.gz') == PIN['dictionary']
    with gzip.open(ROOT/'en.short.gz') as stream:
        assert hashlib.file_digest(stream, 'sha256').hexdigest() == load(Path('shortlist.json'))['en']
    tokens = counts('en')
    print('frequency keys', len(tokens), flush=True)
    for limit in reversed(TIERS[3:]):
        try:
            ranking = rank(tokens, rows('en'), 'en', limit)
            break
        except ValueError as error:
            if str(error) != 'insufficient eligible lemmas' or limit == 20000:
                raise
            print('insufficient eligible lemmas', limit, flush=True)
    assert ranking[:20000] == load(OLD/'rank/ranking.json')
    assert ranking[:3000] == load(CONTROL.with_suffix('.targets.json'))['ranking']
    assert len(set(key(r['lemma']) for r in ranking)) == len(ranking)
    assert all(WORD.fullmatch(r['lemma']) and key(r['lemma']) == r['lemma'] for r in ranking)
    write(BASE/'rank.json', ranking)
    print('rank', len(ranking), checksum(BASE/'rank.json'), peak(), flush=True)
    for n in TIERS:
        print(n, ranking[n-1:n+1])
    html = ROOT/'m202/cc-en.html'
    assert checksum(html) == 'd86513515c844d8ce02f00930137a703da585ca5062f6386701dd9fc2a4bdf7e'
    parsed = ROOT/'m202/en.sections.json'
    assert checksum(parsed) == 'f96dcba5bc316f1fd507648c13f30bae8ac62fabac53fc82cde99ce754fc222b'
    write(BASE/'en.sections.json', load(parsed))
    data = (BASE/'dialogues.json').read_bytes()
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest() == 'c5dd2b6494e9a1399e73103b8ebb232aec831d07'
    assert hashlib.sha256(data).hexdigest() == '1fa13b0fe607100bc66ed15e0490df9c52a2cec087ca9733e0f506755eef0ada'
    dialogs = json.loads(data)
    turns = [t['utterance'] for d in dialogs for t in d['turns']]
    assert all(0 < len(t) <= 8192 for t in turns)
    print('dialogues, turns', len(dialogs), len(turns))
    write(BASE/'play.json', turns)
    keys = set()
    for e in entries(CONTROL.with_suffix('.dict')):
        keys.add(e['key'])
        keys.update(f['key'] for f in e['forms'])
    assert len(keys) == 18474
    write(BASE/'keys.json', sorted(keys))


def entries(path):
    with path.open('rb') as stream:
        size = int(stream.read(8))
        version = stream.read(64).decode()
        data = stream.read(size)
        assert hashlib.sha256(data).hexdigest() == version
        for line in stream:
            yield json.loads(line)


def source(n):
    if n == 3000:
        return CONTROL
    if n < 20000:
        return ROOT/'m201/en'/str(n)
    return (OLD if n == 20000 else BASE/'selection')/str(n)/'sample'


def select(n, ranking):
    assert n > 20000
    path = source(n)
    path.parent.mkdir(parents=True)
    targets = {r['lemma'] for r in ranking}
    surfaces = targets.copy()
    for row in rows('en'):
        if key(row['word']) in targets:
            surfaces.update(key(f['form']) for f in row.get('forms', []) if WORD.fullmatch(f['form']))
        if targets.intersection(links(row)):
            surfaces.add(key(row['word']))
    selected = path.with_suffix('.jsonl')
    with selected.open('xb') as stream:
        for row in rows('en'):
            if key(row['word']) in surfaces:
                data = encode(row)+b'\n'
                if stream.tell()+len(data) > 500_000_000:
                    raise ValueError('study subset ceiling')
                stream.write(data)
    meta = load(CONTROL.with_suffix('.json'))
    write(path.with_suffix('.json'), dict(meta, sha256=checksum(selected)))
    print(selected, selected.stat().st_size, checksum(selected), peak())


def trial(n, ranking, mode, output=BASE):
    folder = output/mode/'en'/str(n)
    folder.mkdir(parents=True)
    baseline = load(CONTROL.with_suffix('.targets.json'))
    assert baseline['dictionary'] == PIN
    assert load(source(n).with_suffix('.json'))['gzipHash'] == PIN['dictionary']
    frequency = dict(baseline['frequency'], manifestHash=hashlib.sha256(encode(dict(baseline, ranking=ranking))).hexdigest())
    audit = Audit({r['lemma'] for r in ranking}, frequency)
    path = folder/'trial.dict'
    stop = threading.Event()
    disk = 0

    def sample():
        nonlocal disk
        while not stop.wait(.05):
            try:
                disk = max(disk, sum(p.stat().st_size for p in folder.rglob('*') if p.is_file()))
            except FileNotFoundError:
                pass

    monitor = threading.Thread(target=sample)
    monitor.start()
    try:
        start = time.perf_counter()
        m = generate('en', [source(n).with_suffix('.jsonl')], path, audit)
        elapsed = time.perf_counter()-start
    finally:
        stop.set()
        monitor.join()
    result = dict(seconds=round(elapsed, 3), rss=peak(), disk=disk, size=path.stat().st_size, sha=checksum(path))
    assert m['vocabulary']['targets'] == n
    report = audit.report(ranking)
    write(folder/'report.json', report)
    write(folder/'generation.json', result)
    print(mode, n, result, m['entries'], report['defined'], len(report['incomplete']), flush=True)
    if n <= 20000:
        assert filecmp.cmp(path, OLD/str(n)/'trial.dict', shallow=False)
    if mode == 'repeat':
        for name in ('trial.dict', 'report.json'):
            assert filecmp.cmp(folder/name, output/'new/en'/str(n)/name, shallow=False)


if __name__ == '__main__':
    phase = sys.argv[1]
    n = int(sys.argv[2]) if len(sys.argv)>2 else 3000
    assert n in TIERS
    preflight(n)
    if phase == 'prepare':
        prepare()
    elif phase != 'check':
        ranking = load(BASE/'rank.json')[:n]
        assert len(ranking) == n
        if phase == 'select':
            select(n, ranking)
        else:
            assert phase in ('new', 'repeat')
            trial(n, ranking, phase)
