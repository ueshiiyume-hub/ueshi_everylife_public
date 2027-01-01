'use strict';
/* ============================================================
 * 残照のアルディア — ゲームデータ定義
 * （武器・道具・兵種・スキル・登場人物）
 * ============================================================ */
const D = {};

D.STATS = ['hp', 'str', 'mag', 'skl', 'spd', 'lck', 'def', 'bld', 'mv'];
D.SNAME = { hp: 'ＨＰ', str: '力', mag: '魔力', skl: '技', spd: '速さ', lck: '運', def: '守備', bld: '体格', mv: '移動' };
D.CAP = { hp: 60, str: 20, mag: 20, skl: 20, spd: 20, lck: 20, def: 20, bld: 20, mv: 12 };
D.RANK = ['E', 'D', 'C', 'B', 'A'];
D.WEXP = 30; // 武器レベルが1段階上がるのに必要な使用回数
D.WTYPE = { sword: '剣', lance: '槍', axe: '斧', bow: '弓', fire: '理魔法', light: '光魔法', dark: '闇魔法', staff: '杖' };
D.MAGIC = { fire: 1, light: 1, dark: 1 };

/* ---------- 武器 ---------- */
// t種別 r必要Lv m威力 h命中 c必殺 w重さ g射程 u耐久 p価格 e特効
const W = (n, t, r, m, h, c, w, g, u, p, x = {}) => Object.assign({ n, t, r, m, h, c, w, g, u, p, k: 'w' }, x);
D.items = {
  // 剣
  slimsword: W('細身の剣', 'sword', 0, 4, 90, 5, 2, [1, 1], 40, 400),
  ironsword: W('鉄の剣', 'sword', 0, 6, 80, 0, 6, [1, 1], 45, 480),
  steelsword: W('鋼の剣', 'sword', 1, 9, 70, 0, 10, [1, 1], 35, 800),
  armorsword: W('鎧断ちの剣', 'sword', 1, 8, 75, 0, 9, [1, 1], 25, 1400, { e: ['armor'], d: '重装に特効' }),
  killsword: W('必殺の剣', 'sword', 2, 8, 80, 30, 7, [1, 1], 25, 1900, { d: '必殺が出やすい' }),
  boltsword: W('雷光の剣', 'sword', 2, 7, 75, 0, 9, [1, 2], 25, 2200, { mg: 1, d: '魔力で攻撃する間接剣' }),
  twinsword: W('双牙の剣', 'sword', 3, 8, 75, 0, 9, [1, 1], 30, 3200, { br: 1, d: '攻め込むと２回攻撃' }),
  silversword: W('銀の剣', 'sword', 3, 13, 80, 0, 8, [1, 1], 25, 2600),
  rapier: W('暁の細剣', 'sword', 0, 6, 90, 10, 3, [1, 1], 60, 0, { prf: 'yuris', e: ['armor', 'horse'], d: 'ユリス専用／重装と騎馬に特効' }),
  regalia: W('王剣アルディオン', 'sword', 0, 14, 90, 10, 6, [1, 2], 60, 0, { prf: 'yuris', e: ['armor'], b: { def: 3, mag: 5 }, d: 'ユリス専用／守備+3 魔力+5' }),
  // 槍
  slimlance: W('細身の槍', 'lance', 0, 5, 85, 5, 4, [1, 1], 40, 420),
  ironlance: W('鉄の槍', 'lance', 0, 7, 75, 0, 8, [1, 1], 45, 500),
  steellance: W('鋼の槍', 'lance', 1, 10, 65, 0, 13, [1, 1], 35, 840),
  javelin: W('手槍', 'lance', 1, 6, 65, 0, 10, [1, 2], 25, 700, { d: '間接攻撃ができる' }),
  horselance: W('馬斬りの槍', 'lance', 1, 8, 70, 0, 11, [1, 1], 25, 1300, { e: ['horse'], d: '騎馬に特効' }),
  killlance: W('必殺の槍', 'lance', 2, 9, 75, 30, 9, [1, 1], 25, 1900, { d: '必殺が出やすい' }),
  silverlance: W('銀の槍', 'lance', 3, 14, 75, 0, 10, [1, 1], 25, 2700),
  dragonlance: W('竜牙の槍', 'lance', 0, 15, 85, 10, 11, [1, 2], 30, 0, { prf: 'volg', d: 'ヴォルグ専用' }),
  // 斧
  ironaxe: W('鉄の斧', 'axe', 0, 8, 68, 0, 10, [1, 1], 45, 460),
  steelaxe: W('鋼の斧', 'axe', 1, 12, 58, 0, 15, [1, 1], 35, 780),
  handaxe: W('手斧', 'axe', 1, 7, 58, 0, 12, [1, 2], 25, 680, { d: '間接攻撃ができる' }),
  hammer: W('戦槌', 'axe', 1, 10, 58, 0, 15, [1, 1], 25, 1200, { e: ['armor'], d: '重装に特効' }),
  killaxe: W('必殺の斧', 'axe', 2, 10, 68, 30, 11, [1, 1], 25, 1900, { d: '必殺が出やすい' }),
  silveraxe: W('銀の斧', 'axe', 3, 16, 68, 0, 12, [1, 1], 25, 2700),
  // 弓
  ironbow: W('鉄の弓', 'bow', 0, 6, 78, 0, 5, [2, 2], 45, 480, { e: ['fly'], d: '飛行に特効' }),
  steelbow: W('鋼の弓', 'bow', 1, 9, 68, 0, 10, [2, 2], 35, 820, { e: ['fly'], d: '飛行に特効' }),
  longbow: W('長弓', 'bow', 1, 6, 68, 0, 9, [2, 3], 25, 1300, { e: ['fly'], d: '射程２～３／飛行に特効' }),
  killbow: W('必殺の弓', 'bow', 2, 9, 78, 30, 7, [2, 2], 25, 1900, { e: ['fly'], d: '必殺が出やすい／飛行に特効' }),
  silverbow: W('銀の弓', 'bow', 3, 13, 78, 0, 8, [2, 2], 25, 2600, { e: ['fly'], d: '飛行に特効' }),
  // 魔法
  fire: W('ファイア', 'fire', 0, 5, 90, 0, 4, [1, 2], 40, 560),
  wind: W('ウィンド', 'fire', 0, 4, 95, 0, 2, [1, 2], 40, 620, { e: ['fly'], d: '飛行に特効' }),
  thunder: W('サンダー', 'fire', 1, 7, 80, 10, 7, [1, 2], 30, 900),
  volcan: W('ボルカン', 'fire', 3, 12, 82, 5, 10, [1, 2], 20, 2600),
  meteor: W('メテオ', 'fire', 2, 6, 65, 0, 12, [3, 9], 5, 3000, { d: '射程３～９の遠距離魔法' }),
  light: W('ライト', 'light', 0, 6, 90, 5, 4, [1, 2], 35, 800),
  saint: W('セイント', 'light', 2, 10, 85, 10, 7, [1, 2], 25, 2200),
  shadow: W('シャドウ', 'dark', 0, 7, 78, 0, 7, [1, 2], 35, 800),
  venom: W('ヴェノム', 'dark', 1, 6, 80, 0, 7, [1, 2], 20, 1200, { ps: 1, d: '当たると毒を受ける' }),
  obsidian: W('黒曜の書', 'dark', 0, 11, 88, 5, 8, [1, 2], 40, 0, { prf: 'zahak', d: 'ザハク専用' }),
  // 杖  ex:経験値 ft:疲労
  heal: { n: '癒しの杖', k: 's', t: 'staff', r: 0, fx: 'heal', v: 10, g: [1, 1], u: 30, p: 500, ex: 14, ft: 1, d: '隣の味方のＨＰを回復（10＋魔力）', w: 2 },
  mend: { n: '治癒の杖', k: 's', t: 'staff', r: 1, fx: 'heal', v: 20, g: [1, 1], u: 20, p: 1000, ex: 18, ft: 2, d: '隣の味方のＨＰを大きく回復（20＋魔力）', w: 3 },
  physic: { n: '遠癒の杖', k: 's', t: 'staff', r: 2, fx: 'heal', v: 10, g: [1, 7], u: 10, p: 2000, ex: 25, ft: 3, d: '離れた味方のＨＰを回復（射程１～７）', w: 4 },
  restore: { n: '清めの杖', k: 's', t: 'staff', r: 1, fx: 'restore', g: [1, 1], u: 10, p: 900, ex: 25, ft: 2, d: '状態異常を治す', w: 3 },
  sleep: { n: '眠りの杖', k: 's', t: 'staff', r: 2, fx: 'sleep', g: [1, 6], u: 4, p: 2400, ex: 35, ft: 4, foe: 1, d: '敵を眠らせる（射程１～６）', w: 4 },
  silence: { n: '沈黙の杖', k: 's', t: 'staff', r: 2, fx: 'silence', g: [1, 6], u: 4, p: 2000, ex: 35, ft: 4, foe: 1, d: '敵の魔法と杖を封じる（射程１～６）', w: 4 },
  warp: { n: '転移の杖', k: 's', t: 'staff', r: 2, fx: 'warp', g: [1, 1], u: 3, p: 4500, ex: 40, ft: 5, d: '隣の味方を10マス以内へ飛ばす', w: 4 },
  // 道具
  vuln: { n: '傷薬', k: 'i', fx: 'heal', v: 15, u: 5, p: 250, d: 'ＨＰを15回復', w: 1 },
  elixir: { n: '特効薬', k: 'i', fx: 'heal', v: 99, u: 3, p: 1500, d: 'ＨＰを全回復', w: 1 },
  antidote: { n: '毒消し', k: 'i', fx: 'cure', u: 3, p: 100, d: '毒を治す', w: 1 },
  sdrink: { n: '活力の酒', k: 'i', fx: 'fat', u: 1, p: 900, d: '疲労を０にする', w: 1 },
  torch: { n: 'たいまつ', k: 'i', fx: 'torch', u: 4, p: 200, d: '索敵マップで視界を広げる', w: 1 },
  doorkey: { n: '扉の鍵', k: 'i', fx: 'door', u: 2, p: 300, d: '扉を開ける', w: 1 },
  chestkey: { n: '宝の鍵', k: 'i', fx: 'chest', u: 1, p: 300, d: '宝箱を開ける', w: 1 },
  lockpick: { n: '開錠具', k: 'i', fx: 'pick', u: 30, p: 1200, d: '盗賊専用／扉と宝箱を開ける', w: 1 },
  crest: { n: '叙勲の証', k: 'i', fx: 'promo', u: 1, p: 5000, d: 'Lv10以上の者が上級職になる', w: 1 },
  strring: { n: '剛力の腕輪', k: 'i', fx: 'st', st: 'str', v: 2, u: 1, p: 4000, d: '力+2', w: 1 },
  magring: { n: '叡智の腕輪', k: 'i', fx: 'st', st: 'mag', v: 2, u: 1, p: 4000, d: '魔力+2', w: 1 },
  sklring: { n: '匠の腕輪', k: 'i', fx: 'st', st: 'skl', v: 3, u: 1, p: 3000, d: '技+3', w: 1 },
  spdring: { n: '疾風の腕輪', k: 'i', fx: 'st', st: 'spd', v: 2, u: 1, p: 4000, d: '速さ+2', w: 1 },
  defring: { n: '守護の腕輪', k: 'i', fx: 'st', st: 'def', v: 2, u: 1, p: 4000, d: '守備+2', w: 1 },
  bldring: { n: '巨人の腕輪', k: 'i', fx: 'st', st: 'bld', v: 3, u: 1, p: 3000, d: '体格+3', w: 1 },
  boots: { n: '飛脚の靴', k: 'i', fx: 'st', st: 'mv', v: 2, u: 1, p: 6000, d: '移動+2', w: 1 },
  // 星の書：持っているだけで成長率上昇＋必殺無効
  sunbook: { n: '陽の星書', k: 'b', gr: { hp: 30, str: 20, def: 10 }, u: 0, p: 0, d: '所持中：HP・力・守備が伸びやすい／必殺を受けない', w: 1 },
  moonbook: { n: '月の星書', k: 'b', gr: { mag: 25, skl: 15, lck: 20 }, u: 0, p: 0, d: '所持中：魔力・技・運が伸びやすい／必殺を受けない', w: 1 },
  starbook: { n: '風の星書', k: 'b', gr: { spd: 30, skl: 20, mv: 3 }, u: 0, p: 0, d: '所持中：速さ・技が伸びやすい／必殺を受けない', w: 1 },
};
for (const k in D.items) D.items[k].id = k;

