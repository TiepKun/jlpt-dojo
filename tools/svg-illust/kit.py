# Bộ nét vẽ SVG kiểu clip-art dễ thương (viền xám đậm, màu pastel) để tự tạo hình minh họa
# cho từ vựng / ngữ pháp mà irasutoya không có hình phù hợp.
OL = '#4a4a4a'  # màu viền
SKIN, CHEEK = '#ffe2cc', '#ffb3b3'
HAIR = {'b': '#5a3d2b', 'g': '#3b2a20', 'o': '#c9c9c9', 'm': '#2f2f2f', 'y': '#e0a040', 'k': '#5a3d2b'}
W = 'stroke="%s" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"' % OL

def face(mood):
    s = []
    e = lambda: '<circle cx="39" cy="46" r="3.6" fill="%s"/><circle cx="61" cy="46" r="3.6" fill="%s"/>' % (OL, OL)
    if mood in ('happy', 'laugh'):
        s.append('<path d="M33 47 q6 -7 12 0 M55 47 q6 -7 12 0" fill="none" %s/>' % W)
    elif mood in ('sleepy', 'calm'):
        s.append('<path d="M33 47 h11 M56 47 h11" fill="none" %s/>' % W)
    elif mood == 'cry':
        s.append('<path d="M33 45 q6 6 12 0 M55 45 q6 6 12 0" fill="none" %s/>' % W)
        s.append('<path d="M37 52 q-3 8 0 12 q3 -4 0 -12 M63 52 q-3 8 0 12 q3 -4 0 -12" fill="#9fd4ff" %s/>' % W)
    elif mood == 'surprised':
        s.append('<circle cx="39" cy="46" r="5" fill="white" %s/><circle cx="61" cy="46" r="5" fill="white" %s/>' % (W, W))
        s.append('<circle cx="39" cy="46" r="2" fill="%s"/><circle cx="61" cy="46" r="2" fill="%s"/>' % (OL, OL))
    else:
        s.append(e())
    if mood in ('sad', 'worried', 'cry'):
        s.append('<path d="M32 37 l10 -3 M68 37 l-10 -3" fill="none" %s/>' % W)
    if mood == 'angry':
        s.append('<path d="M32 36 l11 4 M68 36 l-11 4" fill="none" %s/>' % W)
    if mood not in ('angry',):
        s.append('<ellipse cx="30" cy="57" rx="6" ry="3.5" fill="%s"/><ellipse cx="70" cy="57" rx="6" ry="3.5" fill="%s"/>' % (CHEEK, CHEEK))
    m = {
        'happy': '<path d="M42 58 q8 9 16 0 z" fill="#e86a6a" %s/>' % W,
        'laugh': '<path d="M40 57 q10 13 20 0 z" fill="#e86a6a" %s/>' % W,
        'smile': '<path d="M43 59 q7 6 14 0" fill="none" %s/>' % W,
        'neutral': '<path d="M45 61 h10" fill="none" %s/>' % W,
        'calm': '<path d="M44 60 q6 4 12 0" fill="none" %s/>' % W,
        'sleepy': '<ellipse cx="50" cy="61" rx="3" ry="4" fill="#e86a6a" %s/>' % W,
        'sad': '<path d="M43 63 q7 -6 14 0" fill="none" %s/>' % W,
        'cry': '<path d="M42 64 q8 -8 16 0" fill="none" %s/>' % W,
        'angry': '<path d="M42 63 q8 -6 16 0" fill="none" %s/>' % W,
        'worried': '<path d="M42 62 q4 -3 8 0 q4 3 8 0" fill="none" %s/>' % W,
        'surprised': '<ellipse cx="50" cy="62" rx="4" ry="5" fill="#e86a6a" %s/>' % W,
        'shout': '<ellipse cx="50" cy="61" rx="7" ry="8" fill="#e86a6a" %s/>' % W,
        'shy': '<path d="M44 60 q6 4 12 0" fill="none" %s/>' % W,
    }.get(mood, '<path d="M45 61 h10" fill="none" %s/>' % W)
    s.append(m)
    if mood == 'shy':
        s.append('<path d="M24 54 l4 -4 M28 56 l4 -4 M68 54 l4 -4 M72 56 l4 -4" %s/>' % W)
    return ''.join(s)

