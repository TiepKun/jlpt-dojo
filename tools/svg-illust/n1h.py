from common import *
HC = {'b':BL,'g':PK,'o':BR,'m':NV,'k':GR,'y':OR}
def _ic(s, slots):
    return [(n, *slots[i]) for i, n in enumerate(s.split())]
def a(mood, pose, hair='b', icons='', **k):
    """person left, up to 3 icons right"""
    return A(mood, hair, pose, HC.get(hair, BL), *_ic(icons, [(180,100,70),(205,185,40),(205,30,30)]), **k)
def c(mood, pose, hair='g', icons='', **k):
    """person centre, icons at sides"""
    return C(mood, hair, pose, HC.get(hair, PK), *_ic(icons, [(200,80,50),(40,60,30),(200,170,36)]), **k)
def d(m1, p1, m2, p2, icons='', h1='b', h2='g'):
    return D(m1, h1, p1, HC[h1], m2, h2, p2, HC[h2], *_ic(icons, [(120,40,40),(120,95,30)]))
def o(icons):
    n = icons.split()
    L = {1:[(120,120,140)], 2:[(70,120,90),(175,120,90)], 3:[(70,130,80),(175,130,80),(120,40,50)],
         4:[(65,70,70),(175,70,70),(65,175,70),(175,175,70)]}[len(n)]
    return [I(x, *p) for x, p in zip(n, L)]
