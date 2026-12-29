'use strict';
/* ============================================================ 顔グラフィック 96x96 */
const _face = {};
function portrait(id, mood) {
  const c = D.chars[id]; if (!c) return null; const f = c.face, k = id + (mood || ''); if (_face[k]) return _face[k];
  const p = new Pix(96, 96), [sk, skd, skl] = SKIN[f.skin], sk2 = sh(skd, -0.22), H = f.hair, HD = sh(H, -0.34), HL = sh(H, 0.28), HE = sh(H, -0.55), T = f.top, TD = sh(T, -0.32), TL_ = sh(T, 0.2), TE = sh(T, -0.58), G = f.trim, GD = sh(G, -0.35), GL = sh(G, 0.35);
  const fem = f.f, kid = f.kid, wide = f.brow && !fem ? 2 : fem ? -1 : 0, chin = kid ? 63 : fem ? 66 : f.out === 'heavy' || f.brow ? 71 : 69, hs = f.hs, X = 48;
  /* 後ろ髪・フード・マント */
  const back = pts => p.sp(pts, HD, HE);
  if (f.out === 'hood') p.sp([[48, 5], [70, 12], [80, 34], [80, 62], [92, 96], [4, 96], [16, 62], [16, 34], [26, 12]], TD, TE);
  if (f.out === 'cape') p.sp([[24, 72], [72, 72], [94, 82], [96, 98], [0, 98], [2, 82]], TD, TE);
  if (hs === 'long') back([[48, 12], [70, 20], [75, 45], [76, 70], [82, 92], [66, 88], [30, 88], [14, 92], [20, 70], [21, 45], [26, 20]]);
  if (hs === 'straight') back([[48, 11], [69, 18], [74, 40], [74, 70], [76, 97], [20, 97], [22, 70], [22, 40], [27, 18]]);
  if (hs === 'bob') back([[48, 12], [70, 20], [75, 42], [74, 62], [66, 68], [30, 68], [22, 62], [21, 42], [26, 20]]);
  if (hs === 'mid') back([[48, 12], [69, 20], [73, 42], [75, 62], [70, 74], [64, 66], [32, 66], [26, 74], [21, 62], [23, 42], [27, 20]]);
  if (hs === 'twin') { back([[24, 22], [12, 28], [6, 48], [8, 70], [2, 86], [16, 80], [20, 62], [24, 44]]); back([[72, 22], [84, 28], [90, 48], [88, 70], [94, 86], [80, 80], [76, 62], [72, 44]]); back([[48, 12], [70, 20], [73, 44], [68, 56], [28, 56], [23, 44], [26, 20]]); }
  if (hs === 'pony') back([[60, 14], [80, 12], [90, 26], [86, 46], [92, 62], [78, 56], [74, 38], [66, 28]]);
  if (hs === 'longpony') { back([[60, 12], [82, 8], [92, 26], [88, 52], [94, 82], [80, 92], [78, 60], [74, 36], [66, 26]]); }
  if (hs === 'braid') { back([[68, 34], [78, 46], [76, 58], [80, 68], [75, 78], [78, 90], [70, 94], [68, 80], [70, 68], [66, 56]]); for (let i = 0; i < 5; i++) p.ln(69, 54 + i * 8, 78, 50 + i * 8, HE); }
  if (hs === 'wild') back([[48, 8], [64, 6], [76, 18], [84, 22], [76, 34], [80, 50], [70, 52], [72, 66], [60, 60], [36, 60], [24, 66], [26, 52], [16, 50], [20, 34], [12, 22], [20, 18], [32, 6]]);
  /* 首・肩 */
  const nw = fem || kid ? 7 : f.brow ? 12 : 10; p.poly([[X - nw, 56], [X + nw, 56], [X + nw + 2, 82], [X - nw - 2, 82]], skd); p.poly([[X - nw, 70], [X + nw - 2, 74], [X + nw - 4, 82], [X - nw - 2, 82]], sk);
  const sw = kid ? 26 : fem ? 30 : f.brow ? 42 : 36, sy = kid ? 80 : 76;
  const torso = [[X - nw - 3, sy - 1], [X - sw * 0.7, sy + 5], [X - sw, sy + 13], [X - sw - 3, 98], [X + sw + 3, 98], [X + sw, sy + 13], [X + sw * 0.7, sy + 5], [X + nw + 3, sy - 1], [X, sy + 10]];
  p.poly(torso, T, TE); p.only([T], () => { p.poly([[X + 8, sy], [X + 50, sy], [X + 50, 98], [X + 16, 98]], TD); p.poly([[X - sw, sy + 14], [X - sw * 0.6, sy + 5], [X - 12, sy + 2], [X - sw * 0.5, sy + 10]], TL_); });
  const plate = (s, big) => { const m = f.trim === '#e2c275' ? '#b4bcc4' : '#a9b0b8', md = sh(m, -0.35), ml = sh(m, 0.45), cx = X + s * (sw - 6), r = big ? 19 : 14; p.sp([[cx - r, sy + 14], [cx - r * 0.7, sy + 2], [cx, sy - (big ? 6 : 2)], [cx + r * 0.7, sy + 2], [cx + r, sy + 14], [cx + r * 0.8, 99], [cx - r * 0.8, 99]], m, OUT); p.only([m], () => { p.sp([[cx + 2, sy - 6], [cx + r, sy + 4], [cx + r + 2, 99], [cx + 4, 99], [cx + 6, sy + 10]], md); p.sp([[cx - r * 0.6, sy + 8], [cx - r * 0.3, sy + 1], [cx, sy], [cx - r * 0.2, sy + 5]], ml); }); p.ln(cx - r + 1, sy + 15, cx + r - 1, sy + 15, G); p.ln(cx - r + 1, sy + 16, cx + r - 1, sy + 16, GD); };
  if (f.out === 'armor' || f.out === 'heavy') { plate(-1, f.out === 'heavy'); plate(1, f.out === 'heavy'); p.poly([[X - 15, sy], [X - 10, sy - 5], [X, sy + 3], [X + 10, sy - 5], [X + 15, sy], [X, sy + 13]], G, GD); }
  if (f.out === 'cape') { p.sp([[8, 84], [22, 75], [40, 78], [48, 88], [56, 78], [74, 75], [88, 84], [84, 92], [48, 97], [12, 92]], TD, TE); p.poly([[X - 12, sy - 1], [X, sy + 12], [X + 12, sy - 1], [X + 17, sy + 3], [X, sy + 20], [X - 17, sy + 3]], G, GD); p.el(X, sy + 15, 4, 4, '#b8443c', '#5e1d28'); p.p(X - 1, sy + 13, '#ffd0c0'); }
  if (f.out === 'cloth') { p.poly([[X - 14, sy - 2], [X, sy + 14], [X + 14, sy - 2], [X + 19, sy + 3], [X, sy + 22], [X - 19, sy + 3]], G, GD); }
  if (f.out === 'robe') { p.poly([[X - 14, sy - 4], [X - 4, sy + 4], [X - 7, 98], [X - 22, 98], [X - 24, sy + 4]], G, GD); p.poly([[X + 14, sy - 4], [X + 4, sy + 4], [X + 7, 98], [X + 22, 98], [X + 24, sy + 4]], sh(G, -0.12), GD); p.r(X - 1, sy + 12, 3, 8, GL); p.r(X - 3, sy + 14, 7, 3, GL); }
  if (f.out === 'leather') { p.poly([[X - 16, sy - 3], [X - 2, sy + 9], [X - 8, 98], [X - 26, 98], [X - 28, sy + 5]], TL_, TE); p.poly([[X + 16, sy - 3], [X + 2, sy + 9], [X + 8, 98], [X + 26, 98], [X + 28, sy + 5]], TD, TE); p.ln(14, 86, 78, 98, '#3a2a24', 3); p.r(46, 90, 5, 5, G); }
  if (f.out === 'fur') { const fc = '#a98a5e'; p.sp([[4, 92], [10, 78], [26, 73], [38, 78], [48, 88], [58, 78], [70, 73], [86, 78], [92, 92], [70, 90], [48, 96], [26, 90]], fc, '#54402a'); for (let i = 0; i < 26; i++) { const x = 8 + i * 3.2, y = 78 + (i * 7 % 11); p.only([fc], () => p.ln(x, y, x + 1, y + 4, i % 2 ? '#7d6240' : '#cdb084')); } }
  if (f.out === 'scarf') { p.sp([[24, 72], [38, 66], [58, 66], [73, 73], [70, 82], [48, 87], [26, 81]], G, GD); p.ln(30, 76, 60, 80, GD); p.ln(40, 71, 68, 75, GL); p.poly([[62, 80], [76, 84], [80, 97], [66, 97]], sh(G, -0.15), GD); }
  if (f.out === 'dance') { p.poly([[X - 24, sy + 3], [X + 24, sy + 3], [X + 30, 98], [X - 30, 98]], sk); p.only([sk], () => p.poly([[X + 8, sy - 2], [X + 40, sy], [X + 40, 98], [X + 18, 98]], skd)); p.poly([[X - 22, 90], [X - 8, 87], [X, 92], [X + 8, 87], [X + 22, 90], [X + 26, 98], [X - 26, 98]], T, TE); for (let i = -4; i < 5; i++) p.r(X + i * 5 - 1, 80 + Math.abs(4 - Math.abs(i)) * 0.9, 3, 3, G); }
  if (f.out === 'kimono') { p.poly([[X + 14, sy - 3], [X + 24, sy + 2], [X - 8, 98], [X - 20, 98]], G, GD); p.poly([[X - 14, sy - 3], [X - 24, sy + 2], [X + 4, 98], [X + 14, 98], [X - 4, sy + 10]], '#e6ddd0', '#8a8078'); p.poly([[X - 18, sy], [X - 30, sy + 5], [X - 6, 98], [X + 4, 98]], T, TE); }
  /* 耳・顔 */
  const w = (kid ? 19 : 20) + wide, eyeY = kid ? 49 : 46;
  for (const s of [-1, 1]) { p.sp([[X + s * (w - 1), 43], [X + s * (w + 4), 42], [X + s * (w + 4), 48], [X + s * (w - 1), 54]], s > 0 ? skd : sk, sk2); }
  const jaw = fem || kid ? 0.62 : f.brow ? 0.86 : 0.74;
  const fc = [[X, 17], [X + w * 0.78, 22], [X + w, 38], [X + w - 1, 50], [X + w * jaw, chin - 8], [X + (fem ? 4 : 7), chin], [X - (fem ? 4 : 7), chin], [X - w * jaw, chin - 8], [X - w + 1, 50], [X - w, 38], [X - w * 0.78, 22]];
  p.sp(fc, sk, sk2);
  p.only([sk], () => { p.sp([[X + w * 0.62, 24], [X + w + 4, 24], [X + w + 4, chin], [X + 6, chin + 3], [X + 11, chin - 9], [X + w * 0.72, 50]], skd); p.el(X - 9, 55, 5, 3, skl); if (fem || kid) { p.el(X - 13, 56, 4, 1.8, mixc(sk, '#e8776a', 0.42)); } });
  if (fem || kid) p.only([skd], () => p.el(X + 14, 56, 4, 1.8, mixc(skd, '#d8605a', 0.4)));
  /* 目 */
  const ex = fem ? 10 : 9.5, ew = fem || kid ? 5 : 4.5, eh = f.old ? 2 : f.evil ? 2.4 : fem || kid ? 4.4 : f.brow ? 2.8 : 3.4, I = f.eye, ID = sh(I, -0.45), closed = mood === 'sad';
  for (const s of [-1, 1]) {
    const cx = X + s * ex, sl = f.evil || f.brow ? s * 1.5 : fem ? -s * 0.6 : 0, a = cx - ew, b = cx + ew, yi = eyeY + (s > 0 ? sl : 0) * 0, L = x => eyeY - eh + (s < 0 ? (x - a) : (b - x)) / (2 * ew) * Math.abs(sl) * (sl * s > 0 ? 1 : -0.7);
    p.sp([[a, yi + 0.5], [cx, L(cx) - 0.6], [b, yi + 0.5], [cx + ew * 0.5, yi + eh], [cx - ew * 0.5, yi + eh]], '#f8f4ee'); p.p(a, yi - 1, '#f8f4ee');
    const iw = fem || kid ? 2.9 : 2.4, ih = eh + 0.4; p.only(['#f8f4ee'], () => { p.el(cx + 0.5, yi, iw, ih, I); p.r(cx - 2, yi - eh, 6, 2, ID); p.el(cx + 0.5, yi + 0.3, 1.2, ih * 0.55, '#1c1420'); p.r(cx - iw + 0.5, yi + eh * 0.5, 2, 1, sh(I, 0.4)); });
    p.r(cx - 1.5, yi - eh * 0.55, 2, fem || kid ? 2 : 1, '#ffffff');
    const lash = f.old ? sk2 : '#2a1a26'; for (let x = a - 0.5; x <= b + 0.5; x++) { const t = (x - cx) / ew, y = L(x) + t * t * (eh * 0.75); p.p(x, y - 0.6, lash); if (fem || f.evil || Math.abs(t) > 0.2) p.p(x, y - 1.6, fem ? lash : Math.abs(t) < 0.7 ? lash : sk2); }
    if (fem) { p.p(s < 0 ? a - 1 : b + 1, eyeY - 1, lash); p.p(s < 0 ? a - 2 : b + 2, eyeY - 2, lash); } p.ln(cx - ew * 0.5, yi + eh + 1, cx + ew * 0.5, yi + eh + 1, skd);
    /* 眉 */
    const by = eyeY - eh - (fem || kid ? 5 : 4), bc = f.old ? mixc(H, '#6a6058', 0.3) : HE, th = f.brow ? 3 : fem || kid ? 1 : 2; const inner = [X + s * (f.brow || f.evil ? 4 : 5), by + (f.evil ? 3.4 : f.brow ? 2 : mood === 'sad' ? -1 : 1.2)], outer = [X + s * (fem ? 15 : 16), by + (f.evil ? -1.2 : 0.8)], midp = [X + s * 11, by - (f.evil ? 0 : 1.2)];
    const bl = spline([inner, midp, outer], true); for (let i = 1; i < bl.length; i++) for (let t = 0; t < th; t++) p.ln(bl[i - 1][0], bl[i - 1][1] + t, bl[i][0], bl[i][1] + t, bc);
    if (f.old) { p.ln(cx - 4, eyeY + 6, cx + 3, eyeY + 7, skd); p.p(X + s * 17, eyeY + 2, sk2); p.p(X + s * 18, eyeY + 4, sk2); }
  }
  /* 鼻・口 */
  p.ln(X + 1, eyeY + 6, X + 2, eyeY + 9, skd); p.r(X, eyeY + 10, 3, 1, sk2); if (!fem && !kid) p.ln(X + 2, eyeY + 2, X + 3, eyeY + 9, skd);
  const my = chin - (fem || kid ? 7.5 : 8.5), mc = fem ? '#b0514e' : sk2; if (f.evil) { p.ln(X - 5, my + 1, X + 3, my + 1, '#5a2a30'); p.ln(X + 4, my, X + 6, my - 1, '#5a2a30'); } else { p.ln(X - (fem ? 3 : 4), my, X + (fem ? 3 : 4), my, mc); p.p(X - (fem ? 4 : 5), my - 1, mc); p.p(X + (fem ? 4 : 5), my - 1, mc); } p.ln(X - 2, my + 3, X + 2, my + 3, skd);
  if (f.old) { p.ln(X - 8, eyeY + 10, X - 10, my, skd); p.ln(X + 9, eyeY + 10, X + 11, my, sk2); }
  if (f.scar) { p.ln(X - 15, eyeY - 8, X - 10, eyeY + 9, mixc(sk, '#a04038', 0.5)); p.ln(X - 14, eyeY - 8, X - 9, eyeY + 9, skl); }
  if (f.stub) p.only([sk, skd], () => { for (let y = chin - 11; y < chin; y++) for (let x = 30; x < 67; x++) if ((x * 3 + y * 5) % 7 === 0 && (Math.abs(x - 48) > 6 || y > my + 2)) p.p(x, y, sk2); });
  if (f.beard) {
    const b1 = H, bd = HD; if (f.beard === 1) p.sp([[X - w + 1, 50], [X - w * 0.8, 56], [X - 9, my - 4], [X, my - 5], [X + 9, my - 4], [X + w * 0.8, 56], [X + w - 1, 50], [X + w * 0.86, chin - 3], [X + 7, chin + 7], [X - 7, chin + 7], [X - w * 0.86, chin - 3]], b1, HE);
    else p.sp([[X - 10, my - 3], [X, my - 5], [X + 10, my - 3], [X + 9, chin - 1], [X + 4, chin + 6], [X - 4, chin + 6], [X - 9, chin - 1]], b1, HE);
    p.only([b1], () => { for (let i = -6; i < 7; i++) p.ln(X + i * 3, my + 3, X + i * 2.4, chin + 6, i % 2 ? bd : HL); p.sp([[X + 8, my - 3], [X + 24, 48], [X + 20, chin + 6], [X + 6, chin + 8]], bd); }); p.ln(X - 4, my, X + 4, my, '#5a3a34'); p.ln(X - 4, my + 1, X + 4, my + 1, sk2);
  }
  if (f.glass) { for (const s of [-1, 1]) { const cx = X + s * 9.5; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; p.p(cx + Math.cos(a) * 7.4 + 0.5, eyeY + Math.sin(a) * 6 + 0.5, '#4a4a58'); } p.ln(cx - 4, eyeY - 3, cx - 2, eyeY - 4, '#ffffff'); } p.ln(X - 2, eyeY - 1, X + 2, eyeY - 1, '#4a4a58'); }
  /* 前髪 */
  const fringe = (tips, o = {}) => { // tips: [x,y] の列。間に切れ込みを入れる
    const top = o.top || 11, sd = o.side || 24, pts = [[X - sd, o.sl || 44], [X - sd - 1, 30], [X - sd * 0.72, top + 6], [X - 6, top], [X + 8, top], [X + sd * 0.74, top + 6], [X + sd + 1, 30], [X + sd, o.sl || 44]]; const lo = [];
    for (let i = tips.length - 1; i >= 0; i--) { lo.push(tips[i]); if (i > 0) lo.push([(tips[i][0] + tips[i - 1][0]) / 2 + (o.nx || 0), o.ny || 28]); }
    const upper = spline(pts, true).concat([pts[pts.length - 1]]); p.poly([...upper, ...lo], H, HE);
    p.only([H], () => { p.sp([[X + 12, top - 2], [X + sd + 4, 18], [X + sd + 4, 56], [X + sd - 6, 56], [X + sd - 6, 34], [X + 10, 24]], HD); p.sp([[X - 18, 23], [X - 6, 17], [X + 8, 17], [X + 13, 21], [X + 4, 21], [X - 8, 22], [X - 17, 28]], HL); });
    p.only([H, HD, HL], () => { for (const t of tips) p.ln(t[0], t[1] - 3, X + (t[0] - X) * 0.45, top + 6, HD); for (let i = 0; i < tips.length - 1; i++) { const m = (tips[i][0] + tips[i + 1][0]) / 2; p.ln(m + (o.nx || 0), (o.ny || 28) - 2, X + (m - X) * 0.6, top + 5, HE); } });
  };
  const B = { short: () => fringe([[25, 52], [32, 40], [41, 41], [50, 37], [59, 41], [66, 39], [71, 52]]), back: () => fringe([[25, 46], [29, 30], [40, 23], [52, 22], [62, 25], [68, 30], [71, 46]], { ny: 25, top: 10 }), pony: () => { fringe([[24, 58], [31, 38], [40, 41], [49, 37], [58, 41], [66, 37], [72, 56]]); p.r(64, 14, 7, 5, G); }, longpony: () => { fringe([[23, 62], [30, 39], [42, 37], [53, 40], [64, 37], [73, 60]]); p.el(68, 15, 5, 4, G, GD); }, wild: () => fringe([[20, 50], [28, 40], [36, 43], [45, 36], [54, 43], [63, 37], [70, 43], [76, 52]], { top: 7, side: 26 }), long: () => fringe([[23, 74], [31, 41], [40, 36], [47, 32], [56, 36], [65, 41], [73, 74]]), spiky: () => { p.poly([[21, 38], [13, 16], [27, 17], [27, 1], [40, 9], [49, -4], [57, 8], [72, 1], [70, 16], [84, 14], [75, 38]], H, HE); fringe([[25, 48], [33, 42], [42, 36], [52, 43], [61, 36], [70, 46]]); }, bob: () => fringe([[22, 64], [30, 40], [38, 39], [46, 40], [55, 39], [64, 40], [74, 64]], { ny: 33 }), mid: () => fringe([[23, 62], [31, 44], [38, 38], [50, 30], [60, 38], [68, 46], [73, 62]], { nx: 2 }), twin: () => { fringe([[24, 60], [31, 40], [40, 42], [48, 38], [56, 42], [65, 40], [72, 60]]); for (const s of [-1, 1]) { p.el(X + s * 25, 24, 5, 5, G, GD); p.p(X + s * 25 - 1, 22, GL); } }, crop: () => fringe([[26, 42], [31, 31], [40, 29], [49, 30], [58, 29], [66, 31], [70, 42]], { ny: 27, top: 13, side: 22 }), straight: () => fringe([[23, 78], [31, 40], [38, 41], [45, 41], [52, 41], [59, 41], [65, 40], [73, 78]], { ny: 36 }), braid: () => fringe([[24, 60], [32, 42], [42, 34], [52, 30], [63, 38], [72, 58]], { nx: 2 }), neat: () => fringe([[25, 48], [31, 34], [44, 28], [55, 33], [65, 38], [71, 48]], { nx: 3, ny: 27 }) };
  if (hs === 'helm') { const m = '#8d8a92'; p.sp([[24, 44], [23, 24], [34, 11], [48, 7], [62, 11], [73, 24], [72, 44], [70, 60], [66, 60], [66, 36], [48, 33], [30, 36], [30, 60], [26, 60]], m, OUT); p.only([m], () => p.sp([[54, 6], [76, 14], [76, 62], [66, 62], [66, 30]], sh(m, -0.32))); p.r(46, 7, 4, 40, sh(m, 0.25)); p.poly([[48, 8], [40, 0], [60, 0], [74, 8], [60, 6]], T, TE); }
  else if (hs === 'bald') { p.only([sk], () => { p.el(40, 22, 7, 3, skl); }); for (const s of [-1, 1]) p.sp([[X + s * 19, 34], [X + s * 24, 36], [X + s * 24, 50], [X + s * 20, 48]], H, HE); }
  else if (B[hs]) B[hs]();
  if (f.band) { p.only([H, HD, HL, HE, sk, skd], () => { p.poly([[22, 32], [48, 27], [74, 32], [74, 36], [48, 31], [22, 36]], f.band); p.poly([[22, 35], [48, 30], [74, 35], [74, 36], [48, 31], [22, 36]], sh(f.band, -0.35)); }); p.poly([[48, 25], [52, 29], [48, 34], [44, 29]], '#4a7fc0', '#1d3a6a'); p.p(47, 28, '#c8e4ff'); }
  if (f.crown) { p.poly([[26, 24], [25, 10], [34, 17], [40, 5], [48, 14], [56, 5], [62, 17], [71, 10], [70, 24], [48, 20]], G, GD); p.el(48, 16, 2, 2, '#b8443c'); }
  if (f.out === 'hood') { p.sp([[48, 3], [70, 10], [80, 32], [79, 62], [70, 80], [69, 56], [70, 36], [60, 20], [48, 16], [36, 20], [26, 36], [27, 56], [26, 80], [17, 62], [16, 32], [26, 10]], T, TE); p.only([T], () => p.sp([[56, 0], [84, 14], [84, 84], [68, 84], [72, 36]], TD)); p.ln(27, 38, 36, 21, G); p.ln(69, 38, 60, 21, G); p.ln(27, 38, 28, 58, G); p.ln(69, 38, 68, 58, G); }
  p.outline(OUT); return _face[k] = p.cv();
}