HANDS = {
    'down': ((22, 130), (78, 130)), 'up': ((12, 38), (88, 38)), 'wave': ((22, 130), (90, 46)),
    'point': ((22, 130), (100, 92)), 'pointl': ((0, 92), (78, 130)), 'hold': ((40, 110), (60, 110)),
    'think': ((22, 130), (58, 70)), 'head': ((26, 20), (74, 20)), 'mouth': ((40, 66), (60, 66)),
    'hips': ((16, 116), (84, 116)), 'give': ((70, 104), (94, 100)), 'run': ((14, 100), (86, 118)),
    'cheek': ((30, 62), (70, 62)), 'carry': ((22, 64), (78, 64)),
}

def person(x, y, s=1.0, mood='smile', hair='b', pose='down', color='#7ec8e3', legs='#4b5d8a', tie=False, glasses=False, flip=False):
    (lx, ly), (rx, ry) = HANDS[pose]
    p = []
    # chân + giày
    p.append('<rect x="33" y="134" width="14" height="38" rx="5" fill="%s" %s/><rect x="53" y="134" width="14" height="38" rx="5" fill="%s" %s/>' % (legs, W, legs, W))
    p.append('<ellipse cx="39" cy="174" rx="10" ry="5" fill="%s"/><ellipse cx="61" cy="174" rx="10" ry="5" fill="%s"/>' % (OL, OL))
    # tay
    for (hx, hy), sx in (((lx, ly), 30), ((rx, ry), 70)):
        p.append('<path d="M%d 90 L%d %d" stroke="%s" stroke-width="15" stroke-linecap="round"/>' % (sx, hx, hy, OL))
        p.append('<path d="M%d 90 L%d %d" stroke="%s" stroke-width="10" stroke-linecap="round"/>' % (sx, hx, hy, color))
    # thân
    p.append('<rect x="27" y="80" width="46" height="62" rx="16" fill="%s" %s/>' % (color, W))
    if tie:
        p.append('<path d="M47 82 h6 l2 6 l-5 24 l-5 -24 z" fill="#d9534f" %s/>' % W)
    for hx, hy in ((lx, ly), (rx, ry)):
        p.append('<circle cx="%d" cy="%d" r="6.5" fill="%s" %s/>' % (hx, hy, SKIN, W))
    # đầu
    hc = HAIR.get(hair, hair)
    if hair == 'g':
        p.append('<path d="M16 46 q0 -36 34 -36 q34 0 34 36 v30 h-12 v-28 h-44 v28 h-12 z" fill="%s" %s/>' % (hc, W))
    p.append('<circle cx="50" cy="46" r="32" fill="%s" %s/>' % (SKIN, W))
    if hair in ('b', 'm', 'y', 'k'):
        p.append('<path d="M18 44 q-2 -32 32 -32 q34 0 32 32 q-10 -14 -26 -14 q-4 8 -16 10 q-14 2 -22 4 z" fill="%s" %s/>' % (hc, W))
    elif hair == 'g':
        p.append('<path d="M18 44 q-2 -32 32 -32 q34 0 32 32 q-14 -4 -22 -18 q-10 14 -42 18 z" fill="%s" %s/>' % (hc, W))
    elif hair == 'o':
        p.append('<path d="M19 50 q-4 -14 6 -22 M81 50 q4 -14 -6 -22" fill="none" stroke="%s" stroke-width="7" stroke-linecap="round"/>' % hc)
    if glasses or hair == 'o':
        p.append('<circle cx="39" cy="46" r="8" fill="none" %s/><circle cx="61" cy="46" r="8" fill="none" %s/><path d="M47 46 h6" %s/>' % (W, W, W))
    p.append(face(mood))
    fl = ' translate(100,0) scale(-1,1)' if flip else ''
    return '<g transform="translate(%g,%g) scale(%g)%s">%s</g>' % (x, y, s, fl, ''.join(p))

def P(x, mood='smile', hair='b', pose='down', color='#7ec8e3', s=1.0, y=None, **k):
    """Người đứng trên mặt đất (đáy hình ~ y=228)."""
    if y is None:
        y = 228 - 180 * s
    return person(x, y, s, mood, hair, pose, color, **k)

# ---------- đồ vật (vẽ trong hộp 100x100) ----------
def _r(x, y, w, h, fill, rx=6): return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="%s" %s/>' % (x, y, w, h, rx, fill, W)
def _c(x, y, r, fill): return '<circle cx="%g" cy="%g" r="%g" fill="%s" %s/>' % (x, y, r, fill, W)
def _p(d, fill='none'): return '<path d="%s" fill="%s" %s/>' % (d, fill, W)
def _t(x, y, txt, size=30, fill=OL): return '<text x="%g" y="%g" font-size="%g" font-family="Arial,sans-serif" font-weight="bold" text-anchor="middle" fill="%s">%s</text>' % (x, y, size, fill, txt)