/* ---------- スキル ---------- */
D.skills = {
  adept: { n: '連続', d: '攻撃速度％の確率で２回続けて攻撃する' },
  vantage: { n: '待ち伏せ', d: '敵に攻め込まれたとき、先に反撃する' },
  wrath: { n: '怒り', d: 'ＨＰが半分以下のとき、反撃が必ず必殺になる' },
  charge: { n: '突撃', d: '攻め込んだとき、確率でもう一度戦闘を続ける' },
  miracle: { n: '祈り', d: '倒される攻撃を、運×３％の確率で避ける' },
  sol: { n: '陽光剣', d: '技％の確率で、与えたダメージ分ＨＰを回復' },
  luna: { n: '月影剣', d: '技％の確率で、敵の守備を無視し必中' },
  astra: { n: '流星剣', d: '技％の確率で、威力半減の５連撃' },
  shield: { n: '大盾', d: 'レベル％の確率で攻撃を完全に防ぐ' },
  nihil: { n: '見切り', d: '相手のスキルを封じる' },
  charisma: { n: '威光', d: '３マス以内の味方の命中・回避+10' },
  steal: { n: '盗む', d: '自分より遅い敵から持ち物を盗む（自分の体格以下の重さ）' },
  dance: { n: '舞う', d: '隣の行動済みの味方を再び動けるようにする' },
  canto: { n: '再移動', d: '行動後、残りの移動力で移動できる' },
  renewal: { n: '再生', d: '自軍フェイズ開始時にＨＰを10％回復' },
};

