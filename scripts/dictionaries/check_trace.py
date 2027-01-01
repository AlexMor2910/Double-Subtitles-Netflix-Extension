"""Read-only V1 source and reverse mapping audit from scripts/dictionaries."""
import re
from pathlib import Path

assert __debug__


def document(version):
    return Path('../../docs/milestone-'+version+'-acceptance.md').read_text('utf8')


def rows(version, prefix, count):
    result = {}
    for line in document(version).splitlines():
        fields = [s.strip() for s in line.split('|')]
        if len(fields)>2 and re.fullmatch(prefix+r'\d\d', fields[1]):
            assert fields[1] not in result
            result[fields[1]] = fields[2:-1]
    assert set(result) == {f'{prefix}{i:02}' for i in range(1,count+1)}, (version,prefix,result.keys())
    return result


assert len(re.findall(r'\| Passed \|', document('18.1'))) == 17
assert rows('18.5','V',19) == rows('19.6','V',19)
sources = set()
for i,(p,n) in enumerate(zip('BEIRU',[7,6,6,11,12]),1):
    sources.update(rows('19.'+str(i),p,n))
forward = {(s,c) for c,fields in rows('19.6','C',17).items() for s in fields[-2].split()}
reverse = {(s,c) for s,dest in re.findall(r'([BEIRU]\d\d) -> (C\d\d(?:, C\d\d)*)',document('19.6'))
           for c in dest.split(', ')}
assert sources == {s for s,c in forward} and forward == reverse and len(forward) == 74
for i,(prefix,n) in enumerate(zip(['D','P','G','ES','EN'],[6,4,3,3,3]),1):
    print(*rows('20.'+str(i),prefix,n))
print('17 owner passes, 19 unchanged V rows, 42 sources, 17 C rows, 74 reciprocal links')