PROPS = {
 'book': _r(18, 22, 64, 56, '#f4a460', 4) + _p('M50 22 v56') + _p('M26 34 h16 M58 34 h16 M26 44 h16 M58 44 h16'),
 'phone': _r(30, 10, 40, 80, '#555', 8) + _r(35, 18, 30, 56, '#bfe6ff', 3) + _c(50, 82, 3, '#ddd'),
 'coin': _c(40, 58, 22, '#f2c94c') + _c(62, 44, 22, '#f2c94c') + _t(62, 53, '¥', 24),
 'bill': _r(10, 28, 80, 44, '#a5d6a7', 4) + _c(50, 50, 12, '#e8f5e9') + _t(50, 57, '¥', 18),
 'house': _p('M14 50 L50 18 L86 50 Z', '#e57373') + _r(22, 48, 56, 40, '#fff3e0', 2) + _r(42, 62, 16, 26, '#a1887f', 2) + _r(28, 56, 10, 10, '#bfe6ff', 1),
 'building': _r(26, 10, 48, 82, '#b0bec5', 3) + ''.join(_r(32 + 14 * (i % 3), 18 + 14 * (i // 3), 8, 8, '#e3f2fd', 1) for i in range(12)) + _r(44, 74, 12, 18, '#78909c', 1),
 'city': _r(6, 40, 26, 52, '#b0bec5', 2) + _r(36, 14, 28, 78, '#90a4ae', 2) + _r(68, 30, 26, 62, '#cfd8dc', 2) + ''.join(_r(42 + 10 * (i % 2), 22 + 12 * (i // 2), 6, 6, '#e3f2fd', 1) for i in range(10)),
 'car': _p('M10 66 v-14 q0 -6 6 -6 h12 l12 -16 h28 l12 16 h4 q6 0 6 6 v14 z', '#ef5350') + _r(42, 34, 12, 12, '#bfe6ff', 2) + _r(58, 34, 12, 12, '#bfe6ff', 2) + _c(28, 68, 9, '#555') + _c(72, 68, 9, '#555'),
 'bus': _r(8, 22, 84, 52, '#ffca28', 8) + ''.join(_r(14 + 18 * i, 30, 14, 14, '#bfe6ff', 2) for i in range(4)) + _c(26, 76, 8, '#555') + _c(74, 76, 8, '#555'),
 'train': _r(10, 20, 80, 56, '#81c784', 10) + _r(18, 28, 26, 18, '#bfe6ff', 3) + _r(56, 28, 26, 18, '#bfe6ff', 3) + _p('M10 60 h80') + _c(30, 78, 6, '#555') + _c(70, 78, 6, '#555'),
 'bike': _c(26, 64, 16, 'none') + _c(74, 64, 16, 'none') + _p('M26 64 L44 40 L62 64 L74 64 M44 40 h22 L74 64 M40 34 h10 M64 32 l4 8'),
 'tree': _r(44, 56, 12, 36, '#a1887f', 3) + _c(50, 40, 28, '#81c784') + _c(34, 50, 14, '#81c784') + _c(66, 50, 14, '#81c784'),
 'mountain': _p('M4 90 L36 30 L52 54 L66 36 L96 90 Z', '#8bc34a') + _p('M28 45 L36 30 L44 45 Z', 'white'),
 'sun': ''.join(_p('M50 50 L%g %g' % (50 + 44 * __import__('math').cos(a * 0.785), 50 + 44 * __import__('math').sin(a * 0.785))) for a in range(8)) + _c(50, 50, 24, '#ffb74d'),
 'moon': _p('M62 14 a36 36 0 1 0 22 60 a28 28 0 1 1 -22 -60 z', '#fff176'),
 'cloud': _p('M22 70 q-14 0 -14 -14 q0 -14 16 -14 q4 -18 24 -18 q18 0 22 16 q18 -2 20 14 q2 16 -14 16 z', 'white'),
 'rain': _p('M22 52 q-14 0 -14 -12 q0 -12 16 -12 q4 -16 24 -16 q18 0 22 14 q18 -2 20 12 q2 14 -14 14 z', '#cfd8dc') + _p('M28 64 l-6 14 M50 64 l-6 14 M72 64 l-6 14 M38 80 l-4 10 M62 80 l-4 10', ),
 'snow': ''.join(_c(x, y, 7, '#bbdefb') for x, y in ((20, 20), (60, 14), (84, 40), (36, 52), (70, 70), (20, 82), (50, 88))),
 'wind': _p('M8 36 h56 q14 0 14 -12 q0 -10 -10 -10 M8 56 h72 q14 0 14 12 q0 10 -10 10 M18 76 h34'),
 'river': _p('M30 4 q-20 30 10 50 q30 20 0 46 h30 q30 -26 0 -46 q-30 -20 -10 -50 z', '#81d4fa'),
 'flower': _p('M50 56 v40', ) + ''.join(_c(50 + 14 * __import__('math').cos(a * 1.2566), 40 + 14 * __import__('math').sin(a * 1.2566), 11, '#f48fb1') for a in range(5)) + _c(50, 40, 9, '#fff176'),
 'heart': _p('M50 86 L16 52 q-12 -14 0 -28 q16 -14 34 6 q18 -20 34 -6 q12 14 0 28 Z', '#ef5350'),
 'brokenheart': _p('M50 86 L16 52 q-12 -14 0 -28 q16 -14 34 6 q18 -20 34 -6 q12 14 0 28 Z', '#ef9a9a') + _p('M50 30 l-8 16 l12 8 l-8 18', ),
 'clock': _c(50, 50, 40, 'white') + _p('M50 50 V24 M50 50 L68 58') + _c(50, 50, 3, OL),
 'calendar': _r(14, 18, 72, 70, 'white', 4) + _r(14, 18, 72, 18, '#ef5350', 4) + ''.join(_r(22 + 15 * (i % 4), 44 + 13 * (i // 4), 9, 8, '#e0e0e0', 1) for i in range(12)),
 'doc': _r(22, 10, 56, 80, 'white', 3) + _p('M32 26 h36 M32 38 h36 M32 50 h36 M32 62 h24'),
 'pen': _p('M24 82 L70 18 l10 8 L36 90 l-14 4 z', '#64b5f6'),
 'pc': _r(12, 14, 76, 52, '#555', 4) + _r(18, 20, 64, 40, '#bfe6ff', 2) + _p('M40 66 l-4 14 h28 l-4 -14') + _r(30, 80, 40, 6, '#999', 2),
 'tv': _r(8, 16, 84, 58, '#555', 6) + _r(14, 22, 72, 46, '#bfe6ff', 3) + _p('M36 74 l-6 12 M64 74 l6 12'),
 'gift': _r(16, 40, 68, 50, '#f48fb1', 3) + _r(12, 30, 76, 14, '#f06292', 3) + _p('M50 30 v60') + _p('M50 30 q-20 -22 -24 -4 q2 6 24 4 q20 -22 24 -4 q-2 6 -24 4'),
 'cake': _r(18, 46, 64, 40, '#fff3e0', 6) + _p('M18 58 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0', ) + _r(46, 26, 8, 20, '#90caf9', 2) + _p('M50 12 q6 8 0 12 q-6 -4 0 -12', '#ffb74d'),
 'rice': _p('M14 50 h72 q0 36 -36 36 q-36 0 -36 -36 z', '#e57373') + _p('M18 50 q4 -22 32 -22 q28 0 32 22 z', 'white'),
 'fish': _p('M14 50 q30 -30 60 0 q-30 30 -60 0 z M74 50 l16 -14 v28 z', '#90caf9') + _c(30, 46, 3, OL),
 'veg': _p('M50 30 q-30 0 -30 30 q0 30 30 30 q30 0 30 -30 q0 -30 -30 -30 z', '#e57373') + _p('M50 30 q-6 -16 -16 -18 M50 30 q4 -16 16 -18 M50 30 v-18', ),
 'carrot': _p('M60 20 L30 88 q-4 4 -6 -2 L48 18 z', '#ffa726') + _p('M54 18 q-4 -12 -14 -14 M56 18 q4 -12 14 -12'),
 'egg': _p('M50 10 q-30 30 -30 52 q0 28 30 28 q30 0 30 -28 q0 -22 -30 -52 z', '#fffde7'),
 'pot': _p('M14 42 h72 v30 q0 16 -16 16 h-40 q-16 0 -16 -16 z', '#90a4ae') + _r(10, 36, 80, 8, '#78909c', 3) + _p('M44 30 h12') + _p('M30 26 q4 -8 0 -14 M50 22 q4 -8 0 -14 M70 26 q4 -8 0 -14'),
 'cup': _p('M22 30 h46 v40 q0 16 -16 16 h-14 q-16 0 -16 -16 z', 'white') + _p('M68 40 q16 0 16 12 q0 12 -16 12') + _p('M34 22 q4 -8 0 -14 M52 22 q4 -8 0 -14'),
 'bag': _r(16, 34, 68, 54, '#ce93d8', 8) + _p('M34 34 q0 -22 16 -22 q16 0 16 22'),
 'box': _p('M14 34 L50 18 L86 34 L86 76 L50 92 L14 76 Z', '#d7a86e') + _p('M14 34 L50 50 L86 34 M50 50 V92'),
 'door': _r(24, 8, 52, 86, '#a1887f', 3) + _c(66, 54, 4, '#ffd54f'),
 'key': _c(30, 50, 16, '#ffd54f') + _c(30, 50, 6, 'white') + _r(44, 46, 46, 8, '#ffd54f', 2) + _r(76, 54, 6, 12, '#ffd54f', 1) + _r(64, 54, 6, 10, '#ffd54f', 1),
 'map': _p('M8 20 l28 -8 l28 8 l28 -8 v68 l-28 8 l-28 -8 l-28 8 z', '#fff9c4') + _p('M36 12 v68 M64 20 v68') + _p('M20 50 q20 -20 60 0', ),
 'flag': _p('M24 92 V10') + _p('M24 12 h54 l-10 16 l10 16 h-54 z', '#ef5350'),
 'trophy': _p('M28 14 h44 v20 q0 22 -22 22 q-22 0 -22 -22 z', '#ffd54f') + _p('M28 22 q-16 0 -14 12 q2 10 16 10 M72 22 q16 0 14 12 q-2 10 -16 10') + _r(44, 56, 12, 16, '#ffd54f', 1) + _r(30, 72, 40, 14, '#a1887f', 2),
 'medal': _p('M36 10 L50 40 L64 10', ) + _c(50, 60, 24, '#ffd54f') + _p('M50 46 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 z', '#fff59d'),
 'star': _p('M50 8 l12 26 l28 3 l-21 19 l6 28 l-25 -14 l-25 14 l6 -28 l-21 -19 l28 -3 z', '#ffd54f'),
 'bulb': _p('M50 10 q-28 0 -28 28 q0 16 14 26 v10 h28 v-10 q14 -10 14 -26 q0 -28 -28 -28 z', '#fff176') + _r(38, 74, 24, 14, '#bdbdbd', 3) + _p('M44 56 l6 -14 l6 14'),
 'magnifier': _c(42, 42, 26, '#e3f2fd') + _p('M60 60 L88 88', ) + _p('M62 62 L86 86', ),
 'scale': _p('M50 14 v68 M20 30 h60 M30 86 h40') + _p('M20 30 l-12 24 h24 z M80 30 l-12 24 h24 z', '#ffe082'),
 'chartup': _r(10, 10, 80, 80, 'white', 4) + _r(20, 62, 12, 20, '#90caf9', 1) + _r(40, 48, 12, 34, '#90caf9', 1) + _r(60, 30, 12, 52, '#90caf9', 1) + _p('M18 56 L46 40 L60 46 L84 20 M74 20 h10 v10', ),
 'chartdown': _r(10, 10, 80, 80, 'white', 4) + _r(20, 30, 12, 52, '#ef9a9a', 1) + _r(40, 48, 12, 34, '#ef9a9a', 1) + _r(60, 62, 12, 20, '#ef9a9a', 1) + _p('M18 24 L46 44 L60 40 L84 66 M74 66 h10 v-10'),
 'gear': _c(50, 50, 30, '#b0bec5') + _c(50, 50, 10, 'white') + ''.join('<rect x="44" y="6" width="12" height="16" rx="2" fill="#b0bec5" %s transform="rotate(%d 50 50)"/>' % (W, a) for a in range(0, 360, 45)),
 'medicine': _r(30, 30, 40, 54, '#e3f2fd', 6) + _r(34, 16, 32, 16, '#ef5350', 3) + _p('M50 46 v24 M38 58 h24'),
 'pill': '<g transform="rotate(-30 50 50)">' + _r(18, 36, 64, 28, 'white', 14) + '<path d="M50 36 h18 q14 0 14 14 q0 14 -14 14 h-18 z" fill="#ef5350" %s/>' % W + '</g>',
 'thermo': _r(42, 10, 16, 62, 'white', 8) + _c(50, 78, 14, '#ef5350') + _r(46, 40, 8, 34, '#ef5350', 4),
 'hospital': _r(14, 24, 72, 66, 'white', 3) + _r(40, 34, 20, 40, '#ef5350', 2) + _r(30, 44, 40, 20, '#ef5350', 2),
 'ticket': _p('M10 30 h80 v12 q-8 0 -8 8 q0 8 8 8 v12 h-80 v-12 q8 0 8 -8 q0 -8 -8 -8 z', '#ffcc80') + _p('M30 30 v40', ),
 'umbrella': _p('M8 52 q42 -60 84 0 q-10 -8 -21 0 q-10 -8 -21 0 q-10 -8 -21 0 q-10 -8 -21 0 z', '#64b5f6') + _p('M50 52 v30 q0 8 -8 8 q-6 0 -6 -6'),
 'shirt': _p('M30 12 L10 26 l10 16 l10 -6 V90 h40 V36 l10 6 l10 -16 L70 12 q-6 10 -20 10 q-14 0 -20 -10 z', '#81d4fa'),
 'laundry': _p('M4 20 h92') + _p('M14 20 l-4 10 l6 4 v30 h22 v-30 l6 -4 l-4 -10 q-4 6 -11 6 q-7 0 -11 -6 z', '#81d4fa') + _r(56, 20, 30, 50, '#f48fb1', 2),
 'lock': _r(22, 44, 56, 44, '#ffd54f', 6) + _p('M32 44 v-12 q0 -20 18 -20 q18 0 18 20 v12') + _c(50, 64, 5, OL),
 'eye': _p('M8 50 q42 -40 84 0 q-42 40 -84 0 z', 'white') + _c(50, 50, 14, '#6d4c41') + _c(50, 50, 6, OL),
 'globe': _c(50, 50, 40, '#81d4fa') + _p('M26 26 q14 10 8 22 q-10 6 -2 18 q10 6 6 16 M64 14 q-6 14 8 20 q14 0 16 12 M60 64 q12 -6 18 6', '#a5d6a7'),
 'camera': _r(10, 30, 80, 54, '#555', 8) + _r(32, 20, 24, 14, '#555', 3) + _c(50, 57, 18, '#90caf9') + _c(50, 57, 8, '#455a64'),
 'note': _p('M34 76 V20 l40 -8 v52') + _c(26, 76, 10, OL) + _c(66, 66, 10, OL),
 'chair': _r(26, 10, 48, 40, '#a1887f', 4) + _r(22, 50, 56, 12, '#8d6e63', 3) + _p('M28 62 v30 M72 62 v30'),
 'bed': _r(6, 50, 88, 22, '#90caf9', 4) + _r(10, 40, 24, 14, 'white', 6) + _p('M6 34 v58 M94 50 v42'),
 'stopwatch': _c(50, 56, 36, 'white') + _r(44, 8, 12, 12, '#999', 2) + _p('M50 56 L50 32 M50 56 L64 66'),
 'idea': '',
 'speech': _p('M10 18 h80 q6 0 6 6 v40 q0 6 -6 6 h-46 l-18 16 v-16 h-16 q-6 0 -6 -6 v-40 q0 -6 6 -6 z', 'white'),
 'thought': _c(50, 40, 34, 'white') + _c(20, 82, 6, 'white') + _c(10, 94, 3, 'white'),
 'up': _p('M50 8 L82 44 H62 V92 H38 V44 H18 Z', '#81c784'),
 'down': _p('M50 92 L82 56 H62 V8 H38 V56 H18 Z', '#ef9a9a'),
 'right': _p('M92 50 L56 18 V38 H8 V62 H56 V82 Z', '#90caf9'),
 'left': _p('M8 50 L44 18 V38 H92 V62 H44 V82 Z', '#90caf9'),
 'check': _c(50, 50, 40, '#c8e6c9') + _p('M28 52 L44 68 L74 34'),
 'cross': _c(50, 50, 40, '#ffcdd2') + _p('M32 32 L68 68 M68 32 L32 68'),
 'circle': _c(50, 50, 36, 'none') ,
 'q': _t(50, 76, '?', 76, '#5c6bc0'),
 'excl': _t(50, 78, '!', 80, '#ef5350'),
 'sweat': _p('M50 14 q-20 30 -20 44 q0 20 20 20 q20 0 20 -20 q0 -14 -20 -44 z', '#9fd4ff'),
 'anger': _p('M30 20 q10 10 0 20 M70 20 q-10 10 0 20 M20 70 q10 -10 20 0 M60 70 q10 -10 20 0', ),
 'sparkle': _p('M50 6 q6 38 44 44 q-38 6 -44 44 q-6 -38 -44 -44 q38 -6 44 -44 z', '#fff176'),
 'zzz': _t(36, 50, 'Z', 34, '#7986cb') + _t(66, 30, 'z', 26, '#7986cb') + _t(82, 14, 'z', 18, '#7986cb'),
 'motion': _p('M8 30 h30 M14 50 h40 M8 70 h30'),
 'dots': _c(25, 50, 6, OL) + _c(50, 50, 6, OL) + _c(75, 50, 6, OL),
 'percent': _t(50, 70, '%', 64, '#ef5350'),
 'num1': _t(50, 76, '1', 80, '#ef5350'),
 'plus': _p('M50 18 V82 M18 50 H82'),
 'minus': _p('M18 50 H82'),
 'equal': _p('M18 38 H82 M18 62 H82'),
 'neq': _p('M18 38 H82 M18 62 H82 M64 18 L36 82'),
 'shield': _p('M50 8 L86 22 V48 q0 30 -36 44 q-36 -14 -36 -44 V22 Z', '#90caf9'),
 'hammer': _r(10, 22, 44, 22, '#90a4ae', 4) + _r(28, 44, 10, 50, '#a1887f', 3),
 'sprout': _p('M50 90 V50') + _p('M50 58 q-30 -4 -30 -30 q26 0 30 30 z M50 50 q30 -4 30 -30 q-26 0 -30 30 z', '#81c784') + _p('M20 90 h60', ),
 'battery': _r(14, 30, 66, 40, 'white', 6) + _r(80, 42, 8, 16, OL, 2) + _r(20, 36, 18, 28, '#81c784', 3),
 'batterylow': _r(14, 30, 66, 40, 'white', 6) + _r(80, 42, 8, 16, OL, 2) + _r(20, 36, 10, 28, '#ef5350', 3),
 'microphone': _r(38, 10, 24, 44, '#90a4ae', 12) + _p('M28 40 q0 26 22 26 q22 0 22 -26 M50 66 v20 M36 88 h28'),
 'speaker': _p('M14 38 h18 l24 -20 v64 l-24 -20 h-18 z', '#ffd54f') + _p('M66 34 q10 16 0 32 M76 24 q18 26 0 52'),
 'mail': _r(10, 24, 80, 54, 'white', 4) + _p('M10 28 L50 56 L90 28'),
 'film': _r(14, 14, 72, 72, '#555', 4) + ''.join(_r(20, 20 + 14 * i, 8, 8, 'white', 1) + _r(72, 20 + 14 * i, 8, 8, 'white', 1) for i in range(5)) + _r(32, 22, 36, 56, '#90caf9', 2),
 'jigsaw': _p('M14 14 h28 q-4 -10 8 -10 q12 0 8 10 h28 v28 q10 -4 10 8 q0 12 -10 8 v28 h-72 z', '#ffcc80'),
 'stairs': _p('M6 92 v-16 h20 v-16 h20 v-16 h20 v-16 h20 v-16 h8 v80 z', '#cfd8dc'),
 'slope': _p('M2 92 L98 30 V92 Z', '#a5d6a7'),
 'wall': ''.join(_r(6 + (24 if r % 2 else 0) + 44 * c - (22 if r % 2 else 0), 14 + 18 * r, 42, 16, '#e57373', 2) for r in range(4) for c in range(2)),
 'fire': _p('M50 92 q-30 0 -30 -28 q0 -20 18 -36 q0 16 10 18 q-4 -24 14 -40 q2 22 16 32 q12 10 12 26 q0 28 -30 28 z', '#ff8a65') + _p('M50 92 q-14 0 -14 -14 q0 -10 10 -18 q2 10 8 10 q10 8 10 8 q0 14 -14 14 z', '#ffd54f'),
 'water': _p('M50 10 q-30 40 -30 56 q0 24 30 24 q30 0 30 -24 q0 -16 -30 -56 z', '#81d4fa'),
 'scissors': _c(26, 74, 12, 'none') + _c(54, 82, 12, 'none') + _p('M34 66 L82 14 M48 72 L74 20'),
 'ruler': _r(6, 36, 88, 28, '#fff59d', 3) + _p('M18 36 v10 M30 36 v14 M42 36 v10 M54 36 v14 M66 36 v10 M78 36 v14'),
 'puzzle': '',
 'ballot': _r(18, 40, 64, 50, '#e0e0e0', 3) + _r(36, 36, 28, 6, OL, 2) + _r(40, 10, 20, 30, 'white', 2),
 'soccer': _c(50, 50, 36, 'white') + _p('M50 34 l14 10 l-5 16 h-18 l-5 -16 z', OL),
 'dumbbell': _r(10, 30, 14, 40, '#555', 3) + _r(76, 30, 14, 40, '#555', 3) + _r(24, 44, 52, 12, '#999', 3),
 'shoe': _p('M10 70 v-24 q8 -2 14 -16 h16 q4 16 20 18 q30 4 30 22 v6 h-80 z', '#ef5350'),
 'tie': _p('M44 10 h12 l4 10 l-8 52 l-4 6 l-4 -6 l-8 -52 z', '#5c6bc0'),
 'sushi': _r(14, 50, 72, 26, 'white', 12) + _p('M14 58 q36 -30 72 0 v-4 q-36 -24 -72 0 z', '#ff8a65'),
 'burger': _p('M14 46 q0 -30 36 -30 q36 0 36 30 z', '#ffb74d') + _r(12, 46, 76, 8, '#81c784', 3) + _r(14, 54, 72, 12, '#8d6e63', 4) + _p('M14 66 h72 q0 16 -16 16 h-40 q-16 0 -16 -16 z', '#ffb74d'),
 'window': _r(16, 14, 68, 72, '#bfe6ff', 3) + _p('M50 14 v72 M16 50 h68'),
 'microbe': _c(50, 50, 22, '#aed581') + _p('M50 28 V14 M50 72 V86 M28 50 H14 M72 50 H86 M34 34 L24 24 M66 66 L76 76 M66 34 L76 24 M34 66 L24 76'),
 'stage': _r(4, 64, 92, 26, '#a1887f', 2) + _p('M4 10 q24 30 0 54 M96 10 q-24 30 0 54', '#e57373'),
 'tooth': _p('M30 14 q20 -6 40 0 q14 6 8 32 l-8 40 q-4 6 -8 -4 l-4 -18 q-4 -6 -8 0 l-4 18 q-4 10 -8 4 l-8 -40 q-6 -26 8 -32 z', 'white'),
 'robot': _r(26, 30, 48, 40, '#b0bec5', 6) + _c(40, 48, 5, '#64b5f6') + _c(60, 48, 5, '#64b5f6') + _p('M50 30 v-14') + _c(50, 14, 4, '#ef5350') + _r(30, 70, 40, 22, '#90a4ae', 4),
 'factory': _p('M6 92 V50 l22 -14 v14 l22 -14 v14 l22 -14 V20 h14 v72 z', '#cfd8dc') + _r(18, 66, 10, 10, '#ffd54f', 1) + _r(40, 66, 10, 10, '#ffd54f', 1),
 'bowl': _p('M14 50 h72 q0 36 -36 36 q-36 0 -36 -36 z', '#ffcc80') + _p('M30 50 q20 -14 40 0', ),
 'milk': _p('M30 30 L40 14 h20 l10 16 v60 h-40 z', 'white') + _r(30, 50, 40, 20, '#90caf9', 1),
 'rocket': _p('M50 6 q22 20 22 52 v18 h-44 v-18 q0 -32 22 -52 z', '#eeeeee') + _c(50, 42, 8, '#90caf9') + _p('M28 62 l-14 20 h14 M72 62 l14 20 h-14') + _p('M38 76 q12 26 24 0', '#ff8a65'),
}

def I(name, x, y, size=60, rot=0, extra=''):
    sc = size / 100.0
    r = ' rotate(%d 50 50)' % rot if rot else ''
    return '<g transform="translate(%g,%g) scale(%g)%s">%s%s</g>' % (x - size / 2, y - size / 2, sc, r, PROPS[name], extra)

def G():  # mặt đất
    return '<ellipse cx="120" cy="226" rx="104" ry="10" fill="#eef3e6"/>'

def svg(parts, ground=True):
    body = (G() if ground else '') + ''.join(parts)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">%s</svg>' % body