/* ============================================================ 戦闘スプライト 112x88（右向き） */
const BW = 128, BH = 96, BG = 86; // 地面のy
/* pose: {arm:腕角 wa:武器角 lean dx dy leg cape t, bow:弦の引き, glow} 角度は度、0=右 -90=上 */
const rad = a => a * Math.PI / 180;
function battleSprite(u, ps, wid) {
  const C = colorsOf(u), L = lookOf(u), p = new Pix(BW, BH), M = u.id && D.chars[u.id] ? C.main : C.side, M2 = sh(M, -0.3), ME = sh(M, -0.58), ML = sh(M, 0.22), MT = C.met, MD = sh(MT, -0.34), MTL = sh(MT, 0.4), [sk, skd] = C.skin, H = C.hair, HD = sh(H, -0.32), HE = sh(H, -0.55), HL = sh(H, 0.28), G = C.trim, GD = sh(G, -0.38);
  const w = wid ? D.items[wid] : null, wt = w ? w.t : '', mounted = !!(D.classes[u.cls].hs && u.mt), big = L.big ? 1 : 0, adv = D.classes[u.cls].adv;
  const q = Object.assign({ arm: 40, wa: -60, lean: 0, dx: 0, dy: 0, leg: 0, cape: 0, bow: 0 }, ps); let cx = 52 + q.dx, gy = BG;
  let hip = [cx, gy - 22 + q.dy];
  if (mounted) { drawMount(p, L.mount, u, cx, gy, q, M, G); hip = [cx - 2, gy - (L.mount === 'horse' ? 39 : 42) + q.dy]; }
  const la = rad(q.lean), sx = hip[0] + Math.sin(la) * 19, sy = hip[1] - Math.cos(la) * 19, body = L.ar >= 2 ? MT : M, bodyD = L.ar >= 2 ? MD : M2, bodyE = L.ar >= 2 ? sh(MT, -0.6) : ME;
  const cw = q.cape;
  /* マント */
  if (L.cape || adv) p.sp([[sx - 3, sy + 1], [sx + 3, sy + 3], [hip[0] - 1, hip[1] + 4], [hip[0] - 7 - cw * 0.6, hip[1] + (mounted ? 11 : 17)], [hip[0] - 17 - cw, hip[1] + (mounted ? 9 : 16) - Math.abs(cw) * 0.4], [sx - 11 - cw * 0.5, sy + 14]], M2, ME);
  /* 後ろ髪 */
  const hx1 = sx + Math.sin(la) * 6 + 1.5, hy1 = sy - 10; const hd = (a, b) => [hx1 + a, hy1 + b];
  if (!L.helm && !L.hood) { if (C.hs === 'long' || C.hs === 'straight') p.sp([hd(-2, -8), hd(-9, -3), hd(-11 - cw * 0.4, 9), hd(-10 - cw, C.hs === 'straight' ? 26 : 19), hd(-4 - cw * 0.5, 17), hd(-1, 6)], HD, HE); if (['pony', 'longpony', 'braid'].includes(C.hs)) p.sp([hd(-6, -7), hd(-14, -6), hd(-17 - cw * 0.5, 3), hd(-15 - cw, C.hs === 'pony' ? 11 : 24), hd(-11 - cw * 0.5, 10), hd(-8, -1)], H, HE); if (C.hs === 'twin') p.sp([hd(-6, -4), hd(-12, 0), hd(-13 - cw, 18), hd(-8 - cw * 0.5, 14), hd(-5, 3)], H, HE); if (C.hs === 'bob' || C.hs === 'mid') p.sp([hd(-1, -8), hd(-9, -4), hd(-10, 6), hd(-6, 9), hd(-1, 6)], HD, HE); }
  /* 後ろ腕・盾 */
  const shB = [sx + 3, sy + 4], shF = [sx - 1, sy + 4.5]; const baA = wt === 'bow' ? 0 : wt === 'lance' || (wt === 'axe' && L.big) ? q.arm + 10 : q.bk ?? 60; const bh = [shB[0] + Math.cos(rad(baA)) * 13, shB[1] + Math.sin(rad(baA)) * 13]; const armC = L.bare || L.dance ? sk : L.ar >= 2 ? MT : M, armD = L.bare || L.dance ? skd : L.ar >= 2 ? MD : M2;
  if (wt !== 'bow') { p.limb(...shB, ...bh, 3 + big, 2.4, armD); p.el(bh[0], bh[1], 2.4, 2.4, skd); }
  /* 脚 */
  const legC = L.ar >= 2 ? MD : L.dance ? sk : L.bare ? '#6a5444' : '#54464a', legE = sh(legC, -0.45), boot = L.ar >= 2 ? MT : '#4a332c';
  if (mounted) { p.limb(hip[0] + 1, hip[1] + 2, hip[0] + 7, hip[1] + 10, 4.2, 3, legC, legE); p.limb(hip[0] + 7, hip[1] + 10, hip[0] + 5, hip[1] + 20, 3, 2.4, boot, sh(boot, -0.5)); p.r(hip[0] + 4, hip[1] + 21, 7, 3, sh(boot, -0.3)); }
  else {
    const s = q.leg, f = [hip[0] + 7 + s, gy], b = [hip[0] - 7 - s * 0.7, gy];
    for (const [ft, c1, o] of [[b, sh(legC, -0.2), -2], [f, legC, 2]]) { const kn = [(hip[0] + o + ft[0]) / 2 + 3, (hip[1] + ft[1]) / 2 + 1]; p.limb(hip[0] + o, hip[1], kn[0], kn[1], 4.2 + big * 0.6, 3.2, c1, sh(c1, -0.45)); p.limb(kn[0], kn[1], ft[0], ft[1] - 3, 3.1 + big * 0.3, 2.5, boot, sh(boot, -0.45)); p.poly([[ft[0] - 3, ft[1] - 4], [ft[0] + 2, ft[1] - 4], [ft[0] + 7, ft[1] - 1], [ft[0] + 7, ft[1] + 1], [ft[0] - 3, ft[1] + 1]], boot, sh(boot, -0.5)); }
    if (L.robe) { p.sp([[hip[0] - 6, hip[1] - 4], [hip[0] + 6, hip[1] - 4], [hip[0] + 10 + s, gy - 5], [hip[0] + 11 + s, gy], [hip[0] - 11 - s * 0.7 - cw * 0.4, gy], [hip[0] - 9, gy - 8]], M, ME); p.only([M], () => { p.poly([[hip[0] - 14, hip[1]], [hip[0] - 3, hip[1]], [hip[0] - 4, gy], [hip[0] - 16, gy]], M2); p.r(hip[0] + 2, hip[1], 1, 22, M2); }); p.only([M, M2], () => p.r(hip[0] - 20, gy - 4, 44, 2, G)); }
    else if (L.long || L.dance) p.sp([[hip[0] - 6, hip[1] - 4], [hip[0] + 6, hip[1] - 4], [hip[0] + 9 + s, hip[1] + 13], [hip[0], hip[1] + 11], [hip[0] - 10 - cw * 0.5, hip[1] + 14]], M, ME);
    else if (L.ar) p.poly([[hip[0] - 6, hip[1] - 3], [hip[0] + 6, hip[1] - 3], [hip[0] + 8, hip[1] + 7], [hip[0] - 8, hip[1] + 7]], L.ar >= 2 ? MD : M, bodyE);
  }
  /* 胴 */
  const bw = 7 + big * 2 - (L.slim ? 1.5 : 0), tor = [[sx - bw, sy + 2], [sx + bw - 1, sy + 1], [sx + bw + 1 + big, sy + 9], [hip[0] + 6, hip[1] - 2], [hip[0] - 6, hip[1] - 2], [sx - bw - 0.5, sy + 9]], tc = L.bare ? sk : body;
  p.sp(tor, tc, L.bare ? sh(sk, -0.5) : bodyE); p.only([tc], () => { p.poly([[sx - bw - 3, sy], [sx - 2, sy], [hip[0] - 2, hip[1]], [hip[0] - 9, hip[1]]], L.bare ? skd : bodyD); if (!L.bare) p.r(sx + 1, sy + 3, 4, 3, sh(body, 0.32)); });
  if (L.bare) { p.poly([[sx - bw, sy + 1], [sx - 2, sy + 1], [hip[0] + 1, hip[1] - 2], [hip[0] - 7, hip[1] - 2]], L.fur ? '#7f6040' : M, ME); if (L.fur) for (let i = 0; i < 6; i++) p.p(sx - bw + 2 + i, sy + 3 + i * 2, '#b0946a'); } if (L.ar === 1) { p.sp([[sx - 4, sy + 3], [sx + 6, sy + 2], [sx + 6, sy + 10], [sx + 1, sy + 13], [sx - 4, sy + 10]], MT, MD); p.r(sx + 2, sy + 4, 2, 3, MTL); } if (L.ar >= 2) p.r(sx + 2, sy + 4, 2, 7, MTL);
  if (L.dance) p.only([tc], () => p.r(hip[0] - 8, hip[1] - 8, 17, 4, sk)); p.r(hip[0] - 6, hip[1] - 4, 13, 2, L.ar >= 2 || L.robe || L.long ? G : '#5a3c2a'); if (L.scarf) { p.sp([[sx - 7, sy - 1], [sx + 6, sy - 2], [sx + 7, sy + 4], [sx - 6, sy + 5]], G, GD); p.sp([[sx - 5, sy], [sx - 14 - cw, sy + 1 - cw * 0.3], [sx - 19 - cw * 1.4, sy + 7], [sx - 12 - cw, sy + 8], [sx - 4, sy + 5]], G, GD); }
  /* 頭 */
  p.limb(sx + 0.5, sy + 1, hx1 - 0.5, hy1 + 4, 2.6, 2.6, skd); const hr = 8.2;
  if (L.hood) { p.sp([hd(1, -11), hd(9, -6), hd(9, 5), hd(4, 9), hd(-8, 9), hd(-11, 2), hd(-8, -8)], M, ME); p.only([M], () => p.sp([hd(-4, -12), hd(-1, 0), hd(-3, 12), hd(-14, 12), hd(-14, -8)], M2)); p.el(hx1 + 5, hy1 + 0.5, 4.4, 5.6, u.id ? sk : '#241826'); if (u.id) p.r(hx1 + 5, hy1 - 5, 4, 3, H); p.r(hx1 + 6, hy1 - 0.5, 2, 2, u.id ? '#8a1c30' : '#f0d060'); }
  else {
    p.sp([hd(0, -8), hd(6.5, -5), hd(7.8, 0), hd(7, 4), hd(4.5, 7.6), hd(-1, 7), hd(-6.5, 3), hd(-7, -3)], sk, sh(sk, -0.42)); p.only([sk], () => p.poly([hd(-9, 3), hd(1, 4), hd(4, 9), hd(-9, 9)], skd)); p.p(hx1 + 8.4, hy1 + 2, sk);
    p.r(hx1 + 4, hy1 - 0.5, 2, 3, '#241826'); p.p(hx1 + 5, hy1 - 0.5, '#ffffff'); p.r(hx1 + 3, hy1 - 2.5, 4, 1, C.hs === 'bald' ? '#3a2a24' : HE); p.p(hx1 + 5.5, hy1 + 5, skd); p.p(hx1 + 6.5, hy1 + 5, skd);
    if (C.beard || L.fur) p.sp([hd(-3, 4), hd(3, 3), hd(8, 4), hd(6.5, 10), hd(1, 10)], H, HE);
    if (L.helm) { const hc = L.helm === 2 ? MT : mixc(MT, M, 0.3); p.sp([hd(1, -11), hd(8, -6), hd(9, -2), hd(2, -1.5), hd(1, 6), hd(-6, 8), hd(-9.5, 0), hd(-7, -8)], hc, sh(hc, -0.6)); p.only([hc], () => p.sp([hd(-3, -12), hd(-3, 0), hd(-5, 10), hd(-13, 6), hd(-12, -8)], sh(hc, -0.28))); p.r(hx1 + 1, hy1 - 8, 4, 2, sh(hc, 0.4)); if (L.helm === 2) p.sp([hd(2, -2), hd(9.5, -1), hd(9, 5), hd(4, 8), hd(1, 6)], sh(hc, -0.12), sh(hc, -0.6)), p.r(hx1 + 4, hy1, 5, 1.5, '#1c1420'); p.sp([hd(0, -10), hd(-3, -15), hd(-12 - cw * 0.5, -13), hd(-15 - cw, -5), hd(-9, -8)], C.side, sh(C.side, -0.5)); }
    else if (C.hs !== 'bald') {
      if (C.hs === 'spiky' || C.hs === 'wild') p.poly([hd(-9, 1), hd(-14, -7), hd(-8, -8), hd(-8, -14), hd(-3, -10), hd(1, -16), hd(4, -10), hd(10, -13), hd(8, -4)], H, HE);
      p.sp([hd(0, -11.5), hd(7, -8), hd(9, -3), hd(6, -3.5), hd(3, -4), hd(1, 0), hd(-1, -2), hd(-3, 5), hd(-7, 6), hd(-9.5, 0), hd(-8, -8)], H, HE); p.only([H], () => { p.sp([hd(-4, -13), hd(-4, 0), hd(-5, 9), hd(-13, 6), hd(-12, -8)], HD); p.sp([hd(-3, -8), hd(2, -10), hd(6, -7), hd(1, -8)], HL); });
      if (L.band || u.id === 'yuris') p.only([H, HD, HL, sk, HE], () => p.poly([hd(-10, -4), hd(9, -5), hd(9, -3), hd(-10, -2)], u.id === 'yuris' ? '#e2c275' : M)); if (L.robe && wt === 'staff') p.only([H, HD, HL, HE], () => p.poly([hd(-10, -7), hd(8, -8), hd(8, -6), hd(-10, -5)], G));
    } else p.sp([hd(-6, -2), hd(-3, 0), hd(-4, 6), hd(-8, 5)], H, HE);
  }
  /* 肩当て */
  const pad = (x, y, r) => { p.sp([[x - r, y + r * 0.7], [x - r * 0.8, y - r * 0.6], [x, y - r], [x + r * 0.9, y - r * 0.5], [x + r, y + r * 0.7]], MT, sh(MT, -0.6)); p.r(x - 1, y - r * 0.6, 3, 1, MTL); if (L.ar === 3) p.ln(x - r + 1, y + r * 0.6, x + r - 1, y + r * 0.6, G); };
  /* 前腕と武器 */
  const aa = rad(q.arm), al = 14, hnd = [shF[0] + Math.cos(aa) * al, shF[1] + Math.sin(aa) * al]; const elb = [shF[0] + Math.cos(aa + 0.35) * al * 0.52, shF[1] + Math.sin(aa + 0.35) * al * 0.52];
  const weapon = () => {
    const a = rad(q.wa), dx = Math.cos(a), dy = Math.sin(a), at = (l, s = 0) => [hnd[0] + dx * l - dy * s, hnd[1] + dy * l + dx * s], hi = w && w.r >= 3 || w && w.prf, bl = hi ? '#eef4fa' : wid && wid.startsWith('kill') ? '#d8c8d8' : wid && (wid.startsWith('steel') || wid === 'hammer') ? '#b4bec8' : '#d4d8dc', bd = sh(bl, -0.42), wood = '#80583a';
    if (wt === 'sword') { const ln = wid === 'slimsword' || wid === 'rapier' ? 25 : 27, wd = wid === 'slimsword' || wid === 'rapier' ? 1.3 : wid === 'steelsword' || wid === 'regalia' ? 2.6 : 2; p.poly([at(2, -wd), at(ln - 4, -wd), at(ln, 0), at(ln - 4, wd), at(2, wd)], bl, bd); p.ln(...at(3), ...at(ln - 4), wid === 'regalia' ? '#ffd070' : wid === 'boltsword' ? '#f0e060' : '#ffffff'); p.ln(...at(1.5, -4.5), ...at(1.5, 4.5), hi ? '#e8c050' : G, 2); p.ln(...at(-4), ...at(1), '#5a3a2a', 2); }
    else if (wt === 'lance') { const f = 34, b = -20; p.ln(...at(b), ...at(f - 7), wood, 2); p.ln(...at(b, -1), ...at(f - 7, -1), sh(wood, 0.3)); const wd = wid === 'dragonlance' ? 4.4 : 3; p.poly([at(f - 9, -1), at(f - 6, -wd), at(f + 3, 0), at(f - 6, wd), at(f - 9, 1)], bl, bd); p.ln(...at(f - 9, -3), ...at(f - 9, 3), hi ? '#e8c050' : G, 2); }
    else if (wt === 'axe') { p.ln(...at(-9), ...at(21), wood, 2); const s = 1; if (wid === 'hammer') p.poly([at(15, -5), at(22, -5), at(22, 7), at(15, 7)], bl, bd); else { p.sp([at(12, 1), at(9, 8), at(14, 11), at(21, 10), at(24, 6), at(20, 1)].map(v => v), bl, bd); p.sp([at(14, 0), at(13, -4), at(20, -5), at(20, 0)], bd); p.ln(...at(11, 9), ...at(22, 9), '#ffffff'); } }
    else if (wt === 'staff') { p.ln(...at(-16), ...at(17), '#b08a50', 2); const o = at(20); p.el(o[0], o[1], 4.6, 4.6, G, GD); p.el(o[0], o[1], 2.4, 2.4, w.foe ? '#c070d0' : '#7fe0d0'); p.p(o[0] - 1, o[1] - 1, '#ffffff'); }
    else if (D.MAGIC[wt]) { const mc = wt === 'fire' ? '#a8402e' : wt === 'light' ? '#d8bc6a' : '#53397f'; p.poly([[hnd[0] - 5, hnd[1] - 5], [hnd[0] + 6, hnd[1] - 7], [hnd[0] + 7, hnd[1] + 1], [hnd[0] - 4, hnd[1] + 3]], mc, sh(mc, -0.5)); p.poly([[hnd[0] - 3, hnd[1] - 4], [hnd[0] + 5, hnd[1] - 6], [hnd[0] + 6, hnd[1] - 1], [hnd[0] - 2, hnd[1] + 1]], '#f0e6cc'); }
  };
  if (wt === 'bow') {
    const bhd = [shB[0] + Math.cos(rad(q.arm)) * 16, shB[1] + Math.sin(rad(q.arm)) * 16]; p.limb(...shB, ...bhd, 3, 2.4, armD, sh(armD, -0.45)); const a = rad(q.arm), R2 = (l, s) => [bhd[0] + Math.cos(a) * l - Math.sin(a) * s, bhd[1] + Math.sin(a) * l + Math.cos(a) * s];
    const pl = q.bow * 13, arc = spline([R2(-4 - q.bow * 2, -17), R2(1, -11), R2(3, 0), R2(1, 11), R2(-4 - q.bow * 2, 17)], true); for (let i = 1; i < arc.length; i++) p.ln(...arc[i - 1], ...arc[i], w && w.r >= 3 ? '#d8c890' : '#8a5c38', 2); const nk = R2(-4 - pl, 0); p.ln(...R2(-4 - q.bow * 2, -17), ...nk, '#e8e4d8'); p.ln(...R2(-4 - q.bow * 2, 17), ...nk, '#e8e4d8');
    if (q.bow > 0.05) { p.ln(...nk, ...R2(12, 0), '#d8c8a0'); p.poly([R2(11, -2), R2(16, 0), R2(11, 2)], '#e0e4e8'); } const h2 = q.bow > 0.05 ? nk : [shF[0] + 5, shF[1] + 10], el2 = [(shF[0] + h2[0]) / 2 - 4, (shF[1] + h2[1]) / 2 + 3]; p.limb(...shF, ...el2, 3.2, 2.8, armC, sh(armC, -0.5)); p.limb(...el2, ...h2, 2.8, 2.2, armC, sh(armC, -0.5)); p.el(h2[0], h2[1], 2.4, 2.4, sk, skd); p.el(bhd[0], bhd[1], 2.4, 2.4, sk, skd);
  } else {
    if (wt !== 'sword' || q.behind) weapon(); p.limb(...shF, ...elb, 3.4 + big * 0.8, 3 + big * 0.5, armC, sh(armC, -0.5)); p.limb(...elb, ...hnd, 3 + big * 0.5, 2.4, L.ar === 1 ? MT : armC, sh(armC, -0.5)); if (wt === 'sword' && !q.behind) weapon(); p.el(hnd[0], hnd[1], 2.7, 2.7, sk, skd);
    if (L.shield && !mounted && wt !== 'bow') { const s = L.shield === 2 ? 1.35 : 1, x = bh[0] + 2, y = bh[1] - 1; p.sp([[x - 6 * s, y - 8 * s], [x + 6 * s, y - 8 * s], [x + 6 * s, y + 3 * s], [x, y + 10 * s], [x - 6 * s, y + 3 * s]], C.side, G); p.r(x - 1, y - 6 * s, 2, 12 * s, G); p.r(x - 4 * s, y - 2, 8 * s, 2, G); }
  }
  if (L.ar >= 2) pad(shF[0], shF[1] - 1, L.ar === 3 ? 7 : 5.4); else if (L.ar === 1) pad(shF[0], shF[1] - 1, 4.4);
  p.outline(OUT); return p.cv();
}
function drawMount(p, kind, u, cx, gy, q, M, G) {
  const s = q.leg * 0.7, wv = Math.sin((q.t || 0) * 6) * 1; const c = kind === 'horse' ? (u.id === 'gareth' ? '#dcd6c8' : u.id === 'ragnar' ? '#3f3638' : u.id === 'rent' ? '#a06c40' : '#6e4a34') : kind === 'griffon' ? '#c49e6a' : (u.side === 'e' ? '#7a4456' : '#4a7a72'), d = sh(c, -0.32), e = sh(c, -0.6), l = sh(c, 0.24), mane = kind === 'horse' ? (u.id === 'gareth' ? '#9a948a' : sh(c, -0.55)) : '#efe8d8';
  const fl = kind === 'horse' ? 0 : -6 + wv * 1.5, by = gy - 25 + fl + q.dy * 0.6;
  const leg = (x, y, k, f, col) => { p.limb(x, y, k[0], k[1], 5, 3, col, e); p.limb(k[0], k[1], f[0], f[1], 3, 2, col, e); if (kind === 'horse') p.r(f[0] - 3, f[1], 7, 3, '#2e2428'); else for (const o of [-3, 0, 3]) p.ln(f[0], f[1], f[0] + o + 1, f[1] + 3, '#e0b050', 1); };
  const wing = (x, y, col, fz) => { const a = (kind === 'wyvern' ? -1 : -1) * (24 + Math.sin((q.t || 0) * 7) * 13) + fz; if (kind === 'griffon') { p.sp([[x + 6, y + 3], [x + 2, y + a * 0.6], [x - 8, y + a - 6], [x - 24, y + a - 8], [x - 38, y + a], [x - 30, y + a * 0.5 + 4], [x - 24, y + a * 0.3 + 8], [x - 12, y + 9]], col, sh(col, -0.42)); for (let i = 0; i < 6; i++) p.ln(x - 2 - i * 3, y + 4, x - 10 - i * 5, y + a * 0.86 + i * 1.2, sh(col, -0.2)); } else { const tip = [x - 36, y + a + 2]; p.poly([[x + 4, y + 2], [x - 6, y + a - 7], tip, [x - 31, y + a * 0.4 + 6], [x - 24, y + a * 0.5 + 4], [x - 20, y + 5], [x - 13, y + a * 0.2 + 3], [x - 9, y + 8]], col, sh(col, -0.45)); for (const t of [[x - 31, y + a * 0.4 + 6], [x - 20, y + 5], tip]) p.ln(x - 6, y + a - 7, t[0], t[1], sh(col, -0.5)); p.ln(x + 4, y + 2, x - 6, y + a - 7, sh(col, -0.35), 2); } };
  if (kind !== 'horse') wing(cx + 4, by - 10, kind === 'griffon' ? '#c9c0ac' : d, 4);
  /* 尾 */
  if (kind === 'horse') p.sp([[cx - 19, by - 6], [cx - 27, by - 3 - q.cape * 0.4], [cx - 31 - q.cape, by + 14], [cx - 26 - q.cape * 0.5, by + 12], [cx - 21, by + 2]], mane, sh(mane, -0.4)); else { p.limb(cx - 18, by, cx - 36, by + 5 + wv * 2, 3.4, 1.4, c, e); if (kind === 'wyvern') p.poly([[cx - 35, by + 1 + wv * 2], [cx - 45, by + 5 + wv * 2], [cx - 36, by + 10 + wv * 2]], c, e); else p.el(cx - 38, by + 6 + wv * 2, 4, 3, d, e); }
  const g = kind === 'horse' ? gy - 2 : by + 16;
  leg(cx - 13, by + 3, [cx - 17 - s, by + 13], [cx - 14 - s * 1.6, g], d); leg(cx + 12, by + 3, [cx + 15 + s, by + 12], [cx + 13 + s * 1.8, g - (s > 4 ? 6 : 0)], d);
  p.sp([[cx - 21, by - 4], [cx - 14, by - 9], [cx, by - 8], [cx + 12, by - 10], [cx + 20, by - 4], [cx + 18, by + 6], [cx + 4, by + 8], [cx - 10, by + 7], [cx - 20, by + 5]], c, e); p.only([c], () => { p.sp([[cx - 24, by + 2], [cx, by + 4], [cx + 22, by + 1], [cx + 22, by + 14], [cx - 24, by + 14]], d); p.r(cx - 15, by - 7, 26, 2, l); });
  leg(cx - 10, by + 3, [cx - 12 + s * 0.6, by + 13], [cx - 9 + s, g], c); leg(cx + 15, by + 2, [cx + 20 - s * 0.4, by + 12], [cx + 17 - s, g], c);
  /* 首と頭 */
  const nx = cx + 26, ny = by - 24 + q.dy * 0.3; p.sp([[cx + 9, by - 8], [cx + 16, by - 18], [nx - 5, ny - 3], [nx + 4, ny], [cx + 25, by - 9], [cx + 20, by + 2]], c, e); p.only([c], () => p.sp([[cx + 18, by + 3], [cx + 23, by - 10], [nx + 3, ny + 4], [nx + 10, ny + 8], [cx + 28, by + 6]], d));
  if (kind === 'horse') { p.sp([[nx - 7, ny - 4], [nx, ny - 7], [nx + 6, ny - 2], [nx + 14, ny + 7], [nx + 13, ny + 11], [nx + 8, ny + 11], [nx, ny + 6]], c, e); p.poly([[nx - 3, ny - 5], [nx - 1, ny - 12], [nx + 3, ny - 5]], c, e); p.r(nx + 3, ny - 1, 2, 2, '#1c1420'); p.p(nx + 12, ny + 8, e); p.sp([[nx - 2, ny - 7], [nx - 8, ny - 5], [cx + 11, by - 16], [cx + 8, by - 8], [cx + 14, by - 11], [nx - 4, ny + 3]], mane, sh(mane, -0.4)); p.ln(nx - 2, ny + 5, nx + 5, ny - 4, G); p.ln(nx + 5, ny + 10, nx + 9, ny + 4, G); p.ln(nx + 5, ny + 9, cx + 4, by - 12, '#5a3a2a'); }
  else if (kind === 'griffon') { p.sp([[nx - 8, ny - 3], [nx - 2, ny - 9], [nx + 6, ny - 7], [nx + 9, ny], [nx + 4, ny + 7], [nx - 6, ny + 8]], '#f2ecdc', '#8a7c68'); p.sp([[nx + 6, ny - 5], [nx + 13, ny - 2], [nx + 14, ny + 6], [nx + 10, ny + 3], [nx + 5, ny + 4]], '#e2a83c', '#7a5218'); p.r(nx + 3, ny - 3, 2, 2, '#1c1420'); p.sp([[cx + 10, by - 8], [cx + 15, by - 18], [nx - 6, ny + 2], [nx + 4, ny + 6], [cx + 24, by - 10], [cx + 20, by - 3]], '#f2ecdc', '#8a7c68'); }
  else { p.sp([[nx - 7, ny - 2], [nx, ny - 7], [nx + 8, ny - 3], [nx + 19, ny + 2], [nx + 18, ny + 6], [nx + 6, ny + 7], [nx - 3, ny + 7]], c, e); p.ln(nx - 1, ny - 5, nx - 13, ny - 12, '#d8cba0', 2); p.ln(nx + 2, ny - 6, nx - 7, ny - 15, '#d8cba0', 2); p.r(nx + 5, ny - 2, 3, 2, '#f0c040'); p.p(nx + 7, ny - 1, '#1c1420'); p.ln(nx + 8, ny + 5, nx + 17, ny + 4, '#f0ece0'); for (let i = 0; i < 4; i++) p.poly([[cx + 10 + i * 4, by - 12 - i * 3], [cx + 9 + i * 4, by - 18 - i * 3], [cx + 14 + i * 4, by - 15 - i * 3]], '#d8cba0', e); }
  /* 鞍 */
  p.sp([[cx - 12, by - 10], [cx + 7, by - 11], [cx + 9, by + 5], [cx - 13, by + 6]], M, sh(M, -0.55)); p.only([M], () => p.r(cx - 14, by + 2, 26, 2, G)); p.r(cx - 9, by - 12, 14, 4, '#6a4430');
  if (kind !== 'horse') wing(cx - 2, by - 8, kind === 'griffon' ? '#f4eee0' : l, 0);
}

