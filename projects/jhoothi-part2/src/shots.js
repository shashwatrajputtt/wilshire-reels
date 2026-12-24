// Shot list for "Jhoothi registry - Part 2" (Mohan + Gudiya file an RTI, Seth Girdhari's fake vasiyat unravels).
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

export function buildShots(script) {
  CAST = script.cast; const shots = [], cues = [];
  const shot = (at, draw, o = {}) => { shots.push({ at, draw, id: `s${shots.length}`, ...o }); cues.push({ t: at, type: 'whoosh', gain: 0.5 }); };
  const cue = (t, type, gain = 1) => cues.push({ t, type, gain });
  const B = E.blinkAt;
  const crowd = (t, y = 1230) => E.crowd(140, 940, y, 8, t, 3, 300);

  // ---- L0 hook: the ₹10 answer
  shot(L(0), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('MOHAN', { x: 330, y: 1760, h: 700, t, mood: 'happy', armR: 'palm', propL: 'coin', blink: B(t, 1), talk: true }));
    E.person(C('GUDIYA', { x: 760, y: 1800, h: 440, t, mood: 'happy', armR: 'wave', dir: -1, blink: B(t, 5) }));
    E.coinBadge('₹10', 540, 760, seg(lt, 0.15, 0.5), t);
    E.tag('PART 1 KA JAWAB', 540, 560, UI.yellow, 34, seg(lt, 0.0, 0.3));
  }, { note: 'hook: Mohan, Gudiya, ₹10', board: 0.8 });
  cue(L(0) + 0.2, 'sparkle');
  shot(mid(0), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('MOHAN', { x: 540, y: 2090, h: 1250, t, mood: 'think', armR: 'chin', blink: B(t, 1), look: [0.6, -0.2] }));
    E.mark('?', 250, 820, seg(lt, 0.1, 0.4), t); E.mark('?', 840, 780, seg(lt, 0.25, 0.55), t);
  }, { note: 'Mohan close, thinking', cam: [540, 900], board: 0.7 });

  // ---- L1 Gudiya's idea
  shot(L(1), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('GUDIYA', { x: 540, y: 2000, h: 1050, t, mood: 'grin', armR: 'raise', talk: true, blink: B(t, 5), look: [0, -0.2] }));
    E.mark('idea', 540, 560, seg(lt, 0.2, 0.6), t);
  }, { note: 'Gudiya close: idea', cam: [540, 900], board: 0.8 });
  cue(L(1) + 0.3, 'sparkle');
  shot(mid(1, 0.45), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('MOHAN', { x: 300, y: 1780, h: 700, t, mood: 'shock', armR: 'raise', blink: B(t, 1) }));
    E.person(C('GUDIYA', { x: 780, y: 1820, h: 460, t, mood: 'happy', armR: 'point', dir: -1, talk: lt < 1.2, blink: B(t, 5) }));
    paper(600, 780, 480, 340, -0.05, 'SACHCHA KAAGAZ', [{ t: 'SARKARI RECORD', c: '#1E9A4A', shown: seg(lt, 0.5, 0.9) }, { t: 'MEIN BHI MILEGA', c: '#1E9A4A', shown: seg(lt, 0.9, 1.3) }], { ts: 38 });
  }, { note: 'father + daughter, real paper = record', board: 0.9 });
  cue(mid(1, 0.45) + 0.6, 'pop');

  // ---- L2 RTI filed for ₹10
  shot(L(2), (lt, d, t) => {
    E.dukaan(t, 'day', { sign: 'TEHSIL' });
    E.person(C('MOHAN', { x: 540, y: 1780, h: 720, t, mood: 'happy', armR: 'hold', prop: 'paper', blink: B(t, 1) }));
    E.coinBadge('₹10', 800, 800, seg(t, Wd('दस', 2), Wd('दस', 2) + 0.35), t);
    nameTag('MOHAN', 540, 1850, seg(lt, 0.1, 0.4));
  }, { note: 'Mohan at tehsil counter with RTI paper', board: 0.85 });
  cue(Wd('दस', 2), 'sparkle');
  shot(mid(2, 0.5), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1080, 760, 700, 0.03, 'RTI ARZI', [{ t: 'FEES: ₹10 (MP)', c: '#1E9A4A', size: 40, shown: seg(lt, 0.1, 0.5) }, { t: 'SAWAAL: VASIYAT KA RECORD?', size: 30, shown: seg(lt, 0.4, 0.8) }, { t: 'JAWAB: 30 DIN MEIN', size: 30, shown: seg(lt, 0.7, 1.1) }], { rh: 90, ts: 56 });
    stamp(700, 1500, 'RECEIVED', seg(lt, 0.9, 1.3), -0.25, '#1E9A4A', 52);
  }, { note: 'RTI form close with fee', board: 0.9 });
  cue(mid(2, 0.5) + 0.9, 'thud');

  // ---- L3 the question
  shot(L(3), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('MOHAN', { x: 540, y: 1840, h: 780, t, mood: 'think', armR: 'point', armL: 'hip', talk: true, blink: B(t, 1) }));
    E.mark('?', 800, 700, seg(lt, 0.3, 0.6), t);
  }, { note: 'Mohan in his field', board: 0.7 });
  shot(mid(3, 0.4), (lt, d, t) => {
    E.kamra(t, 'day', { lamp: false });
    paper(540, 1060, 800, 720, -0.02, 'SAWAAL (RTI)', [{ t: 'DADA JI KI VASIYAT', size: 40, c: '#B8860B', shown: seg(lt, 0.1, 0.5) }, { t: 'SARKARI RECORD MEIN', size: 36, shown: seg(lt, 0.4, 0.8) }, { t: 'KAB DARJ HUI?', size: 44, c: '#D33A3A', shown: seg(lt, 0.8, 1.2) }], { rh: 110, ts: 54 });
  }, { note: 'the RTI question', board: 0.9 });
  cue(mid(3, 0.4) + 0.3, 'pop');

  // ---- L4 Seth brags
  shot(L(4), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    crowd(t);
    E.person(C('SARPANCH', { x: 540, y: 1230, h: 430, t, mood: 'think', armR: 'chin', blink: B(t, 4) }));
    E.person(C('SETH', { x: 760, y: 1790, h: 700, t, mood: 'smirk', armR: 'raise', talk: lt < 1.8, dir: -1, blink: B(t, 2) }));
    E.person(C('PATWARI', { x: 280, y: 1790, h: 650, t, mood: 'sly', armR: 'hold', blink: B(t, 3) }));
    nameTag('SETH', 760, 1880, seg(lt, 0.2, 0.5)); nameTag('PATWARI', 280, 1880, seg(lt, 0.3, 0.6));
  }, { note: 'panchayat: Seth + patwari', board: 0.8 });
  shot(mid(4, 0.55), (lt, d, t) => {
    E.chaupal(t, 'day', { chabutra: true });
    crowd(t, 1300);
    E.person(C('SETH', { x: 540, y: 2120, h: 1250, t, mood: 'smirk', armL: 'cross', armR: 'point', talk: true, blink: B(t, 2), look: [0, 0] }));
    E.sticker('20 SAAL PURANI?!', 820, 620, UI.red, seg(t, Wd('बीस', 4), Wd('बीस', 4) + 0.3), [700, 880]);
  }, { note: 'Seth close brag', cam: [540, 900], board: 0.8 });
  cue(Wd('बीस', 4), 'pop');

  // ---- L5 30 days, sarpanch reads
  shot(L(5), (lt, d, t) => {
    E.aangan(t, 'morning', { charpai: false, tulsiX: 960 });
    E.person(C('MOHAN', { x: 300, y: 1780, h: 700, t, mood: 'worried', armR: 'scratch', blink: B(t, 1) }));
    E.person(C('GUDIYA', { x: 760, y: 1820, h: 460, t, mood: 'think', armR: 'chin', dir: -1, blink: B(t, 5) }));
    calendar(540, 820, seg(lt, 0.0, 1.4), t);
  }, { note: 'calendar counts 30 days', board: 0.9 });
  cue(L(5) + 0.2, 'tock');
  shot(mid(5, 0.5), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    crowd(t);
    E.person(C('SARPANCH', { x: 540, y: 1420, h: 560, t, mood: 'think', armR: 'hold', prop: 'paper', talk: true, blink: B(t, 4) }));
    E.person(C('SETH', { x: 830, y: 1800, h: 620, t, mood: 'smirk', arms: 'cross', dir: -1, blink: B(t, 2) }));
    E.person(C('MOHAN', { x: 240, y: 1800, h: 640, t, mood: 'worried', armR: 'scratch', blink: B(t, 1) }));
  }, { note: 'sarpanch opens the sarkari reply', board: 0.8 });

  // ---- L6 no record
  shot(L(6), (lt, d, t) => {
    E.chaupal(t, 'day', { chabutra: true }); ctx.save(); ctx.fillStyle = 'rgba(10,14,30,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    paper(540, 1050, 860, 860, -0.02, 'SARKARI JAWAB', [{ t: 'VASIYAT KA RECORD:', size: 38, shown: seg(lt, 0.1, 0.4) }, { t: 'KOI NAHI MILA', size: 50, c: '#D33A3A', shown: seg(lt, 0.4, 0.8) }, { t: 'NAYI ARZI: PICHHLE MAHINE', size: 36, c: '#B8860B', shown: seg(t, Wd('पिछले', 6), Wd('पिछले', 6) + 0.3) }], { rh: 120, ts: 56 });
    stamp(540, 1520, 'KOI RECORD NAHI', seg(lt, 0.9, 1.3), -0.12, '#D33A3A', 66);
  }, { note: 'the sarkari reply: no record', board: 0.9 });
  cue(L(6) + 1.1, 'slam'); cue(Wd('पिछले', 6), 'pop');
  shot(mid(6, 0.62), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    crowd(t);
    for (let i = 0; i < 3; i++) E.mark('!', 220 + i * 320, 800 + (i % 2) * 40, seg(lt, 0.1 + i * 0.15, 0.4 + i * 0.15), t);
    E.person(C('SARPANCH', { x: 540, y: 1420, h: 560, t, mood: 'angry', armR: 'point', prop: 'paper', talk: true, blink: B(t, 4) }));
    E.person(C('SETH', { x: 830, y: 1800, h: 620, t, mood: 'shock', arms: 'down', dir: -1 }));
  }, { note: 'crowd gasps', board: 0.8 });

  // ---- L7 Seth caught
  shot(L(7), (lt, d, t) => {
    E.chaupal(t, 'day', { chabutra: true });
    crowd(t, 1300);
    E.person(C('SETH', { x: 540, y: 2120, h: 1250, t, mood: 'shock', arms: 'down', look: [0, 0] }));
    E.mark('sweat', 300, 880, seg(lt, 0.2, 0.5), t);
    E.sticker('JHOOTH PAKDA GAYA!', 540, 640, UI.red, seg(lt, 0.3, 0.6), [540, 880]);
  }, { note: 'Seth shock close', cam: [540, 900], board: 0.8 });
  cue(L(7) + 0.1, 'slam');
  shot(mid(7, 0.4), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    crowd(t);
    E.person(C('PATWARI', { x: 280, y: 1790, h: 650, t, mood: 'worried', armR: 'scratch', blink: B(t, 3) }));
    E.mark('sweat', 360, 1180, seg(lt, 0.2, 0.5), t); E.mark('sweat', 200, 1200, seg(lt, 0.4, 0.7), t);
    E.person(C('SETH', { x: 800, y: 1800, h: 650, t, mood: 'shock', arms: 'down', dir: -1 }));
  }, { note: 'patwari sweating', board: 0.8 });
  shot(Wd('और', 7), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('MOHAN', { x: 330, y: 1800, h: 720, t, mood: 'happy', armR: 'wave', blink: B(t, 1) }));
    E.person(C('GUDIYA', { x: 760, y: 1830, h: 460, t, mood: 'grin', armR: 'raise', dir: -1, blink: B(t, 5) }));
    E.tag('✓  ZAMEEN MOHAN KI', 540, 900, '#FFFFFF', 44, seg(lt, 0.2, 0.6), { fill: '#1E9A4A' });
  }, { note: 'happy ending in the khet', board: 0.8 });
  cue(Wd('और', 7) + 0.3, 'sparkle');

  // ---- L8 seekh (tips)
  const tips = ['KAAGAZ PADHKE SIGN KARO', 'ZAMEEN KA RECORD NIKALWATE RAHO', 'FAISLE SE PEHLE VAKIL/CA SE POOCHHO'];
  const tipOver = (lt, d, t) => E.xList(tips, seg(t, L(8) + 0.4, Le(8) - 0.3) * 3, 700, { ok: true, w: 940 });
  shot(L(8), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('MOHAN', { x: 330, y: 1790, h: 700, t, mood: 'happy', armR: 'wave', blink: B(t, 1) }));
    E.person(C('GUDIYA', { x: 760, y: 1830, h: 450, t, mood: 'happy', dir: -1, blink: B(t, 5) }));
  }, { note: 'tips list', board: 0.9, over: tipOver });
  shot(mid(8, 0.5), (lt, d, t) => {
    E.chaupal(t, 'day', { banner: 'PANCHAYAT' });
    crowd(t);
    E.person(C('SARPANCH', { x: 540, y: 1700, h: 640, t, mood: 'happy', armR: 'raise', talk: true, blink: B(t, 4) }));
  }, { note: 'tips list with sarpanch', board: 0.9, over: tipOver });
  shot(mid(8, 0.78), (lt, d, t) => {
    E.aangan(t, 'day', { charpai: false, tulsiX: 960 });
    E.person(C('GUDIYA', { x: 540, y: 2000, h: 1050, t, mood: 'grin', armR: 'raise', talk: true, blink: B(t, 5), look: [0, -0.2] }));
  }, { note: 'Gudiya close with tips', cam: [540, 900], board: 0.9, over: tipOver });
  cue(L(8) + 0.9, 'pop'); cue(mid(8, 0.4), 'pop'); cue(mid(8, 0.75), 'pop');

  // ---- L9 CTA + end card
  shot(L(9), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('MOHAN', { x: 330, y: 1700, h: 700, t, mood: 'grin', armR: 'wave', talk: true, blink: B(t, 1) }));
    E.person(C('GUDIYA', { x: 760, y: 1740, h: 450, t, mood: 'happy', armR: 'wave', dir: -1, blink: B(t, 5) }));
    E.tag('WHATSAPP: +91 62612 27048', 540, 760, '#FFFFFF', 40, seg(lt, 0.2, 0.55), { fill: '#1E9A4A' });
  }, { note: 'CTA in the field', board: 0.9 });
  shot(mid(9, 0.5), (lt, d, t) => {
    E.khet(t, 'day', { crop: 'green' });
    E.person(C('MOHAN', { x: 540, y: 2090, h: 1250, t, mood: 'grin', armR: 'point', talk: true, blink: B(t, 1), look: [0, 0] }));
    E.tag('WHATSAPP: +91 62612 27048', 540, 640, '#FFFFFF', 40, 1, { fill: '#1E9A4A' });
  }, { note: 'Mohan close CTA', cam: [540, 900], board: 0.9 });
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
