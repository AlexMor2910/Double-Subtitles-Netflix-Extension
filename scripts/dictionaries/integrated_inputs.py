"""Read-only M20.6 pins and control audit. Run from scripts/dictionaries."""
import filecmp
import hashlib
import json
import runpy
import sys
from pathlib import Path
from english_study import ROOT, checksum, entries, load, encode, preflight, peak

preflight(30000)
pins = [
    ('de', 'm203', 'prod203', 'm202/old/de/20000', 20000, 105040538, 106000000, 14806, 112574, 23975,
     'e91a35fb415bffb279f615f0cfa82360dcec105f1b911d4aac34da1ea8741c7f', '803e258cacfce431027773176ac03429df70ee344c8d92b28cc17d31978c4e17'),
    ('es', 'm204', 'm204/links', 'm204/selection', 20000, 151254704, 153000000, 13798, 336697, 69511,
     '59e87ceea7f3d5a43ec250ea1b56f030338b8c9d970a12f836dc946d8da37413', 'd85404b63ad99c3556e94e6c2667155863433f1223ca05a64922bf4a53557be2'),
    ('en', 'm205', 'prod205', 'm205/selection/30000', 30000, 70196653, 71000000, 26785, 84620, 24584,
     '8571929546f0bc642d09fb75cc78ec81b23b2557b5ede06ddaea23426388a70e', '4cdb870fdc695864272c9a24d5a6a36ae9b4928898b3a1c803c96b86b1922208')
]


def check(path, data):
    assert path.read_bytes() == data, path


# The existing parser normally writes the extracted texts. Require equality instead.
Path.write_bytes = check
for lang, study, archive, selection, n, size, cap, defined, forms, count, digest, original in pins:
    base = ROOT/study
    sys.argv = ['audit_pipeline.py', lang, 'text'] + dict(de=['--german'], es=['--spanish'], en=[])[lang]
    runpy.run_path(sys.argv[0])
    if lang == 'en':
        check(base/'en.sections.json', (ROOT/'m202/en.sections.json').read_bytes())
        assert checksum(base/'dialogues.json') == '1fa13b0fe607100bc66ed15e0490df9c52a2cec087ca9733e0f506755eef0ada'
        dialogs = load(base/'dialogues.json')
        turns = [t['utterance'] for d in dialogs for t in d['turns']]
        assert len(dialogs) == 128 and len(turns) == 1536 and turns == load(base/'play.json')
    control = ROOT/f'{lang}-top3000.dict'
    prod = ROOT/f'{lang}-top{n}.dict'
    assert checksum(control) == original and checksum(prod) == digest and prod.stat().st_size == size <= cap
    assert filecmp.cmp(control, base/f'new/{lang}/3000/trial.dict', shallow=False)
    for mode in ('new', 'repeat'):
        assert filecmp.cmp(prod, ROOT/archive/mode/lang/str(n)/'trial.dict', shallow=False)
    targets = load(control.with_suffix('.targets.json'))
    ranking = load(base/('rank.json' if lang == 'en' else f'new/{lang}/rank/ranking.json'))
    assert len(ranking) == n and ranking[:3000] == targets['ranking']
    for path in (control, prod):
        with path.open('rb') as f:
            length = int(f.read(8))
            version = f.read(64).decode()
            header = f.read(length)
            assert hashlib.sha256(header).hexdigest() == version
            m = json.loads(header)
        v = m['vocabulary']
        freq = v['frequency']
        assert freq['revision'] == '525f9b560de45753a5ea01069454e72e9aa541c6'
        assert freq['sha256'] == checksum(ROOT/f'{lang}.txt')
        if path == prod:
            assert [v['targets'], v['defined'], v['forms']] == [n, defined, forms]
            expected = hashlib.sha256(encode(dict(targets, ranking=ranking))).hexdigest()
            assert freq == dict(targets['frequency'], manifestHash=expected)
        for name, meta in m['sources'].items():
            src = ROOT/name if path == control else ROOT/('m204' if name.startswith('z-') else selection)/name
            assert load(src.with_suffix('.json')) == meta and checksum(src) == meta['sha256']
            assert checksum(ROOT/(targets['dictionary']['name']+'.gz')) == meta['gzipHash']
        print(path, path.stat().st_size, version, freq['manifestHash'], m['entries'], m['senses'], flush=True)
    ids = {e['id'] for e in entries(prod)}
    assert len(ids) == m['entries']
    for tier in [3000, 5000, 10000] + ([20000] if lang == 'en' else []):
        prior = base/f'new/{lang}/{tier}/trial.dict'
        old = {e['id'] for e in entries(prior)}
        assert old <= ids and (tier != 3000 or len(old) == count)
        print(lang, tier, 'IDs retained', len(old))
    if lang == 'es':
        assert all(e['id'] in ids for e in entries(base/'links/new/es/10000/trial.dict'))
print('verified', peak())
