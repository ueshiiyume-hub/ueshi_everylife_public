'use strict';
/* ============================================================
 * 音楽・効果音
 * 曲は music/、効果音と環境音は sfx/ の録音を鳴らす。届かないときだけ、WebAudio で合成した音に代える
 * 旋律は "音名:長さ"（長さは八分音符単位）、伴奏は和音名から自動生成
 * ============================================================ */
const Snd = (() => {
  const FGAIN = 0.9;
  let ac = null, mg, bg, sg, xg, noise, wave25, wave12, cur = null, want = null, timer = null;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const mid = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
  const fq = m => 440 * 2 ** ((m - 69) / 12);
  const chord = c => { const m = /^([A-G])([#b]?)(m?)(7?)/.exec(c), r = N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return [r, r + (m[3] ? 3 : 4), r + 7, m[4] ? r + 10 : r + 12]; };
  /* b:BPM c:和音(1小節ごと) m:主旋律 bs:低音型 ar:分散和音 dr:打楽器 */
  const SONGS = {
    title: { b: 84, c: 'Dm Bb C Am Dm Bb C D Gm C F Bb Gm A7 Dm Dm', bs: 'long', ar: 'slow', dr: '', w: 1, m: `D5:3 E5:1 F5:4 D5:3 C5:1 Bb4:4 C5:3 D5:1 E5:2 G5:2 A5:4 E5:4 D5:3 E5:1 F5:2 A5:2 Bb5:3 A5:1 F5:4 G5:3 F5:1 E5:2 C5:2 F#5:4 A5:4 Bb5:3 A5:1 G5:2 F5:2 E5:3 F5:1 G5:2 C5:2 A5:3 G5:1 F5:2 E5:2 D5:4 F5:4 G5:3 F5:1 E5:2 D5:2 C#5:2 E5:2 A4:4 D5:8 -:8` },
    field1: { b: 128, c: 'Am G F G Am G C E F G Em Am Dm F E E', bs: 'march', ar: 'up', dr: 'x..sx.s.x..sx.ss', m: `A4:3 B4:1 C5:2 E5:2 D5:3 C5:1 B4:2 G4:2 A4:3 B4:1 C5:2 F5:2 E5:2 D5:2 B4:4 A4:3 B4:1 C5:2 E5:2 G5:3 F5:1 D5:2 B4:2 E5:4 C5:2 G4:2 B4:2 G#4:2 E4:4 F5:3 E5:1 F5:2 A5:2 G5:3 F5:1 E5:2 D5:2 E5:2 B4:2 G4:2 B4:2 C5:4 A4:4 D5:2 E5:2 F5:2 A5:2 G5:2 F5:2 E5:2 C5:2 E5:4 D5:2 C5:2 B4:6 -:2` },
    field2: { b: 142, c: 'Dm Dm Bb C Dm Dm Bb A Gm C F Bb Gm A Dm A', bs: 'drive', ar: 'up', dr: 'x.s.x.s.x.s.xxs.', m: `D5:2 A4:1 D5:1 F5:2 E5:1 D5:1 A5:4 F5:2 D5:2 Bb4:2 D5:1 F5:1 Bb5:2 A5:2 G5:3 F5:1 E5:2 C5:2 D5:2 A4:1 D5:1 F5:2 G5:1 A5:1 D6:4 C6:2 A5:2 Bb5:3 A5:1 G5:2 F5:2 E5:4 C#5:4 G5:3 A5:1 Bb5:2 D6:2 C6:3 Bb5:1 A5:2 G5:2 A5:3 G5:1 F5:2 C5:2 D5:2 F5:2 Bb5:4 G5:2 F5:2 E5:2 D5:2 C#5:2 E5:2 A5:4 D5:6 E5:1 F5:1 E5:4 A4:4` },
    dungeon: { b: 92, c: 'Em C Am B Em C F# B', bs: 'pulse', ar: 'slow', dr: 'x.......x..s....', w: 1, m: `E4:4 G4:2 F#4:2 E4:4 C5:4 B4:3 A4:1 G4:2 A4:2 F#4:8 E4:4 G4:2 B4:2 C5:4 E5:4 A#4:3 C#5:1 E5:2 C#5:2 B4:6 -:2` },
    enemy: { b: 150, c: 'Cm Cm Ab Bb Cm Cm Fm G', bs: 'drive', ar: 'up', dr: 'x.s.x.s.x.s.x.ss', m: `C5:2 G4:1 C5:1 Eb5:2 D5:1 C5:1 G5:3 F5:1 Eb5:2 D5:2 C5:3 Eb5:1 Ab5:2 G5:2 F5:4 D5:4 C5:2 G4:1 C5:1 Eb5:2 F5:1 G5:1 C6:4 Bb5:2 G5:2 Ab5:3 G5:1 F5:2 Eb5:2 D5:4 B4:4` },
    battle: { b: 164, c: 'Em Em C D Em Em Am B', bs: 'drive', ar: 'fast', dr: 'x.s.xxs.x.s.xxss', m: `E5:1 E5:1 G5:2 F#5:1 E5:1 B4:2 E5:1 G5:1 B5:2 A5:1 G5:1 F#5:2 G5:3 E5:1 C5:2 E5:2 F#5:3 D5:1 A4:2 D5:2 E5:1 E5:1 G5:2 F#5:1 E5:1 B4:2 E5:1 G5:1 B5:2 D6:1 B5:1 G5:2 A5:2 G5:1 E5:1 C5:2 E5:2 D#5:2 F#5:2 B5:4` },
    boss: { b: 156, c: 'Dm Eb Dm Eb Gm A Bb A', bs: 'drive', ar: 'fast', dr: 'xxs.x.s.xxs.xsss', m: `D5:3 F5:1 A5:2 G#5:2 G5:3 Eb5:1 Bb4:4 D5:3 F5:1 A5:2 D6:2 Eb6:3 D6:1 Bb5:4 Bb5:2 A5:1 G5:1 D5:2 G5:2 A5:2 G5:1 E5:1 C#5:2 E5:2 F5:2 D5:2 Bb5:2 F5:2 E5:4 A5:4` },
    prep: { b: 100, c: 'C G Am Em F C Dm G', bs: 'long', ar: 'slow', dr: '', w: 1, m: `E5:3 D5:1 C5:2 G4:2 D5:3 C5:1 B4:4 C5:3 D5:1 E5:2 A4:2 B4:6 G4:2 A4:3 B4:1 C5:2 F5:2 E5:3 D5:1 C5:4 D5:2 E5:2 F5:2 A5:2 G5:6 -:2` },
    sad: { b: 70, c: 'F G Em Am Dm G C C', bs: 'long', ar: 'slow', dr: '', w: 1, m: `A4:2 C5:2 F5:4 E5:2 D5:2 B4:4 G4:2 B4:2 E5:4 D5:2 C5:2 A4:4 F5:2 E5:2 D5:2 A4:2 B4:2 C5:2 D5:4 C5:8 -:8` },
    final: { b: 150, c: 'Am F G Em Am F Dm E Am F G C Dm Am E E', bs: 'drive', ar: 'fast', dr: 'x.s.xxs.x.s.xsss', m: `A5:3 G5:1 E5:2 C5:2 F5:3 E5:1 C5:2 A4:2 G5:3 F5:1 D5:2 B4:2 E5:4 G5:4 A5:3 B5:1 C6:2 A5:2 F5:2 A5:2 C6:4 D6:2 C6:2 A5:2 F5:2 E5:4 G#5:4 C6:3 B5:1 A5:2 E5:2 A5:3 G5:1 F5:2 C5:2 B5:3 A5:1 G5:2 D5:2 G5:2 E5:2 C5:4 F5:2 E5:2 D5:2 F5:2 E5:2 D5:2 C5:2 A4:2 B4:2 C5:2 D5:2 F5:2 E5:6 -:2` },
    ending: { b: 88, c: 'C G Am F C G F G Am Em F C Dm G C C', bs: 'long', ar: 'slow', dr: '', w: 1, m: `G4:2 C5:2 E5:4 D5:3 E5:1 D5:2 B4:2 C5:2 E5:2 A5:4 G5:2 F5:2 C5:4 E5:2 G5:2 C6:4 B5:3 A5:1 G5:4 A5:2 G5:2 F5:2 E5:2 D5:8 C5:2 E5:2 A5:4 G5:2 E5:2 B4:4 A4:2 C5:2 F5:4 E5:2 D5:2 C5:4 D5:2 F5:2 A5:2 C6:2 B5:3 A5:1 G5:2 B5:2 C6:8 -:8` },
  };
  SONGS.camp = SONGS.sad;
  /* 録音した曲。f:music/ のファイル名 gap:終わってから頭へ戻るまでの秒（負なら余韻に重ねる） keep:切り替えて戻ったとき、この秒数をかけて続きから鳴らす */
  const FILES = {
    title: { f: 'title', gap: 1.2 }, camp: { f: 'camp', gap: 1.2, keep: 0.9 }, prep: { f: 'camp', gap: 1.2, keep: 0.9 }, sad: { f: 'sad', gap: 1 }, ending: { f: 'ending', gap: 1.5 },
    field1: { f: 'field1', gap: -0.9, keep: 0.9, war: 1 }, field2: { f: 'field2', gap: -0.5, keep: 0.9, war: 1 }, dungeon: { f: 'dungeon', gap: -1.5, keep: 0.9, war: 1 }, final: { f: 'final', gap: -1.2, keep: 0.9, war: 1 },
    enemy: { f: 'enemy', gap: -1.5, keep: 0.3 }, battle: { f: 'battle', gap: -0.6, keep: 0.12 }, boss: { f: 'boss', gap: -1, keep: 0.12 },
  };
  const WAR = ['enemy', 'battle', 'boss'], RATE = 32000, ROOM = 125e6; // war の曲が鳴ったら WAR も用意しておく。広げた曲は ROOM バイトまで残す
  const raw = {}, songs = new Map(), pos = {}, missing = {}; let fg, el = null; // raw:届いたままの曲 songs:鳴らせる形に広げた曲（古い順） missing:届かなかった曲
  const JING = { win: ['C5:1 E5:1 G5:1 C6:3 A5:1 B5:1 C6:6', 170], lose: ['E5:2 D5:2 C5:2 B4:2 A4:8', 90], level: ['G5:1 C6:1 E6:1 G6:3', 240], join: ['C5:1 F5:1 A5:1 C6:2 A5:1 C6:4', 200], item: ['E5:1 G5:1 C6:3', 230], turn: ['A4:1 E5:2', 260], eturn: ['C4:1 F#4:2', 240] };
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); mg = ac.createDynamicsCompressor(); mg.connect(ac.destination); bg = ac.createGain(); sg = ac.createGain(); bg.connect(mg); sg.connect(mg); fg = ac.createGain(); fg.connect(ac.destination); const lm = ac.createDynamicsCompressor(); lm.threshold.value = -5; lm.knee.value = 5; lm.ratio.value = 14; lm.attack.value = 0.002; lm.release.value = 0.12; xg = ac.createGain(); xg.connect(lm); lm.connect(ac.destination); vol(); Pack.open();
      const dl = ac.createDelay(1), fb = ac.createGain(), wt = ac.createGain(); dl.delayTime.value = 0.23; fb.gain.value = 0.28; wt.gain.value = 0.2; bg.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wt); wt.connect(mg);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const pw = du => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * du); return ac.createPeriodicWave(re, im); }; wave25 = pw(0.25); wave12 = pw(0.5);
      if (want) { const w = want; want = null; bgm(w); } if (wamb) { const w = wamb; wamb = null; amb(w); }
    } catch (e) { ac = null; }
  }
  function vol() { if (!ac) return; for (const g of [bg, fg]) g.gain.cancelScheduledValues(0); bg.gain.value = OPT.bgm / 10 * 0.5; fg.gain.value = OPT.bgm / 10 * FGAIN; quiet = 0; if (el) el.volume = Math.min(1, OPT.bgm / 10 * FGAIN); sg.gain.value = OPT.se / 10 * 0.8; xg.gain.value = OPT.se / 10 * 1.15; if (cur && cur.off && OPT.bgm) playFile(cur); }
  /* 曲を止めずに、音だけを消す・戻す（話の間） */
  let quiet = 0;
  function hush(on) { if (!ac || quiet === (on ? 1 : 0)) return; quiet = on ? 1 : 0; const v = quiet ? 0 : OPT.bgm / 10, t = ac.currentTime; for (const [g, m] of [[bg, 0.5], [fg, FGAIN]]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.setTargetAtTime(v * m, t, on ? 0.28 : 0.2); } if (el) el.volume = Math.min(1, v * FGAIN); }
  function tone(f, t, d, v, type, out, sl) { const o = ac.createOscillator(), g = ac.createGain(); if (type === 'p25') o.setPeriodicWave(wave25); else if (type === 'p50') o.setPeriodicWave(wave12); else o.type = type; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(20, sl), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setTargetAtTime(v * 0.55, t + 0.03, 0.12); g.gain.setTargetAtTime(0.0001, t + d * 0.85, 0.05); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.25); }
  function nz(t, d, v, f, out, q = 0.8, ty = 'bandpass') { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = ty; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5, d + 0.05); }
  function parse(k) { const s = SONGS[k]; if (s.ev) return s; const e8 = 30 / s.b, ev = []; let t = 0; for (const x of s.m.trim().split(/\s+/)) { const [n, l] = x.split(':'); if (n !== '-') ev.push([t, 'm', mid(n), +l * e8]); t += +l * e8; } s.len = s.c.split(' ').length * 8 * e8;
    s.c.split(' ').forEach((c, i) => { const ch = chord(c), b = i * 8 * e8; const B = (o, n, l) => ev.push([b + o * e8, 'b', 36 + ch[n] % 12 + (n === 3 ? 12 : 0), l * e8]);
      if (s.bs === 'long') { B(0, 0, 5); B(6, 2, 2); } else if (s.bs === 'march') { B(0, 0, 2); B(3, 0, 1); B(4, 2, 2); B(6, 0, 1); B(7, 2, 1); } else if (s.bs === 'pulse') { B(0, 0, 3); B(4, 0, 1); B(5, 0, 2); } else for (let j = 0; j < 8; j++) B(j, j % 4 === 3 ? 2 : j === 6 ? 3 : 0, 0.8);
      const a = s.ar === 'slow' ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 2], [5, 1], [6, 2], [7, 1]] : s.ar === 'fast' ? Array.from({ length: 16 }, (_, j) => [j / 2, [0, 1, 2, 3][j % 4]]) : [[0, 0], [1, 2], [2, 1], [3, 2], [4, 0], [5, 2], [6, 3], [7, 2]]; for (const [o, n] of a) ev.push([b + o * e8, 'a', 60 + ch[n] % 12 + (ch[n] >= 12 ? 12 : 0), (s.ar === 'fast' ? 0.45 : 0.9) * e8]);
      if (s.dr) for (let j = 0; j < 16; j++) { const q = s.dr[j % s.dr.length]; if (q !== '.') ev.push([b + j * e8 / 2, q, 0, 0]); } }); ev.sort((x, y) => x[0] - y[0]); s.ev = ev; return s; }
  function tick() { if (!cur || !ac) return; if (cur.buf) return loopFile(); if (!cur.s) return; const s = cur.s; while (cur.t0 + s.ev[cur.i][0] < ac.currentTime + 0.35) { const [o, k, n, d] = s.ev[cur.i], t = Math.max(ac.currentTime, cur.t0 + o); if (k === 'm') { tone(fq(n), t, d, 0.17, s.w ? 'triangle' : 'p25', cur.g); if (s.w) tone(fq(n) * 2, t, d, 0.03, 'sine', cur.g); } else if (k === 'b') tone(fq(n), t, d, 0.24, 'triangle', cur.g); else if (k === 'a') tone(fq(n), t, d, s.ar === 'slow' ? 0.055 : 0.04, s.w ? 'sine' : 'p50', cur.g); else if (k === 'x') { tone(120, t, 0.09, 0.32, 'sine', cur.g, 45); } else if (k === 's') nz(t, 0.09, 0.13, 2400, cur.g); if (++cur.i >= s.ev.length) { cur.i = 0; cur.t0 += s.len; } } }
  const getRaw = f => raw[f] || (raw[f] = fetch('music/' + f + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete raw[f]; throw e; }));
  const size = b => b.length ? b.length * b.numberOfChannels * 4 : 0;
  function load(f) {
    if (songs.has(f)) { const v = songs.get(f); songs.delete(f); songs.set(f, v); return v.p; }
    const v = { n: 0 }; songs.set(f, v); const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, RATE); // 低めの細かさで広げて、場所を節約する
    v.p = getRaw(f).then(a => new Promise((ok, no) => oc.decodeAudioData(a.slice(0), ok, no))).then(b => { v.n = size(b); trim(f); return b; }); v.p.catch(() => songs.delete(f)); return v.p;
  }
  function trim(f) { let n = 0; for (const v of songs.values()) n += v.n; for (const [k, v] of songs) { if (n <= ROOM) break; if (k === f || !v.n || (cur && cur.f && cur.f.f === k)) continue; n -= v.n; songs.delete(k); } }
  async function ready(c) { for (const f of WAR) { if (cur !== c) return; await load(f).catch(() => 0); } getRaw('sad').catch(() => 0); }
  /* 頭から（続きがあればそこから）鳴らし、終わりが近づいたら次の回を予約する */
  function startFile(c, buf, at) { const o = ac.createBufferSource(); o.buffer = buf; o.connect(c.g); c.t0 = Math.max(ac.currentTime + 0.05, c.next || 0) - at; o.start(c.t0 + at, at); c.next = c.t0 + buf.duration + c.f.gap; c.src = (c.src || []).slice(-1).concat(o); }
  function loopFile() { if (ac.currentTime > cur.next - 2.5) startFile(cur, cur.buf, 0); }
  function playFile(c) {
    if (!OPT.bgm) { c.off = 1; return; } c.off = 0; // 音量0なら読み込まない（上げたときに vol から呼ぶ）
    const f = c.f.f, at = () => (c.f.keep && pos[f]) || 0;
    load(f).then(buf => { if (cur !== c) return; c.buf = buf; const a = at() < buf.duration - 8 ? at() : 0; c.g.gain.setValueAtTime(a ? 0.0001 : 1, ac.currentTime); if (a) c.g.gain.linearRampToValueAtTime(1, ac.currentTime + c.f.keep); startFile(c, buf, a); if (c.f.war) ready(c); })
      .catch(() => { if (location.protocol === 'file:') { const e = new Audio('music/' + f + '.mp3'); e.loop = true; e.volume = Math.min(1, OPT.bgm / 10 * FGAIN); return e.play().then(() => { if (cur !== c) { e.pause(); return; } el = c.el = e; e.currentTime = at(); }); } throw 0; }) // 直接開いたときは fetch が使えない
      .catch(() => { missing[f] = 1; if (cur === c) { cur = null; bgm(c.k, 1); } });
  }
  function stopFile(c) { // 曲の途中なら場所を覚えて、短く消す
    if (c.el) { pos[c.f.f] = c.el.currentTime; c.el.pause(); el = null; return; } if (!c.buf) return;
    const t = ac.currentTime - c.t0; pos[c.f.f] = t < 0 ? 0 : t; for (const o of c.src) try { o.stop(ac.currentTime + 1.2); } catch (e) { /* 止まっている */ }
  }
  function bgm(k, same) {
    if (k && !same) hush(0); if (!ac) { want = k; return; } const F = k && FILES[k] && !missing[FILES[k].f] ? FILES[k] : null;
    if (cur && (cur.k === k || (F && cur.f && cur.f.f === F.f))) { cur.k = k; return; }
    if (cur) { const o = cur.g; if (cur.f) stopFile(cur); o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0.0001, ac.currentTime, cur.f ? 0.25 : 0.12); setTimeout(() => o.disconnect(), cur.f ? 1600 : 900); cur = null; }
    if (!k) { for (const f in pos) delete pos[f]; return; } // 章が終わったら、次は頭から
    const g = ac.createGain(); if (!timer) timer = setInterval(tick, 90);
    if (F) { g.connect(fg); cur = { k, f: F, g }; playFile(cur); return; }
    g.connect(bg); cur = { k, s: parse(k), i: 0, t0: ac.currentTime + 0.12, g };
  }
  function jingle(k) { if (!ac || !OPT.se) return; if (Pack.play('j-' + k)) return; const [m, b] = JING[k], e = 30 / b; let t = ac.currentTime + 0.02; for (const x of m.split(' ')) { const [n, l] = x.split(':'); tone(fq(mid(n)), t, l * e, 0.16, 'p25', sg); tone(fq(mid(n) - 12), t, l * e, 0.12, 'triangle', sg); t += l * e; } }
  /* 録音した効果音（sfx/）。VAR は、同じ音が続いても単調にならないように持つ、別の録り方の数 */
  const VAR = { cur: ['cur', 'cur2'], step: 4, stone: 4, hoof: 3, swing: 3, hit: 3, clang: 2, 'e-owl': 2, 'e-bird': 3, 'e-drip': 2 }, ONE = 'ok no xp up gold door fly steps steps1 hooves crit miss bow die skill fire blaze thunder wind light dark heal bad warp dance bell toll horn gate grind thud crash rocks rustle gust rush creak puff cheer wings hum dawn name finish ash e-gust e-snap j-win j-lose j-level j-join j-item j-turn j-eturn'.split(' ');
  for (const k in VAR) if (!Array.isArray(VAR[k])) VAR[k] = Array.from({ length: VAR[k] }, (_, i) => k + (i || '')); for (const k of ONE) VAR[k] = [k];
  const Pack = (() => {
    const raw = {}, buf = {}, last = {}, at = {}; let ng = 0;
    const get = f => raw[f] || (raw[f] = fetch('sfx/' + f + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })), dec = a => new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no));
    const early = () => { if (OPT.se && location.protocol !== 'file:') for (const k in VAR) for (const f of VAR[k]) get(f).catch(() => { ng++; }); }; // 押す前に届けておく
    const open = () => { if (location.protocol === 'file:') { ng = 1; return; } for (const k in VAR) for (const f of VAR[k]) if (!buf[f]) get(f).then(dec).then(b => { buf[f] = b; if (at[k] && ac.currentTime - at[k] < 0.25) { at[k] = 0; play(k); } }).catch(() => { delete raw[f]; ng++; }); };
    /* 鳴らせたら（または、届くのを待っていれば）1。0 なら合成の音に代える */
    function play(k, v = 1, pan = 0) {
      const l = VAR[k]; if (!l) return 0; const r = l.filter(f => buf[f]); if (!r.length) { if (ng) return 0; at[k] = ac.currentTime; return 1; }
      const t = ac.currentTime; if (t - (at['>' + k] ?? -9) < 0.03) return 1; at['>' + k] = t; let f = r[Math.random() * r.length | 0]; if (r.length > 1 && f === last[k]) f = r[(r.indexOf(f) + 1) % r.length]; last[k] = f;
      const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = buf[f]; if (l.length > 1) o.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = v; o.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(xg); } else g.connect(xg); o.start(); return 1;
    }
    return { early, open, play, loop: f => get(f).then(dec), get n() { return Object.keys(buf).length; }, get ng() { return ng; }, get dead() { return ng > 20 || location.protocol === 'file:'; } };
  })();
  /* 鐘の一打ち、人の声のざわめき */
  function ring(t, f, v) { [[1, 1, 2.6], [2, 0.55, 1.9], [2.4, 0.42, 1.5], [3, 0.3, 1.1], [4.5, 0.2, 0.7]].forEach(([m, a, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(0.0002, t + d); o.connect(g); g.connect(sg); o.start(t); o.stop(t + d); }); nz(t, 0.04, v * 0.6, 2600, sg); }
  function voice(t, v, out) { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), f = 150 + Math.random() * 230, d = 0.35 + Math.random() * 0.7; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + d * 0.4); o.frequency.linearRampToValueAtTime(f * 0.9, t + d); b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.value = 600 + Math.random() * 800; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(b); b.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); }
  /* 環境音。b 下に流し続ける音 [型, 高さ, 鋭さ, 大きさ]　e 間隔(ミリ秒)ごとに重ねる音 */
  const R = Math.random, AMB = {
    fire: { b: ['lowpass', 260, 0.5, 0.2], n: 110, e: (t, g) => { if (R() < 0.55) nz(t + R() * 0.08, 0.015 + R() * 0.04, 0.15 + R() * 0.45, 1800 + R() * 3200, g, 1.2); } },
    wind: { b: ['bandpass', 420, 0.8, 0.16], n: 900, e: (t, g, f) => f.frequency.setTargetAtTime(260 + R() * 420, t, 0.9) },
    water: { b: ['bandpass', 800, 0.5, 0.07], n: 500, e: (t, g, f) => f.frequency.setTargetAtTime(600 + R() * 500, t, 0.4) },
    drip: { b: ['lowpass', 180, 0.5, 0.09], n: 900, e: (t, g) => { if (R() < 0.6) tone(900 + R() * 700, t + R() * 0.4, 0.05, 0.05, 'sine', g, 500); } },
    night: { b: ['bandpass', 350, 0.7, 0.05], n: 620, e: (t, g) => { if (R() < 0.75) for (let i = 0; i < 4; i++) tone(3900, t + i * 0.045, 0.02, 0.014, 'sine', g); } },
    crowd: { b: ['bandpass', 500, 0.6, 0.02], n: 150, e: (t, g) => voice(t + R() * 0.1, 0.05, g) },
  };
  AMB.field = AMB.wind; AMB.hall = AMB.drip;
  /* 録音の環境音に、間をあけて混ざる音。[名前…, 短い間, 長い間（秒）] */
  const EV = { night: [['e-owl', 'e-snap', 'e-snap'], 6, 15], field: [['e-bird'], 4, 11], wind: [['e-gust'], 7, 16], drip: [['e-drip'], 1.2, 4.5] };
  let ab = null, wamb = null, nr = null;
  /* 途切れなく回す。ファイルの頭と終わりの0.2秒は使わない（頭が少しずれる端末がある） */
  function ring2(b, g) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.2; s.loopEnd = b.duration - 0.2; s.connect(g); s.start(0, 0.2 + Math.random() * (b.duration - 0.5)); return s; }
  function amb(k) {
    if (!ac) { wamb = k; return; } if (ab && ab.k === k) return;
    if (ab && ab.rec) { const o = ab; ab = null; clearTimeout(o.iv); o.g.gain.cancelScheduledValues(ac.currentTime); o.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.3); setTimeout(() => { if (o.s) o.s.stop(); o.g.disconnect(); }, 1600); }
    if (k && OPT.se && AMB[k] && !Pack.dead) {
      const o = ab = { k, rec: 1, g: ac.createGain() }, e = EV[k]; o.g.gain.setValueAtTime(0.0001, ac.currentTime); o.g.gain.linearRampToValueAtTime(1, ac.currentTime + 1.2); o.g.connect(xg);
      Pack.loop('a-' + k).then(b => { if (ab === o) o.s = ring2(b, o.g); }).catch(() => {}); if (e) { const next = () => { o.iv = setTimeout(() => { if (ab !== o) return; if (!document.hidden) Pack.play(e[0][R() * e[0].length | 0], 0.55 + R() * 0.45, R() * 1.4 - 0.7); next(); }, (e[1] + R() * (e[2] - e[1])) * 1000); }; next(); } return;
    }
    if (ab) { const o = ab; ab = null; clearInterval(o.iv); o.g.gain.cancelScheduledValues(ac.currentTime); o.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.25); setTimeout(() => { o.s.stop(); o.g.disconnect(); }, 1300); }
    const a = k && OPT.se && AMB[k]; if (!a) return; const g = ac.createGain(), s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 0.9); g.connect(sg);
    s.buffer = noise; s.loop = true; f.type = a.b[0]; f.frequency.value = a.b[1]; f.Q.value = a.b[2]; v.gain.value = a.b[3]; s.connect(f); f.connect(v); v.connect(g); s.start(); ab = { k, g, s, iv: setInterval(() => a.e(ac.currentTime + 0.02, g, f), a.n) };
  }
  /* 近くを流れる川の音。v 0〜1 は、画面に川がどれだけ見えているか */
  function near(v) {
    if (!ac || Pack.dead || !OPT.se) return; if (!nr) { if (!v) return; nr = { g: ac.createGain(), v: 0 }; nr.g.gain.value = 0.0001; nr.g.connect(xg); const o = nr; Pack.loop('a-water').then(b => { if (nr === o) o.s = ring2(b, o.g); }).catch(() => {}); }
    if (Math.abs(v - nr.v) < 0.04 && (v || !nr.v)) return; nr.v = v; nr.g.gain.setTargetAtTime(v || 0.0001, ac.currentTime, 0.7); clearTimeout(nr.off); if (!v) { const o = nr; o.off = setTimeout(() => { if (nr === o) nr = null; if (o.s) o.s.stop(); o.g.disconnect(); }, 4000); }
  }
  /* 画面を離れている間は、効果音も環境音も消す */
  const sleepy = on => { if (ac) { sg.gain.value = on ? 0 : OPT.se / 10 * 0.8; xg.gain.value = on ? 0 : OPT.se / 10 * 1.15; } };
  const FX = {
    name: t => { tone(70, t, 0.5, 0.4, 'sine', sg, 45); tone(70, t + 0.3, 0.6, 0.4, 'sine', sg, 45); }, finish: t => { nz(t, 0.9, 0.9, 300, sg, 0.5); tone(120, t, 0.8, 0.45, 'sawtooth', sg, 32); }, ash: t => nz(t, 1.2, 0.3, 500, sg, 0.7),
    bell: t => { for (let i = 0; i < 3; i++) ring(t + i * 0.75, 392, 0.22); }, toll: t => { ring(t, 196, 0.26); ring(t + 1.3, 196, 0.22); }, steps: t => { for (let i = 0; i < 7; i++) { nz(t + i * 0.17, 0.12, 1.5, 300 + i % 2 * 90, sg, 0.7, 'lowpass'); nz(t + i * 0.17, 0.05, 0.5, 1100, sg); }; }, hooves: t => { for (let i = 0; i < 12; i++) nz(t + (i >> 2) * 0.36 + [0, 0.08, 0.15, 0.2][i % 4], 0.09, 0.7 + (i >> 2) * 0.35, 420 + i % 3 * 90, sg, 0.7, 'lowpass'); },
    horn: t => { tone(196, t, 0.45, 0.2, 'sawtooth', sg); tone(294, t + 0.42, 1, 0.2, 'sawtooth', sg); tone(147, t + 0.42, 1, 0.14, 'triangle', sg); }, gate: t => { nz(t, 1.6, 1.6, 240, sg, 0.6, 'lowpass'); for (let i = 0; i < 6; i++) nz(t + i * 0.16, 0.1, 0.9, 700, sg, 2); nz(t + 1, 0.5, 2, 200, sg, 0.5, 'lowpass'); tone(62, t + 1, 0.4, 0.3, 'sine', sg); }, rustle: t => { for (let i = 0; i < 4; i++) nz(t + i * 0.11 + i % 2 * 0.05, 0.16, 0.5, 3000 + i * 400, sg, 0.8); },
    grind: t => { for (let i = 0; i < 3; i++) { const q = t + i * 0.57; for (let j = 0; j < 6; j++) { nz(q + j * 0.055, 0.05, 0.8, 1500 + j % 2 * 700, sg, 4); tone(118 - j * 3, q + j * 0.055, 0.05, 0.07, 'square', sg, 90); } nz(q, 0.42, 1.3, 220, sg, 0.6, 'lowpass'); } }, thud: t => { nz(t, 0.5, 2.4, 170, sg, 0.5, 'lowpass'); tone(58, t, 0.4, 0.34, 'sine', sg, 40); nz(t, 0.09, 0.5, 1300, sg, 1.5); },
    wings: t => { for (let i = 0; i < 3; i++) { nz(t + i * 0.24, 0.2, 0.75, 330, sg, 0.7); nz(t + i * 0.24 + 0.09, 0.12, 0.2, 1500, sg, 0.7); } }, gust: t => { nz(t, 1.9, 0.5, 520, sg, 0.8); nz(t + 0.35, 1.5, 0.3, 900, sg, 1.2); }, rush: t => { nz(t, 1.9, 1.1, 620, sg, 0.5); nz(t + 0.1, 1.6, 0.5, 1700, sg, 0.6); nz(t, 1.4, 1.2, 180, sg, 0.5, 'lowpass'); },
    rocks: t => { nz(t, 1.6, 1.6, 170, sg, 0.5, 'lowpass'); for (let i = 0; i < 9; i++) { const q = t + 0.42 + i * 0.075 + R() * 0.05; nz(q, 0.16, 1.7, 230 + R() * 160, sg, 0.7, 'lowpass'); nz(q, 0.05, 0.4, 1100 + R() * 700, sg, 1.4); } }, creak: t => { tone(210, t, 0.32, 0.07, 'sawtooth', sg, 150); tone(260, t + 0.18, 0.2, 0.05, 'sawtooth', sg, 190); nz(t + 0.26, 0.3, 1.4, 260, sg, 0.7, 'lowpass'); }, steps1: t => { for (let i = 0; i < 3; i++) nz(t + i * 0.17, 0.12, 1.5, 300 + i % 2 * 90, sg, 0.7, 'lowpass'); },
    hum: t => { [196, 294, 392].forEach((f, i) => tone(f, t + i * 0.3, 2.4 - i * 0.3, 0.06, 'sine', sg)); }, dawn: t => { [[55, 0], [62, 0.35], [67, 0.7], [71, 1.05], [74, 1.4]].forEach(([n, q]) => { tone(fq(n), t + q, 2.6 - q * 0.6, 0.075, 'triangle', sg); tone(fq(n + 12), t + q + 0.05, 2 - q * 0.6, 0.03, 'sine', sg); }); },
    puff: t => { nz(t, 0.35, 0.16, 900, sg, 0.6); tone(330, t + 0.02, 0.5, 0.05, 'sine', sg, 165); }, blaze: t => { nz(t, 1.9, 1.5, 420, sg, 0.5, 'lowpass'); nz(t, 1.4, 0.35, 1500, sg, 0.4); for (let i = 0; i < 16; i++) nz(t + 0.1 + i * 0.055 + R() * 0.04, 0.05, 0.4 + R() * 0.6, 1600 + R() * 2600, sg, 1.2); }, cheer: t => { for (let i = 0; i < 26; i++) voice(t + R() * 0.8, 0.13, sg); },
    cur: t => tone(880, t, 0.03, 0.06, 'p50', sg), ok: t => { tone(660, t, 0.05, 0.1, 'p25', sg); tone(990, t + 0.05, 0.07, 0.1, 'p25', sg); }, no: t => tone(300, t, 0.09, 0.1, 'p25', sg, 190), step: t => nz(t, 0.05, 0.12, 700, sg), hoof: t => { nz(t, 0.05, 0.2, 420, sg); nz(t + 0.07, 0.04, 0.14, 520, sg); }, fly: t => nz(t, 0.16, 0.12, 500, sg, 0.5),
    swing: t => nz(t, 0.13, 0.2, 1700, sg, 1.4), hit: t => { nz(t, 0.14, 0.5, 900, sg); tone(190, t, 0.12, 0.35, 'square', sg, 60); }, clang: t => { tone(1250, t, 0.16, 0.12, 'square', sg, 1100); tone(1870, t, 0.12, 0.08, 'square', sg); }, crit: t => { nz(t, 0.35, 0.7, 700, sg, 0.5); tone(320, t, 0.3, 0.4, 'sawtooth', sg, 45); nz(t + 0.05, 0.25, 0.4, 3000, sg); }, miss: t => nz(t, 0.18, 0.14, 2600, sg, 2), bow: t => { tone(500, t, 0.07, 0.16, 'p25', sg, 1300); nz(t + 0.04, 0.12, 0.16, 3200, sg, 2); },
    fire: t => { nz(t, 0.6, 0.5, 500, sg, 0.4); tone(110, t, 0.5, 0.25, 'sawtooth', sg, 50); }, thunder: t => { for (let i = 0; i < 5; i++) nz(t + i * 0.05, 0.12, 0.55, 1200 + i * 500, sg, 0.4); tone(70, t, 0.5, 0.4, 'square', sg, 35); }, wind: t => { nz(t, 0.5, 0.35, 1800, sg, 2.5); nz(t + 0.12, 0.4, 0.3, 2600, sg, 3); }, light: t => { for (let i = 0; i < 6; i++) tone(700 + i * 220, t + i * 0.045, 0.2, 0.09, 'triangle', sg); nz(t + 0.25, 0.3, 0.25, 4000, sg); }, dark: t => { tone(90, t, 0.7, 0.4, 'sawtooth', sg, 40); tone(133, t, 0.6, 0.2, 'square', sg, 60); nz(t + 0.1, 0.5, 0.25, 300, sg); },
    heal: t => { [72, 76, 79, 84, 88].forEach((n, i) => tone(fq(n), t + i * 0.07, 0.3, 0.1, 'triangle', sg)); }, bad: t => { [70, 66, 63, 58].forEach((n, i) => tone(fq(n), t + i * 0.09, 0.2, 0.1, 'p25', sg)); }, warp: t => { tone(300, t, 0.5, 0.15, 'triangle', sg, 2400); }, die: t => { tone(240, t, 0.5, 0.2, 'p25', sg, 50); nz(t, 0.3, 0.2, 400, sg); }, door: t => { nz(t, 0.25, 0.4, 250, sg); tone(90, t + 0.05, 0.25, 0.25, 'square', sg, 60); }, gold: t => { tone(1320, t, 0.07, 0.1, 'p25', sg); tone(1760, t + 0.07, 0.16, 0.1, 'p25', sg); }, up: t => tone(880, t, 0.09, 0.12, 'p25', sg, 1320), xp: t => tone(1200, t, 0.02, 0.05, 'p50', sg), crash: t => { nz(t, 0.8, 0.8, 200, sg, 0.3, 'lowpass'); nz(t, 0.4, 0.4, 900, sg, 0.4); }, skill: t => { [79, 83, 86, 91].forEach((n, i) => tone(fq(n), t + i * 0.03, 0.14, 0.1, 'p25', sg)); }, dance: t => { [76, 79, 83, 79, 86].forEach((n, i) => tone(fq(n), t + i * 0.1, 0.16, 0.1, 'triangle', sg)); },
  };
  const se = k => { if (!ac || !OPT.se) return; if (Pack.play(k === 'step' && S && S.indoor ? 'stone' : k)) return; if (FX[k]) try { FX[k](ac.currentTime + 0.005); } catch (e) { /* 音は失敗しても無視 */ } };
  return { init, early: Pack.early, bgm, hush, amb, near, sleepy, get pack() { return [Pack.n, Pack.ng]; }, get river() { return nr ? nr.v : 0; }, get quiet() { return quiet; }, get bed() { return ab ? ab.k : ''; }, se, jingle, vol, get now() { return cur ? cur.k : want; }, get src() { return cur && (cur.buf || cur.el) ? cur.f.f : cur && cur.s ? 'synth' : ''; }, get at() { return cur && cur.buf ? ac.currentTime - cur.t0 : cur && cur.el ? cur.el.currentTime : 0; }, get held() { return [...songs].filter(x => x[1].n).map(x => [x[0], x[1].n]); }, SONGS, FILES, parse };
})();
