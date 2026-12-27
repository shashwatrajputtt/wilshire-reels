// Shot list: Swamitva free registry aur dalal ka jhooth (Kishan, dalal Chunnilal, helpdesk officer).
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
/** statement sheet with EMI + saal rows */
function upArrow(x, y, s, p, t, col = '#D33A3A') {
  if (p <= 0) return; const b = Math.sin(t * 8) * 8; ctx.save(); ctx.translate(x, y - b); ctx.scale(s * eob(clamp(p)), s * eob(clamp(p))); ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(60, 0); ctx.lineTo(25, 0); ctx.lineTo(25, 70); ctx.lineTo(-25, 70); ctx.lineTo(-25, 0); ctx.lineTo(-60, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

function zeroBoard(x, y, lt, t, p) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 900, h = 640;
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 26); ctx.fill();
  ctx.fillStyle = '#16284A'; ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F2C230'; ctx.font = '900 46px Inter'; ctx.fillText('MP SWAMITVA YOJANA', 0, -h / 2 + 60);
  ctx.fillStyle = '#F4F1EA'; ctx.font = '900 44px Inter'; ctx.fillText('GAON KE GHAR-PLOT KI REGISTRY', 0, -h / 2 + 140);
  const k = clamp((lt - 0.5) / 0.7), v1 = Math.round(lerp(5000, 0, eio(k))), v2 = Math.round(lerp(2000, 0, eio(clamp((lt - 0.7) / 0.7))));
  ctx.font = '900 60px Inter'; ctx.fillStyle = '#F4F1EA'; ctx.fillText('STAMP DUTY', -200, 0);
  ctx.font = '900 130px Inter'; ctx.fillStyle = k > 0.98 ? '#3DDC84' : '#FF4B4B'; ctx.fillText(k > 0.98 ? '₹0' : '₹?', 230, 0);
  ctx.font = '900 60px Inter'; ctx.fillStyle = '#F4F1EA'; ctx.fillText('FEES', -200, 150);
  ctx.font = '900 130px Inter'; ctx.fillStyle = clamp((lt - 0.7) / 0.7) > 0.98 ? '#3DDC84' : '#FF4B4B'; ctx.fillText(clamp((lt - 0.7) / 0.7) > 0.98 ? '₹0' : '₹?', 230, 150);
  ctx.font = '800 30px Inter'; ctx.fillStyle = 'rgba(244,241,234,0.85)'; ctx.fillText('(ANI / GKToday report ke mutabik)', 0, h / 2 - 44); ctx.restore();
}
export function buildShots(script) {
  CAST = script.cast; const shots = [], cues = [];
  const shot = (at, draw, o = {}) => { shots.push({ at, draw, id: `s${shots.length}`, ...o }); cues.push({ t: at, type: 'whoosh', gain: 0.5 }); };
  const cue = (t, type, gain = 1) => cues.push({ t, type, gain });
  const B = E.blinkAt;

  // ---- L0 hook: stamp duty + fees zero
  shot(L(0), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    zeroBoard(540, 1000, lt, t, seg(lt, 0.0, 0.35));
    E.sticker('SEEDHI KHABAR', 540, 470, UI.yellow, seg(lt, 0.2, 0.5), [540, 640]);
  }, { note: 'hook: stamp duty fees zero', board: 0.95 });
  cue(L(0) + 0.5, 'sparkle'); cue(Wd('स्टाम्प', 0), 'slam');
  shot(Wd('रजिस्ट्री', 0), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('KISHAN', { x: 300, y: 1790, h: 700, t, mood: 'happy', armR: 'hold', prop: 'paper', blink: B(t, 1) }));
    E.person(C('OFFICER', { x: 790, y: 1790, h: 690, t, mood: 'happy', dir: -1, armR: 'point', blink: B(t, 4) }));
    paper(540, 880, 540, 330, -0.03, 'REGISTRY', [{ t: 'STAMP DUTY: ₹0', size: 38, c: '#1E9A4A', shown: seg(lt, 0.15, 0.4) }, { t: 'FEES: ₹0', size: 38, c: '#1E9A4A', shown: seg(lt, 0.4, 0.65) }], { rh: 76, ts: 42 });
  }, { note: 'registry paper zero', board: 0.9 });
  cue(Wd('रजिस्ट्री', 0) + 0.3, 'pop');

  // ---- L1 Kishan ka pushtaini ghar
  shot(L(1), (lt, d, t) => {
    E.gali(t, 'day');
    E.person(C('KISHAN', { x: 540, y: 1800, h: 780, t, mood: 'happy', armR: 'wave', talk: true, blink: B(t, 1) }));
    E.nameTag('KISHAN', 'GAON KA MAALIK', 540, 1860, UI.green, seg(lt, 0.1, 0.4));
    E.tag('PUSHTAINI GHAR', 540, 700, UI.yellow, 54, seg(t, Wd('पुश्तैनी', 1), Wd('पुश्तैनी', 1) + 0.3));
  }, { note: 'Kishan intro', board: 0.9 });
  cue(Wd('पुश्तैनी', 1), 'pop');

  // ---- L2 dalal Chunnilal: 5000 do
  shot(L(2), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'DALAL' });
    E.person(C('CHUNNILAL', { x: 540, y: 2120, h: 1250, t, mood: 'smirk', armR: 'palm', talk: true, blink: B(t, 2), look: [0, 0] }));
    E.nameTag('CHUNNILAL', 'CHALAAK DALAL', 540, 1950, UI.red, seg(lt, 0.1, 0.4));
  }, { note: 'Chunnilal close', cam: [540, 900], board: 0.8 });
  shot(Wd('पाँच', 2), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'DALAL' });
    E.person(C('CHUNNILAL', { x: 250, y: 1810, h: 760, t, mood: 'sly', armR: 'point', talk: true, blink: B(t, 2) }));
    E.person(C('KISHAN', { x: 800, y: 1800, h: 700, t, mood: 'worried', dir: -1, armR: 'scratch', blink: B(t, 1) }));
    E.coinBadge('₹5,000?', 760, 760, seg(lt, 0.1, 0.5), t);
  }, { note: 'dalal asks 5000', board: 0.9 });
  cue(Wd('पाँच', 2), 'sparkle'); cue(Wd('तभी', 2), 'pop');

  // ---- L3 Kishan panchayat + helpdesk se poochta hai
  shot(L(3), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    E.person(C('KISHAN', { x: 270, y: 1800, h: 740, t, mood: 'think', armR: 'chin', blink: B(t, 1) }));
    E.person(C('OFFICER', { x: 800, y: 1790, h: 700, t, mood: 'happy', dir: -1, armR: 'hold', prop: 'paper', talk: true, blink: B(t, 4) }));
    E.nameTag('HELPDESK', 'SAHI JAANKARI', 800, 1860, UI.blue, seg(lt, 0.1, 0.4), 420);
  }, { note: 'Kishan asks helpdesk', board: 0.9 });
  cue(Wd('हेल्पडेस्क', 3), 'pop');

  // ---- L4 pata chala: maaf
  shot(L(4), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('OFFICER', { x: 800, y: 1790, h: 560, t, mood: 'happy', dir: -1, armR: 'point', blink: B(t, 4) }));
    E.person(C('KISHAN', { x: 280, y: 1790, h: 560, t, mood: 'grin', armR: 'raise', blink: B(t, 1) }));
    paper(540, 960, 860, 620, 0.02, 'SARKARI JAANKARI', [{ t: 'STAMP DUTY:  ₹0', size: 50, c: '#1E9A4A', shown: seg(t, Wd('स्टाम्प', 4), Wd('स्टाम्प', 4) + 0.3) }, { t: 'FEES:  ₹0', size: 50, c: '#1E9A4A', shown: seg(t, Wd('फीस', 4), Wd('फीस', 4) + 0.3) }], { rh: 130, ts: 54 });
    stamp(540, 1400, 'SARKAR NE MAAF!', seg(t, Wd('माफ़', 4), Wd('माफ़', 4) + 0.35), -0.08, '#1E9A4A', 60);
  }, { note: 'maaf stamp', board: 0.95 });
  cue(Wd('स्टाम्प', 4), 'pop'); cue(Wd('फीस', 4), 'pop'); cue(Wd('माफ़', 4), 'slam');

  // ---- L5 Indore mein records ki dikkat
  shot(L(5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('KISHAN', { x: 540, y: 1790, h: 700, t, mood: 'worried', armR: 'scratch', blink: B(t, 1) }));
    E.tag('INDORE: REGISTRY ATAK RAHI', 540, 600, UI.yellow, 46, seg(lt, 0.1, 0.4));
  }, { note: 'Indore atak', board: 0.9 });
  shot(Wd('भाइयों', 5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1040, 860, 780, -0.02, 'RECORD CHECK', [{ t: 'BHAIYON KA HISSA  ✗', size: 40, c: '#D33A3A', shown: seg(t, Wd('भाइयों', 5), Wd('भाइयों', 5) + 0.3) }, { t: 'NAAM MISMATCH  ✗', size: 40, c: '#D33A3A', shown: seg(t, Wd('नाम', 5), Wd('नाम', 5) + 0.3) }, { t: 'MUTATION PENDING  ✗', size: 40, c: '#D33A3A', shown: seg(t, Wd('अटक', 5) - 0.4, Wd('अटक', 5)) }], { rh: 120, ts: 54 });
    stamp(540, 1600, 'ATAK GAYI!', seg(t, Wd('अटक', 5), Wd('अटक', 5) + 0.3), -0.1, '#D33A3A', 58);
  }, { note: 'record problems', board: 0.95 });
  cue(Wd('भाइयों', 5), 'pop'); cue(Wd('नाम', 5), 'pop'); cue(Wd('अटक', 5), 'thud');

  // ---- L6 twist: record theek, jhooth pakda gaya
  shot(L(6), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    E.person(C('KISHAN', { x: 270, y: 1800, h: 740, t, mood: 'grin', armR: 'raise', talk: true, blink: B(t, 1) }));
    E.person(C('OFFICER', { x: 800, y: 1790, h: 700, t, mood: 'happy', dir: -1, armR: 'point', blink: B(t, 4) }));
    paper(540, 880, 560, 300, 0.03, 'RECORD', [{ t: 'SAB THEEK ✓', size: 40, c: '#1E9A4A', shown: seg(t, Wd('रिकॉर्ड', 6), Wd('रिकॉर्ड', 6) + 0.4) }], { rh: 80, ts: 42 });
  }, { note: 'record theek', board: 0.9 });
  cue(Wd('रिकॉर्ड', 6), 'pop');
  shot(Wd('झूठ', 6) - 0.1, (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'DALAL' });
    E.person(C('CHUNNILAL', { x: 540, y: 2120, h: 1250, t, mood: 'shock', arms: 'down', look: [0, 0] }));
    E.mark('sweat', 300, 880, seg(lt, 0.2, 0.5), t);
    E.sticker('JHOOTH PAKDA GAYA!', 540, 640, UI.red, seg(lt, 0.15, 0.5), [540, 880]);
  }, { note: 'Chunnilal shock', cam: [540, 900], board: 0.8, punch: 0.08 });
  cue(Wd('झूठ', 6) - 0.1, 'slam'); cue(Wd('झूठ', 6) + 0.2, 'alarm', 0.5);

  // ---- L7 seekh (tips)
  const tips = ['PAISE SE PEHLE SARKARI HELPDESK SE POOCHHO', 'NAAM, HISSA, MUTATION RECORD CHECK KARO', 'BHAIYON KE HISSE PAR LIKHIT SAMJHAUTA KARO'];
  const tipOver = (lt, d, t) => E.xList(tips, seg(t, L(7) + 0.4, Le(7) - 0.5) * 3, 640, { ok: true, w: 960 });
  shot(L(7), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('KISHAN', { x: 300, y: 1790, h: 720, t, mood: 'happy', armR: 'wave', blink: B(t, 1) }));
    E.person(C('OFFICER', { x: 790, y: 1790, h: 680, t, mood: 'happy', armR: 'point', dir: -1, blink: B(t, 4) }));
  }, { note: 'tips list', board: 0.9, over: tipOver });
  shot(mid(7, 0.5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    E.person(C('OFFICER', { x: 540, y: 1780, h: 700, t, mood: 'happy', armR: 'raise', talk: true, blink: B(t, 4) }));
  }, { note: 'tips with officer', board: 0.9, over: tipOver });
  cue(L(7) + 0.9, 'pop'); cue(mid(7, 0.4), 'pop'); cue(mid(7, 0.75), 'pop');

  // ---- L8 vakil / CA
  shot(L(8), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('KISHAN', { x: 540, y: 1790, h: 760, t, mood: 'think', armR: 'chin', talk: true, blink: B(t, 1) }));
    E.tag('FAISLE SE PEHLE', 540, 560, UI.yellow, 52, seg(lt, 0.1, 0.4)); E.tag('VAKIL / CA SE POOCHHO', 540, 680, '#FFFFFF', 48, seg(t, Wd('वकील', 8), Wd('वकील', 8) + 0.3), { fill: '#1E9A4A' });
  }, { note: 'vakil CA', board: 0.9 });
  cue(Wd('वकील', 8), 'pop');

  // ---- L9 CTA + end card
  shot(L(9), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('KISHAN', { x: 540, y: 1750, h: 780, t, mood: 'grin', armR: 'wave', talk: true, blink: B(t, 1) }));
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
