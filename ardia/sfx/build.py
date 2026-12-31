"""効果音を組み立てる。 python3 sfx/build.py 素材のフォルダ [名前…]
素材は npm の game-sound-effects 0.2.6 の public/sounds（すべて CC0 1.0）。README.md を参照。
一つの音は、素材を重ねて作る：S(素材, 始まる秒, 大きさ, 速さ, hp=低音を切る, lp=高音を切る, cut=(始め,終わり), fi/fo=出入りのぼかし)"""
import sys, subprocess, os, concurrent.futures as cf
import numpy as np
SR = 44100; OUT = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1].rstrip('/') + '/'
A = dict(o='opengameart/', r='rpg-audio/', i='impact-sounds/', f='freesound/', u='interface-sounds/')
CACHE = {}
def load(n):
    if n not in CACHE:
        p = SRC + A[n[0]] + n[2:] + '.mp3'; b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        CACHE[n] = np.frombuffer(b, '<f4').astype(float)
    return CACHE[n]
def filt(a, hp=0, lp=0, slope=2):
    if not hp and not lp: return a
    F = np.fft.rfft(a, len(a) + 2048); q = np.fft.rfftfreq(len(a) + 2048, 1 / SR); H = np.ones_like(q)
    if hp: H *= 1 / np.sqrt(1 + (hp / np.maximum(q, 1)) ** (2 * slope))
    if lp: H *= 1 / np.sqrt(1 + (q / lp) ** (2 * slope))
    return np.fft.irfft(F * H)[:len(a)]
def S(n, t=0, g=1, v=1, hp=0, lp=0, cut=None, fi=0.002, fo=0.03, rev=0):
    a = load(n)
    if cut: a = a[int(cut[0] * SR):int(cut[1] * SR)]
    if v != 1: a = np.interp(np.arange(0, len(a) - 1, v), np.arange(len(a)), a)
    a = filt(a, hp, lp); a = a / (np.abs(a).max() + 1e-9) * g
    if rev: a = a[::-1]
    a = a.copy(); k = min(len(a), max(1, int(fi * SR))); a[:k] *= np.linspace(0, 1, k); k = min(len(a), max(1, int(fo * SR))); a[-k:] *= np.linspace(1, 0, k); return (t, a)
def mix(l):
    n = max(int(t * SR) + len(a) for t, a in l); o = np.zeros(n)
    for t, a in l: i = int(t * SR); o[i:i + len(a)] += a
    return o
def room(a, w, sec, lp=5000):
    """石造りの広間や野のひびき"""
    n = int(sec * SR); r = np.random.default_rng(7); ir = filt(r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec), 180, lp); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); m = len(a) + n
    return np.concatenate([a, np.zeros(n)]) + w * np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(ir, m), m)
