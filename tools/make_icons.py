#!/usr/bin/env python3
"""코드로 그린 힐앤건 서부 아이콘 → PNG (자체 제작, 외부 에셋 없음).
4배 해상도로 그린 뒤 줄여서 가장자리를 부드럽게 합니다."""
from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons')
SHOT = os.path.join(os.path.dirname(OUT), 'shots', 'pwa')
os.makedirs(OUT, exist_ok=True)
os.makedirs(SHOT, exist_ok=True)

INK = (59, 42, 42, 255)

def lerp(a, b, t):
    return int(round(a + (b - a) * t))

def mix(c0, c1, t):
    return tuple(lerp(c0[i], c1[i], t) for i in range(3)) + (255,)

def sky_color(t):
    if t < 0.42:
        return mix((255, 130, 88), (255, 196, 130), t / 0.42)
    return mix((255, 196, 130), (255, 232, 180), (t - 0.42) / 0.58)

def ip(pts):
    return [(int(round(x)), int(round(y))) for x, y in pts]

def poly(d, pts, fill, outline=None, width=1):
    p = ip(pts)
    if len(p) < 3:
        return
    d.polygon(p, fill=fill)
    if outline and width > 0:
        d.line(p + [p[0]], fill=outline, width=max(1, int(round(width))), joint='curve')

def ell(d, box, fill, outline=None, width=1):
    box = [int(round(v)) for v in box]
    if outline and width > 0:
        d.ellipse(box, fill=fill, outline=outline, width=max(1, int(round(width))))
    else:
        d.ellipse(box, fill=fill)

def ln(d, pts, fill=INK, width=3):
    d.line(ip(pts), fill=fill, width=max(1, int(round(width))), joint='curve')

def capsule(d, x0, y0, x1, y1, r, fill, outline=INK, width=2):
    """축 정렬 캡슐(세로/가로). (x0,y0)~(x1,y1)은 중심선 끝."""
    r = max(1, r)
    if abs(x1 - x0) < abs(y1 - y0):  # 세로
        cx = (x0 + x1) / 2
        ya, yb = (y0, y1) if y0 < y1 else (y1, y0)
        ell(d, [cx - r, ya - r, cx + r, yb + r], fill, outline, width)
    else:
        cy = (y0 + y1) / 2
        xa, xb = (x0, x1) if x0 < x1 else (x1, x0)
        ell(d, [xa - r, cy - r, xb + r, cy + r], fill, outline, width)

def star_pts(cx, cy, r, rot=-math.pi / 2, n=5, inner=0.38):
    pts = []
    for i in range(n * 2):
        a = rot + i * math.pi / n
        rr = r if i % 2 == 0 else r * inner
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    return pts

def draw_cactus(d, x, y, s, tw):
    """y=바닥. 사와로 선인장."""
    col = (40, 112, 58, 255)
    col2 = (52, 132, 68, 255)
    w = max(2, tw)
    # 몸통 (가늘고 높게)
    capsule(d, x, y - 50*s, x, y - 4*s, 5.4*s, col, INK, w)
    capsule(d, x - 1.6*s, y - 44*s, x - 1.6*s, y - 12*s, 1.5*s, (90, 160, 90, 120), None, 0)
    # 왼팔: 가로 + 위로
    capsule(d, x - 5*s, y - 30*s, x - 16*s, y - 30*s, 3.6*s, col, INK, w)
    capsule(d, x - 16*s, y - 30*s, x - 16*s, y - 42*s, 3.6*s, col, INK, w)
    # 오른팔
    capsule(d, x + 5*s, y - 22*s, x + 15*s, y - 22*s, 3.4*s, col, INK, w)
    capsule(d, x + 15*s, y - 22*s, x + 15*s, y - 34*s, 3.4*s, col2, INK, w)
    # 짧은 가시
    for px, py, a in [(-4, -48, -0.5), (4, -46, 0.6), (-6, -18, -0.9),
                      (6, -16, 0.8), (-22, -42, -1.4), (20, -34, 0.3)]:
        ca, sa = math.cos(a), math.sin(a)
        ln(d, [(x+px*s, y+py*s), (x+(px+ca*4)*s, y+(py+sa*4)*s)], INK, max(1, tw*0.7))

