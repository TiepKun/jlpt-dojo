from kit import *
PK, GR, BL, OR, PU, YE, BR, RD, NV = '#f8bbd0', '#aed581', '#81d4fa', '#ffcc80', '#ce93d8', '#fff176', '#bcaaa4', '#ef9a9a', '#5c6bc0'
def ic(*t):
    out = []
    for x in t:
        out.append(I(*x))
    return out
def A(mood='smile', hair='b', pose='down', col=BL, *icons, **k):
    """người bên trái, đồ vật bên phải"""
    return [P(20, mood, hair, pose, col, s=1.1, **k)] + ic(*icons)
def C(mood='smile', hair='b', pose='down', col=BL, *icons, **k):
    """người ở giữa"""
    return [P(65, mood, hair, pose, col, s=1.1, **k)] + ic(*icons)
def D(m1, h1, p1, c1, m2, h2, p2, c2, *icons, s2=1.0):
    """hai người"""
    return [P(10, m1, h1, p1, c1, s=1.0), P(125, m2, h2, p2, c2, s=s2, flip=True)] + ic(*icons)
def O(*icons):
    """chỉ đồ vật"""
    return ic(*icons)
R = (180, 70)  # vị trí đồ vật bên phải
