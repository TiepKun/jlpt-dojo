# In ra các từ chưa có câu ví dụ: python3 tools/jtest/todo.py n3-2000 01-1 01-2 ...
import os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
d = os.path.join(ROOT, 'data-src', sys.argv[1])
done = set()
for f in os.listdir(os.path.join(d, 'ex')):
    for l in open(os.path.join(d, 'ex', f), encoding='utf8'):
        if '|' in l: done.add((f[:-4], l.split('|')[0]))
secs = set(sys.argv[2:])
cur = None
for l in open(os.path.join(d, 'words.tsv'), encoding='utf8'):
    if l.startswith('#'): continue
    s, k, w, r, m = l.rstrip('\n').split('\t')
    if secs and s not in secs and s[:2] not in secs: continue
    if (s, k) in done: continue
    if s != cur: print('##', s); cur = s
    print(k, w, r if r != w else '', m)