def draw_hat(d, cx, cy, s, tw):
    w = max(2, tw)
    felt = (110, 68, 34, 255)
    felt2 = (138, 86, 44, 255)
    dark = (72, 44, 22, 255)
    # 챙 (넓은 타원)
    ell(d, [cx - 40*s, cy + 0*s, cx + 40*s, cy + 22*s], dark, INK, w)
    ell(d, [cx - 38*s, cy + 1*s, cx + 38*s, cy + 18*s], felt, INK, max(1, w-1))
    # 왕관
    poly(d, [
        (cx - 18*s, cy + 8*s),
        (cx - 17*s, cy - 14*s),
        (cx - 10*s, cy - 22*s),
        (cx - 0*s, cy - 18*s),
        (cx + 10*s, cy - 22*s),
        (cx + 17*s, cy - 14*s),
        (cx + 18*s, cy + 8*s),
    ], felt2, INK, w)
    # 윗면
    ell(d, [cx - 16*s, cy - 24*s, cx + 16*s, cy - 8*s], felt2, INK, w)
    ell(d, [cx - 10*s, cy - 20*s, cx + 8*s, cy - 12*s], (168, 112, 60, 180), None, 0)
    # 밴드
    poly(d, [
        (cx - 17.5*s, cy + 0*s), (cx - 17*s, cy + 8*s),
        (cx + 17*s, cy + 8*s), (cx + 17.5*s, cy + 0*s)
    ], (36, 22, 14, 255), INK, max(1, w-1))
    # 금 버클
    ell(d, [cx - 5*s, cy + 0.5*s, cx + 5*s, cy + 7.5*s], (255, 212, 64, 255), INK, max(1, tw*0.8))
    ell(d, [cx - 2*s, cy + 2.2*s, cx + 2*s, cy + 5.8*s], (36, 22, 14, 255), None, 0)

def draw_revolver(d, cx, cy, s, tw):
    w = max(2, tw)
    metal = (86, 88, 96, 255)
    metal2 = (58, 60, 68, 255)
    wood = (118, 68, 36, 255)
    # 총열 (오른쪽)
    poly(d, [
        (cx - 4*s, cy - 4.2*s), (cx + 26*s, cy - 4.5*s),
        (cx + 30*s, cy - 2.2*s), (cx + 30*s, cy + 2.6*s),
        (cx + 26*s, cy + 4.5*s), (cx - 2*s, cy + 4.2*s)
    ], metal, INK, w)
    # 조준기
    poly(d, [
        (cx + 8*s, cy - 4.4*s), (cx + 11*s, cy - 8.5*s),
        (cx + 14*s, cy - 4.4*s)
    ], metal2, INK, max(1, w-1))
    # 머즐
    ell(d, [cx + 28*s, cy - 3.2*s, cx + 33.5*s, cy + 3.6*s], metal2, INK, w)
    # 실린더
    ell(d, [cx - 13*s, cy - 9.5*s, cx + 8*s, cy + 9.5*s], metal, INK, w)
    ell(d, [cx - 8*s, cy - 5*s, cx + 3*s, cy + 5*s], metal2, INK, max(1, w-1))
    # 프레임 / 방아쇠 울
    pts = []
    for i in range(9):
        a = 0.2 + i / 8 * 2.7
        pts.append((cx - 2*s + math.cos(a)*7*s, cy + 5*s + math.sin(a)*7*s))
    ln(d, pts, INK, w)
    # 손잡이
    poly(d, [
        (cx - 10*s, cy + 2*s), (cx - 4*s, cy + 6*s),
        (cx - 12*s, cy + 24*s), (cx - 24*s, cy + 26*s),
        (cx - 26*s, cy + 18*s), (cx - 16*s, cy + 3*s)
    ], wood, INK, w)
    # 손잡이 결
    ln(d, [(cx - 14*s, cy + 8*s), (cx - 18*s, cy + 20*s)], (80, 44, 22, 200), max(1, tw*0.7))

