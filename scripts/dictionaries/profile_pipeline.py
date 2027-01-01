"""Windows, offline only. One new process per ranking or audited pack."""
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

mode, code, phase = sys.argv[1:4]
production = sys.argv[4:] == ['--production']
corrected = sys.argv[4:] == ['--spanish-links']
spanish = (corrected or sys.argv[4:] == ['--spanish']) and code == 'es' and mode in ('new','repeat')
study = production or sys.argv[4:] == ['--german']
assert not sys.argv[4:] or spanish or (study and code == 'de' and mode != 'old')
assert mode in ('old', 'new', 'repeat') and code in ('de', 'en', 'es')
base = Path('work/m202')
if mode == 'old':
    sys.path.insert(0, str(base / 'old'))
from expand import Audit, PINS, ROOT, WORD, checksum, counts, encode, generate, rank, rows, links, key

def peak():
    values = (ctypes.c_size_t * 12)()
    assert ctypes.windll.psapi.GetProcessMemoryInfo(ctypes.c_void_p(-1), values, ctypes.sizeof(values))
    return values[1]

assert ctypes.sizeof(ctypes.c_void_p) == 8
assert shutil.disk_usage(base).free > 4_000_000_000
folder = (Path('work/m203') if study else base) / mode / code / phase
if production:
    assert __debug__ and phase in ('rank', '3000', '20000')
    folder = ROOT / 'prod203' / mode / code / phase
if spanish:
    assert __debug__ and phase in ('rank','select','3000','5000','10000','20000')
    assert not corrected or phase in ('5000','10000','20000')
    experiment = ROOT / 'm204'
    folder = (experiment / 'links' if corrected else experiment) / mode / code / phase
if study or spanish:
    memory = (ctypes.c_ulonglong * 8)()
    memory[0] = 64
    assert ctypes.windll.kernel32.GlobalMemoryStatusEx(memory)
    print('available', memory[2], shutil.disk_usage(base).free, flush=True)
    assert memory[2] > (550_000_000 if spanish else 400_000_000)
folder.mkdir(parents=True)
control = ROOT / (code + '-top3000')
baseline = json.loads(control.with_suffix('.targets.json').read_bytes())
assert baseline['dictionary'] == PINS[code]
if phase == 'rank':
    assert checksum(ROOT / (PINS[code]['name'] + '.gz')) == PINS[code]['dictionary']
    with gzip.open(ROOT / (code + '.short.gz')) as stream:
        assert hashlib.file_digest(stream, 'sha256').hexdigest() == json.loads(Path('shortlist.json').read_bytes())[code]
    start = time.perf_counter()
    ranking = rank(counts(code), rows(code), code, 20000)
    print(mode, code, phase, round(time.perf_counter()-start, 3), peak(), flush=True)
    assert ranking[:3000] == baseline['ranking']
    out = folder / 'ranking.json'
    out.write_bytes(encode(ranking))
    if mode != 'old':
        assert filecmp.cmp(out, base / 'old' / code / phase / out.name, shallow=False)
    sys.exit()

n = 20000 if spanish and phase == 'select' else int(phase)
assert n in (3000, 5000, 10000, 20000)
source = control if n == 3000 else ROOT / 'm201' / code / phase
ranking = json.loads((base / 'old' / code / 'rank/ranking.json').read_bytes())[:n]
if n == 20000:
    source = base / 'old' / code / phase / 'sample'
    if production:
        assert checksum(source.with_suffix('.jsonl')) == 'f2b1a337d36b86a103498aea151fd4e267ebb31dd0af169c8f5ca38a6bc8c6e9'
        assert filecmp.cmp(ROOT/'prod203/new/de/rank/ranking.json', base/'old/de/rank/ranking.json', shallow=False)
    if spanish:
        source = ROOT / 'm204/selection/sample'
        if phase == 'select':
            source.parent.mkdir()
    if mode == 'old' or (spanish and phase == 'select'):
        start = time.perf_counter()
        targets = {r['lemma'] for r in ranking}
        surfaces = set(targets)
        for row in rows(code):
            if key(row['word']) in targets:
                surfaces.update(key(f['form']) for f in row.get('forms', []) if WORD.fullmatch(f['form']))
            if targets.intersection(links(row)):
                surfaces.add(key(row['word']))
        selected = source.with_suffix('.jsonl')
        with selected.open('xb') as stream:
            for row in rows(code):
                if key(row['word']) in surfaces:
                    stream.write(encode(row)+b'\n')
                    if stream.tell() > 500_000_000:
                        raise ValueError('study subset ceiling')
        meta = json.loads(control.with_suffix('.json').read_bytes())
        source.with_suffix('.json').write_bytes(encode(dict(meta, sha256=checksum(selected))))
        print(code, 'selection', time.perf_counter()-start, peak(), selected.stat().st_size, flush=True)
        del targets, surfaces
        if spanish:
            sys.exit()