def loud(a):
    """耳の感じ方で重みを付けた、いちばん大きい所の大きさ"""
    N = 4096; p = np.pad(a, (0, N)); fr = np.stack([p[i:i + N] for i in range(0, max(1, len(a)), N // 2)]) * np.hanning(N); q = np.fft.rfftfreq(N, 1 / SR); f2 = q ** 2
    w = 1.2589 * (12194 ** 2 * f2 ** 2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); w = .35 + .65 * w
    e = np.sort(np.sqrt(((np.abs(np.fft.rfft(fr)) * w) ** 2).sum(1) * 2 / N / (N * .375)))[::-1]; return max(e[:max(1, min(4, len(e)))].mean(), .25 * np.abs(a).max())  # ごく短い音は、山の高さで抑える
# ---------- 楽器（短い合図の節に使う。撥ねる弦と、やわらかい角笛） ----------
NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(n): return 440 * 2 ** ((NN[n[0]] + (n[1] == '#') - (n[1] == 'b') + (int(n[-1]) + 1) * 12 - 69) / 12)
def harp(n, t, d, g=1):
    f = hz(n); N = int(SR * (d + 1.1)); x = np.arange(N) / SR; o = np.zeros(N)
    for k in range(1, 15):
        if f * k > 9000: break
        o += np.sin(2 * np.pi * f * k * np.sqrt(1 + .0002 * k * k) * x + k) * np.exp(-x * (1.5 + .75 * k) * (f / 330) ** .4) / k ** 1.25 * abs(np.sin(np.pi * k * .23))
    o *= np.minimum(1, x / .004); o[-2000:] *= np.linspace(1, 0, 2000); return (t, o * g)
def horn(n, t, d, g=1):
    f = hz(n); N = int(SR * (d + .28)); x = np.arange(N) / SR; e = np.minimum(1, x / .07) * np.where(x > d, np.exp(-(x - d) * 14), 1) * (.82 + .18 * np.exp(-x * 5)); ph = 2 * np.pi * np.cumsum(f * (1 + .0028 * np.sin(2 * np.pi * 5.1 * x) * np.minimum(1, x / .5))) / SR; o = np.zeros(N)
    for dt in (.9985, 1.0015):
        for k in range(1, 13):
            if f * k > 7000: break
            o += np.sin(ph * k * dt + k * dt * 9) / k ** (1.05 + .9 * (1 - e)) * np.exp(-((k * f) / 2600) ** 1.4)
    o *= e; o[-900:] *= np.linspace(1, 0, 900); return (t, o * g * .5)
def tune(s, bpm, ins, g=1, up=0):
    t, e, l = 0, 30 / bpm, []
    for x in s.split():
        n, d = x.split(':'); d = float(d) * e
        if n != '-': l += [ins(q, t, d * (.95 if ins is horn else 1), g / len(n.split('+')) ** .5) for q in n.split('+')]
        t += d
    return l
def beat(ts, g=1, v=1, n='o:drum-3'): return [S(n, t, g * k, v, fo=.2) for t, k in ts]
# ---------- 効果音 ----------  名前: (重ね, 大きさ, ひびき(量, 秒))
def table():
    T = {}
    def d(n, l, lv, w=0, sec=.6): T[n] = (l, lv, w, sec)
    # 画面：紙と木の手ざわり。何度も鳴るので小さく
    d('cur', [S('i:impactWood_light_002', 0, 1, 1.7, hp=500, lp=5200)], .018); d('cur2', [S('i:impactWood_light_004', 0, 1, 1.65, hp=500, lp=5200)], .018)
    d('ok', [S('r:bookPlace1', 0, .7, 1.25), S('i:impactWood_light_000', 0, .8, 1.3, lp=6000), S('o:ding-1', .012, .16, 1.0, hp=500, fo=.25)], .05, .12, .4)
    d('no', [S('r:bookClose', 0, .9, .85, lp=3500), S('i:impactWood_medium_001', .02, .5, .75, lp=1800)], .045)
    d('xp', [S('u:tick_001', 0, 1, .9, lp=6000)], .012); d('up', [S('o:ding-1', 0, 1, 1.25, hp=400, fo=.3), S('r:metalClick', 0, .15, 1.2, cut=(.08, .3))], .04, .25, .7)
    d('gold', [S('r:handleCoins', 0, 1), S('r:handleCoins2', .16, .8, 1.06), S('r:handleCoins2', .4, .5, .95)], .07, .1, .5)
    d('door', [S('r:metalLatch', 0, .5), S('r:doorOpen_1', .1, 1, .95)], .1, .3, .9)
    # 足音
    for i in range(4): d('step%d' % (i or ''), [S('i:footstep_grass_00%d' % i, 0, 1, .95 + i * .04, lp=6500, cut=(0, .3), fo=.1), S('r:clothBelt', 0, .12, 1.3, cut=(.1 * i, .1 * i + .2))], .03) if i else d('step', [S('i:footstep_grass_000', 0, 1, .95, lp=6500, cut=(0, .3), fo=.1)], .03)
    for i in range(4): d('stone%s' % (i or ''), [S('i:footstep_concrete_00%d' % i, 0, 1, .92 + i * .03, lp=6000), S('i:impactPlate_light_00%d' % i, 0, .06, 1.2, hp=1500)], .03, .3, .5)
    for i in range(3): d('hoof%s' % (i or ''), [S('i:impactSoft_medium_00%d' % i, 0, 1, 1.0), S('i:impactWood_medium_00%d' % i, 0, .5, .82, lp=1600), S('i:impactSoft_medium_00%d' % (i + 1), .085, .8, 1.1), S('i:impactWood_medium_00%d' % (i + 1), .085, .4, .9, lp=1700)], .045)
    d('fly', [S('o:wing_flap-2', 0, 1, .85, lp=4500)], .045)
    d('steps', [S('i:footstep_grass_00%d' % (j % 5), j * .085 + (j * 7 % 3) * .018, .7 + .3 * (j * 5 % 4) / 3, .85 + (j * 3 % 5) * .05, lp=5000, cut=(0, .35), fo=.1) for j in range(15)] + [S('i:impactPlate_light_00%d' % (j % 5), .05 + j * .21, .12, 1.1, hp=1200) for j in range(6)], .075, .12, .5)
    d('steps1', [S('i:footstep_concrete_00%d' % j, j * .19, 1, .85) for j in range(3)] + [S('r:clothBelt2', .02, .2)], .05, .4, .8)
    gal = [t + b for t in (0, .37, .74, 1.11) for b in (0, .085, .16, .21)]
    d('hooves', [S('i:impactSoft_heavy_00%d' % (j % 5), t, .55 + .09 * (j // 4), 1.5 + (j % 3) * .12) for j, t in enumerate(gal)] + [S('i:impactWood_medium_00%d' % (j % 5), t, .3, .8, lp=1500) for j, t in enumerate(gal)] + [S('o:horse-1', .35, .32, .97, hp=300)], .11, .2, .7)
    # 武器
    for i, (k, w, v) in enumerate([('1', '5', 1.0), ('2', '2', .92), ('1', '2', 1.12)]): d('swing%s' % (i or ''), [S('o:whoosh-' + w, 0, 1, .62 * v, fo=.08), S('r:drawKnife' + k, 0, .32, 1.55 * v, hp=1200, cut=(.06, .42), fi=.03, fo=.1)], .075, .1, .4)
    for i in range(3): d('hit%s' % (i or ''), [S('i:impactPunch_heavy_00%d' % (i + (i > 0)), 0, 1, 1.05), S('i:impactPlate_medium_00%d' % i, 0, .28, 1.05, hp=500, fo=.2), S('r:knifeSlice2', 0, .4, 1.25, hp=900, cut=(0, .16), fo=.08), S('r:chop', -0 + .004, .35, 1.1)], .15, .14, .5)
    d('crit', [S('i:impactPunch_heavy_000', 0, 1, .78), S('i:impactMining_001', 0, .8, .8), S('r:knifeSlice', 0, .5, .9, hp=700, cut=(0, .45)), S('o:clang-1', .01, .42, .8, hp=250, fo=.8, cut=(0, 1.3)), S('o:ground_slam-1', .03, .35, .7, lp=1600)], .21, .4, 1.2)
    for i, (c, p, v) in enumerate([('4', '0', 1), ('4', '2', 1.13)]): d('clang%s' % (i or ''), [S('o:clang-4', 0, .8, v, hp=500), S('i:impactPlate_heavy_00' + p, 0, .8, 1.1 * v), S('o:clang-2', 0, .4, 1.25 * v, hp=600, cut=(0, .6), fo=.45)], .11, .22, .7)
    d('miss', [S('o:whoosh-5', 0, 1, .5, fo=.1), S('r:cloth1', .03, .35, 1.2, hp=300, cut=(0, .35))], .06)
    d('bow', [S('i:impactWood_light_001', 0, .8, .8, lp=3000), S('o:arrow-1', .0, .7, 1.05, cut=(.53, .85), fo=.12), S('o:whoosh-2', .03, .8, 1.15, fo=.05), S('r:drawKnife1', .04, .25, 2, hp=2500, fo=.1)], .085, .1, .4)
    d('die', [S('r:cloth3', 0, .5, .8), S('i:impactSoft_heavy_001', .17, 1, .95), S('i:impactPlate_medium_002', .18, .38, .85), S('i:impactPlate_light_001', .33, .2, .8), S('r:dropLeather', .3, .3, .8)], .12, .3, .9)
    d('skill', [S('r:drawKnife2', 0, .7, 1.05), S('o:chime-4', .06, .55, 1.12, fo=.4, cut=(0, .9))], .07, .35, .9)
    # 術
    d('fire', [S('o:whoosh-1', 0, .8, .8, lp=1800, cut=(0, 1.3), fi=.05, fo=.6), S('o:ground_slam-1', 0, .5, .6, lp=900, fo=.3), S('o:campfire-2', .05, .75, 1, hp=250, cut=(.2, 1.4), fi=.05, fo=.7), S('o:campfire-3', .15, .5, 1.15, hp=700, cut=(.5, 1.5), fo=.6)], .13, .15, .6)
    d('blaze', [S('f:matchstick-1', 0, .35, .7, hp=300, cut=(0, .6), fo=.2), S('o:whoosh-1', .1, .8, .62, lp=1300, cut=(0, 1.6), fi=.25, fo=1), S('o:campfire-2', .15, .9, 1, hp=150, cut=(0, 2.4), fi=.2, fo=1), S('o:campfire-1', .1, .6, .9, cut=(2, 4.3), fi=.3, fo=1)], .11, .15, .8)
    d('thunder', [S('o:electric-1', 0, .4, 1.2, hp=900, cut=(.3, .62), fo=.15), S('o:ground_slam-1', .02, .9, .75), S('i:impactMining_000', .02, .8, .7), S('o:thunder-1', .05, 1, 1.1, cut=(.55, 2.6), fo=1.1)], .17, .25, 1.2)
    d('wind', [S('o:wind-3', 0, 1, 1.5, fo=.3), S('o:whoosh-4', .05, .4, .9, lp=5000, fi=.15, fo=.4), S('o:leaves-1', .15, .3, 1.1, fi=.1)], .1, .1, .6)
    d('light', [S('o:magic-1', 0, .8, 1.15, fo=.5), S('o:chime-3', .05, .6, 1.2, fo=.5)], .08, .4, 1.3)
    d('dark', [S('o:portal-4', 0, .8, .5, lp=1500, fi=.12, fo=.4), S('i:impactSoft_heavy_000', 0, .9, .6), S('o:wind-3', .1, .5, .8, lp=900, fo=.5), S('i:impactBell_heavy_002', .05, .25, .4, lp=900, fo=.5)], .14, .45, 1.6)
    d('heal', [S('o:magic-4', 0, .9, 1, fo=.5), S('o:chime-1', .25, .4, .9, fo=.6)], .075, .4, 1.4)
    d('bad', [S('o:magic-5', 0, .6, .55, lp=1800, cut=(0, .9), fo=.5), S('i:impactBell_heavy_002', 0, .5, .5, lp=1500, fo=.4), S('i:impactSoft_heavy_002', 0, .6, .8)], .085, .4, 1.1)
    d('warp', [S('o:whoosh-1', 0, .5, 1.5, hp=400, rev=1, cut=(0, 1.2), fo=.05), S('o:magic-2', .5, .8, 1.1, fo=.6), S('o:chime-3', .7, .3, 1.5, fo=.5)], .08, .4, 1.3)
    d('dance', [S('f:tambourine-1', 0, .8), S('f:tambourine-2', .22, .5, 1.05), S('f:tambourine-1', .42, .7), S('f:tambourine-4', .55, .5), S('f:tambourine-1', .68, .9), S('o:chime-2', .1, .35, 1.2, fo=.6)], .07, .25, .8)
    # 場面
    d('bell', [S('i:impactBell_heavy_001', t, g, .84, fo=.4) for t, g in [(0, 1), (.42, .8), (.84, .95), (1.26, .8), (1.68, .9)]] + [S('i:impactBell_heavy_000', t, .35, .62, fo=.4) for t in (0, .84, 1.68)], .13, .5, 2)
    d('toll', [S('i:impactBell_heavy_001', t, 1, .42, fo=.8) for t in (0, 1.5)] + [S('i:impactBell_heavy_000', t, .5, .31, fo=.8) for t in (0, 1.5)], .11, .7, 3)
    d('horn', [S('f:trumpet-1', 0, .8, .42, lp=1500, cut=(.05, .5), fi=.05, fo=.12), S('f:trumpet-1', .95, 1, .56, lp=1700, cut=(.05, 1.0), fi=.05, fo=.35), S('f:trumpet-1', .97, .45, .28, lp=900, cut=(.05, .55), fi=.08, fo=.35)], .11, .55, 2)
    d('gate', [S('f:gate-2', 0, .5, .8, cut=(0, 1.1), fo=.3), S('o:chain-3', .1, .4, .8), S('r:creak2', .1, .3, .5, lp=2500), S('r:doorClose_4', .95, 1, .6), S('i:impactPlate_heavy_004', 1.0, .7, .6), S('i:impactSoft_heavy_000', 1.0, .8, .7)], .15, .35, 1.3)
    d('grind', [S('f:gate-2', j * .57, .8, .75 + j * .04, cut=(.9, 1.25), fi=.04, fo=.12) for j in range(3)] + [S('o:chain-3', j * .57, .55, .8 + j * .05, hp=300) for j in range(3)] + [S('o:lever-1', j * .57 + .4, .5, .7) for j in range(3)] + [S('r:creak1', j * .57 + .05, .25, .55, lp=2200, fo=.1) for j in range(3)], .1, .3, 1)
    d('thud', [S('i:impactSoft_heavy_000', 0, 1, .75), S('r:doorClose_4', 0, .8, .7), S('i:impactPlank_medium_002', 0, .6, .7), S('o:ground_slam-1', .01, .4, .7, lp=1200)], .16, .3, 1)
    d('crash', [S('o:ground_slam-1', 0, 1, .6), S('i:impactMining_000', 0, .9, .65), S('i:impactPlank_medium_000', .05, .6, .7), S('i:impactPlank_medium_003', .16, .5, .8), S('i:impactMining_003', .27, .4, .9), S('i:impactWood_heavy_001', .36, .35, .8)], .18, .3, 1.1)
    d('rocks', [S('o:ground_slam-1', 0, .5, .35, lp=700, fi=.1, fo=.5)] + [S('i:impactMining_00%d' % (j % 5), .38 + j * .08 + (j * 7 % 5) * .02, .55 + .4 * (j * 3 % 4) / 3, .55 + (j * 5 % 4) * .1) for j in range(10)] + [S('i:impactSoft_heavy_00%d' % j, .5 + j * .2, .6, .7) for j in range(4)], .16, .25, 1)
    d('rustle', [S('o:leaves-1', 0, 1), S('o:leaves-5', .1, .7, 1.15, fo=.4), S('o:twig_snap-1', .3, .3)], .055)
    d('gust', [S('o:wind-3', 0, 1, .8, fi=.2, fo=.7), S('o:leaves-2', .2, .3, .9, fi=.2, fo=.6), S('o:whoosh-1', .1, .3, .7, lp=1400, cut=(0, 1.4), fi=.4, fo=1)], .1, .1, .8)
    d('rush', [S('o:ocean_wave-4', 0, 1, 1.1, cut=(.1, 2.2), fi=.1, fo=.9), S('o:splash-3', 0, .7, .85, fo=.7), S('o:water_flow-2', .2, .5, .9, cut=(1, 3), fi=.3, fo=1)], .13, .15, .8)
    d('creak', [S('r:creak2', 0, .7, .7, lp=4000), S('i:impactWood_heavy_002', .32, .8, .8), S('r:creak3', .1, .4, .6)], .08, .15, .6)
    d('puff', [S('o:breath-1', 0, 1, .8, hp=250, lp=3200, fi=.03, fo=.2), S('o:hiss-1', .12, .12, .8, lp=4000, cut=(0, .5), fo=.35)], .035, .25, 1)
    d('cheer', [S('o:crowd-1', 0, 1, 1.12, cut=(5, 8.2), fi=.35, fo=1.6), S('o:applause-1', .1, .3, 1, cut=(3, 5.8), fi=.4, fo=1.5)], .085, .2, 1)
    d('wings', [S('o:wing_flap-2', j * .24, 1 - j * .12, .62 + j * .03, lp=3500) for j in range(4)] + [S('o:wind-3', 0, .3, 1.1, fi=.1, fo=.4)], .09, .1, .5)
    d('hum', [S('o:magic-2', 0, .6, .55, lp=4000, fi=.2, fo=.9), S('o:ding-4', 0, .5, .5, fo=.9), S('r:drawKnife2', 0, .3, .6, hp=900)], .075, .6, 2.6)
    d('dawn', [S('o:magic-4', .1, .5, .55, fo=1), S('o:ding-3', 0, .5, .5, fo=1), S('o:chime-3', .9, .35, .6, fo=1)], .075, .6, 2.8)
    # 敵将の名乗りと、とどめ
    d('name', [S('o:drum-5', 0, 1, .62, fo=.4), S('o:drum-3', 0, .7, .6, fo=.3), S('o:drum-5', .3, .8, .7, fo=.5), S('r:drawKnife3', .3, .3, .8, hp=600)], .15, .4, 1.4)
    d('finish', [S('i:impactPunch_heavy_000', 0, 1, .5), S('i:impactMining_001', 0, .8, .5), S('o:clang-3', 0, .5, .55, fo=1.2), S('r:knifeSlice', 0, .5, .55, hp=500), S('o:thunder-1', .15, .3, .7, lp=500, cut=(.55, 1.8), fo=.9)], .22, .55, 2.4)
    d('ash', [S('o:campfire-3', 0, .3, .8, hp=800, cut=(0, 1.2), fi=.2, fo=.7), S('o:wind-3', 0, .8, .8, fi=.4, fo=.8), S('i:impactPlate_medium_001', .06, .35, .6), S('i:impactSoft_heavy_003', .05, .7, .7)], .1, .4, 1.6)
    # 環境音に時々混ざる声
    d('e-owl', [S('f:owl-3', 0, 1, 1, hp=300, fi=.1, fo=.5)], .05, .5, 2); d('e-owl1', [S('f:owl-1', 0, 1, .95, hp=300, fi=.1, fo=.3)], .045, .5, 2)
    d('e-bird', [S('o:bird-2', 0, 1, 1, hp=1300, cut=(.6, 2.7), fi=.1, fo=.3)], .035, .2, 1); d('e-bird1', [S('o:bird-3', 0, 1, 1, hp=1300, fi=.1, fo=.4)], .03, .2, 1); d('e-bird2', [S('o:bird-5', 0, 1, 1, hp=1300, fi=.1, fo=.3)], .028, .2, 1)
    d('e-drip', [S('f:drip-4', 0, 1, 1, hp=500, cut=(1.35, 1.75), fo=.2)], .05, .7, 1.8); d('e-drip1', [S('f:drip-4', 0, 1, .8, hp=400, cut=(2.72, 3.1), fo=.2)], .045, .7, 1.8)
    d('e-gust', [S('o:wind-1', 0, 1, 1, lp=2500, fi=.8, fo=2)], .035); d('e-snap', [S('o:twig_snap-2', 0, .5, .8), S('o:leaves-5', .1, .6, .8, fi=.1, fo=.5)], .025, .3, 1)
    # 節のある合図
    b = 30 / 170
    d('j-win', tune('C4+E4+G4:1 E4+G4:1 G4+C5:1 E4+G4+C5:3 F4+A4:1 G4+B4:1 E4+G4+C5:7', 170, horn, .8) + tune('C5:1 E5:1 G5:1 C6:3 A5:1 B5:1 C6:6', 170, horn, .5) + tune('C3:3 C3:3 F3:1 G3:1 C3:7', 170, horn, .9) + beat([(0, .4), (b, .4), (2 * b, .5), (3 * b, 1), (6 * b, .5), (7 * b, .6), (8 * b, 1)], .9, .8), .11, .3, 1.4)
    d('j-lose', tune('E4+C5:2 D4+B4:2 C4+A4:2 B3+G#4:2 A3+C4+E4:9', 80, horn, .8) + tune('A2:4 E2:4 A2:9', 80, horn, .9), .1, .5, 2.2)
    d('j-level', tune('G4:1 C5:1 E5:1 G5+C5+E5:5', 240, harp) + tune('G5:1 C6:1 E6:1 G6:5', 240, harp, .5) + [S('o:chime-4', .36, .25, 1.1, fo=.5)], .085, .35, 1.4)
    d('j-join', tune('C5:1 F5:1 A5:1 C6:2 A5:1 C6+A5:6', 200, harp) + tune('F3+C4:3 A3+C4+F4:9', 200, horn, .55), .095, .35, 1.6)
    d('j-item', tune('E5:1 G5:1 C6+E5:5', 230, harp) + [S('r:metalLatch', 0, .15)], .075, .35, 1.3)
    d('j-turn', tune('A4:1 E5+A4:4', 260, harp, .8) + beat([(0, .5), (.115, .8)], 1, .95), .07, .3, 1)
    d('j-eturn', beat([(0, .9), (.2, 1), (.62, .6)], 1.2, .62, 'o:drum-5') + tune('C3+G2:2 F#3+C3:5', 170, horn, .6), .1, .35, 1.3)
    return T
# ---------- 環境音 ----------  (長さ, 重ね[(素材, 始め, 量, 速さ, hp, lp)], 大きさ)　頭と終わりがつながる輪にする
LOOPS = {
 'a-fire': (9, [('o:campfire-1', 1, 1, 1, 0, 0)], .035), 'a-wind': (10, [('o:wind-4', 1, 1, .85, 0, 1500), ('o:wind-4', 3, .5, .5, 0, 700)], .022),
 'a-water': (6.5, [('o:water_flow-2', .5, 1, .95, 120, 6000)], .03), 'a-drip': (9, [('o:wind-4', 2, 1, .45, 0, 420), ('f:drip-3', .2, .15, .5, 700, 5000)], .018),
 'a-night': (10, [('o:crickets-2', 1, 1, 1, 1500, 7000), ('o:wind-4', 1, .8, .6, 0, 600)], .014), 'a-crowd': (9, [('o:crowd-1', 1, 1, 1, 150, 5000)], .03),
 'a-field': (10, [('o:wind-4', 1, 1, .7, 0, 900), ('o:forest-4', 1, .8, 1, 900, 7000)], .013), 'a-hall': (10, [('o:wind-4', 3, 1, .4, 0, 350), ('o:campfire-1', 1, .35, .9, 300, 5000)], .013),
}
def ring(L, l):
    n, x = int(L * SR), int(1.4 * SR); o = np.zeros(n)
    for s, t, g, v, hp, lp in l:
        a = S(s, 0, 1, v, hp, lp, cut=(t, t + (L + 1.5) * v), fi=0, fo=0)[1]
        while len(a) < n + x: y = int(.8 * SR); k = np.sqrt(np.linspace(0, 1, y)); a = np.concatenate([a[:-y], a[-y:] * k[::-1] + a[:y] * k, a[y:]])
        a = a[:n + x]; k = np.sqrt(np.linspace(0, 1, x)); q = a[:n].copy(); q[:x] = q[:x] * k + a[n:n + x] * k[::-1]; q = q / np.sqrt((q ** 2).mean()); o += 3.2 * np.tanh(q / 3.2) * g
    return o
def save(n, a, br):
    a = np.tanh(a * 1.02) if np.abs(a).max() > .9 else a; f = os.path.join(OUT, n + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', br, f], input=a.astype('<f4').tobytes(), check=True); return n, len(a) / SR, float(np.abs(a).max()), os.path.getsize(f)
if __name__ == '__main__':
    pick = sys.argv[2:]; J = []
    for n, (l, lv, w, sec) in table().items():
        if pick and n not in pick: continue
        a = mix(l)
        if w: a = room(a, w, sec)
        q = np.abs(a) / np.abs(a).max(); e = len(a) - int(np.argmax(q[::-1] > .004)); a = a[:min(len(a), e + 400)]; a[-400:] *= np.linspace(1, 0, 400); J.append((n, a * lv * 1.2 / loud(a), '80k'))
    for n, (L, l, lv) in LOOPS.items():
        if pick and n not in pick: continue
        o = ring(L, l); o *= lv * 1.2 / (np.sqrt((o ** 2).mean()) + 1e-9); J.append((n, np.concatenate([o, o[:int(.4 * SR)]]), '56k'))
    with cf.ThreadPoolExecutor(4) as ex: R = list(ex.map(lambda j: save(*j), J))
    print('　'.join(f'{n} {d:.1f}秒 {p:.2f}' for n, d, p, _ in R)); print(len(R), '個', sum(r[3] for r in R) // 1024, 'KB')