/* ---------- 兵種 ---------- */
// mt:移動タイプ w:武器適性 b:敵の初期値 g:敵の成長率 (hp str mag skl spd lck def bld)
const C = (n, mv, mt, w, b, g, x = {}) => Object.assign({ n, mv, mt, w, b, g, sk: [] }, x);
D.classes = {
  lord: C('公子', 5, 'foot', ['sword'], [20, 5, 1, 5, 6, 4, 3, 7], [70, 45, 15, 50, 50, 50, 35, 5], { look: 'lord', up: 'prince', sk: ['charisma'] }),
  prince: C('暁の王子', 6, 'foot', ['sword', 'lance'], [28, 8, 4, 9, 10, 6, 7, 8], [70, 45, 15, 50, 50, 50, 35, 5], { look: 'lord', adv: 1, sk: ['charisma', 'luna'], pb: { hp: 8, str: 3, mag: 3, skl: 3, spd: 3, def: 4, bld: 1, mv: 1 } }),
  soldier: C('兵士', 5, 'foot', ['lance'], [20, 4, 0, 3, 3, 0, 3, 8], [70, 40, 0, 35, 30, 10, 28, 0], { look: 'soldier', up: 'guard' }),
  guard: C('近衛兵', 6, 'foot', ['lance', 'sword'], [30, 9, 0, 9, 8, 3, 9, 10], [70, 42, 0, 40, 34, 15, 32, 0], { look: 'soldier', adv: 1, sk: ['shield'], pb: { hp: 6, str: 3, skl: 3, spd: 3, def: 3, bld: 2, mv: 1 } }),
  fighter: C('戦士', 5, 'foot', ['axe'], [25, 6, 0, 4, 5, 1, 3, 12], [80, 45, 0, 35, 35, 15, 25, 0], { look: 'fighter', up: 'warrior' }),
  warrior: C('闘将', 6, 'foot', ['axe', 'bow'], [36, 11, 0, 9, 9, 3, 7, 14], [80, 45, 0, 35, 35, 15, 25, 0], { look: 'fighter', adv: 1, sk: ['wrath'], pb: { hp: 6, str: 3, skl: 2, spd: 2, def: 3, bld: 2, mv: 1 } }),
  bandit: C('山賊', 5, 'bandit', ['axe'], [23, 5, 0, 2, 4, 0, 2, 11], [75, 42, 0, 28, 28, 5, 20, 0], { look: 'bandit' }),
  merc: C('傭兵', 5, 'foot', ['sword'], [23, 6, 0, 7, 7, 1, 4, 9], [70, 40, 0, 45, 40, 15, 28, 0], { look: 'merc', up: 'hero' }),
  hero: C('勇将', 6, 'foot', ['sword', 'axe'], [33, 10, 0, 12, 11, 3, 8, 10], [70, 40, 0, 45, 40, 15, 28, 0], { look: 'merc', adv: 1, sk: ['charge'], pb: { hp: 5, str: 2, skl: 3, spd: 3, def: 3, bld: 1, mv: 1 } }),
  myrm: C('剣士', 5, 'foot', ['sword'], [20, 5, 0, 9, 9, 2, 3, 7], [60, 38, 0, 50, 50, 20, 18, 0], { look: 'myrm', up: 'smaster' }),
  smaster: C('剣聖', 6, 'foot', ['sword'], [29, 9, 0, 14, 15, 4, 6, 8], [60, 38, 0, 50, 50, 20, 18, 0], { look: 'myrm', adv: 1, sk: ['adept'], pb: { hp: 4, str: 3, skl: 3, spd: 3, def: 2, bld: 1, mv: 1 } }),
  thief: C('盗賊', 6, 'foot', ['sword'], [18, 3, 0, 5, 9, 2, 2, 6], [55, 30, 0, 45, 50, 20, 15, 0], { look: 'thief', up: 'rogue', sk: ['steal'] }),
  rogue: C('密偵', 7, 'foot', ['sword', 'bow'], [26, 7, 0, 11, 14, 5, 5, 7], [55, 30, 0, 45, 50, 20, 15, 0], { look: 'thief', adv: 1, sk: ['steal', 'nihil'], pb: { hp: 5, str: 3, skl: 3, spd: 2, def: 3, bld: 2, mv: 1 } }),
  archer: C('弓兵', 5, 'foot', ['bow'], [19, 4, 0, 4, 4, 1, 3, 7], [60, 40, 0, 45, 35, 15, 20, 0], { look: 'archer', up: 'sniper' }),
  sniper: C('狙撃手', 6, 'foot', ['bow'], [28, 9, 0, 13, 9, 3, 6, 8], [60, 40, 0, 45, 35, 15, 20, 0], { look: 'archer', adv: 1, sk: ['adept'], pb: { hp: 5, str: 3, skl: 3, spd: 2, def: 3, bld: 1, mv: 1 } }),
  armor: C('重装兵', 4, 'armor', ['lance'], [24, 6, 0, 3, 1, 0, 8, 13], [75, 45, 0, 35, 15, 10, 38, 0], { look: 'armor', up: 'general', ef: ['armor'] }),
  general: C('重将', 5, 'armor', ['lance', 'sword', 'axe'], [37, 11, 0, 9, 5, 2, 14, 15], [75, 45, 0, 35, 15, 10, 38, 0], { look: 'armor', adv: 1, ef: ['armor'], sk: ['shield'], pb: { hp: 6, str: 3, skl: 3, spd: 2, def: 3, bld: 1, mv: 1 } }),
  cav: C('騎兵', 8, 'horse', ['lance', 'sword'], [22, 5, 0, 5, 5, 1, 5, 9], [65, 40, 0, 40, 38, 15, 28, 0], { look: 'cav', up: 'paladin', ef: ['horse'], hs: 1, fw: ['sword'], fmv: 5 }),
  paladin: C('聖騎士', 9, 'horse', ['lance', 'sword'], [31, 9, 3, 10, 9, 3, 9, 10], [65, 40, 0, 40, 38, 15, 28, 0], { look: 'cav', adv: 1, ef: ['horse'], hs: 1, fw: ['sword'], fmv: 6, pb: { hp: 5, str: 3, mag: 2, skl: 3, spd: 2, def: 3, bld: 1, mv: 1 } }),
  gknight: C('大騎士', 9, 'horse', ['lance', 'axe', 'sword'], [36, 12, 1, 10, 9, 3, 11, 13], [70, 42, 0, 40, 35, 15, 32, 0], { look: 'gcav', adv: 1, ef: ['horse'], hs: 1, fw: ['sword', 'axe'], fmv: 5 }),
  mage: C('魔道士', 5, 'mage', ['fire'], [17, 0, 5, 4, 5, 1, 1, 5], [50, 5, 45, 38, 38, 15, 12, 0], { look: 'mage', up: 'sage' }),
  sage: C('賢者', 6, 'mage', ['fire', 'light', 'staff'], [26, 2, 11, 10, 10, 3, 4, 6], [50, 5, 45, 38, 38, 15, 12, 0], { look: 'mage', adv: 1, sk: ['adept'], pb: { hp: 5, str: 1, mag: 3, skl: 3, spd: 2, def: 3, bld: 1, mv: 1 } }),
  dark: C('呪術師', 5, 'mage', ['dark'], [20, 0, 6, 4, 4, 0, 2, 6], [55, 5, 45, 35, 30, 10, 15, 0], { look: 'dark' }),
  dbishop: C('闇司祭', 6, 'mage', ['dark', 'staff'], [30, 2, 12, 10, 8, 2, 6, 8], [55, 5, 45, 35, 30, 10, 15, 0], { look: 'dark', adv: 1 }),
  priest: C('僧侶', 5, 'mage', ['staff'], [16, 0, 5, 3, 5, 3, 1, 5], [45, 5, 42, 35, 35, 30, 10, 0], { look: 'priest', up: 'bishop' }),
  monk: C('修道士', 5, 'mage', ['light'], [18, 0, 6, 5, 5, 3, 1, 6], [50, 5, 42, 38, 35, 30, 12, 0], { look: 'priest', up: 'bishop' }),
  bishop: C('司祭', 6, 'mage', ['light', 'staff'], [26, 1, 11, 9, 9, 6, 4, 6], [50, 5, 42, 38, 35, 30, 12, 0], { look: 'priest', adv: 1, sk: ['renewal'], pb: { hp: 5, str: 1, mag: 3, skl: 2, spd: 2, def: 3, bld: 1, mv: 1 } }),
  dancer: C('踊り子', 5, 'foot', ['sword'], [16, 1, 2, 4, 8, 8, 1, 4], [50, 20, 20, 40, 60, 60, 12, 0], { look: 'dancer', sk: ['dance'] }),
  griffon: C('翼騎兵', 8, 'fly', ['lance', 'sword'], [21, 5, 2, 7, 9, 3, 4, 6], [60, 38, 15, 45, 48, 25, 20, 0], { look: 'griffon', up: 'griflord', ef: ['fly'], hs: 1, fw: ['sword'], fmv: 5 }),
  griflord: C('翼将', 9, 'fly', ['lance', 'sword'], [29, 9, 5, 11, 13, 5, 7, 8], [60, 38, 15, 45, 48, 25, 20, 0], { look: 'griffon', adv: 1, ef: ['fly'], hs: 1, fw: ['sword'], fmv: 6, sk: ['charge'], pb: { hp: 5, str: 3, mag: 2, skl: 2, spd: 2, def: 3, bld: 2, mv: 1 } }),
  wyvern: C('飛竜騎兵', 8, 'fly', ['lance', 'axe'], [27, 7, 0, 6, 6, 1, 8, 11], [70, 42, 0, 38, 32, 10, 32, 0], { look: 'wyvern', ef: ['fly'], hs: 1, fw: ['sword'], fmv: 5 }),
  governor: C('帝国総督', 5, 'armor', ['lance', 'sword', 'axe'], [48, 15, 5, 14, 11, 6, 15, 20], [0, 0, 0, 0, 0, 0, 0, 0], { look: 'governor', adv: 1, ef: ['armor'], sk: ['shield'] }),
  cart: C('荷車', 4, 'armor', [], [22, 1, 0, 0, 0, 2, 3, 10], [60, 10, 0, 10, 5, 20, 20, 0], { look: 'civ' }),
  civ: C('民', 5, 'foot', [], [14, 1, 0, 1, 3, 3, 0, 5], [40, 10, 0, 10, 20, 30, 5, 0], { look: 'civ' }),
};
for (const k in D.classes) {
  const c = D.classes[k]; c.id = k;
  if (c.hs) c.sk = c.sk.concat('canto');
}