frequency = baseline['frequency'].copy()
frequency['manifestHash'] = hashlib.sha256(encode(dict(baseline, ranking=ranking))).hexdigest()
audit = Audit({r['lemma'] for r in ranking}, frequency)
path = folder / 'trial.dict'
stop = threading.Event()
disk = 0

def measure():
    global disk
    while not stop.wait(.05):
        try:
            disk = max(disk, sum(p.stat().st_size for p in folder.rglob('*') if p.is_file() and p.stem != 'sample'))
        except FileNotFoundError:
            pass

monitor = threading.Thread(target=measure)
monitor.start()
try:
    start = time.perf_counter()
    inputs = [source.with_suffix('.jsonl')]
    if corrected:
        assert 'decir' in audit.targets
        inputs.append(ROOT/'m204/z-decir-links.jsonl')
        assert checksum(inputs[-1]) == 'd7903a2d7d264aa86d07723a4851d1bb4351cbe97abd284f6670d65da365c50b'
    m = generate(code, inputs, path, audit)
    duration = time.perf_counter()-start
finally:
    stop.set()
    monitor.join()
rss = peak()
if production and n == 20000:
    assert path.stat().st_size <= 106_000_000
    assert checksum(path) == 'e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f'
    assert filecmp.cmp(path, ROOT/'m203/new/de/20000/trial.dict', shallow=False)
    if mode == 'repeat':
        assert filecmp.cmp(path, ROOT/'prod203/new/de/20000/trial.dict', shallow=False)
if corrected:
    with (ROOT/'m204/new/es'/phase/'trial.dict').open('rb') as before, path.open('rb') as after:
        for stream in (before, after):
            stream.read(64+int(stream.read(8)))
        for line in before:
            assert line == after.readline()
        from spanish_links import EVIDENCE
        extra = [json.loads(line) for line in after]
        assert sorted(e['word'] for e in extra) == sorted(EVIDENCE)
        assert all(not e['lexical'] and not e['forms'] for e in extra)
    if mode == 'repeat':
        assert filecmp.cmp(path, ROOT/'m204/links/new/es'/phase/'trial.dict', shallow=False)
elif spanish and n == 20000:
    if mode == 'repeat':
        assert filecmp.cmp(path, ROOT/'m204/new/es/20000/trial.dict', shallow=False)
elif n != 20000 or mode != 'old':
    reference = source.with_suffix('.dict') if n != 20000 else source.parent / 'trial.dict'
    assert filecmp.cmp(path, reference, shallow=False)
report = audit.report(ranking)
(folder / 'report.json').write_bytes(encode(report))
if corrected:
    original = json.loads((ROOT/'m204/new/es'/phase/'report.json').read_bytes())
    assert report['missing'] == original['missing'] and report['defined'] == original['defined']
elif spanish and n == 20000:
    if mode == 'repeat':
        assert filecmp.cmp(folder/'report.json', ROOT/'m204/new/es/20000/report.json', shallow=False)
elif mode != 'old':
    assert filecmp.cmp(folder / 'report.json', base / 'old' / code / phase / 'report.json', shallow=False)
print(mode, code, n, round(duration, 3), rss, disk, m['vocabulary']['defined'], checksum(path), flush=True)