def draw_butte(d, x, top, w, h, col, tw):
    """사다리꼴 메사. x=왼쪽, top=윗면 y, w=윗면 너비, h=높이."""
    flare = h * 0.22
    yb = top + h
    poly(d, [
        (x - flare, yb), (x + 2, top), (x + w - 2, top), (x + w + flare, yb)
    ], col, INK, tw)
    # 윗면 하이라이트
    poly(d, [
        (x + 2, top), (x + w - 2, top), (x + w - 6, top + h*0.12), (x + 8, top + h*0.12)
    ], mix(col[:3], (255, 230, 200), 0.22), None, 0)

def compose(size, pad, maskable=False):
    # 4배 슈퍼샘플
    mul = 4
    S = size * mul
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    px = img.load()
    for y in range(S):
        c = sky_color(y / (S - 1))
        for x in range(S):
            px[x, y] = c
    d = ImageDraw.Draw(img)
    inner = S * (1 - 2 * pad)
    o = S * pad
    def U(v):  # 0..100 → px
        return o + inner * (v / 100.0)
    tw = (S / 512.0) * 2.2  # 선 두께 (4x 기준)

    # 해 (수평선 위)
    sx, sy, sr = U(50), U(32), (15 if maskable else 17) * inner / 100.0
    # 빛 무리
    for k, a in ((1.7, 70), (1.35, 140)):
        col = (255, 243, 192, a)
        # PIL ellipse doesn't blend alpha over sky well if we just draw;
        # draw a translucent layer
        layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ell(ld, [sx-sr*k, sy-sr*k, sx+sr*k, sy+sr*k], col, None, 0)
        img = Image.alpha_composite(img, layer)
        d = ImageDraw.Draw(img)
    ell(d, [sx-sr, sy-sr, sx+sr, sy+sr], (255, 244, 196, 255), (59, 42, 42, 90), tw*0.6)

    hz = U(54)
    # 먼 메사들 (개별 뷰트)
    draw_butte(d, U(2), U(40), U(16), U(54)-U(40), (233, 160, 122, 255), tw*0.7)
    draw_butte(d, U(36), U(44), U(14), U(54)-U(44), (236, 170, 130, 255), tw*0.7)
    draw_butte(d, U(70), U(41), U(18), U(54)-U(41), (230, 155, 118, 255), tw*0.7)
    # 가까운 메사 (배지 좌우로 봉우리가 보이게)
    draw_butte(d, U(4), U(36), U(22), U(62)-U(36), (201, 116, 78, 255), tw)
    draw_butte(d, U(72), U(38), U(24), U(64)-U(38), (190, 108, 72, 255), tw)

    # 땅 (가장자리까지, 옆선 없이)
    gy = U(62)
    # 콘텐츠 박스를 넘어서 캔버스 끝까지 — 박스 테두리 방지
    poly(d, [(0, gy), (S, gy), (S, S), (0, S)], (232, 184, 120, 255), None, 0)
    ln(d, [(0, gy), (S, gy)], INK, tw*1.15)
    # 먼지 길
    layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    poly(ld, [(U(40), gy), (U(60), gy), (U(80), S), (U(20), S)], (255, 255, 255, 45), None, 0)
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)

    # 선인장 — 마스크형은 더 안쪽으로
    cx1, cx2 = (24, 76) if maskable else (18, 84)
    draw_cactus(d, U(cx1), U(78), inner/100.0 * (0.72 if maskable else 0.82), tw)
    draw_cactus(d, U(cx2), U(82), inner/100.0 * (0.58 if maskable else 0.68), tw)

    # 중앙 배지
    cx, cy = U(50), U(58)
    sc = inner / 100.0
    br = 27 * sc
    ell(d, [cx-br, cy-br, cx+br, cy+br], (255, 250, 230, 235), INK, tw*1.35)
    ell(d, [cx-br*0.88, cy-br*0.88, cx+br*0.88, cy+br*0.88], (255, 244, 210, 255), (59, 42, 42, 160), tw*0.7)

    # 셰리프 별 (모자가 가려도 꼭짓점이 보이게 크게)
    poly(d, star_pts(cx, cy + 1.5*sc, 23.5*sc, inner=0.40), (255, 210, 40, 255), INK, tw*1.15)
    # 별 안쪽 작은 별
    poly(d, star_pts(cx, cy + 1.5*sc, 9*sc, inner=0.40), (255, 236, 140, 255), INK, tw*0.6)

    # 모자 (별 위쪽을 가리되 꼭짓 다섯 개 중 좌우/아래는 보이게)
    draw_hat(d, cx, cy - 4*sc, sc * 0.86, tw)

    # 리볼버 (배지 하단, 별 아랫꼭짓과 겹치게)
    draw_revolver(d, cx + 1*sc, cy + 14*sc, sc * 0.70, tw)

    # 축소
    out = img.resize((size, size), Image.Resampling.LANCZOS)
    # 불투명 RGB
    bg = Image.new('RGB', (size, size), (241, 160, 110))
    bg.paste(out, mask=out.split()[-1])
    return bg