/* ---------- 登場人物 ---------- */
// st:hp str mag skl spd lck def bld / gr:同順＋mv  ld指揮 ms再行動 pcc追撃必殺係数
const P = (n, cls, lv, st, gr, x) => Object.assign({ n, cls, lv, st, gr, ld: 0, ms: 0, pcc: 1, sk: [], items: [], wr: {}, sup: {} }, x);
D.chars = {
  yuris: P('ユリス', 'lord', 1, [22, 5, 1, 5, 6, 5, 3, 6], [80, 45, 20, 50, 50, 55, 35, 12, 2], {
    ld: 2, ms: 1, pcc: 3, wr: { sword: 0 }, items: ['rapier', 'ironsword', 'vuln'], sup: { elna: 10, gareth: 10 },
    face: { hair: '#5b7fb8', hs: 'short', eye: '#3d63a8', skin: 0, top: '#2f5a9c', trim: '#e2c275', out: 'cape', band: '#e2c275' },
    tt: 'アルディアの王子',
    bio: 'アルディア王国の遺児。十年前の落城から逃れ、辺境の村フィオで育つ。',
    ep: ['アルディア国王', 'ユリスは王になると、まず、重かった税を軽くした。捕まえた帝国の兵も、罰することなく、家族の待つ故郷へ帰してやった。人々は親しみをこめて、ユリスを「残照王」と呼んだという。'] }),
  gareth: P('ガレス', 'paladin', 5, [35, 10, 3, 11, 10, 5, 10, 11], [40, 20, 5, 20, 15, 15, 15, 3, 1], {
    ms: 1, pcc: 1, wr: { lance: 3, sword: 2 }, items: ['ironlance', 'javelin', 'ironsword'], sup: { yuris: 10, ragnar: 10 },
    face: { hair: '#9a9a96', hs: 'back', eye: '#5a5148', skin: 1, top: '#6b7078', trim: '#b9c0c4', out: 'armor', beard: 1, old: 1, brow: 1 },
    tt: '先王に仕えた老騎士',
    bio: '先王に仕えた老騎士。落城の夜、幼いユリスを抱いて炎の中を駆けた。',
    ep: ['老騎士', '戦が終わると、ガレスは槍を置き、フィオの村で暮らしはじめた。村の丘に、十年前の夜に亡くなった仲間たちの墓を建て、毎朝、一人ずつ名前を呼んで話しかけている。'] }),
  miley: P('ミレイ', 'archer', 2, [19, 5, 1, 7, 6, 6, 3, 6], [65, 45, 10, 60, 50, 45, 22, 5, 1], {
    ms: 1, pcc: 3, wr: { bow: 0 }, items: ['ironbow', 'vuln'], sup: { orgh: 10, rent: 5 },
    face: { hair: '#7b9a4c', hs: 'pony', eye: '#5c7a2c', skin: 0, top: '#5f7a42', trim: '#c9a566', out: 'cloth', f: 1 },
    tt: 'フィオの村の狩人',
    bio: 'フィオの村の猟師の娘。口は悪いが面倒見がよく、誰よりも目がいい。',
    ep: ['フィオの狩人', '王を守る騎士になってほしいと三度も頼まれたが、「村のほうが好きなの！」と全部断って、フィオへ帰った。今日も森では、弟子を叱るミレイの元気な声が響いている。'] }),
  orgh: P('オルグ', 'fighter', 3, [28, 8, 0, 4, 5, 3, 4, 13], [90, 50, 3, 38, 35, 28, 32, 12, 1], {
    pcc: 2, wr: { axe: 1 }, items: ['ironaxe', 'handaxe'], sup: { miley: 10, yona: 5 },
    face: { hair: '#8c4a2c', hs: 'wild', eye: '#6a3a1c', skin: 2, top: '#8a5a34', trim: '#d8b87a', out: 'fur', brow: 1, stub: 1 },
    tt: 'フィオの村の木こり',
    bio: 'フィオの村の木こり。口数は少ないが、担いだ者を決して落とさない。',
    ep: ['木こり', 'オルグは、戦で焼けた村を回り、家を一軒ずつ建て直していった。泣いてお礼を言われると、いつも困った顔で頭をかく。でも、その日の夕飯は、とてもうれしそうに食べたという。'] }),
  elna: P('エルナ', 'priest', 1, [17, 1, 6, 4, 6, 8, 1, 5], [50, 12, 55, 40, 50, 60, 15, 5, 1], {
    ms: 2, pcc: 1, sk: ['miracle'], wr: { staff: 0 }, items: ['heal', 'vuln'], sup: { yuris: 10, fana: 5 },
    face: { hair: '#e3c777', hs: 'long', eye: '#4a8a86', skin: 0, top: '#eee6d4', trim: '#b5573c', out: 'robe', f: 1 },
    tt: 'フィオの村の僧侶',
    bio: '村の礼拝堂で育った僧侶。ユリスの幼なじみで、彼の出自を知る数少ない一人。',
    ep: ['大聖堂の司祭', 'エルナは、戦で親を亡くした子どもたちのために、みんなで暮らせる家を建てた。王になったユリスも、忙しい仕事をこっそり抜け出しては、子どもたちと遊びに来たという。'] }),
  rent: P('レント', 'cav', 2, [23, 6, 1, 5, 7, 4, 5, 9], [70, 45, 5, 45, 50, 35, 30, 6, 2], {
    ms: 1, pcc: 2, wr: { lance: 0, sword: 0 }, items: ['ironlance', 'slimsword'], sup: { gareth: 10, miley: 5 },
    face: { hair: '#c8743a', hs: 'spiky', eye: '#8a4a1c', skin: 0, top: '#35608f', trim: '#c0c8cc', out: 'armor' },
    tt: 'ガレスの弟子の見習い騎士',
    bio: 'ガレスが育てた見習い騎士。功を焦りがちだが、まっすぐな心の持ち主。',
    ep: ['王国騎士団長', 'レントは、アルディアでいちばん若い騎士団長になった。「腰が高い！　飯は残さず食え！」と、師匠のガレスにそっくりな言葉で、今日も若い騎士たちを鍛えている。'] }),
  nagi: P('ナギ', 'thief', 3, [19, 4, 1, 8, 11, 7, 2, 6], [60, 38, 10, 55, 65, 50, 18, 8, 3], {
    ms: 3, pcc: 4, wr: { sword: 0 }, items: ['slimsword', 'lockpick', 'vuln'], sup: { bram: 10 },
    face: { hair: '#4a3f5e', hs: 'bob', eye: '#8a5fa8', skin: 1, top: '#4c4560', trim: '#c96f4a', out: 'scarf', f: 1 },
    tt: '帝国の倉を狙う盗賊',
    bio: '帝国の倉ばかりを狙う盗賊の少女。盗んだ麦は、いつも貧しい村に消える。',
    ep: ['行方知れず', '勝利を祝う宴の夜、ナギはいなくなった。城の宝物庫からは、銀の匙が一本消えていて、代わりに「給料、もらっとく」と書いた紙があった。それを読んだユリスは、声を上げて笑ったという。'] }),
  vict: P('ヴィクト', 'merc', 6, [29, 9, 0, 11, 10, 3, 6, 10], [70, 45, 5, 50, 42, 22, 32, 5, 1], {
    ms: 1, pcc: 3, sk: ['adept'], wr: { sword: 2 }, items: ['steelsword', 'vuln'], sup: { isane: 10 },
    face: { hair: '#2f2f38', hs: 'mid', eye: '#4a4a5c', skin: 1, top: '#5c3f3a', trim: '#a8a29a', out: 'leather', scar: 1 },
    tt: '村を焼く命令を断った傭兵',
    bio: '帝国に雇われたが、村を焼く命令を拒んで投獄された傭兵。',
    ep: ['旅の傭兵', 'ヴィクトは「次の仕事が決まるまでだ」と言いながら、三年も王都で暮らした。旅立つ朝、ユリスが寂しがると、「麦酒を飲みに、また来るさ」と笑って手を振ったという。'] }),
  rosetta: P('ロゼッタ', 'mage', 4, [18, 1, 8, 6, 8, 5, 2, 5], [50, 10, 58, 45, 50, 35, 18, 4, 1], {
    ms: 1, pcc: 3, sk: ['wrath'], wr: { fire: 1 }, items: ['fire', 'thunder'], sup: { theod: 10 },
    face: { hair: '#b8434e', hs: 'twin', eye: '#c25a2c', skin: 0, top: '#7d2f45', trim: '#e0b45c', out: 'robe', f: 1 },
    tt: '魔道学院を逃げ出した魔道士',
    bio: '帝国の魔道学院を逃げ出した才女。怒らせると手がつけられない。',
    ep: ['王立学院長', 'ロゼッタは、身分もお金も関係なく、誰でも魔法を学べる学院を開いた。入学するとき、生徒は必ず一つだけ約束をする。「自分の魔法で、人の家を焼かないこと」。'] }),
  bram: P('ブラム', 'armor', 5, [31, 9, 0, 6, 4, 4, 11, 14], [80, 48, 0, 38, 28, 30, 45, 5, 1], {
    pcc: 1, sk: ['shield'], wr: { lance: 1 }, items: ['ironlance', 'javelin'], sup: { nagi: 10 },
    face: { hair: '#6b5a48', hs: 'crop', eye: '#5a4a3a', skin: 2, top: '#747c84', trim: '#c98e4a', out: 'heavy', brow: 1 },
    tt: '囚人を逃がした牢番',
    bio: '囚人を見逃した罪で捕らえられた牢番。鎧の中身は、気の優しい大男。',
    ep: ['王都の門番', 'ブラムは、将軍にならないかと誘われたが、「おれは門番がいいです」と断った。ブラムのいる門は、いつも開いている。困っている人が来ると、誰でも笑顔で中へ入れてあげたという。'] }),
  fana: P('ファナ', 'dancer', 2, [18, 2, 3, 5, 9, 9, 2, 5], [55, 25, 30, 45, 60, 65, 18, 5, 2], {
    ms: 1, pcc: 2, sk: ['miracle'], wr: { sword: 0 }, items: ['slimsword', 'vuln'], sup: { elna: 5, yuris: 5 },
    face: { hair: '#d8799a', hs: 'longpony', eye: '#a03f6a', skin: 1, top: '#c4524a', trim: '#f0cf7a', out: 'dance', f: 1 },
    tt: '旅の一座の踊り子',
    bio: '旅の一座の踊り子。仲間を教団に連れ去られ、一人だけ助かった。',
    ep: ['旅の舞姫', 'ファナは、戦のあった土地を一つずつ訪ねて、亡くなった人たちのために踊った。敵だった人のためにも、同じように踊った。踊り終わると、集まった人たちに笑って手を振ったという。'] }),
  isane: P('イサネ', 'myrm', 7, [26, 8, 2, 13, 14, 4, 4, 7], [60, 42, 8, 50, 55, 25, 20, 4, 2], {
    ms: 2, pcc: 4, sk: ['astra', 'vantage'], wr: { sword: 2 }, items: ['killsword'], sup: { vict: 10 },
    face: { hair: '#23262e', hs: 'straight', eye: '#6a2f3c', skin: 0, top: '#3f3a55', trim: '#a83f3c', out: 'kimono', f: 1 },
    tt: '東の国から来た剣士',
    bio: '東方から流れてきた女剣士。斬るべき相手を探して、霧の森に立つ。',
    ep: ['東の国の剣士', 'イサネは、生まれた東の国へ帰った。それからは、一度も人を斬らなかったという。剣は壁に飾ったまま、訪ねてきた人に、少し苦いお茶を出してくれるそうだ。'] }),
  therese: P('テレーゼ', 'griffon', 7, [26, 8, 5, 9, 12, 7, 6, 7], [60, 42, 20, 48, 52, 35, 25, 5, 2], {
    ms: 2, pcc: 3, sk: ['charge'], ld: 1, wr: { lance: 1, sword: 1 }, items: ['slimlance', 'javelin', 'ironsword', 'vuln'], sup: { rent: 5, yuris: 5 },
    face: { hair: '#a9b9d6', hs: 'braid', eye: '#4a6aa0', skin: 0, top: '#dfe4e6', trim: '#4f7ab0', out: 'armor', f: 1 },
    tt: 'セルヴァの街の翼騎兵',
    bio: '北の自由都市セルヴァの翼騎兵。盟約を果たすため、ただ一騎で空を越えて来た。',
    ep: ['セルヴァ翼騎兵隊長', 'テレーゼは故郷の街へ帰り、翼騎兵隊の隊長になった。アルディアとセルヴァのあいだを飛んで、手紙を届けるのが仕事だ。嵐の日でも、ユリスの手紙が遅れたことは一度もない。'] }),
  theod: P('セオドア', 'monk', 9, [25, 2, 11, 10, 10, 8, 3, 7], [50, 8, 50, 45, 45, 45, 18, 4, 1], {
    ms: 1, pcc: 2, sk: ['nihil'], wr: { light: 2, staff: 1 }, items: ['light', 'elixir'], sup: { rosetta: 10 },
    face: { hair: '#c2a878', hs: 'neat', eye: '#7a6a3a', skin: 0, top: '#d9cfb4', trim: '#5a6f9a', out: 'robe', glass: 1 },
    tt: '教団を追う修道士',
    bio: '黒曜教団の禁書を追う修道士。温厚な笑みの裏に、消えない悔いを抱える。',
    ep: ['薬草園の主', 'セオドアは、教団の禁書を一冊残らず焼き、もう誰も悪いことに使えないようにした。その場所に薬草園を作り、けがや病気の人を助けている。「やっと、人の役に立てます」と、うれしそうに笑ったという。'] }),
  ragnar: P('ラグナル', 'gknight', 6, [40, 13, 2, 13, 11, 4, 13, 13], [55, 35, 5, 35, 25, 20, 30, 3, 1], {
    ld: 2, ms: 1, pcc: 2, sk: ['sol'], wr: { lance: 3, axe: 2, sword: 2 }, items: ['silverlance', 'handaxe', 'steelsword'], sup: { gareth: 10 },
    face: { hair: '#3d3330', hs: 'back', eye: '#3a4a3a', skin: 1, top: '#3c4148', trim: '#a83a30', out: 'armor', beard: 2, brow: 1 },
    tt: '裏切りの騎士と呼ばれた男',
    bio: 'かつてアルディアの騎士。民を守るため、あえて帝国に膝を屈した男。',
    ep: ['北の砦の守将', 'ラグナルは、国を裏切ったことを償いたいと言って、いちばん寒い北の砦を守る役目を選んだ。ある冬、ユリスが酒を持って訪ねてきた。二人は朝まで、レオン王の思い出を語り合ったという。'] }),
  yona: P('ヨナ', 'soldier', 1, [20, 5, 0, 5, 6, 7, 4, 7], [75, 52, 5, 55, 52, 50, 38, 12, 2], {
    ms: 1, pcc: 3, wr: { lance: 0 }, items: ['ironlance', 'vuln'], sup: { orgh: 5, gareth: 5, nagi: 5 },
    face: { hair: '#b59a5a', hs: 'mid', eye: '#4a7a6a', skin: 1, top: '#6f8a5a', trim: '#d8c078', out: 'cloth' },
    tt: 'ロウ渓谷の若者',
    bio: '荷引きに取られたロウ渓谷の若者。気弱だが、自分で決めたことからは逃げない。',
    ep: ['谷の村長', 'ヨナは谷へ帰り、いちばん若い村長になった。税を集める役人が来ると、まず焼きたてのパンを出して、一緒に食べる。それから、村に無理のない税の額を、堂々と話し合ったという。'] }),
  cal: P('カル', 'archer', 6, [23, 7, 0, 8, 7, 6, 4, 8], [70, 48, 5, 60, 50, 45, 25, 8, 1], {
    ms: 1, pcc: 2, wr: { bow: 1 }, items: ['steelbow', 'vuln'], sup: { miley: 10, orgh: 5 },
    face: { hair: '#7a5a34', hs: 'mid', eye: '#4a5a3a', skin: 1, top: '#5f6e4c', trim: '#a89a68', out: 'cloth' },
    bio: 'フィオの村の若い猟師。牢から助け出され、今度は自分が誰かを助けたいと願っている。',
    ep: ['フィオの猟師', 'カルはフィオへ帰り、毎日、森で弓の練習を続けた。困っている人がいると聞けば、真っ先に走っていって手を貸した。お礼を言われると、「俺も昔、助けてもらったから」と、少し照れながら答えたという。'] }),
  marta: P('マルタ', 'priest', 7, [23, 1, 9, 7, 5, 6, 3, 6], [45, 5, 45, 45, 30, 35, 18, 3, 1], {
    ms: 1, pcc: 1, wr: { staff: 1 }, items: ['mend', 'heal', 'vuln'], sup: { elna: 5 },
    face: { hair: '#8a7f78', hs: 'bob', eye: '#5a4a3a', skin: 1, top: '#6d7f78', trim: '#d8ccb0', out: 'cloth', f: 1 },
    tt: 'カルネの町の医者',
    bio: 'カルネの町の医者。言葉はきついが、けが人を決して置いていかない。',
    ep: ['町の医者', 'マルタはカルネの町へ帰り、橋のそばに診療所を開いた。お金のない人も、敵だった人も、同じように手当てした。「無茶をするんじゃないよ！」と叱る大きな声は、川の向こう岸まで聞こえたという。'] }),
  goz: P('ゴズ', 'armor', 8, [36, 11, 0, 7, 3, 3, 13, 14], [60, 40, 0, 35, 18, 20, 35, 3, 1], {
    ms: 1, pcc: 2, sk: ['vantage'], wr: { lance: 2 }, items: ['steellance', 'javelin'], sup: {},
    face: { hair: '#4a3a2a', hs: 'crop', eye: '#4a2a1a', skin: 2, top: '#7a3030', trim: '#a0a0a0', out: 'armor', brow: 1, stub: 1, evil: 1 },
    tt: '村の麦を奪う帝国の隊長', jt: '元・帝国の隊長',
    bio: 'フィオの村を襲った、帝国の元隊長。命を助けられた恩を返すために、ユリスと共に戦う。',
    ep: ['荷車の護衛', 'ゴズは、谷からフィオの村へ麦を運ぶ、荷車の護衛になった。最初の荷を届けた日、村の人たちの前で、深く頭を下げて謝った。今では、ゴズの荷車が着くたびに、子どもたちが喜んで駆けてくるという。'] }),
  /* ---- 敵将・脇役の顔 ---- */
  bazl: { n: 'バズル', tt: 'ロウ渓谷の山賊の頭', face: { hair: '#2a2420', hs: 'bald', eye: '#5a2a1a', skin: 2, top: '#6a4a30', trim: '#c0a070', out: 'fur', beard: 2, brow: 1, scar: 1, evil: 1 } },
  kelben: { n: 'ケルベン', tt: 'ベルゲン監獄砦の隊長', face: { hair: '#6a6a5a', hs: 'crop', eye: '#4a4a2a', skin: 1, top: '#5a2a2a', trim: '#b0a890', out: 'heavy', brow: 1, evil: 1, old: 1 } },
  igna: { n: 'イグナ', tt: '森を霧で閉ざした教団の術師', face: { hair: '#7a5a9a', hs: 'long', eye: '#9a2a4a', skin: 3, top: '#2f2438', trim: '#8a4aa0', out: 'hood', f: 1, evil: 1 } },
  heidel: { n: 'ハイデル', tt: 'カルネ大橋を狙う帝国の騎士', face: { hair: '#b8a878', hs: 'neat', eye: '#4a5a7a', skin: 0, top: '#7a2a30', trim: '#d8c078', out: 'armor', evil: 1 } },
  dreize: { n: 'ドレイゼ', tt: '祖国を裏切った鉄冠城の城主', face: { hair: '#8a3a2a', hs: 'mid', eye: '#6a2a1a', skin: 1, top: '#5c2026', trim: '#d0b060', out: 'heavy', beard: 1, evil: 1, brow: 1 } },
  jilda: { n: 'ジルダ', tt: '帝国の竜騎兵を率いる将', face: { hair: '#3a5a4a', hs: 'braid', eye: '#2a7a4a', skin: 1, top: '#6a2430', trim: '#c0c0b0', out: 'armor', f: 1, evil: 1, scar: 1 } },
  volg: { n: 'ヴォルグ', tt: 'アルディアを支配する帝国の総督', face: { hair: '#5a2020', hs: 'back', eye: '#a03020', skin: 1, top: '#2c2428', trim: '#c8a050', out: 'heavy', beard: 2, evil: 1, brow: 1, scar: 1 } },
  zahak: { n: 'ザハク', tt: '闇の門を開こうとする教団の司祭', face: { hair: '#c8c8d0', hs: 'long', eye: '#b03040', skin: 3, top: '#221c2c', trim: '#7a5ab0', out: 'hood', evil: 1, old: 1 } },
  elder: { n: '村長', face: { hair: '#d8d4c8', hs: 'bald', eye: '#5a5148', skin: 1, top: '#6a6248', trim: '#a89868', out: 'cloth', beard: 1, old: 1 } },
  woman: { n: '村の女', face: { hair: '#8a6a4a', hs: 'bob', eye: '#5a4a3a', skin: 1, top: '#8a6a5a', trim: '#d0b890', out: 'cloth', f: 1 } },
  man: { n: '村の男', face: { hair: '#5a4a3a', hs: 'short', eye: '#4a3a2a', skin: 2, top: '#6a7050', trim: '#b0a070', out: 'cloth', stub: 1 } },
  tobi: { n: 'トビ', face: { hair: '#3f3530', hs: 'spiky', eye: '#5a4a2a', skin: 1, top: '#8a6a44', trim: '#c8b080', out: 'cloth', kid: 1 } },
  child: { n: '子ども', face: { hair: '#a87a4a', hs: 'spiky', eye: '#5a7a3a', skin: 1, top: '#7a8a5a', trim: '#c0b080', out: 'cloth', kid: 1 } },
  oldwoman: { n: '老婆', face: { hair: '#c8c0b8', hs: 'bob', eye: '#5a5148', skin: 1, top: '#6a5060', trim: '#a89080', out: 'cloth', f: 1, old: 1 } },
  merchant: { n: '商人', face: { hair: '#6a4a2a', hs: 'neat', eye: '#4a3a2a', skin: 2, top: '#7a5a8a', trim: '#e0c060', out: 'cloth', beard: 1 } },
  taxman: { n: '徴税官', face: { hair: '#6a6058', hs: 'short', eye: '#3a3a3a', skin: 1, top: '#5a3a5a', trim: '#a0a0a0', out: 'cape', evil: 1 } },
  soldierB: { n: '山賊', face: { hair: '#3a2a20', hs: 'spiky', eye: '#3a3a3a', skin: 1, top: '#6a4a30', trim: '#a0a0a0', out: 'fur', evil: 1 } },
  mageE: { n: '帝国の魔道士', face: { hair: '#4a4a6a', hs: 'long', eye: '#3a3a3a', skin: 1, top: '#6a2a3a', trim: '#a0a0a0', out: 'robe', evil: 1 } },
  darkE: { n: '招きの術師', face: { hair: '#2a2430', hs: 'crop', eye: '#3a3a3a', skin: 1, top: '#3a2a4a', trim: '#a0a0a0', out: 'hood', evil: 1 } },
  pow: { n: '囚われの旧臣', face: { hair: '#7a7060', hs: 'short', eye: '#3a3a3a', skin: 1, top: '#4a5a6a', trim: '#a0a0a0', out: 'cloth' } },
  vet: { n: '旧臣', face: { hair: '#8a8478', hs: 'short', eye: '#3a3a3a', skin: 1, top: '#4a5a7a', trim: '#c0b080', out: 'armor', beard: 1, old: 1 } },
  host1: { n: '人質の母', face: { hair: '#6a4a3a', hs: 'long', eye: '#4a5a6a', skin: 0, top: '#6a7a8a', trim: '#c0b8a0', out: 'cloth', f: 1 } },
  host2: { n: '人質の老人', face: { hair: '#c8c4b8', hs: 'neat', eye: '#4a4a3a', skin: 1, top: '#5a5a4a', trim: '#a89868', out: 'cloth', beard: 1, old: 1 } },
  host3: { n: '人質の子', face: { hair: '#8a5a3a', hs: 'twin', eye: '#5a7a4a', skin: 0, top: '#a07a6a', trim: '#d8c090', out: 'cloth', kid: 1, f: 1 } },
  serva: { n: '翼騎兵', face: { hair: '#c8b070', hs: 'short', eye: '#3a3a3a', skin: 1, top: '#e0e4ea', trim: '#a0a0a0', out: 'armor' } },
  soldierE: { n: '帝国兵', face: { hair: '#4a4038', hs: 'helm', eye: '#3a3a3a', skin: 1, top: '#7a2a2a', trim: '#a0a0a0', out: 'armor', evil: 1 } },
  king: { n: '先王レオン', face: { hair: '#4f70a5', hs: 'mid', eye: '#3d63a8', skin: 0, top: '#2a4470', trim: '#e8cf86', out: 'armor', beard: 1, crown: 1 } },
};
for (const k in D.chars) D.chars[k].id = k;
D.playable = ['yuris', 'gareth', 'miley', 'orgh', 'elna', 'rent', 'nagi', 'vict', 'rosetta', 'bram', 'fana', 'isane', 'therese', 'theod', 'ragnar', 'yona', 'cal', 'marta', 'goz'];
/* 顔や体の絵が届くまで、話に出さない仲間。絵を取り込んだら、ここから名前を消す */
D.hold = ['marta'];
D.playable = D.playable.filter(id => !D.hold.includes(id));

