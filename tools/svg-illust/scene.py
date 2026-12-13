# Mini-DSL -> SVG for the N2 2500 set (data-src/n2-2500/*.tsv, column 6).
#   A.mood.pose icons…   one person left, icons on the right
#   C.mood.pose icons…   one person centre, icons around
#   D.m1.m2[.p1.p2] icons…  two people facing each other
#   G.m1.m2.m3 icons…    three small people
#   O icons…             objects only
# Hair/clothes colour come from a hash of the word so cards differ.
import hashlib
from kit import P, I, svg, PROPS
import props2  # noqa: F401  (adds extra props)
from common import PK, GR, BL, OR, PU, YE, BR, RD, NV
COLS = [PK, GR, BL, OR, PU, BR, RD, NV, YE]
HAIRS = ['b', 'g', 'k', 'm', 'y', 'b', 'g']
MOODS = {'smile', 'happy', 'laugh', 'neutral', 'calm', 'sleepy', 'sad', 'cry', 'angry', 'worried', 'surprised', 'shout', 'shy'}
POSES = {'down', 'up', 'wave', 'point', 'pointl', 'hold', 'think', 'head', 'mouth', 'hips', 'give', 'run', 'cheek', 'carry'}
SLOTS = {
    'A': [(182, 78, 76), (188, 172, 56), (120, 34, 34)],
    'C': [(38, 62, 46), (202, 62, 46), (202, 176, 40), (38, 176, 40)],
    'D': [(120, 40, 40), (120, 98, 30), (210, 30, 26)],
    'G': [(120, 36, 40), (40, 36, 30), (200, 36, 30)],
}
OSLOTS = {1: [(120, 120, 160)], 2: [(70, 120, 100), (172, 120, 100)],
          3: [(68, 84, 84), (172, 84, 84), (120, 180, 74)],
          4: [(66, 70, 80), (174, 70, 80), (66, 172, 80), (174, 172, 80)]}

class SceneError(Exception): pass

def parse(spec):
    toks = spec.split()
    if not toks: raise SceneError('empty')
    head = toks[0].split('.'); kind = head[0]; args = head[1:]; icons = toks[1:]
    if kind not in ('A', 'C', 'D', 'G', 'O'): raise SceneError('kind ' + kind)
    for a in args:
        if a not in MOODS and a not in POSES: raise SceneError('arg ' + a)
    for i in icons:
        if i not in PROPS or not PROPS[i]: raise SceneError('icon ' + i)
    return kind, args, icons

def render(word, spec, label=None):
    kind, args, icons = parse(spec)
    h = int(hashlib.md5(word.encode()).hexdigest(), 16)
    c1, c2, c3 = COLS[h % 9], COLS[(h >> 4) % 9], COLS[(h >> 8) % 9]
    h1, h2, h3 = HAIRS[(h >> 12) % 7], HAIRS[(h >> 16) % 7], HAIRS[(h >> 20) % 7]
    moods = [a for a in args if a in MOODS]; poses = [a for a in args if a in POSES]
    m = lambda i, d='smile': moods[i] if len(moods) > i else (moods[0] if moods and i == 0 else d)
    p = lambda i, d='down': poses[i] if len(poses) > i else d
    parts = []
    if kind == 'A': parts.append(P(20, m(0), h1, p(0), c1, s=1.1))
    elif kind == 'C': parts.append(P(65, m(0), h1, p(0), c1, s=1.1))
    elif kind == 'D':
        parts += [P(10, m(0), h1, p(0), c1, s=1.0), P(125, m(1, m(0)), h2, p(1, p(0)), c2, s=1.0, flip=True)]
    elif kind == 'G':
        parts += [P(0, m(0), h1, p(0), c1, s=0.7), P(80, m(1, m(0)), h2, p(1, p(0)), c2, s=0.7), P(160, m(2, m(0)), h3, p(2, p(0)), c3, s=0.7)]
    slots = OSLOTS.get(len(icons), OSLOTS[4]) if kind == 'O' else SLOTS[kind]
    if len(icons) > len(slots): raise SceneError('too many icons')
    for name, (x, y, s) in zip(icons, slots): parts.append(I(name, x, y, s))
    out = svg(parts, ground=kind != 'O')
    if label:
        # Cảnh dùng chung với từ khác: thu nhỏ cảnh và thêm bảng chữ ghi chính từ đó (kiểu「〇〇」のイラスト文字).
        from xml.sax.saxutils import escape
        n = len(label); fs = 22 if n <= 4 else max(13, int(88 / n))
        w = min(228, n * fs + 26)
        inner = out[out.index('>') + 1:-len('</svg>')]
        out = (out[:out.index('>') + 1] + '<g transform="translate(18,0) scale(0.85)">' + inner + '</g>'
               + '<rect x="%d" y="205" width="%d" height="32" rx="16" fill="#fff8e7" stroke="#e0a63a" stroke-width="2.5"/>' % (120 - w // 2, w)
               + '<text x="120" y="%d" text-anchor="middle" font-size="%d" font-weight="700" fill="#5a4030" '
                 'font-family="Hiragino Maru Gothic ProN, Noto Sans JP, Yu Gothic, sans-serif">%s</text>' % (221 + fs * 0.36, fs, escape(label))
               + '</svg>')
    return out
