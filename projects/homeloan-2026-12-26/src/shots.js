// Shot list: Home loan EMI wahi, saal badhe (Ramesh, agent Balwant, bank manager).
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
function calendarYears(x, y, p, t) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-330 + 8, -260 + 12, 660, 520, 26); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1A1C24'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-330, -260, 660, 520, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D33A3A'; ctx.beginPath(); ctx.roundRect(-330, -260, 660, 100, [26, 26, 0, 0]); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '900 54px Inter'; ctx.fillText('LOAN KE SAAL', 0, -208);
  ctx.fillStyle = '#1A1C24'; ctx.font = '900 70px Inter'; ctx.fillText('20 saal', 0, -60); ctx.fillStyle = '#D33A3A'; ctx.font = '900 64px Inter'; ctx.fillText('↓', 0, 40);
  ctx.font = '900 100px Inter'; ctx.fillText('BADH GAYE!', 0, 150); ctx.restore();
}
/** big repo-rate board: 5.5% -> 6% */
function repoBoard(x, y, w, h, lt, t, p) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 26); ctx.fill();
  ctx.fillStyle = '#16284A'; ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F4F1EA'; ctx.font = '900 46px Inter'; ctx.fillText('REPO RATE', 0, -h / 2 + 60);
  const k = clamp((lt - 0.5) / 0.7), val = lerp(5.5, 6.0, eio(k));
  ctx.font = '900 190px Inter'; ctx.fillStyle = k > 0.98 ? '#FF4B4B' : '#F2C230'; ctx.fillText(val.toFixed(1) + '%', 0, 20);
  ctx.font = '900 40px Inter'; ctx.fillStyle = 'rgba(244,241,234,0.85)'; ctx.fillText('4 DEC 2026: 5.5%  →  6%', 0, h / 2 - 62);
  ctx.restore();
}
/** statement sheet with EMI + saal rows */
function upArrow(x, y, s, p, t, col = '#D33A3A') {
  if (p <= 0) return; const b = Math.sin(t * 8) * 8; ctx.save(); ctx.translate(x, y - b); ctx.scale(s * eob(clamp(p)), s * eob(clamp(p))); ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(60, 0); ctx.lineTo(25, 0); ctx.lineTo(25, 70); ctx.lineTo(-25, 70); ctx.lineTo(-25, 0); ctx.lineTo(-60, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
export function buildShots(script) {
  CAST = script.cast; const shots = [], cues = [];
  const shot = (at, draw, o = {}) => { shots.push({ at, draw, id: `s${shots.length}`, ...o }); cues.push({ t: at, type: 'whoosh', gain: 0.5 }); };
  const cue = (t, type, gain = 1) => cues.push({ t, type, gain });
  const B = E.blinkAt;

  // ---- L0 hook: repo rate 6%, banks ne loan mehnge kiye
  shot(L(0), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'BANK' });
    repoBoard(540, 1010, 880, 620, lt, t, seg(lt, 0.0, 0.35));
    E.sticker('RBI KA FAISLA', 540, 470, UI.yellow, seg(lt, 0.2, 0.5), [540, 640]);
  }, { note: 'hook: repo rate 5.5 -> 6', board: 0.9 });
  cue(L(0) + 0.5, 'sparkle'); cue(Wd('छह', 0), 'slam');
  shot(Wd('बैंकों', 0), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'BANK' });
    E.person(C('MANAGER', { x: 300, y: 1790, h: 700, t, mood: 'worried', armR: 'hold', blink: B(t, 4) }));
    E.person(C('RAMESH', { x: 780, y: 1800, h: 700, t, mood: 'worried', dir: -1, armR: 'scratch', blink: B(t, 1) }));
    paper(540, 1010, 640, 470, -0.04, 'HOME LOAN RATE', [{ t: 'SBI  8.15% → 8.65%', size: 36, c: '#D33A3A', shown: seg(lt, 0.2, 0.5) }, { t: 'PNB  8.35% → 8.85%', size: 36, c: '#D33A3A', shown: seg(lt, 0.5, 0.8) }, { t: 'CANARA  8.25% → 8.75%', size: 34, c: '#D33A3A', shown: seg(lt, 0.8, 1.1) }], { rh: 82, ts: 40 });
    upArrow(160, 700, 0.8, seg(lt, 0.3, 0.6), t); upArrow(920, 700, 0.8, seg(lt, 0.5, 0.8), t);
  }, { note: 'banks raised rates', board: 0.9 });
  cue(Wd('बैंकों', 0) + 0.3, 'pop'); cue(Wd('बैंकों', 0) + 0.7, 'pop');

  // ---- L1 Ramesh ka 50 lakh loan
  shot(L(1), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('RAMESH', { x: 540, y: 1800, h: 780, t, mood: 'happy', armR: 'hold', prop: 'paper', talk: true, blink: B(t, 1) }));
    E.nameTag('RAMESH', 'HOME LOAN KHARIDAAR', 540, 1860, seg(lt, 0.1, 0.4));
    E.coinBadge('₹50 LAKH', 820, 760, seg(t, Wd('पचास', 1), Wd('पचास', 1) + 0.35), t);
  }, { note: 'Ramesh intro, 50 lakh', board: 0.9 });
  cue(Wd('पचास', 1), 'sparkle');
  shot(Wd('होम', 1), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    paper(540, 1060, 760, 720, 0.03, 'HOME LOAN', [{ t: 'RAKAM: ₹50 LAKH', size: 42, c: '#B8860B', shown: seg(lt, 0.0, 0.3) }, { t: 'EMI CHAL RAHI HAI', size: 40, shown: seg(lt, 0.3, 0.6) }], { rh: 130, ts: 56 });
  }, { note: 'loan paper', board: 0.9 });

  // ---- L2 agent Balwant: EMI wahi rahegi
  shot(L(2), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('BALWANT', { x: 540, y: 2120, h: 1250, t, mood: 'smirk', armR: 'palm', talk: true, blink: B(t, 2), look: [0, 0] }));
    E.nameTag('BALWANT', 'LOAN AGENT', 540, 1950, seg(lt, 0.1, 0.4));
  }, { note: 'Balwant close', cam: [540, 900], board: 0.8 });
  shot(Wd('ईएमआई', 2), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('BALWANT', { x: 250, y: 1810, h: 760, t, mood: 'sly', armR: 'point', talk: true, blink: B(t, 2) }));
    E.person(C('RAMESH', { x: 800, y: 1800, h: 700, t, mood: 'happy', dir: -1, armR: 'hold', blink: B(t, 1) }));
    E.sticker('“EMI WAHI RAHEGI!”', 520, 640, UI.red, seg(lt, 0.1, 0.45), [330, 900]);
  }, { note: 'Balwant promises same EMI', board: 0.9 });
  cue(Wd('ईएमआई', 2) + 0.1, 'pop');

  // ---- L3 Ramesh asks loan statement
  shot(L(3), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'BANK' });
    E.person(C('RAMESH', { x: 270, y: 1800, h: 740, t, mood: 'think', armR: 'chin', blink: B(t, 1) }));
    E.person(C('MANAGER', { x: 800, y: 1790, h: 700, t, mood: 'happy', dir: -1, armR: 'hold', prop: 'paper', talk: true, blink: B(t, 4) }));
    E.nameTag('BANK MANAGER', 'SAHI JAANKARI', 800, 1860, seg(lt, 0.1, 0.4), 420);
  }, { note: 'Ramesh at bank', board: 0.9 });
  shot(Wd('स्टेटमेंट', 3), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1050, 820, 740, -0.03, 'LOAN STATEMENT', [{ t: 'EMI: SAME', size: 46, c: '#1E9A4A', shown: seg(lt, 0.2, 0.5) }, { t: 'SAAL: ???', size: 50, c: '#D33A3A', shown: seg(lt, 0.6, 0.9) }], { rh: 140, ts: 56 });
    E.mark('?', 800, 700, seg(lt, 0.7, 1.0), t);
  }, { note: 'statement', board: 0.9 });
  cue(Wd('स्टेटमेंट', 3) + 0.3, 'pop');

  // ---- L4 EMI wahi par saal chupchaap badhe
  shot(L(4), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1060, 860, 780, 0.02, 'LOAN STATEMENT', [{ t: 'EMI: SAME ✓', size: 50, c: '#1E9A4A', shown: seg(t, Wd('ईएमआई', 4), Wd('ईएमआई', 4) + 0.3) }, { t: 'BAKI SAAL:  BADH GAYE ↑', size: 44, c: '#D33A3A', shown: seg(t, Wd('साल', 4), Wd('साल', 4) + 0.3) }], { rh: 150, ts: 56 });
    E.tag('AKSAR BANK AISA KARTE HAIN', 540, 560, UI.yellow, 42, seg(lt, 0.0, 0.3));
  }, { note: 'EMI same, years up', board: 0.9 });
  cue(Wd('ईएमआई', 4), 'pop'); cue(Wd('साल', 4), 'thud');
  shot(Wd('चुपचाप', 4), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    calendarYears(540, 1040, seg(lt, 0.0, 0.5), t);
    stamp(540, 1560, 'CHUPCHAAP BADHE!', seg(lt, 0.5, 0.9), -0.08, '#D33A3A', 62);
  }, { note: 'years quietly increase', board: 0.9 });
  cue(Wd('चुपचाप', 4) + 0.6, 'slam');

  // ---- L5 hisaab: 50 lakh, 20 saal, 0.5% = 1500-1700/month
  shot(L(5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('MANAGER', { x: 540, y: 1790, h: 700, t, mood: 'happy', armR: 'point', talk: true, blink: B(t, 4) }));
    E.tag('₹50 LAKH • 20 SAAL', 540, 560, UI.yellow, 54, seg(lt, 0.1, 0.4)); E.tag('REPO +0.5%', 540, 680, UI.red, 50, seg(t, Wd('आधा', 5), Wd('आधा', 5) + 0.3));
  }, { note: 'calc inputs', board: 0.9 });
  cue(Wd('आधा', 5), 'pop');
  shot(Wd('करीब', 5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    const p = seg(lt, 0.0, 0.6);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const s = eob(clamp(p)); ctx.translate(540, 1000); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-440 + 10, -330 + 14, 880, 660, 30); ctx.fill();
    ctx.fillStyle = '#16284A'; ctx.strokeStyle = '#D33A3A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-440, -330, 880, 660, 30); ctx.fill(); ctx.stroke();
    ctx.font = '900 52px Inter'; ctx.fillStyle = '#F4F1EA'; ctx.fillText('EXTRA EMI', 0, -230);
    ctx.font = '900 104px Inter'; ctx.fillStyle = '#FF4B4B'; ctx.fillText('₹1,500-1,700', 0, -40);
    ctx.font = '900 66px Inter'; ctx.fillStyle = '#F2C230'; ctx.fillText('HAR MAHINE', 0, 110);
    ctx.font = '800 34px Inter'; ctx.fillStyle = 'rgba(244,241,234,0.8)'; ctx.fillText('udaharan: ₹50 lakh, 20 saal, +0.5%', 0, 230); ctx.restore();
  }, { note: 'extra EMI card', board: 0.9, punch: 0.08 });
  cue(Wd('करीब', 5), 'slam');

  // ---- L6 twist: reset date, Balwant ka jhooth pakda gaya
  shot(L(6), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'BANK' });
    E.person(C('RAMESH', { x: 270, y: 1800, h: 740, t, mood: 'grin', armR: 'raise', talk: true, blink: B(t, 1) }));
    E.person(C('MANAGER', { x: 800, y: 1790, h: 700, t, mood: 'happy', dir: -1, armR: 'point', blink: B(t, 4) }));
    E.tag('RESET DATE?', 540, 600, UI.yellow, 56, seg(t, Wd('रीसेट', 6), Wd('रीसेट', 6) + 0.3));
  }, { note: 'Ramesh asks reset date', board: 0.9 });
  cue(Wd('रीसेट', 6), 'pop');
  shot(Wd('झूठ', 6) - 0.1, (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('BALWANT', { x: 540, y: 2120, h: 1250, t, mood: 'shock', arms: 'down', look: [0, 0] }));
    E.mark('sweat', 300, 880, seg(lt, 0.2, 0.5), t);
    E.sticker('JHOOTH PAKDA GAYA!', 540, 640, UI.red, seg(lt, 0.15, 0.5), [540, 880]);
  }, { note: 'Balwant shock', cam: [540, 900], board: 0.8, punch: 0.08 });
  cue(Wd('झूठ', 6) - 0.1, 'slam'); cue(Wd('झूठ', 6) + 0.2, 'alarm', 0.5);

  // ---- L7 seekh (tips)
  const tips = ['LOAN STATEMENT + RESET DATE DEKHO', 'BANK SE POOCHHO: EMI BADHEGI YA SAAL?', 'EK HI AGENT PAR BHAROSA MAT KARO'];
  const tipOver = (lt, d, t) => E.xList(tips, seg(t, L(7) + 0.4, Le(7) - 0.5) * 3, 640, { ok: true, w: 960 });
  shot(L(7), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('RAMESH', { x: 300, y: 1790, h: 720, t, mood: 'happy', armR: 'wave', blink: B(t, 1) }));
    E.person(C('MANAGER', { x: 790, y: 1790, h: 680, t, mood: 'happy', armR: 'point', dir: -1, blink: B(t, 4) }));
  }, { note: 'tips list', board: 0.9, over: tipOver });
  shot(mid(7, 0.5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('MANAGER', { x: 540, y: 1780, h: 700, t, mood: 'happy', armR: 'raise', talk: true, blink: B(t, 4) }));
  }, { note: 'tips with manager', board: 0.9, over: tipOver });
  cue(L(7) + 0.9, 'pop'); cue(mid(7, 0.4), 'pop'); cue(mid(7, 0.75), 'pop');

  // ---- L8 vakil / CA
  shot(L(8), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('RAMESH', { x: 540, y: 1790, h: 760, t, mood: 'think', armR: 'chin', talk: true, blink: B(t, 1) }));
    E.tag('FAISLE SE PEHLE', 540, 560, UI.yellow, 52, seg(lt, 0.1, 0.4)); E.tag('VAKIL / CA SE POOCHHO', 540, 680, '#FFFFFF', 48, seg(t, Wd('वकील', 8), Wd('वकील', 8) + 0.3), { fill: '#1E9A4A' });
  }, { note: 'vakil CA', board: 0.9 });
  cue(Wd('वकील', 8), 'pop');

  // ---- L9 CTA + end card
  shot(L(9), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('RAMESH', { x: 540, y: 1750, h: 780, t, mood: 'grin', armR: 'wave', talk: true, blink: B(t, 1) }));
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