/* ============================================================ 背景画 320x180 */
function scene(kind) {
  if (kind === 'camp') kind = 'dusk'; // 野営地の絵は art/ だけにある
  if (scene.c[kind]) return scene.c[kind]; const W = 320, Hh = 180, c = mk(W, Hh), g = c.getContext('2d');
  const sky = st => { const n = 22; for (let i = 0; i < n; i++) { const t = i / (n - 1); let k = 0; while (k < st.length - 2 && t > st[k + 1][0]) k++; const [a, ca] = st[k], [b, cb] = st[k + 1]; g.fillStyle = mixc(ca, cb, Math.max(0, Math.min(1, (t - a) / (b - a)))); g.fillRect(0, Math.floor(i * Hh / n), W, Math.ceil(Hh / n) + 1); } };
  const ridge = (y, amp, sc, col, seed) => { g.fillStyle = col; for (let x = 0; x < W; x++) { const h = y - vnoise(x + seed * 97, seed * 31, sc) * amp - vnoise(x + seed * 53, seed, sc / 3) * amp * 0.3; g.fillRect(x, h, 1, Hh - h); } };
  const cloud = (x, y, w, col) => { g.fillStyle = col; for (let i = 0; i < 7; i++) { const cx = x + (i - 3) * w / 7, r = w / 9 * (1 - Math.abs(i - 3) / 5) + 1; g.fillRect(cx - r * 1.6 | 0, y - r * 0.4 | 0, r * 3.2 | 0, r * 0.7 | 0); } };
  const castle = (x, y, s, col, lit) => { g.fillStyle = col; const R = (a, b, w, h) => g.fillRect(x + a * s | 0, y - b * s | 0, Math.ceil(w * s), Math.ceil(h * s)); R(-40, 18, 80, 18); for (const [a, h, w] of [[-40, 30, 10], [30, 30, 10], [-22, 42, 11], [11, 42, 11], [-7, 62, 14]]) { R(a, h, w, h); for (let i = 0; i < w; i += 4) R(a + i, h + 3, 2.4, 3); if (h > 40) { g.beginPath(); g.moveTo(x + (a - 1) * s, y - h * s); g.lineTo(x + (a + w / 2) * s, y - (h + 20) * s); g.lineTo(x + (a + w + 1) * s, y - h * s); g.fill(); } } if (lit) { g.fillStyle = lit; for (const [a, b] of [[-3, 50], [2, 50], [-18, 34], [15, 34], [-36, 22], [34, 22], [-1, 38]]) g.fillRect(x + a * s | 0, y - b * s | 0, 2, 3); } };
  const trees = (y, col, n, seed, hh) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, h = hh * (0.7 + hash(i, seed, 2) * 0.6); for (let j = 0; j < h; j++) { const w = (j / h) * h * 0.42 * (0.75 + 0.25 * ((j % 7) / 7)); g.fillRect(x - w | 0, y - h + j | 0, w * 2 + 1 | 0, 1); } } };
  const dusk = [[0, '#3b2a52'], [0.35, '#8a4260'], [0.6, '#d8704e'], [0.8, '#f2b066'], [1, '#f8d79a']];
  if (kind === 'title' || kind === 'dusk') {
    sky(dusk); g.fillStyle = '#fbe6b0'; for (let r = 0; r < 15; r++) { const w = Math.sqrt(225 - r * r) | 0; g.fillRect(222 - w, 124 - r, w * 2, 1); }
    for (const [x, y, w, a] of [[60, 34, 90, '#a04e64'], [250, 48, 110, '#b85c60'], [140, 62, 120, '#d07a5c'], [30, 78, 80, '#e09a68'], [290, 88, 70, '#f0b878']]) cloud(x, y, w, a);
    ridge(128, 26, 60, '#9a5468', 1); castle(222, 126, 0.85, '#6b3a58', '#ffe0a0'); ridge(140, 18, 44, '#6d3c5a', 2); ridge(154, 16, 36, '#472a48', 3); trees(166, '#33203c', 24, 5, 22);
    g.fillStyle = '#231630'; for (let x = 0; x < W; x++) { const h = 158 + (x > 120 ? (x - 120) * 0.12 : 0) - Math.max(0, 26 - Math.abs(x - 78) * 0.34) + vnoise(x, 3, 9) * 3; g.fillRect(x, h, 1, Hh); if (hash(x, 1) > 0.6) g.fillRect(x, h - 2 - hash(x, 2) * 3, 1, 4); }
  } else if (kind === 'village') { sky([[0, '#5f8fb8'], [0.5, '#a8c4c4'], [0.75, '#ecd9a8'], [1, '#f2dcae']]); cloud(80, 34, 100, '#dfe4da'); cloud(240, 50, 120, '#efe6cc'); ridge(104, 34, 70, '#8aa0a4', 4); ridge(118, 20, 50, '#6d8a78', 5); ridge(132, 14, 60, '#7f9c50', 6); for (const [x, y, s, r] of [[70, 140, 1.6, '#b8573a'], [130, 134, 1.2, '#c09a4e'], [232, 142, 1.8, '#a84c36'], [186, 132, 1, '#b8573a']]) { const p = new Pix(40, 40); roofHouse(p, 4, 6, 28, 28, r); p.r(15, 26, 6, 9, '#6b4630'); p.r(24, 26, 4, 4, '#f2d98a'); g.imageSmoothingEnabled = false; g.drawImage(p.cv(), x - 20 * s, y - 34 * s, 40 * s, 40 * s); } g.fillStyle = '#6d8a45'; g.fillRect(0, 141, W, 40); for (let i = 0; i < 260; i++) { g.fillStyle = hash(i, 4) > 0.5 ? '#cdb45a' : '#5c7a3c'; g.fillRect(hash(i, 1) * W, 143 + hash(i, 2) * 37, 1, 3); } trees(148, '#4a6e44', 7, 13, 30); }
  else if (kind === 'valley') { sky([[0, '#7088a8'], [0.6, '#c8c4b0'], [1, '#e8d4a4']]); cloud(200, 30, 130, '#d8d8d0'); ridge(96, 60, 50, '#8c94a0', 8); ridge(118, 46, 40, '#7d7a72', 9); g.fillStyle = '#5a6a4a'; for (let x = 0; x < W; x++) { const h = 50 + Math.pow(Math.abs(x - 160) / 160, 0.7) * -40 + 90 * (1 - Math.min(1, Math.abs(x - 160) / 90)) + vnoise(x, 7, 14) * 12; g.fillRect(x, h, 1, Hh); } g.fillStyle = '#c0a878'; for (let y = 140; y < Hh; y++) g.fillRect(160 - (y - 134) * 0.9, y, (y - 134) * 1.8, 1); trees(176, '#3d5440', 26, 21, 34); }
  else if (kind === 'dungeon' || kind === 'castle' || kind === 'throne') {
    const p = new Pix(W, Hh), dk = kind === 'dungeon'; const w0 = dk ? '#4a4552' : '#6d6670', wd = sh(w0, -0.3), wl = sh(w0, 0.14); p.r(0, 0, W, Hh, w0); for (let j = 0; j < 12; j++) for (let i = -1; i < 14; i++) { const x = i * 26 + (j % 2) * 13, y = j * 11; p.r(x, y, 25, 10, hash(i, j, 7) > 0.7 ? wl : w0); p.r(x, y + 10, 26, 1, wd); p.r(x + 25, y, 1, 10, wd); }
    p.poly([[0, 132], [W, 132], [W, Hh], [0, Hh]], dk ? '#3a3542' : '#5a5258'); for (let i = 0; i < 6; i++) p.r(0, 132 + i * i * 1.8, W, 1, dk ? '#2c2834' : '#463f48');
    if (dk) for (const x of [70, 200]) { p.r(x, 34, 50, 98, '#1c1824'); for (let i = 0; i < 6; i++) p.r(x + 4 + i * 8, 34, 2, 98, '#85808c'); p.r(x, 60, 50, 2, '#85808c'); p.r(x, 100, 50, 2, '#85808c'); }
    else { for (const x of [24, 88, 210, 274]) { p.r(x, 0, 22, 138, '#8f8790'); p.r(x + 3, 0, 4, 138, '#aaa2a8'); p.r(x + 16, 0, 6, 138, '#6a626c'); p.r(x - 4, 130, 30, 9, '#9a929a'); } for (const x of [54, 240]) { p.sp([[x, 110], [x, 40], [x + 13, 22], [x + 26, 40], [x + 26, 110]], '#e8a868', '#3a3038'); p.r(x + 12, 26, 2, 84, '#3a3038'); p.r(x, 64, 26, 2, '#3a3038'); } p.poly([[136, 132], [184, 132], [220, 180], [100, 180]], '#8f2f34'); p.ln(136, 132, 100, 180, '#d2a955', 2); p.ln(184, 132, 220, 180, '#d2a955', 2); p.r(142, 14, 36, 70, '#8f2f34'); p.poly([[142, 84], [178, 84], [160, 98]], '#8f2f34'); p.el(160, 46, 11, 11, '#d2a955'); p.el(160, 46, 7, 7, '#8f2f34'); }
    for (const x of dk ? [44, 160, 280] : [124, 192]) { p.r(x - 1, 62, 3, 16, '#5a4230'); p.el(x, 56, 5, 8, '#e88a34'); p.el(x, 58, 3, 5, '#fbe08a'); } g.drawImage(p.cv(), 0, 0);
  } else if (kind === 'forest') { sky([[0, '#1d2c3c'], [0.6, '#3a5560'], [1, '#6a8a86']]); trees(120, '#35505a', 40, 31, 90); trees(145, '#284248', 30, 32, 110); g.fillStyle = 'rgba(170,200,195,.22)'; for (let i = 0; i < 9; i++) g.fillRect(hash(i, 5) * 260 - 40, 90 + i * 7, 170, 5); g.fillStyle = '#1a2c30'; g.fillRect(0, 150, W, 30); trees(176, '#16262b', 18, 33, 130); }
  else if (kind === 'river') { sky([[0, '#5f7fae'], [0.5, '#b8b4b0'], [0.72, '#f0c890'], [1, '#f0c890']]); cloud(90, 40, 120, '#d8ccc4'); cloud(250, 60, 90, '#ecd0a8'); ridge(100, 26, 60, '#8a8aa0', 14); ridge(108, 12, 40, '#6d8070', 15); g.fillStyle = '#4f86a4'; g.fillRect(0, 112, W, 70); for (let i = 0; i < 90; i++) { g.fillStyle = hash(i, 8) > 0.5 ? '#a8c8c8' : '#3c6c8a'; g.fillRect(hash(i, 6) * W, 114 + hash(i, 7) * 64, 6 + hash(i, 9) * 18, 1); } const st = '#a89c8c'; g.fillStyle = st; g.fillRect(0, 104, W, 12); for (let i = 0; i < 6; i++) { g.fillStyle = '#8d8274'; g.fillRect(i * 62 + 10, 112, 18, 40); g.fillStyle = '#6a6056'; g.fillRect(i * 62 + 22, 112, 6, 40); g.fillStyle = st; g.fillRect(i * 62 + 6, 96, 6, 10); } g.fillStyle = '#6a6056'; g.fillRect(0, 115, W, 3); }
  else if (kind === 'plain') { sky([[0, '#4f6f9c'], [0.45, '#b0a8a8'], [0.7, '#eeb878'], [1, '#eeb878']]); cloud(70, 44, 130, '#c8b8b4'); cloud(230, 30, 100, '#b8a8b0'); ridge(112, 22, 80, '#8a7888', 17); castle(250, 110, 0.5, '#6d5c74', null); ridge(122, 10, 60, '#a8904c', 18); g.fillStyle = '#c0a24e'; g.fillRect(0, 126, W, 60); for (let i = 0; i < 700; i++) { const y = 128 + hash(i, 2) * 52; g.fillStyle = ['#d8be6a', '#a5863c', '#e8d284'][hash(i, 3) * 3 | 0]; g.fillRect(hash(i, 1) * W, y, 1, 2 + (y - 126) / 9); } }
  else if (kind === 'capital') { sky([[0, '#1c1430'], [0.4, '#4a1f3c'], [0.7, '#96343a'], [1, '#d86a40']]); cloud(80, 40, 140, '#38203c'); cloud(240, 30, 120, '#4a2440'); ridge(130, 14, 50, '#5a2a40', 19); castle(160, 138, 1.45, '#2a1a30', '#ff8a5a'); g.fillStyle = 'rgba(255,90,80,.25)'; g.fillRect(156, 0, 8, 50); g.fillStyle = '#1c1224'; g.fillRect(0, 138, W, 44); for (let i = 0; i < 26; i++) { const x = i * 13 - 4, h = 8 + hash(i, 3) * 14; g.fillRect(x, 142 - h, 11, h); g.beginPath(); g.moveTo(x - 1, 142 - h); g.lineTo(x + 5, 135 - h); g.lineTo(x + 12, 142 - h); g.fill(); } }
  else if (kind === 'dawn') { sky([[0, '#5a7cb0'], [0.45, '#c8a8b8'], [0.7, '#f6c890'], [1, '#fff0c0']]); g.fillStyle = '#fffbe0'; for (let r = 0; r < 24; r++) { const w = Math.sqrt(576 - r * r) | 0; g.fillRect(160 - w, 118 - r, w * 2, 1); } cloud(70, 50, 120, '#e8c0b8'); cloud(260, 40, 110, '#d8b0c0'); ridge(122, 20, 60, '#b08a9a', 1); castle(160, 124, 1, '#8a6480', '#fff0b0'); ridge(138, 14, 44, '#7a6a80', 2); g.fillStyle = '#54506a'; g.fillRect(0, 142, W, 40); for (let i = 0; i < 30; i++) { const x = i * 11 - 3, h = 6 + hash(i, 5) * 18; g.fillStyle = i % 2 ? '#4a4660' : '#5c5870'; g.fillRect(x, 160 - h, 10, h + 20); g.beginPath(); g.moveTo(x - 1, 160 - h); g.lineTo(x + 5, 152 - h); g.lineTo(x + 11, 160 - h); g.fill(); g.fillStyle = '#ffe6a0'; g.fillRect(x + 3, 164 - h, 2, 3); if (hash(i, 6) > 0.4) g.fillRect(x + 6, 170 - h, 2, 3); } }
  return scene.c[kind] = c;
}
scene.c = {};
// 会話・準備・結末の背景。画面の細かさを絵に合わせる。後から届いた絵は、同じ場面が出ている間だけ描き直す
function backdrop(cv, kind, shade) {
  const draw = () => { const im = scene(kind), g = cv.getContext('2d'); cv.width = im.width; cv.height = im.height; g.drawImage(im, 0, 0); if (shade) { g.fillStyle = shade; g.fillRect(0, 0, cv.width, cv.height); } };
  cv.kind = kind; draw(); ART.bg(kind, () => { if (cv.kind === kind && cv.isConnected) draw(); });
}
