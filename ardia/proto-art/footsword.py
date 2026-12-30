"""馬や翼から降りた4人の絵（槍を持つ）を、剣を持つ絵に直す。降りると剣しか使えない規則に合わせるため。
槍の柄と穂先を消し、騎兵の剣の絵を同じ拳に握らせる。使い方: python3 footsword.py 絵のフォルダ 出力フォルダ"""
import sys
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1:3]
# 名前: (左端のずれ, 半分ごとの (拳の上端, 柄が拳から出る高さ 左, 右))
HANDS = {'gareth': ((464, 518, 518), (477, 557, 533)), 'rent': ((498, 550, 550), (498, 558, 548)),
         'therese': ((435, 490, 490), (453, 517, 508)), 'ragnar': ((475, 531, 531), (484, 553, 546))}
def sword():
    im = Image.open(f'{src}/map-cav-sword.webp').convert('RGBA'); q = 1.45
    P = [(400+(x-450)/q, 20+(y-450)/q) for x, y in [(512,838),(530,826),(570,843),(700,560),(755,468),(778,470),(772,565),(614,860),(642,874),(634,894),(615,892),(570,877),(520,864)]]
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); m = m.filter(ImageFilter.GaussianBlur(.7))
    r = Image.new('RGBA', im.size); r.paste(im, (0, 0), Image.composite(im.split()[3], Image.new('L', im.size, 0), m)); return r
SW, GX, GY = sword(), 486, 306   # GX,GY: 鍔の中心
def runs(a, y, x0, x1):
    r, on = [], None
    for x in range(x0, x1 + 1):
        v = x < x1 and a[x, y] > 60
        if v and on is None: on = x
        if not v and on is not None: r.append((on, x - 1)); on = None
    return r
for n, hs in HANDS.items():
    im = Image.open(f'{src}/map-{n}-foot.webp').convert('RGBA'); p = im.load(); W, H = im.size
    for h, (top, bl, br) in enumerate(hs):
        o = h * W // 2; al = im.split()[3].load()
        # 柄の左右の端：拳より下で、ほかに触れていない行の中央値
        c = sorted(r for y in range(700, 860, 5) for r in runs(al, y, o, o + W // 2)[-1:] if r[1] - r[0] < 34); L, R = c[len(c) // 2]; L -= 3; R += 3
        for y in range(H):
            cut = None
            if y < top: cut = (L, R)
            elif y > min(bl, br): cut = (L, R)
            if not cut: continue
            a, b = cut
            if y < top - 4:   # 穂先と金具は柄より太い
                rr = [r for r in runs(al, y, o, o + W // 2) if r[0] <= (L + R) // 2 <= r[1]]
                if rr and y < top - 130: a, b = max(rr[0][0], L - 24), min(rr[0][1], R + 24)
            elif y > 860: a, b = L - 8, R + 8
            lo = lambda x: bl + (br - bl) * (x - L) / max(1, R - L)
            xs = [x for x in range(a, b + 1) if y < top or y > lo(x)]
            if not xs: continue
            l, r = p[xs[0] - 1, y], p[min(W - 1, xs[-1] + 1), y]
            fill = y > top and y < 640 and l[3] > 200 and r[3] > 200 and h == 0
            for i, x in enumerate(xs):
                t = i / max(1, len(xs) - 1); p[x, y] = tuple(int(l[k] * (1 - t) + r[k] * t) for k in range(4)) if fill else (0, 0, 0, 0)
        if h == 0:   # 柄の向こうに少しだけ見えていた外套は、柄がなくなると浮くので消す
            for y in range(640, 900):
                for x in range(L, W // 2): p[x, y] = (0, 0, 0, 0)
        cx = (L + R) // 2
        # 剣は拳の後ろに置く：拳の行だけ元の絵を上に戻す
        keep = im.copy(); dx, dy = cx - GX + 3, top - GY - 1
        im.paste(SW, (dx, dy), SW); box = (o, top, o + W // 2, H); k = keep.crop(box); im.paste(k, box[:2], k)
        d = ImageDraw.Draw(im); py = max(bl, br) if h == 0 else (bl + br) // 2 + 3; px = cx - 5
        d.ellipse((px - 11, py - 3, px + 11, py + 17), fill=(58, 34, 24, 255)); d.ellipse((px - 7, py + 1, px + 7, py + 13), fill=(206, 150, 58, 255)); d.ellipse((px - 4, py + 2, px + 2, py + 7), fill=(240, 200, 110, 255))
        im.paste(k.crop((0, 0, k.width, (py + 1) - top)), box[:2], k.crop((0, 0, k.width, (py + 1) - top))); p = im.load()
    im.save(f'{out}/map-{n}-foot-sword.png')