/* ---------- 地形 ---------- */
// c:移動コスト [foot,armor,horse,fly,mage,bandit] (99=不可) av回避 df守備 hl回復%
const T = (n, c, av = 0, df = 0, x = {}) => Object.assign({ n, c, av, df }, x);
D.MT = { foot: 0, armor: 1, horse: 2, fly: 3, mage: 4, bandit: 5 };
const X = 99;
D.terrain = {
  '.': T('平地', [1, 1, 1, 1, 1, 1]),
  ',': T('街道', [1, 1, 1, 1, 1, 1]),
  'f': T('森', [2, 3, 3, 1, 2, 2], 20, 1),
  'h': T('丘', [2, 3, 3, 1, 2, 1], 15, 1),
  'm': T('山', [4, X, X, 1, 4, 2], 30, 2),
  'r': T('川', [5, X, X, 1, X, 4], -10, 0),
  '~': T('深水', [X, X, X, 1, X, X]),
  'w': T('浅瀬', [3, X, X, 1, 5, 3], -10, 0),
  '=': T('橋', [1, 1, 1, 1, 1, 1]),
  'q': T('獣道', [3, X, X, 1, 3, 2], 10, 0),
  'c': T('崖', [X, X, X, 1, X, X]),
  'V': T('村', [1, 1, 1, 1, 1, 1], 10, 0),
  'v': T('閉ざされた村', [1, 1, 1, 1, 1, 1], 10, 0),
  'x': T('廃墟', [2, 2, 2, 1, 2, 1], 10, 0),
  'H': T('民家', [1, 1, 1, 1, 1, 1], 10, 0),
  'S': T('道具屋', [1, 1, 1, 1, 1, 1], 10, 0),
  'F': T('砦', [1, 1, 1, 1, 1, 1], 20, 2, { hl: 20 }),
  'G': T('城門', [1, 1, 1, 1, 1, 1], 20, 2, { hl: 20 }),
  'E': T('離脱地点', [1, 1, 1, 1, 1, 1]),
  '#': T('壁', [X, X, X, X, X, X]),
  'W': T('―', [X, X, X, X, X, X]),
  '_': T('床', [1, 1, 1, 1, 1, 1]),
  '+': T('絨毯', [1, 1, 1, 1, 1, 1]),
  'P': T('柱', [2, 2, 2, 2, 2, 2], 20, 1),
  'B': T('鉄格子', [X, X, X, X, X, X]),
  'D': T('扉', [X, X, X, X, X, X]),
  'C': T('宝箱', [1, 1, 1, 1, 1, 1]),
  'o': T('空の宝箱', [1, 1, 1, 1, 1, 1]),
  'T': T('玉座', [1, 1, 1, 1, 1, 1], 20, 3, { hl: 20 }),
  's': T('階段', [1, 1, 1, 1, 1, 1]),
};
