// Shot list: Sampada-2 aapatti alert (Sunita, Pappu dalal, sub-registrar, Manoj).
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as E from './core/desi.js';
const { UI } = E;
const TAGC = { g: UI.green, y: UI.yellow, r: UI.red, b: UI.blue, o: UI.orange, w: '#FFFFFF' };
let CAST = {};
const C = (k, o = {}) => ({ ...CAST[k], ...o });
const nameTag = (k, x, y, p) => E.nameTag(CAST[k].name, CAST[k].role, x, y, TAGC[CAST[k].tag] || UI.green, p);
const mid = (i, f = 0.5) => L(i) + (Le(i) - L(i)) * f;

/** a paper sheet with a title, text rows and an optional rubber stamp */
function paper(x, y, w, h, rot, title, rows = [], o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 12, w, h, 12); ctx.fill();
  ctx.fillStyle = '#F6EFD9'; ctx.strokeStyle = '#8A7A55'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 ' + (o.ts || 40) + 'px Inter'; ctx.fillStyle = o.tc || '#2A2A30'; ctx.fillText(title, 0, -h / 2 + 52);
  ctx.fillStyle = '#2A2A30'; ctx.fillRect(-w / 2 + 40, -h / 2 + 92, w - 80, 4);
  rows.forEach((r, i) => { const ry = -h / 2 + 150 + i * (o.rh || 58); const sh = r.shown === undefined ? 1 : r.shown; if (sh <= 0) return; ctx.globalAlpha = clamp(sh * 2);
    ctx.font = '800 ' + (r.size || 30) + 'px Inter'; ctx.fillStyle = r.c || '#2A2A30'; ctx.fillText(r.t, 0, ry); ctx.globalAlpha = 1; });
  ctx.restore();
}
function stamp(x, y, text, p, rot = -0.2, col = '#D33A3A', size = 64) {
  if (p <= 0) return; const s = lerp(2.2, 1, eob(clamp(p))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = '900 ' + size + 'px Inter'; const tw = ctx.measureText(text).width + 50; ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.roundRect(-tw / 2, -size * 0.75, tw, size * 1.5, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function calendar(x, y, p, t) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-150 + 8, -170 + 12, 300, 340, 22); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1A1C24'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-150, -170, 300, 340, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D33A3A'; ctx.beginPath(); ctx.roundRect(-150, -170, 300, 90, [22, 22, 0, 0]); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DIN', 0, -124);
  const n = Math.min(30, Math.floor(clamp(p * 1.2) * 30)); ctx.fillStyle = '#1A1C24'; ctx.font = '900 150px Inter'; ctx.fillText(String(Math.max(1, n)), 0, 20);
  ctx.font = '900 32px Inter'; ctx.fillStyle = '#D33A3A'; ctx.fillText('SAMAY SEEMA: 30', 0, 120); ctx.restore();
}


/** a computer monitor showing the Sampada-2 screen */
function monitor(x, y, w, h, lt, t, o = {}) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 24); ctx.fill();
  ctx.fillStyle = '#1A1C24'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill();
  ctx.fillStyle = '#EAF1FB'; ctx.beginPath(); ctx.roundRect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 12); ctx.fill();
  ctx.fillStyle = '#2B5BB8'; ctx.fillRect(-w / 2 + 22, -h / 2 + 22, w - 44, 78);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '900 44px Inter'; ctx.fillText('SAMPADA-2', 0, -h / 2 + 62);
  (o.rows || []).forEach((r, i) => { const sh = r.shown === undefined ? 1 : r.shown; if (sh <= 0) return; ctx.globalAlpha = clamp(sh * 2);
    const ry = -h / 2 + 170 + i * (o.rh || 96); ctx.fillStyle = r.bg || '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-w / 2 + 50, ry - 36, w - 100, 72, 14); ctx.fill();
    ctx.font = '900 ' + (r.size || 34) + 'px Inter'; ctx.fillStyle = r.c || '#1A1C24'; ctx.fillText(r.t, 0, ry + 2); ctx.globalAlpha = 1; });
  if (o.alert > 0) { const f = 0.5 + 0.5 * Math.sin(t * 14); ctx.fillStyle = `rgba(211,58,58,${0.78 + 0.2 * f})`; ctx.beginPath(); ctx.roundRect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 12); ctx.globalAlpha = clamp(o.alert * 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(w / 9) + 'px Inter'; ctx.fillText('ALERT!', 0, -40); ctx.font = '900 ' + Math.round(w / 17) + 'px Inter'; ctx.fillText('AAPATTI / STAY DARJ', 0, 60); ctx.fillText('SUNITA KI ZAMEEN', 0, 130); ctx.globalAlpha = 1; }
  ctx.restore();
}
export function buildShots(script) {
  CAST = script.cast; const shots = [], cues = [];
  const shot = (at, draw, o = {}) => { shots.push({ at, draw, id: `s${shots.length}`, ...o }); cues.push({ t: at, type: 'whoosh', gain: 0.5 }); };
  const cue = (t, type, gain = 1) => cues.push({ t, type, gain });
  const B = E.blinkAt;
  const sw = (a, b) => seg(a, b, b + 0.01);

  // ---- L0 hook: ek zameen, do kharidaar
  shot(L(0), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('MANOJ', { x: 200, y: 1790, h: 620, t, mood: 'happy', armR: 'hold', blink: B(t, 1) }));
    E.person(C('PAPPU', { x: 560, y: 1830, h: 760, t, mood: 'smirk', armR: 'palm', talk: true, blink: B(t, 2) }));
    E.person({ ...C('MANOJ'), name: 'RAKESH', x: 900, y: 1790, h: 620, t, mood: 'happy', dir: -1, topC: '#F2C230', armR: 'hold', blink: B(t, 3) });
    E.sticker('KHARIDAAR 1', 200, 1000, UI.red, seg(lt, 0.3, 0.6)); E.sticker('KHARIDAAR 2', 880, 1000, UI.red, seg(lt, 0.6, 0.9));
    E.tag('EK HI ZAMEEN!', 540, 600, UI.yellow, 52, seg(lt, 0.1, 0.4));
  }, { note: 'hook: one plot, two buyers', board: 0.9 });
  cue(L(0) + 0.3, 'pop'); cue(L(0) + 0.6, 'pop');
  shot(mid(0, 0.55), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('PAPPU', { x: 540, y: 2120, h: 1250, t, mood: 'sly', armR: 'palm', talk: true, blink: B(t, 2), look: [0, 0] }));
    E.coinBadge('₹₹', 800, 640, seg(lt, 0.1, 0.5), t); E.coinBadge('₹₹', 280, 700, seg(lt, 0.3, 0.7), t);
  }, { note: 'Pappu close, double money', cam: [540, 900], board: 0.8 });

  // ---- L1 Sunita ki zameen + jhagda
  shot(L(1), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('SUNITA', { x: 540, y: 1800, h: 760, t, mood: 'worried', armR: 'hold', prop: 'paper', talk: true, blink: B(t, 5) }));
    E.nameTag('SUNITA', 540, 1860, seg(lt, 0.1, 0.4));
    E.mark('!', 240, 800, seg(lt, 0.4, 0.7), t); E.mark('!', 840, 760, seg(lt, 0.55, 0.85), t);
  }, { note: 'Sunita worried with her papers', board: 0.8 });
  shot(mid(1, 0.5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1050, 800, 760, -0.02, 'ZAMEEN KA MAAMLA', [{ t: 'PUSHTAINI ZAMEEN', size: 42, c: '#B8860B', shown: seg(lt, 0.1, 0.5) }, { t: 'GHAR MEIN JHAGDA', size: 44, c: '#D33A3A', shown: seg(lt, 0.5, 0.9) }, { t: 'FAISLA BAAKI', size: 40, shown: seg(lt, 0.9, 1.3) }], { rh: 120, ts: 54 });
  }, { note: 'dispute paper', board: 0.9 });
  cue(mid(1, 0.5) + 0.3, 'pop');

  // ---- L2 Pappu sells quietly
  shot(L(2), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('PAPPU', { x: 420 + lt * 40, y: 1800, h: 740, t, mood: 'sly', armR: 'hold', prop: 'paper', walk: true, blink: B(t, 2) }));
    E.person(C('MANOJ', { x: 800, y: 1790, h: 640, t, mood: 'happy', armR: 'hold', dir: -1, blink: B(t, 1) }));
    E.nameTag('PAPPU', 420, 1870, seg(lt, 0.1, 0.4)); E.coinBadge('₹', 560, 800, seg(lt, 0.5, 0.9), t);
  }, { note: 'Pappu leads a buyer', board: 0.9 });
  shot(mid(2, 0.55), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('PAPPU', { x: 540, y: 2120, h: 1250, t, mood: 'sly', armR: 'point', talk: true, blink: B(t, 2), look: [0, 0] }));
    E.sticker('"KOI JHAGDA NAHI!"', 560, 600, UI.red, seg(lt, 0.2, 0.55), [540, 880]);
  }, { note: 'Pappu lies close', cam: [540, 900], board: 0.8 });
  cue(mid(2, 0.55) + 0.2, 'pop');

  // ---- L3 pehle register mein dabi
  shot(L(3), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('MUNSHI', { x: 300, y: 1800, h: 680, t, mood: 'worried', armR: 'scratch', blink: B(t, 3) }));
    paper(700, 1000, 560, 640, 0.05, 'AAPATTI REGISTER', [{ t: 'PURANI ENTRY...', size: 30, shown: seg(lt, 0.2, 0.5) }, { t: 'PURANI ENTRY...', size: 30, shown: seg(lt, 0.4, 0.7) }, { t: 'KAUN DEKHE?', size: 38, c: '#D33A3A', shown: seg(lt, 0.7, 1.0) }], { rh: 100, ts: 36 });
    E.nameTag('UP PANJIYAK', 300, 1870, seg(lt, 0.1, 0.4), 420);
  }, { note: 'sub-registrar with old register', board: 0.9 });
  shot(mid(3, 0.55), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1030, 860, 800, -0.03, 'PURANA REGISTER', [{ t: 'AAPATTI: DARJ (HAATH SE)', size: 34, shown: seg(lt, 0.1, 0.5) }, { t: 'NAYA ADHIKARI: PATA NAHI', size: 34, c: '#B8860B', shown: seg(lt, 0.5, 0.9) }], { rh: 110, ts: 54 });
    stamp(540, 1450, 'DABI REH GAYI', seg(lt, 0.8, 1.2), -0.1, '#D33A3A', 60);
  }, { note: 'old register, stamp', board: 0.9 });
  cue(mid(3, 0.55) + 1.0, 'slam');

  // ---- L4 naya feature: Sampada-2
  shot(L(4), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    monitor(540, 1000, 860, 700, lt, t, { rows: [{ t: 'AAPATTI  ✓  ONLINE', c: '#1E9A4A', shown: seg(t, Wd('आपत्ति', 4), Wd('आपत्ति', 4) + 0.4) }, { t: 'COURT STAY  ✓  ONLINE', c: '#1E9A4A', shown: seg(t, Wd('स्टे', 4), Wd('स्टे', 4) + 0.4) }, { t: 'KHASRA + MAALIK SEARCH', c: '#2B5BB8', size: 30, shown: seg(t, Wd('ऑनलाइन', 4), Wd('ऑनलाइन', 4) + 0.4) }] });
    E.tag('NAYA FEATURE', 540, 520, UI.yellow, 50, seg(lt, 0.0, 0.3));
  }, { note: 'Sampada-2 screen, features tick in', board: 0.9 });
  cue(Wd('आपत्ति', 4), 'pop'); cue(Wd('स्टे', 4), 'pop'); cue(Wd('ऑनलाइन', 4), 'sparkle');
  shot(mid(4, 0.7), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('MUNSHI', { x: 540, y: 2080, h: 1200, t, mood: 'happy', armR: 'point', talk: true, blink: B(t, 3), look: [0, 0] }));
    E.sticker('SAB KUCH ONLINE!', 560, 600, UI.green, seg(lt, 0.2, 0.5), [540, 860]);
  }, { note: 'sub-registrar pleased', cam: [540, 900], board: 0.8 });

  // ---- L5 Sunita files aapatti, Rs 500 receipt
  shot(L(5), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'SEVA KENDRA' });
    E.person(C('SUNITA', { x: 540, y: 1780, h: 740, t, mood: 'happy', armR: 'hold', prop: 'paper', blink: B(t, 5) }));
    E.coinBadge('₹500', 820, 780, seg(t, Wd('पाँच', 5), Wd('पाँच', 5) + 0.35), t);
    E.nameTag('SUNITA', 540, 1850, seg(lt, 0.1, 0.4));
  }, { note: 'Sunita at service centre, 500 receipt', board: 0.9 });
  cue(Wd('पाँच', 5), 'sparkle');
  shot(mid(5, 0.55), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1050, 800, 760, 0.02, 'AAPATTI ARZI', [{ t: 'MAALIK + KHASRA NO.', size: 36, shown: seg(lt, 0.1, 0.5) }, { t: 'RASEED: ₹500', size: 42, c: '#1E9A4A', shown: seg(lt, 0.5, 0.9) }, { t: 'ZAMEEN: SUNITA KI', size: 36, shown: seg(lt, 0.8, 1.2) }], { rh: 115, ts: 56 });
    stamp(600, 1520, 'DARJ', seg(lt, 1.0, 1.4), -0.2, '#1E9A4A', 70);
  }, { note: 'aapatti form, DARJ stamp', board: 0.9 });
  cue(mid(5, 0.55) + 1.0, 'thud');

  // ---- L6 registry day: red alert (twist)
  shot(L(6), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('PAPPU', { x: 230, y: 1800, h: 700, t, mood: 'smirk', armR: 'hold', prop: 'paper', blink: B(t, 2) }));
    E.person(C('MANOJ', { x: 850, y: 1790, h: 620, t, mood: 'happy', dir: -1, armR: 'hold', blink: B(t, 1) }));
    E.person(C('MUNSHI', { x: 540, y: 1700, h: 600, t, mood: 'think', armR: 'chin', blink: B(t, 3) }));
    E.tag('REGISTRY KA DIN', 540, 560, UI.yellow, 46, seg(lt, 0.1, 0.4));
  }, { note: 'registry day at the counter', board: 0.9 });
  const alertAt = Wd('अलर्ट', 6) - 0.05;
  shot(alertAt, (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    monitor(540, 1000, 900, 760, lt, t, { alert: 1, rows: [] });
    E.tag('SUB-REGISTRAR KI SCREEN', 540, 520, UI.red, 40, seg(lt, 0.2, 0.5));
  }, { note: 'THE ALERT', board: 0.8, punch: 0.08 });
  cue(alertAt, 'slam'); cue(alertAt + 0.15, 'alarm', 0.6);

  // ---- L7 Pappu caught
  shot(L(7), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('PAPPU', { x: 540, y: 2120, h: 1250, t, mood: 'shock', arms: 'down', look: [0, 0] }));
    E.mark('sweat', 300, 880, seg(lt, 0.2, 0.5), t);
    E.sticker('CHAAL PAKDI GAYI!', 540, 640, UI.red, seg(lt, 0.3, 0.6), [540, 880]);
  }, { note: 'Pappu shock close', cam: [540, 900], board: 0.8 });
  cue(L(7) + 0.1, 'slam');
  shot(mid(7, 0.45), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('MANOJ', { x: 300, y: 1790, h: 700, t, mood: 'happy', armR: 'wave', blink: B(t, 1) }));
    E.person(C('SUNITA', { x: 760, y: 1800, h: 740, t, mood: 'grin', armR: 'raise', dir: -1, blink: B(t, 5) }));
    E.tag('✓  KHARIDAAR BACH GAYA', 540, 900, '#FFFFFF', 44, seg(lt, 0.2, 0.6), { fill: '#1E9A4A' });
  }, { note: 'buyer saved, Sunita happy', board: 0.8 });
  cue(mid(7, 0.45) + 0.3, 'sparkle');

  // ---- L8 seekh
  const tips = ['MAALIK NAAM + KHASRA SE AAPATTI JANCHO', 'PURANE KAAGAZ / REGISTRY DEKHO', 'FAISLE SE PEHLE VAKIL/CA SE POOCHHO'];
  const tipOver = (lt, d, t) => E.xList(tips, seg(t, L(8) + 0.3, Le(8) - 0.3) * 3, 640, { ok: true, w: 960 });
  shot(L(8), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('SUNITA', { x: 330, y: 1790, h: 720, t, mood: 'happy', armR: 'wave', blink: B(t, 5) }));
    E.person(C('MUNSHI', { x: 780, y: 1790, h: 660, t, mood: 'happy', armR: 'point', dir: -1, blink: B(t, 3) }));
  }, { note: 'tips list', board: 0.9, over: tipOver });
  shot(mid(8, 0.5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('MUNSHI', { x: 540, y: 1780, h: 700, t, mood: 'happy', armR: 'raise', talk: true, blink: B(t, 3) }));
  }, { note: 'tips with sub-registrar', board: 0.9, over: tipOver });
  cue(L(8) + 0.9, 'pop'); cue(mid(8, 0.4), 'pop'); cue(mid(8, 0.75), 'pop');

  // ---- L9 CTA + end card
  shot(L(9), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('SUNITA', { x: 540, y: 1750, h: 780, t, mood: 'grin', armR: 'wave', talk: true, blink: B(t, 5) }));
    E.tag('WHATSAPP: +91 62612 27048', 540, 760, '#FFFFFF', 40, seg(lt, 0.2, 0.55), { fill: '#1E9A4A' });
  }, { note: 'CTA', board: 0.9 });
  cue(L(9) + 0.3, 'pop');
  shot(Le(9) + 0.25, (lt, d, t) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16284A'); g.addColorStop(1, '#0A1226'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const a = rnd(i) * TAU; E.glow(540 + Math.cos(a + t * 0.3) * 380, 700 + Math.sin(a * 2) * 300, 70, '#F2C230', 0.12); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 92px Inter'; ctx.fillStyle = '#F2C230'; ctx.fillText('WILSHIRE', 540, 560); ctx.fillText('BUILDCON CO.', 540, 670);
    ctx.font = '800 40px Inter'; ctx.fillStyle = '#F4F1EA'; ctx.fillText('INDORE', 540, 760);
    ctx.font = '900 50px Inter'; ctx.fillStyle = '#F2C230'; ctx.fillText('BUY. SELL. RENT. WITH TRUST.', 540, 880);
    E.tag('WHATSAPP: +91 62612 27048', 540, 1080, '#FFFFFF', 46, seg(lt, 0.1, 0.45), { fill: '#1E9A4A' });
    E.followCard('@wilshirebuildcon', 'Follow @wilshirebuildcon', seg(lt, 0.5, 1.4), 1300);
    ctx.font = '800 32px Inter'; ctx.fillStyle = 'rgba(244,241,234,0.8)'; ctx.fillText('Kisi bhi faisle se pehle vakil / CA se poochhiye', 540, 1520);
  }, { note: 'end card', board: 0.8, punch: 0.01, zoom: 0.01 });
  cue(Le(9) + 0.3, 'sparkle');
  return { shots, cues };
}

