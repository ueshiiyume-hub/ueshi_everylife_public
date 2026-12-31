"""腕を切り抜いた跡がのっぺりした一色になっている所を、同じ人の鎧の板・帯・布の柄で埋める。
使い方: python3 ardia/proto-art/mend.py 元の絵のフォルダ 書き出すフォルダ [名前…]
cut.js で切り直した人は、もう一度かける（切り直すと跡も一色に戻るため）。座標は art/rigs/名前.webp の画素。
跡かどうかは、まわりとの色の差がほとんどないことで見分ける。描かれた線には触らない。"""
import sys
import numpy as np
from PIL import Image, ImageFilter


def flat(a, box):
    """box の中の、色の変化がほとんどない所"""
    x0, y0, x1, y1 = box
    g = a[..., :3].astype(float).mean(2)
    r = 2
    p = np.pad(g, r, mode='edge')
    w = np.lib.stride_tricks.sliding_window_view(p, (2 * r + 1, 2 * r + 1))
    m = (w.max((2, 3)) - w.min((2, 3)) < 9) & (a[..., 3] > 200)
    k = np.zeros_like(m)
    k[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    im = Image.fromarray((k * 255).astype('uint8'))
    im = im.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(9))  # 小さな点を除き、縁まで広げる
    q = np.zeros_like(m)
    q[y0:y1, x0:x1] = (np.array(im) > 127)[y0:y1, x0:x1]
    return q & (a[..., 3] > 200)


def mend(a, steps):
    a = a.copy()
    for kind, box, *v in steps:
        m = flat(a, box)
        ys, xs = np.nonzero(m)
        if kind == 'mirror':      # edge から右へ w 画素の柄を、折り返しながら左へ続ける
            e, w = v
            d = (e - xs) % (2 * w)
            sx, sy = e + np.where(d < w, d, 2 * w - 1 - d), ys
        elif kind == 'shift':     # dx, dy ずれた所の柄を写す
            sx, sy = xs + v[0], ys + v[1]
        elif kind == 'tone':      # 一色のまま、色だけ合わせる
            a[ys, xs, :3] = v[0]
            continue
        ok = (sx >= 0) & (sx < a.shape[1]) & (sy >= 0) & (sy < a.shape[0])
        ys, xs, sy, sx = ys[ok], xs[ok], sy[ok], sx[ok]
        ok = (a[sy, sx, 3] > 200) & ~m[sy, sx]
        a[ys[ok], xs[ok], :3] = a[sy[ok], sx[ok], :3]
    return a


STEPS = {
    'bram': [('mirror', (0, 160, 80, 190), 79, 50), ('mirror', (0, 60, 80, 166), 80, 26),
             ('shift', (0, 232, 100, 280), 0, 44), ('shift', (0, 186, 100, 236), 0, 46)],
    'fighter': [('mirror', (30, 60, 100, 122), 100, 26), ('mirror', (30, 118, 100, 154), 88, 22), ('shift', (30, 0, 100, 62), 0, 60),
                ('shift', (30, 153, 104, 184), 0, -76)],
    'armor': [('mirror', (20, 125, 78, 152), 78, 26), ('shift', (20, 148, 112, 214), 0, 66)],
    'thief': [('mirror', (20, 126, 68, 152), 67, 22), ('mirror', (20, 60, 68, 128), 66, 30)],
}
if __name__ == '__main__':
    src, dst, *names = sys.argv[1:]
    for n in names or STEPS:
        a = np.array(Image.open(f'{src}/{n}.webp').convert('RGBA'))
        Image.fromarray(mend(a, STEPS[n])).save(f'{dst}/{n}.webp', quality=88, method=6)
        print(n)
