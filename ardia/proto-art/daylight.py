#!/usr/bin/env python3
"""結末の空の移り変わりに使う2枚を、同じ構図の絵から色を変えて作る。
  early.webp    日の出前。capital.webp の赤い空と光の柱を消し、青い薄明かりにする（窓の明かりはまだない）
  morning.webp  朝。dawn.webp の金色を昼の光に寄せ、低い空を青くする（太陽は js/stage.js が描く）
使い方: ardia/ で python3 proto-art/daylight.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

def rd(n): return np.asarray(Image.open(f'art/scenes/{n}.webp').convert('RGB')).astype(np.float32) / 255
def wr(n, a): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'art/scenes/{n}.webp', quality=86, method=6)
def blur(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
lum = lambda a: (a * [.3, .59, .11]).sum(2, keepdims=True)

cap, dawn = rd('capital'), rd('dawn'); H, W, _ = cap.shape; Y, X = np.mgrid[0:H, 0:W].astype(np.float32)

# 空の範囲：上から、家や城の線にぶつかるまで。山の端は線が薄いので、折れ線で決める
RIDGE = [(0, 372), (420, 338), (460, 331), (500, 327), (514, 326), (540, 333), (562, 341), (590, 346), (612, 345), (640, 350), (668, 352), (932, 351), (960, 346), (1000, 342), (1030, 336), (1060, 330), (1080, 326), (1110, 329), (1150, 331), (1190, 325), (1240, 318), (1290, 314), (1600, 372)]
rid = np.interp(np.arange(W), *zip(*RIDGE)); l = lum(dawn)[..., 0]; ink = l < blur(l, 5) - .035; warm = (dawn[..., 0] > dawn[..., 2] + .12) & (l < .62)
ok = Image.fromarray((~(ink | warm | (l < .4)) & (Y < rid)).astype(np.uint8) * 255).filter(ImageFilter.MedianFilter(3)); im = ok.copy()
for s in [(800, 10), (330, 60), (1300, 60), (600, 250), (1000, 250), (300, 20)]:
    s = next((q for q in ((s[0] + i, s[1]) for i in range(40)) if im.getpixel(q) == 255), None)
    if s: ImageDraw.floodfill(im, s, 128)
mk = Image.fromarray((np.array(im) == 128).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(5))
# 城と、右の家の破風と、左の煙突は、線が細くて抜けるので形で決める
CASTLE = [[(800, 238), (783, 275), (777, 280), (777, 287), (780, 289), (780, 372), (821, 372), (821, 288), (824, 285), (823, 279), (817, 276)], [(744, 290), (729, 320), (728, 325), (730, 326), (730, 372), (758, 372), (758, 326), (760, 324), (758, 319)], [(856, 290), (841, 320), (839, 325), (841, 326), (841, 372), (870, 372), (870, 326), (872, 324), (870, 319)],
          [(666, 322), (703, 322), (708, 326), (708, 338), (706, 344), (706, 372), (668, 372), (668, 336), (666, 333)], [(934, 322), (899, 322), (893, 326), (893, 338), (895, 344), (895, 372), (932, 372), (932, 336), (934, 333)], [(700, 345), (757, 345), (757, 341), (842, 341), (842, 345), (900, 345), (900, 372), (700, 372)], [(1312, 227), (1262, 372), (1385, 372), (1385, 330), (1330, 227)],
          [(141, 53), (181, 47), (199, 58), (199, 130), (141, 130)], [(322, 232), (355, 227), (365, 236), (365, 310), (322, 310)]]
for q in CASTLE: ImageDraw.Draw(mk).polygon(q, fill=0)
m = blur(np.asarray(mk) / 255 * (Y < rid + 1), .9)[..., None]
def fine(a, r): return a - (blur(a * m[..., 0], r) / (blur(m[..., 0], r) + .02)) * 1.0  # 空の中だけでならした、細かな濃淡

# --- 日の出前
g = lum(cap); grd = g * np.array([.74, .84, 1.08]) * .92 + cap * np.array([.8, .9, 1.05]) * .12
t = (Y / 372)[..., None]; top, mid, low = np.array([.19, .25, .42]), np.array([.40, .46, .62]), np.array([.80, .70, .66])
sk = np.where(t < .6, top + (mid - top) * t / .6, mid + (low - mid) * np.clip((t - .6) / .4, 0, 1) ** 1.4)
det = fine(l, 26)[..., None]; sk = sk + det * np.array([.55, .5, .55])
early = grd * (1 - m) + sk * m
wr('early', early)

# --- 朝
wb = dawn * np.array([.90, .985, 1.17]); L = lum(wb); wb = L + (wb - L) * .96; wb = np.clip(wb, 0, 1) ** .93
top, low = np.array([.36, .59, .87]), np.array([.80, .90, .97]); sk = top + (low - top) * np.clip(t, 0, 1) ** 1.15
det = fine(l, 30)[..., None]; cl = np.clip(fine(dawn[..., 0], 30)[..., None] * 2.6, 0, .8)
sk = sk + det * .35; sk = sk * (1 - cl) + np.array([.99, .985, .97]) * cl
wr('morning', wb * (1 - m) + sk * m)
import sys
if len(sys.argv) > 1: Image.fromarray((m[..., 0] * 255).astype(np.uint8)).save(sys.argv[1])  # 空の範囲を見る