/** the cast sheet (index.html?cast=1) */
export function castSheet(script) {
  CAST = script.cast; const keys = Object.keys(CAST);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#20314F'); g.addColorStop(1, '#0F1626'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.font = '900 64px Inter'; ctx.fillStyle = '#FFD23F'; ctx.textAlign = 'center'; ctx.fillText('CAST', 540, 110);
  ctx.font = '800 30px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillText((script.title || '').toUpperCase(), 540, 160);
  const n = keys.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = W / cols, rh = (H - 220) / rows;
  keys.forEach((k, i) => {
    const c = CAST[k], col = i % cols, row = Math.floor(i / cols), cx = cw * (col + 0.5), base = 220 + rh * (row + 1) - 110;
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(cw * col + 14, 220 + rh * row + 10, cw - 28, rh - 20, 26); ctx.fill();
    const h = Math.min(rh - 220, c.age === 'kid' ? (rh - 220) * 0.68 : rh - 220);
    E.person({ ...c, x: cx, y: base, h, t: 0.3, mood: c.sheetMood || (i % 2 ? 'smirk' : 'happy'), armR: c.prop ? 'hold' : 'down' });
    E.nameTag(c.name, c.role, cx, base + 50, TAGC[c.tag] || UI.green, 1, cw - 90);
  });
}
