# Thêm câu ví dụ tự viết: python3 tools/jtest/add_ex.py n3-2000 < file
#   ## 01-1
#   số|câu ví dụ|dịch|cảnh
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'svg-illust'))
from scene import parse
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
d = os.path.join(ROOT, 'data-src', sys.argv[1], 'ex')
words = {}
for l in open(os.path.join(ROOT, 'data-src', sys.argv[1], 'words.tsv'), encoding='utf8'):
    if not l.startswith('#'):
        c = l.split('\t'); words[(c[0], c[1])] = c[2]
new, sid, bad = {}, None, 0
for l in sys.stdin.read().split('\n'):
    l = l.strip()
    if not l: continue
    if l.startswith('##'): sid = l[2:].strip(); continue
    c = l.split('|')
    if len(c) != 4 or (sid, c[0]) not in words:
        print('BAD row', sid, l); bad += 1; continue
    try: parse(c[3])
    except Exception as e:
        print('BAD scene', sid, l, e); bad += 1; continue
    new.setdefault(sid, {})[c[0]] = l
for sid, rows in new.items():
    f = os.path.join(d, sid + '.txt')
    have = {l.split('|')[0]: l for l in open(f, encoding='utf8').read().split('\n') if l} if os.path.exists(f) else {}
    have.update(rows)
    open(f, 'w', encoding='utf8').write('\n'.join(sorted(have.values(), key=lambda l: int(l.split('|')[0]))) + '\n')
print('added', sum(len(r) for r in new.values()), 'bad', bad)