def save(img, name):
    path = os.path.join(OUT, name)
    img.save(path, 'PNG', optimize=True)
    print('wrote', path, img.size, os.path.getsize(path))

ico512 = compose(512, 0.05, maskable=False)
save(ico512, 'icon-512.png')
save(compose(192, 0.05, maskable=False), 'icon-192.png')
save(compose(512, 0.13, maskable=True), 'icon-512-maskable.png')
save(compose(180, 0.06, maskable=False), 'apple-touch-icon.png')

# 미리보기 시트
sheet = Image.new('RGB', (1100, 640), (36, 22, 14))
sd = ImageDraw.Draw(sheet)
for y in range(0, 640, 9):
    sd.line([(0, y), (1100, y)], fill=(70, 42, 24), width=1)

def load(n):
    return Image.open(os.path.join(OUT, n)).convert('RGB')

def paste(im, x, y, label, box=256):
    thumb = im.resize((box, box), Image.Resampling.LANCZOS)
    sd.rounded_rectangle([x-6, y-6, x+box+6, y+box+30], radius=16, fill=(255, 248, 224), outline=(59, 42, 42), width=4)
    sheet.paste(thumb, (x, y))
    sd.text((x+8, y+box+10), label, fill=(59, 42, 42))

paste(load('icon-192.png'), 40, 36, '192 x 192', 192)
paste(load('apple-touch-icon.png'), 280, 36, 'apple-touch 180', 180)
paste(load('icon-512.png'), 520, 36, '512 x 512', 256)
paste(load('icon-512-maskable.png'), 820, 36, '512 maskable', 256)

base = load('icon-512-maskable.png').resize((220, 220), Image.Resampling.LANCZOS)
circ = Image.new('RGB', (220, 220), (36, 22, 14))
mask = Image.new('L', (220, 220), 0)
ImageDraw.Draw(mask).ellipse([0, 0, 219, 219], fill=255)
circ.paste(base, (0, 0), mask)
sd.rounded_rectangle([40, 380, 40+220+12, 380+220+32], radius=16, fill=(255, 248, 224), outline=(59, 42, 42), width=4)
sheet.paste(circ, (46, 386))
sd.text((50, 380+220+14), 'maskable as circle', fill=(59, 42, 42))

sq = Image.new('RGB', (220, 220), (36, 22, 14))
mask2 = Image.new('L', (220, 220), 0)
ImageDraw.Draw(mask2).rounded_rectangle([0, 0, 219, 219], radius=48, fill=255)
sq.paste(base, (0, 0), mask2)
sd.rounded_rectangle([310, 380, 310+220+12, 380+220+32], radius=16, fill=(255, 248, 224), outline=(59, 42, 42), width=4)
sheet.paste(sq, (316, 386))
sd.text((320, 380+220+14), 'maskable as squircle', fill=(59, 42, 42))

sheet.save(os.path.join(SHOT, 'icons_sheet.png'), 'PNG')
print('sheet ok')
