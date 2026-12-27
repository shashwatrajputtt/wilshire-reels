// Desi Kahani kit: flat-vector Indian village world, drawn in code on a 1080x1920 canvas.
// Characters (person, goat, cow), scenes (khet, gali, aangan, chaupal, dukaan, nadi, ghar), weather, props and the
// on-screen graphics of the format (top caption, kicker, name tags, labels, REWIND, X-list, coin, options, follow card).
// Every function draws with the shared ctx from lib.js. Pass `t` (film seconds) to anything that moves.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './lib.js';

// ───────────────────────── colour helpers ─────────────────────────
const hx = (c) => { if (c.startsWith('rgb')) return c.match(/[\d.]+/g).slice(0, 3).map(Number); c = c.replace('#', ''); if (c.length === 3) c = c.split('').map((k) => k + k).join(''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
export const shade = (c, k) => { const [r, g, b] = hx(c); const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; };
export const rgba = (c, a) => { const [r, g, b] = hx(c); return `rgba(${r},${g},${b},${a})`; };
export const mixc = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };

// ───────────────────────── palette ─────────────────────────
export const PAL = {
  skins: { fair: '#F1C9A5', wheat: '#E2A97E', tan: '#C98A5E', brown: '#A86E47', dark: '#7E4E32' },
  hair: { black: '#1E1A1A', dark: '#2E2420', brown: '#4A3226', grey: '#9A9A9A', white: '#E9E6E1' },
  cloth: { white: '#F4F1EA', cream: '#EFE3C6', saffron: '#E8892B', rust: '#B9532F', red: '#C8323A', maroon: '#7E2433', pink: '#E26D9B',
    yellow: '#F2C230', mustard: '#C9A227', green: '#3E9A5A', leaf: '#6DB34F', teal: '#2C8C8C', sky: '#6BB3E0', blue: '#3466B8',
    navy: '#25365E', purple: '#7A4FA3', brownC: '#7A5236', khaki: '#B9A27A', grey: '#7D8088', black: '#2A2A30' },
  ui: { yellow: '#FFD23F', red: '#FF5A4E', green: '#3DDC84', blue: '#4DA8FF', orange: '#FF9A3D', ink: '#14161C', white: '#FFFFFF' },
};
const SK = PAL.skins, CL = PAL.cloth;

// ───────────────────────── small primitives ─────────────────────────
function P(pts, fill, stroke, lw = 3, close = true) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function E_(x, y, rx, ry, fill, stroke, lw = 3, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function Ln(pts, c, w, cap = 'round') { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(); }
function RR(x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
/** fill the current path again, darker, on one side only (soft flat shading) */
function sideShade(x0, w, a = 0.16) { ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(40,20,10,${a})`; ctx.fillRect(x0, -2000, w, 4000); ctx.restore(); }
export const blinkAt = (t, seed = 0) => { const p = (t + rnd(seed) * 3.7) % (3.2 + rnd(seed + 1) * 1.6); return p < 0.12; };
export function glow(x, y, r, color, a = 0.6) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

// ═════════════════════════ CHARACTERS ═════════════════════════
// person(o): a villager standing on (x, y). h = on-screen height in px (feet to top of head, default 640).
// Look:  gender 'm'|'f', age 'kid'|'young'|'adult'|'old', build 'thin'|'avg'|'fat', skin, hair, hairC,
//        head 'none'|'topi'|'cap'|'pagdi'|'safa'|'gamcha'|'dupatta'|'pallu', headC, headC2 (stripe/dots colour),
//        mustache 'none'|'thin'|'bushy'|'handlebar', beard 'none'|'stubble'|'short'|'long', glasses, tilak, bindi,
//        top 'kurta'|'shirt'|'blouse'|'kameez', topC, pattern 'plain'|'check'|'stripe'|'dots', patC, sleeves 'long'|'half',
//        vest (colour|false), scarf (colour|false: gamcha/dupatta over the shoulder), scarfPat,
//        bottom 'pyjama'|'dhoti'|'pant'|'lungi'|'saree'|'salwar'|'shorts', bottomC, border (saree/dhoti border colour),
//        palluC, shoes, earrings, bangles.
// Acting: mood 'calm'|'happy'|'grin'|'sad'|'angry'|'smirk'|'shock'|'worried'|'think'|'sly'|'cry', talk (true = mouth moves),
//        look [dx, dy] (-1..1), blink (bool), armL / armR / arms (pose names below), prop / propL, walk (true), tilt.
// Arm poses: down hip wave raise point chin fold shrug hold cross scratch reach talk palm.
// Props: phavda lathi lantern bag coin phone paper potli pot stick rope sickle note.
export const POSES = {
  down: [0.10, 0.94, 'out'], hip: [0.10, 0.6, 'out'], wave: [0.42, -0.8, 'out'], raise: [0.12, -0.98, 'out'], point: [0.97, -0.1, 'down'],
  chin: [-0.32, -0.2, 'down'], fold: [-0.37, 0.2, 'down'], shrug: [0.58, -0.05, 'down'], hold: [0.1, 0.66, 'down'], cross: [-0.5, 0.36, 'down'],
  scratch: [0.02, -0.86, 'out'], reach: [0.85, 0.38, 'down'], talk: [0.55, 0.42, 'down'], palm: [0.5, 0.15, 'down'],
};
function layout(o) {
  const kid = o.age === 'kid';
  const L = kid ? { hip: -170, sh: -300, neck: -318, hc: -398, R: 90, arm1: 64, arm2: 62, sw: 54 }
                : { hip: -255, sh: -415, neck: -432, hc: -522, R: 84, arm1: 90, arm2: 86, sw: 70 };
  L.fat = o.build === 'fat' ? 1 : 0; L.thin = o.build === 'thin' ? 1 : 0;
  L.sw += L.fat * 8 - L.thin * 6;
  L.top = L.hc - L.R * (o.head === 'pagdi' || o.head === 'safa' ? 1.55 : 1.05);
  return L;
}
function ik(sx, sy, tx, ty, l1, l2, pref, side) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const md = l1 + l2 - 0.5;
  if (d > md) { dx *= md / d; dy *= md / d; d = md; } if (d < 1) d = 1;
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const c1 = [sx + Math.cos(a + b) * l1, sy + Math.sin(a + b) * l1], c2 = [sx + Math.cos(a - b) * l1, sy + Math.sin(a - b) * l1];
  const score = (e) => (pref === 'out' ? e[0] * side * 2 + e[1] * 0.4 : e[1] + e[0] * side * 0.6);
  const e = score(c1) > score(c2) ? c1 : c2;
  return { e, h: [sx + dx, sy + dy] };
}
function drawArm(o, L, side, pose, prop, front, t) {
  const pz = POSES[pose] || POSES.down, A = L.arm1 + L.arm2;
  const sx = side * L.sw, sy = L.sh + 18;
  let [px, py, pref] = pz; let tx = sx + side * px * A, ty = sy + py * A;
  if (pose === 'wave') tx += side * Math.sin(t * 9) * 22;
  if (pose === 'talk') { ty += Math.sin(t * 5 + side) * 10; tx += side * Math.sin(t * 3.3) * 8; }
  if (pose === 'down' && o.walk) tx += Math.sin(t * 7 + (side > 0 ? 0 : Math.PI)) * 22;
  if (pose === 'down' && L.fat) tx += side * 14;
  const { e, h } = ik(sx, sy, tx, ty, L.arm1, L.arm2, pref, side);
  const sleeve = o.top === 'blouse' ? 'short' : o.sleeves || 'long', sc = o.topC, skin = o.skin, line = 'rgba(40,22,14,0.55)';
  const w1 = o.age === 'kid' ? 26 : 32, w2 = w1 - 4;
  const seg2 = (a, b, c, w) => { Ln([a, b], line, w + 5); Ln([a, b], c, w); };
  // upper arm
  if (sleeve === 'short') { seg2([sx, sy], e, skin, w1 - 4); Ln([[sx, sy], [lerp(sx, e[0], 0.35), lerp(sy, e[1], 0.35)]], sc, w1 + 2); }
  else seg2([sx, sy], e, sc, w1);
  // forearm
  if (sleeve === 'long') { seg2(e, h, sc, w2); }
  else if (sleeve === 'half') { seg2(e, h, skin, w2 - 6); Ln([e, [lerp(e[0], h[0], 0.25), lerp(e[1], h[1], 0.25)]], sc, w2 + 2); }
  else seg2(e, h, skin, w2 - 6);
  if (o.vest && sleeve !== 'short') { /* vest has no sleeves: nothing */ }
  if (o.bangles && sleeve !== 'long') { const bx = lerp(e[0], h[0], 0.8), by = lerp(e[1], h[1], 0.8); Ln([[bx - 9, by], [bx + 9, by]], o.bangles, 6); Ln([[bx - 9, by + 7], [bx + 9, by + 7]], CL.yellow, 4); }
  // hand
  const hr = o.age === 'kid' ? 13 : 16;
  if (pose === 'point') { const ang = Math.atan2(h[1] - e[1], h[0] - e[0]); Ln([h, [h[0] + Math.cos(ang) * 30, h[1] + Math.sin(ang) * 30]], line, 13); Ln([h, [h[0] + Math.cos(ang) * 30, h[1] + Math.sin(ang) * 30]], skin, 9); }
  E_(h[0], h[1], hr, hr, skin, line, 3);
  if (pose === 'shrug' || pose === 'palm') E_(h[0], h[1] - 4, hr * 1.1, hr * 0.6, shade(skin, 0.12));
  if (prop) drawProp(prop, h[0], h[1], side, o, t);
  return h;
}

export function drawProp(p, x, y, side, o = {}, t = 0) {
  const k = o.age === 'kid' ? 0.75 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const wood = '#8A5A34', woodD = '#5E3B20', metal = '#A9B3BD', line = 'rgba(40,22,14,0.6)';
  switch (p) {
    case 'phavda': Ln([[-side * 10, -60], [side * 30, 190]], line, 16); Ln([[-side * 10, -60], [side * 30, 190]], wood, 11);
      P([[side * 10, 170], [side * 70, 160], [side * 74, 215], [side * 14, 222]], metal, '#5D6770', 3); break;
    case 'lathi': Ln([[0, -230], [side * 8, 240]], line, 15); Ln([[0, -230], [side * 8, 240]], '#9B6A3A', 10); break;
    case 'stick': Ln([[0, -40], [side * 6, 300]], line, 13); Ln([[0, -40], [side * 6, 300]], '#9B6A3A', 9); break;
    case 'lantern': { Ln([[0, 0], [0, 26]], '#333', 4); glow(0, 70, 150, '#FFC64A', 0.55 + 0.1 * Math.sin(t * 13));
      RR(-24, 26, 48, 12, 4, '#3A3A3A'); RR(-20, 38, 40, 52, 10, 'rgba(255,214,120,0.95)', '#3A3A3A', 4); E_(0, 64, 7, 12, '#FF8A1E'); RR(-26, 88, 52, 12, 4, '#3A3A3A'); break; }
    case 'bag': RR(-34, 8, 68, 72, 12, '#C9A46A', line, 3); Ln([[-18, 10], [-10, -12], [10, -12], [18, 10]], '#8A6A3A', 5); break;
    case 'potli': E_(0, 46, 34, 38, '#D8B46A', line, 3); Ln([[-10, 8], [10, 8]], '#8A5A34', 8); P([[-12, 8], [0, -14], [12, 8]], '#D8B46A', line); break;
    case 'coin': E_(0, -6, 22, 22, '#F2C230', '#A87A10', 4); ctx.font = '900 22px Inter'; ctx.fillStyle = '#8A5A00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('₹', 0, -5); break;
    case 'note': RR(-34, -40, 68, 36, 5, '#9BD08C', '#4E8A42', 3); E_(0, -22, 8, 8, null, '#4E8A42', 2); break;
    case 'phone': RR(-14, -46, 28, 52, 6, '#25262B', '#111', 2); RR(-10, -42, 20, 40, 3, '#7FC8F8'); break;
    case 'paper': ctx.rotate(side * -0.15); RR(-30, -70, 60, 80, 4, '#FBF7EC', '#B9B1A0', 3); for (let i = 0; i < 4; i++) Ln([[-20, -54 + i * 15], [20, -54 + i * 15]], '#B9B1A0', 3); break;
    case 'pot': E_(0, 52, 44, 44, '#B5602E', line, 3); RR(-24, 2, 48, 16, 6, '#9B4E24'); E_(0, 4, 26, 7, '#6B3417'); break;
    case 'rope': ctx.strokeStyle = '#C9A46A'; ctx.lineWidth = 7; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 40 + i * 6, 34, 26, 0, 0, TAU); ctx.stroke(); } break;
    case 'sickle': Ln([[0, -10], [0, 40]], wood, 10); ctx.beginPath(); ctx.arc(side * 26, -16, 30, Math.PI * 0.9, Math.PI * 2.1); ctx.strokeStyle = metal; ctx.lineWidth = 8; ctx.stroke(); break;
  }
  ctx.restore();
}

function legs(o, L, t) {
  const line = 'rgba(40,22,14,0.55)', b = o.bottom || 'pyjama', bc = o.bottomC || CL.white, skin = o.skin;
  const sw = o.walk ? Math.sin(t * 7) * 0.22 : 0, hipW = 26 + L.fat * 8;
  const footY = -4, ank = -26;
  const legPts = (s) => { const ax = s * hipW + Math.sin(sw * s) * 120 * (o.walk ? 1 : 0); return [s * hipW, L.hip + 10, ax, ank]; };
  const shoe = o.shoes || '#5A3A26';
  const feet = () => { for (const s of [-1, 1]) { const [, , ax] = legPts(s); E_(ax + s * 6, footY - 6, 28, 12, shoe, line, 3); } };
  if (b === 'saree' || b === 'lungi' || b === 'salwar-long') {
    feet(); const w0 = 70 + L.fat * 14, w1 = b === 'saree' ? 96 : 80, top = b === 'saree' ? L.sh + 95 : L.hip + 5;
    P([[-w0, top], [w0, top], [w1, ank + 10], [-w1, ank + 10]], bc, line, 3);
    ctx.save(); P([[-w0, top], [w0, top], [w1, ank + 10], [-w1, ank + 10]]); sideShade(20, 200, 0.12); ctx.restore();
    if (b === 'saree') { for (const dx of [-14, 0, 14]) Ln([[dx * 0.6, top + 40], [dx * 1.4, ank + 6]], shade(bc, -0.18), 3); if (o.border) RR(-w1, ank - 12, w1 * 2, 18, 4, o.border); }
    if (b === 'lungi') { for (let i = -3; i <= 3; i++) Ln([[i * 22, top], [i * 26, ank + 10]], shade(bc, -0.2), 3); Ln([[-w0 + 10, top + 30], [w1 - 10, top + 40]], shade(bc, -0.2), 3); }
    return;
  }
  for (const s of [-1, 1]) {
    const [hx0, hy0, ax, ay] = legPts(s);
    if (b === 'dhoti' || b === 'shorts') { Ln([[hx0, hy0], [ax, ay]], line, 29); Ln([[hx0, hy0], [ax, ay]], skin, 24); }
    else { Ln([[hx0, hy0], [ax, ay]], line, b === 'salwar' ? 50 : 44); Ln([[hx0, hy0], [ax, ay]], bc, b === 'salwar' ? 45 : 39); }
  }
  feet();
  if (b === 'dhoti') {
    const w0 = 62 + L.fat * 10, w1 = 74, bot = L.hip + 150;
    P([[-w0, L.hip - 10], [w0, L.hip - 10], [w1, bot], [8, bot - 18], [-8, bot - 18], [-w1, bot]], bc, line, 3);
    ctx.save(); P([[-w0, L.hip - 10], [w0, L.hip - 10], [w1, bot], [8, bot - 18], [-8, bot - 18], [-w1, bot]]); sideShade(14, 200, 0.12); ctx.restore();
    Ln([[0, L.hip], [0, bot - 18]], shade(bc, -0.2), 3); Ln([[-22, L.hip + 10], [-10, bot - 22]], shade(bc, -0.15), 3);
    if (o.border) { Ln([[-w1, bot], [-8, bot - 18]], o.border, 6); Ln([[w1, bot], [8, bot - 18]], o.border, 6); }
  }
  if (b === 'shorts') { const w0 = 58; P([[-w0, L.hip - 10], [w0, L.hip - 10], [w0 + 6, L.hip + 70], [-w0 - 6, L.hip + 70]], bc, line, 3); }
}

function torso(o, L, t) {
  const line = 'rgba(40,22,14,0.55)', top = o.top || 'kurta', c = o.topC || CL.white;
  const hem = top === 'kurta' ? L.hip + (o.age === 'kid' ? 45 : 85) : top === 'kameez' ? L.hip + 120 : top === 'blouse' ? L.sh + 92 : L.hip + 6;
  const sw = L.sw, bw = sw + 14 + L.fat * 32, hw = sw + 18 + L.fat * 22;
  const breath = Math.sin(t * 2.2) * 2;
  const pts = [[-sw + 14, L.sh - 8 + breath], [-sw - 6, L.sh + 18], [-bw, (L.sh + hem) / 2], [-hw, hem], [hw, hem], [bw, (L.sh + hem) / 2], [sw + 6, L.sh + 18], [sw - 14, L.sh - 8 + breath]];
  ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.quadraticCurveTo(-bw - 4, L.sh + 60, ...pts[2]); ctx.lineTo(...pts[3]); ctx.lineTo(...pts[4]); ctx.lineTo(...pts[5]); ctx.quadraticCurveTo(bw + 4, L.sh + 60, ...pts[6]); ctx.lineTo(...pts[7]); ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke();
  // pattern inside the clip
  ctx.save(); ctx.clip();
  const pc = o.patC || shade(c, -0.25);
  if (o.pattern === 'check') { for (let x = -150; x < 150; x += 26) Ln([[x, L.sh - 20], [x, hem + 10]], rgba(pc.startsWith('#') ? pc : '#555555', 0.55), 6); for (let y = L.sh; y < hem + 10; y += 26) Ln([[-150, y], [150, y]], rgba(pc.startsWith('#') ? pc : '#555555', 0.45), 6); }
  if (o.pattern === 'stripe') for (let x = -150; x < 150; x += 22) Ln([[x, L.sh - 20], [x, hem + 10]], pc, 5);
  if (o.pattern === 'dots') for (let x = -150; x < 150; x += 24) for (let y = L.sh; y < hem; y += 24) E_(x + ((y / 24) % 2) * 12, y, 4, 4, pc);
  ctx.fillStyle = 'rgba(40,20,10,0.13)'; ctx.fillRect(16, -2000, 300, 4000);
  ctx.restore();
  // kurta details: placket, buttons, collar, side slits
  if (top === 'kurta' || top === 'kameez') {
    Ln([[0, L.sh - 6], [0, L.sh + 70]], shade(c, -0.22), 4);
    for (let i = 0; i < 3; i++) E_(0, L.sh + 14 + i * 20, 4, 4, shade(c, -0.35));
    RR(-22, L.sh - 14, 44, 12, 5, shade(c, -0.08), line, 2);
    if (o.border) Ln([[-hw, hem - 6], [hw, hem - 6]], o.border, 8);
  } else if (top === 'shirt') {
    P([[-24, L.sh - 10], [0, L.sh + 18], [-6, L.sh - 10]], shade(c, 0.15), line, 2); P([[24, L.sh - 10], [0, L.sh + 18], [6, L.sh - 10]], shade(c, 0.15), line, 2);
    Ln([[0, L.sh + 18], [0, hem]], shade(c, -0.22), 3); for (let i = 0; i < 3; i++) E_(0, L.sh + 40 + i * 30, 3.5, 3.5, shade(c, -0.4));
    RR(-hw, hem - 10, hw * 2, 12, 3, o.belt || '#4A3426');
  }
  if (o.vest) {
    const vc = o.vest; ctx.save();
    P([[-sw + 10, L.sh - 6], [-bw + 2, L.sh + 40], [-hw + 4, Math.min(hem, L.hip + 30)], [-16, Math.min(hem, L.hip + 30)], [-14, L.sh + 30]], vc, line, 3);
    P([[sw - 10, L.sh - 6], [bw - 2, L.sh + 40], [hw - 4, Math.min(hem, L.hip + 30)], [16, Math.min(hem, L.hip + 30)], [14, L.sh + 30]], vc, line, 3);
    P([[sw - 10, L.sh - 6], [bw - 2, L.sh + 40], [hw - 4, Math.min(hem, L.hip + 30)], [16, Math.min(hem, L.hip + 30)], [14, L.sh + 30]]); sideShade(-400, 800, 0.12);
    for (const s of [-1, 1]) E_(s * 28, L.sh + 78, 10, 4, shade(vc, -0.3));
    ctx.restore();
  }
  if (top === 'blouse' && (o.bottom === 'saree')) {
    // pallu: across the chest from the left shoulder to the right hip, hanging behind the left shoulder
    const pc2 = o.palluC || o.bottomC || CL.red;
    P([[-sw + 6, L.sh - 10], [-sw + 40, L.sh - 12], [hw + 8, L.hip - 30], [hw - 6, L.hip + 30], [hw - 40, L.hip + 34], [-bw + 4, L.sh + 70]], pc2, line, 3);
    ctx.save(); P([[-sw + 6, L.sh - 10], [-sw + 40, L.sh - 12], [hw + 8, L.hip - 30], [hw - 6, L.hip + 30], [hw - 40, L.hip + 34], [-bw + 4, L.sh + 70]]); sideShade(10, 300, 0.12); ctx.restore();
    for (const k of [0.3, 0.55]) Ln([[lerp(-sw + 20, hw, k), lerp(L.sh - 10, L.hip - 30, k)], [lerp(-bw, hw - 30, k), lerp(L.sh + 70, L.hip + 32, k)]], shade(pc2, -0.2), 3);
    if (o.border) Ln([[-sw + 40, L.sh - 12], [hw + 8, L.hip - 30]], o.border, 7);
  }
  if (o.scarf) {
    const s = o.scarf; // gamcha / dupatta over one shoulder, both ends hanging in front & behind
    P([[sw - 28, L.sh - 14], [sw + 8, L.sh - 4], [sw - 2, L.sh + 150], [sw - 34, L.sh + 150], [sw - 30, L.sh + 10]], s, line, 3);
    if (o.scarfPat === 'check') { ctx.save(); P([[sw - 28, L.sh - 14], [sw + 8, L.sh - 4], [sw - 2, L.sh + 150], [sw - 34, L.sh + 150], [sw - 30, L.sh + 10]]); ctx.clip(); for (let y = L.sh; y < L.sh + 160; y += 18) Ln([[sw - 40, y], [sw + 10, y]], 'rgba(255,255,255,0.75)', 4); Ln([[sw - 16, L.sh - 20], [sw - 16, L.sh + 160]], 'rgba(255,255,255,0.75)', 4); ctx.restore(); }
    Ln([[sw - 34, L.sh + 150], [sw - 2, L.sh + 150]], shade(s, -0.3), 4);
  }
  return hem;
}

function hairBack(o, L) {
  const R = L.R, hc = o.hairC || PAL.hair.black;
  if (o.hair === 'braid') { for (let i = 0; i < 6; i++) E_(R * 0.15, L.hc + R * 0.7 + i * 30, 16 - i, 20, shade(hc, i % 2 ? 0.08 : 0), 'rgba(0,0,0,0.3)', 2); E_(R * 0.15, L.hc + R * 0.7 + 190, 8, 8, CL.red); }
  if (o.hair === 'bun' && o.head !== 'pallu' && o.head !== 'dupatta') E_(R * -0.15, L.hc - R * 0.1, R * 0.5, R * 0.45, hc, 'rgba(0,0,0,0.3)', 3), E_(R * -0.5, L.hc - R * 0.25, 8, 8, CL.yellow);
  if (o.hair === 'long') P([[-R * 0.95, L.hc - R * 0.2], [R * 0.95, L.hc - R * 0.2], [R * 1.0, L.hc + R * 1.3], [-R * 1.0, L.hc + R * 1.3]], hc);
  if (o.head === 'safa') { const c = o.headC || CL.saffron; P([[-R * 0.75, L.hc - R * 0.55], [-R * 0.55, L.hc - R * 0.5], [-R * 0.95, L.hc + R * 1.8], [-R * 1.25, L.hc + R * 1.7]], shade(c, -0.12), 'rgba(40,22,14,0.5)', 3); }
  if (o.head === 'dupatta' || o.head === 'pallu') { const c = o.headC || o.palluC || CL.pink; ctx.beginPath(); ctx.moveTo(-R * 1.3, L.hc + R * 1.25); ctx.bezierCurveTo(-R * 1.45, L.hc - R * 1.45, R * 1.45, L.hc - R * 1.45, R * 1.3, L.hc + R * 1.25); ctx.quadraticCurveTo(0, L.hc + R * 1.45, -R * 1.3, L.hc + R * 1.25); ctx.fillStyle = shade(c, -0.12); ctx.fill(); ctx.strokeStyle = 'rgba(40,22,14,0.5)'; ctx.lineWidth = 3; ctx.stroke(); }
}

function face(o, L, t) {
  const R = L.R, cy = L.hc, line = 'rgba(40,22,14,0.6)', skin = o.skin, sk2 = shade(skin, -0.18);
  const mood = o.mood || 'calm', [lx, ly] = o.look || [0, 0], old = o.age === 'old', kid = o.age === 'kid';
  // ears
  for (const s of [-1, 1]) { E_(s * R * 0.93, cy + R * 0.08, R * 0.17, R * 0.22, skin, line, 3); E_(s * R * 0.95, cy + R * 0.08, R * 0.07, R * 0.11, sk2); if (o.earrings) { E_(s * R * 0.95, cy + R * 0.34, 7, 7, null, CL.yellow, 4); } }
  // head
  ctx.beginPath(); ctx.moveTo(0, cy - R); ctx.bezierCurveTo(R * 0.98, cy - R, R * 0.98, cy + R * 0.25, R * 0.72, cy + R * 0.7);
  ctx.quadraticCurveTo(R * 0.4, cy + R * 1.04, 0, cy + R * 1.04); ctx.quadraticCurveTo(-R * 0.4, cy + R * 1.04, -R * 0.72, cy + R * 0.7);
  ctx.bezierCurveTo(-R * 0.98, cy + R * 0.25, -R * 0.98, cy - R, 0, cy - R); ctx.closePath();
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(60,25,10,0.10)'; ctx.beginPath(); ctx.ellipse(R * 0.62, cy + R * 0.2, R * 0.6, R * 1.2, 0, 0, TAU); ctx.fill(); ctx.restore();
  // stubble / beard base
  if (o.beard === 'stubble') { ctx.save(); ctx.globalAlpha = 0.28; E_(0, cy + R * 0.68, R * 0.7, R * 0.38, o.beardC || o.hairC || '#3A2A22'); ctx.restore(); }
  // cheeks
  for (const s of [-1, 1]) E_(s * R * 0.52, cy + R * 0.38, R * 0.15, R * 0.09, 'rgba(230,90,80,0.22)');
  // eyes
  const ex = R * 0.36, ey = cy + R * 0.06, erx = R * (kid ? 0.19 : 0.165), ery = R * (kid ? 0.22 : 0.2);
  const closed = o.blink || mood === 'cry' || (mood === 'happy' && false);
  for (const s of [-1, 1]) {
    const x = s * ex;
    if (closed) { Ln([[x - erx, ey + 2], [x, ey + ery * 0.45], [x + erx, ey + 2]], '#2A1A14', 5); continue; }
    if (mood === 'grin' || mood === 'happy') { ctx.beginPath(); ctx.ellipse(x, ey, erx, ery, 0, Math.PI, TAU); ctx.lineTo(x + erx, ey + ery * 0.35); ctx.quadraticCurveTo(x, ey + ery * 0.7, x - erx, ey + ery * 0.35); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.stroke(); }
    else E_(x, ey, erx, ery * (mood === 'shock' ? 1.15 : 1), '#fff', line, 2.5);
    const pr = R * (kid ? 0.11 : 0.095) * (mood === 'shock' ? 0.8 : 1), px = x + lx * erx * 0.45, py = ey + ly * ery * 0.4 + (mood === 'grin' || mood === 'happy' ? -ery * 0.15 : 0);
    E_(px, py, pr, pr * 1.08, '#3A2418'); E_(px, py, pr * 0.55, pr * 0.6, '#120A08'); E_(px - pr * 0.35, py - pr * 0.4, pr * 0.3, pr * 0.3, '#fff');
    // lids
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, erx + 1, ery * (mood === 'shock' ? 1.15 : 1) + 1, 0, 0, TAU); ctx.clip(); ctx.fillStyle = skin;
    if (mood === 'angry') { ctx.beginPath(); ctx.moveTo(x - erx - 2, ey - ery * (s > 0 ? 0.9 : 0.1) - 6); ctx.lineTo(x + erx + 2, ey - ery * (s > 0 ? 0.1 : 0.9) - 6); ctx.lineTo(x + erx + 2, ey - ery * 2); ctx.lineTo(x - erx - 2, ey - ery * 2); ctx.fill(); }
    if (mood === 'sly' || mood === 'smirk') { ctx.fillRect(x - erx - 2, ey - ery * 2, erx * 2 + 4, ery * 1.55); Ln([[x - erx, ey - ery * 0.45], [x + erx, ey - ery * 0.45]], line, 3); }
    if (mood === 'sad' || mood === 'worried') { ctx.beginPath(); ctx.moveTo(x - erx - 2, ey - ery * (s > 0 ? 0.2 : 0.75)); ctx.lineTo(x + erx + 2, ey - ery * (s > 0 ? 0.75 : 0.2)); ctx.lineTo(x + erx + 2, ey - ery * 2); ctx.lineTo(x - erx - 2, ey - ery * 2); ctx.fill(); }
    if (old) Ln([[x - erx * 0.8, ey + ery * 1.2], [x + erx * 0.6, ey + ery * 1.3]], 'rgba(90,50,30,0.35)', 2);
    ctx.restore();
  }
  if (mood === 'cry') for (const s of [-1, 1]) { const k = (t * 1.3 + (s > 0 ? 0.5 : 0)) % 1; E_(s * ex + s * 4, ey + 16 + k * 60, 7, 10, 'rgba(120,200,255,0.9)'); }
  // brows
  const bc = old ? PAL.hair.grey : (o.hairC && o.hair !== 'bald' ? o.hairC : '#2A1C16'), by = cy - R * 0.3;
  const bro = { calm: [0, 0], happy: [-0.05, -4], grin: [-0.05, -6], sad: [0.35, 0], worried: [0.4, -2], angry: [-0.45, 4], smirk: [-0.25, 0, 0.2], sly: [-0.3, 2], shock: [0.15, -14], think: [0.25, -6, -0.05], cry: [0.45, 0] }[mood] || [0, 0];
  for (const s of [-1, 1]) {
    const a = (bro[2] != null && s > 0 ? bro[2] : bro[0]), x = s * ex, w = R * 0.26;
    const inner = [x - s * w, by + bro[1] - a * 22], outer = [x + s * w, by + bro[1] + a * 8];
    Ln([inner, [x, by + bro[1] - 7], outer], bc, kid ? 6 : 7.5);
  }
  // nose
  ctx.beginPath(); ctx.moveTo(R * 0.02, cy + R * 0.12); ctx.quadraticCurveTo(R * 0.16, cy + R * 0.34, R * 0.04, cy + R * 0.38); ctx.strokeStyle = sk2; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  E_(-R * 0.03, cy + R * 0.37, R * 0.09, R * 0.06, sk2);
  if (o.tilak) { RR(-4, cy - R * 0.62, 8, R * 0.3, 4, o.tilak === true ? CL.red : o.tilak); }
  if (o.bindi) E_(0, cy - R * 0.34, 7, 7, o.bindi === true ? CL.red : o.bindi);
  // mouth
  const my = cy + R * 0.6, talking = o.talk ? Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 7.3) * 0.4) : 0;
  const lip = '#7A2E2A';
  if (mood === 'shock') { E_(0, my + 4, R * 0.13, R * 0.17, lip, line, 2); E_(0, my + 10, R * 0.08, R * 0.07, '#D9586A'); }
  else if (mood === 'grin' || (mood === 'happy' && talking > 0.3)) { ctx.beginPath(); ctx.moveTo(-R * 0.3, my - 4); ctx.quadraticCurveTo(0, my + R * 0.42, R * 0.3, my - 4); ctx.closePath(); ctx.fillStyle = lip; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-R * 0.3, my - 6, R * 0.6, R * 0.1); E_(0, my + R * 0.3, R * 0.15, R * 0.09, '#D9586A'); ctx.restore(); }
  else if (talking > 0.05) { E_(0, my + 2, R * 0.16, R * (0.04 + 0.12 * talking), lip, line, 2); }
  else if (mood === 'happy' || mood === 'calm' || mood === 'think') { const k = mood === 'happy' ? 0.2 : mood === 'think' ? 0.0 : 0.1; ctx.beginPath(); ctx.moveTo(-R * 0.2, my); ctx.quadraticCurveTo(0, my + R * k * 1.2, R * 0.2, my - (mood === 'think' ? 4 : 0)); ctx.strokeStyle = lip; ctx.lineWidth = 5; ctx.stroke(); }
  else if (mood === 'sad' || mood === 'worried' || mood === 'cry') { ctx.beginPath(); ctx.moveTo(-R * 0.18, my + 8); ctx.quadraticCurveTo(0, my - R * 0.12, R * 0.18, my + 8); ctx.strokeStyle = lip; ctx.lineWidth = 5; ctx.stroke(); }
  else if (mood === 'angry') { RR(-R * 0.2, my - 4, R * 0.4, R * 0.13, 6, lip, line, 2); Ln([[-R * 0.16, my + 2], [R * 0.16, my + 2]], '#fff', 4); }
  else if (mood === 'smirk' || mood === 'sly') { ctx.beginPath(); ctx.moveTo(-R * 0.18, my + 4); ctx.quadraticCurveTo(R * 0.05, my + 8, R * 0.24, my - 10); ctx.strokeStyle = lip; ctx.lineWidth = 5; ctx.stroke(); }
  // facial hair
  const mc = old ? PAL.hair.white : (o.beardC || o.hairC || PAL.hair.black);
  if (o.beard === 'short' || o.beard === 'long') {
    const len = o.beard === 'long' ? R * 0.95 : R * 0.35;
    ctx.beginPath(); ctx.moveTo(-R * 0.78, cy + R * 0.3); ctx.quadraticCurveTo(-R * 0.7, cy + R * 1.0 + len * 0.3, 0, cy + R * 0.98 + len); ctx.quadraticCurveTo(R * 0.7, cy + R * 1.0 + len * 0.3, R * 0.78, cy + R * 0.3);
    ctx.quadraticCurveTo(R * 0.55, cy + R * 0.85, R * 0.22, cy + R * 0.78); ctx.quadraticCurveTo(0, cy + R * 0.86, -R * 0.22, cy + R * 0.78); ctx.quadraticCurveTo(-R * 0.55, cy + R * 0.85, -R * 0.78, cy + R * 0.3);
    ctx.fillStyle = mc; ctx.fill(); ctx.strokeStyle = 'rgba(40,22,14,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  }
  const ms = o.mustache || 'none', mY = cy + R * 0.47;
  if (ms !== 'none') {
    ctx.fillStyle = mc; ctx.strokeStyle = 'rgba(40,22,14,0.45)'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      if (ms === 'thin') { ctx.moveTo(0, mY); ctx.quadraticCurveTo(s * R * 0.2, mY - 6, s * R * 0.3, mY + 6); ctx.quadraticCurveTo(s * R * 0.18, mY + 4, 0, mY + 6); }
      else if (ms === 'bushy') { ctx.moveTo(0, mY - 8); ctx.quadraticCurveTo(s * R * 0.32, mY - 14, s * R * 0.38, mY + 14); ctx.quadraticCurveTo(s * R * 0.2, mY + 8, 0, mY + 10); }
      else { ctx.moveTo(0, mY - 6); ctx.quadraticCurveTo(s * R * 0.3, mY - 12, s * R * 0.42, mY + 2); ctx.quadraticCurveTo(s * R * 0.58, mY - 2, s * R * 0.56, mY - 22); ctx.quadraticCurveTo(s * R * 0.66, mY + 10, s * R * 0.42, mY + 12); ctx.quadraticCurveTo(s * R * 0.2, mY + 8, 0, mY + 8); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  // glasses
  if (o.glasses) { for (const s of [-1, 1]) E_(s * ex, ey, erx * 1.45, ery * 1.25, 'rgba(200,230,255,0.15)', '#3A3030', 4); Ln([[-ex + erx * 1.45, ey], [ex - erx * 1.45, ey]], '#3A3030', 4); }
}

function hairFront(o, L) {
  const R = L.R, cy = L.hc, hc = o.hairC || PAL.hair.black, line = 'rgba(0,0,0,0.3)', hd = o.head || 'none';
  const covered = hd === 'pagdi' || hd === 'safa' || hd === 'gamcha';
  const h = o.hair || (o.gender === 'f' ? 'bun' : 'short');
  if (!covered && h !== 'none') {
    if (h === 'bald') { for (const s of [-1, 1]) P([[s * R * 0.98, cy - R * 0.1], [s * R * 0.82, cy - R * 0.55], [s * R * 0.7, cy - R * 0.45], [s * R * 0.86, cy + R * 0.12]], o.age === 'old' ? PAL.hair.white : hc, line, 2); }
    else if (o.gender === 'f' || h === 'bun' || h === 'braid' || h === 'long') {
      ctx.beginPath(); ctx.moveTo(-R * 1.0, cy + R * 0.2); ctx.bezierCurveTo(-R * 1.1, cy - R * 1.42, R * 1.1, cy - R * 1.42, R * 1.0, cy + R * 0.2);
      ctx.quadraticCurveTo(R * 0.86, cy - R * 0.5, R * 0.08, cy - R * 0.62); ctx.lineTo(0, cy - R * 0.5); ctx.lineTo(-R * 0.08, cy - R * 0.62); ctx.quadraticCurveTo(-R * 0.86, cy - R * 0.5, -R * 1.0, cy + R * 0.2);
      ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.25; Ln([[-R * 0.35, cy - R * 0.85], [-R * 0.7, cy - R * 0.35]], '#fff', 4); ctx.restore();
      if (o.sindoor) Ln([[0, cy - R * 0.95], [0, cy - R * 0.55]], CL.red, 6);
    } else if (h === 'messy') {
      ctx.beginPath(); ctx.moveTo(-R * 0.98, cy - R * 0.05);
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.05 + i * 0.09), r = R * (i % 2 ? 1.22 : 1.02); ctx.lineTo(Math.cos(a) * r, cy - R * 0.08 + Math.sin(a) * r); }
      ctx.lineTo(R * 0.98, cy - R * 0.05); ctx.quadraticCurveTo(R * 0.5, cy - R * 0.62, -R * 0.2, cy - R * 0.5); ctx.quadraticCurveTo(-R * 0.7, cy - R * 0.5, -R * 0.98, cy - R * 0.05);
      ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = line; ctx.stroke();
    } else { // short / side
      ctx.beginPath(); ctx.moveTo(-R * 0.98, cy - R * 0.02); ctx.bezierCurveTo(-R * 1.08, cy - R * 1.22, R * 1.08, cy - R * 1.22, R * 0.98, cy - R * 0.02);
      ctx.quadraticCurveTo(R * 0.9, cy - R * 0.5, R * 0.5, cy - R * 0.58); ctx.quadraticCurveTo(R * 0.1, cy - R * 0.38, -R * 0.35, cy - R * 0.6);
      ctx.quadraticCurveTo(-R * 0.85, cy - R * 0.55, -R * 0.98, cy - R * 0.02); ctx.fillStyle = o.age === 'old' ? PAL.hair.grey : hc; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.22; Ln([[-R * 0.1, cy - R * 0.92], [R * 0.45, cy - R * 0.8]], '#fff', 5); ctx.restore();
    }
  }
  // headwear
  const c = o.headC, c2 = o.headC2;
  if (hd === 'topi') { const tc = c || '#F7F5EF'; ctx.save(); ctx.translate(0, cy - R * 0.72); ctx.rotate(-0.06); P([[-R * 0.88, 10], [-R * 0.7, -R * 0.42], [R * 0.75, -R * 0.42], [R * 0.9, 10]], tc, 'rgba(0,0,0,0.3)', 3); Ln([[-R * 0.62, -R * 0.38], [R * 0.0, 4]], shade(tc, -0.12), 3); ctx.restore(); }
  if (hd === 'cap') { const tc = c || '#F7F5EF'; ctx.beginPath(); ctx.ellipse(0, cy - R * 0.5, R * 0.93, R * 0.62, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = tc; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.stroke(); RR(-R * 0.93, cy - R * 0.62, R * 1.86, R * 0.16, 6, c2 || shade(tc, -0.08)); for (let i = -3; i <= 3; i++) E_(i * R * 0.24, cy - R * 0.54, 3, 3, shade(tc, -0.3)); }
  if (hd === 'pagdi' || hd === 'safa') {
    const pc = c || (hd === 'safa' ? CL.saffron : CL.red);
    ctx.beginPath(); ctx.moveTo(-R * 1.02, cy - R * 0.25); ctx.bezierCurveTo(-R * 1.25, cy - R * 1.2, -R * 0.6, cy - R * 1.62, 0, cy - R * 1.58); ctx.bezierCurveTo(R * 0.6, cy - R * 1.62, R * 1.25, cy - R * 1.2, R * 1.02, cy - R * 0.25);
    ctx.quadraticCurveTo(0, cy - R * 0.5, -R * 1.02, cy - R * 0.25); ctx.closePath(); ctx.fillStyle = pc; ctx.fill(); ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip();
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-R * 1.3, cy - R * (0.35 + i * 0.26)); ctx.quadraticCurveTo(0, cy - R * (0.75 + i * 0.26) + (i % 2 ? 14 : -6), R * 1.3, cy - R * (0.25 + i * 0.3)); ctx.strokeStyle = shade(pc, -0.22); ctx.lineWidth = 5; ctx.stroke(); }
    if (c2) for (let i = 0; i < 26; i++) E_(-R + rnd(i) * R * 2, cy - R * (0.3 + rnd(i + 9) * 1.25), 4, 4, c2);
    ctx.fillStyle = 'rgba(40,20,10,0.12)'; ctx.fillRect(R * 0.35, cy - R * 2, R, R * 2); ctx.restore();
    if (hd === 'pagdi') { E_(-R * 0.1, cy - R * 0.9, R * 0.16, R * 0.2, shade(pc, 0.15), 'rgba(40,20,10,0.4)', 2); }
    else P([[R * 0.15, cy - R * 1.5], [R * 0.4, cy - R * 1.95], [R * 0.55, cy - R * 1.9], [R * 0.38, cy - R * 1.45]], pc, 'rgba(40,20,10,0.5)', 3);
  }
  if (hd === 'gamcha') { const gc = c || CL.red; ctx.beginPath(); ctx.ellipse(0, cy - R * 0.55, R * 1.02, R * 0.6, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(R * 0.95, cy - R * 0.3); ctx.quadraticCurveTo(0, cy - R * 0.5, -R * 0.95, cy - R * 0.3); ctx.closePath(); ctx.fillStyle = gc; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.clip(); for (let x = -R; x < R; x += 20) Ln([[x, cy - R * 1.3], [x, cy]], 'rgba(255,255,255,0.6)', 4); ctx.restore(); E_(R * 0.8, cy - R * 0.55, R * 0.2, R * 0.16, gc, 'rgba(0,0,0,0.3)', 2); }
  if (hd === 'dupatta' || hd === 'pallu') { const dc = c || o.palluC || CL.pink; ctx.beginPath(); ctx.moveTo(-R * 1.15, cy + R * 0.6); ctx.bezierCurveTo(-R * 1.3, cy - R * 1.35, R * 1.3, cy - R * 1.35, R * 1.15, cy + R * 0.6); ctx.quadraticCurveTo(R * 1.0, cy - R * 0.65, 0, cy - R * 0.78); ctx.quadraticCurveTo(-R * 1.0, cy - R * 0.65, -R * 1.15, cy + R * 0.6); ctx.fillStyle = dc; ctx.fill(); ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 3; ctx.stroke(); if (o.border) { ctx.beginPath(); ctx.moveTo(-R * 1.1, cy + R * 0.5); ctx.quadraticCurveTo(-R * 0.98, cy - R * 0.6, 0, cy - R * 0.74); ctx.quadraticCurveTo(R * 0.98, cy - R * 0.6, R * 1.1, cy + R * 0.5); ctx.strokeStyle = o.border; ctx.lineWidth = 6; ctx.stroke(); } }
}

/** Defaults filled in from gender/age so a two-word spec still gives a finished character. */
export function dress(o) {
  const f = o.gender === 'f', kid = o.age === 'kid', old = o.age === 'old';
  return {
    skin: SK.wheat, hair: f ? 'bun' : old ? 'bald' : kid ? 'messy' : 'short', hairC: old ? PAL.hair.white : PAL.hair.black,
    top: f ? (kid ? 'kameez' : 'blouse') : 'kurta', topC: f ? CL.yellow : CL.white, bottom: f ? (kid ? 'salwar' : 'saree') : kid ? 'shorts' : 'pyjama',
    bottomC: f ? CL.red : kid ? CL.navy : CL.white, mustache: f || kid ? 'none' : 'thin', beard: 'none', mood: 'calm', head: 'none',
    shoes: f ? '#8A4A2A' : '#5A3A26', bindi: f && !kid, bangles: f && !kid ? CL.red : false, earrings: f,
    ...o,
  };
}

export function person(o0) {
  const o = dress(o0), L = layout(o), t = o.t || 0, h = o.h || (o.age === 'kid' ? 430 : 640), s = h / -L.top;
  const bob = o.walk ? Math.abs(Math.sin(t * 7)) * -10 : 0;
  ctx.save(); ctx.translate(o.x, o.y + bob); ctx.scale(s * (o.dir || 1), s);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  // ground shadow
  ctx.save(); ctx.scale(1, 1); E_(0, -2 - bob / s, 120 + L.fat * 30, 20, 'rgba(0,0,0,0.18)'); ctx.restore();
  if (o.tilt) ctx.rotate(o.tilt);
  const armL = o.armL || o.arms || 'down', armR = o.armR || o.arms || 'down';
  const behind = (p) => p === 'down' || p === 'hip';
  hairBack(o, L);
  if (o.age === 'old' && !o.prop && !o.propL && armR === 'down') o.prop = null;
  legs(o, L, t);
  torso(o, L, t);
  // neck
  RR(-17, L.neck - 4, 34, 30, 10, shade(o.skin, -0.08));
  // head (+ tilt / nod)
  ctx.save(); const nod = o.talk ? Math.sin(t * 6.5) * 0.03 : 0; ctx.translate(0, L.neck); ctx.rotate((o.headTilt || 0) + nod); ctx.translate(0, -L.neck);
  face(o, L, t); hairFront(o, L); ctx.restore();
  // arms on top (cross / fold read better in front of the kurta)
  drawArm(o, L, -1, armL, o.propL, true, t);
  drawArm(o, L, 1, armR, o.prop, true, t);
  ctx.restore();
}
/** screen position of a hand, for glows / labels near a hand */
export function topOf(o) { const d = dress(o), L = layout(d), h = d.h || (d.age === 'kid' ? 430 : 640); return o.y - h; }

// crowd of simple background villagers (panchayat, mela). n people in a row band
export function crowd(x0, x1, y, n, t, seed = 1, h = 330) {
  const tops = [CL.saffron, CL.green, CL.sky, CL.yellow, CL.purple, CL.red, CL.teal, CL.white, CL.pink];
  const heads = ['pagdi', 'topi', 'none', 'gamcha', 'safa', 'cap', 'none'];
  for (let i = 0; i < n; i++) {
    const k = rnd(seed * 31 + i), f = rnd(seed * 7 + i) > 0.72;
    person({ x: lerp(x0, x1, (i + 0.5) / n) + (k - 0.5) * 30, y: y + (i % 2) * 22, h: h * (0.9 + k * 0.2), t: t + i, gender: f ? 'f' : 'm',
      skin: Object.values(SK)[Math.floor(rnd(i + seed) * 5)], topC: tops[(i + seed) % tops.length], head: f ? 'pallu' : heads[(i * 3 + seed) % heads.length],
      headC: tops[(i * 5 + 2) % tops.length], palluC: tops[(i + 3) % tops.length], bottomC: f ? tops[(i + 4) % tops.length] : CL.white, mustache: f ? 'none' : ['thin', 'bushy', 'none', 'handlebar'][i % 4],
      mood: ['calm', 'worried', 'shock', 'calm', 'think'][(i + seed) % 5], blink: blinkAt(t, i + seed), dir: i % 2 ? -1 : 1, armR: i % 3 === 0 ? 'chin' : 'down' });
  }
}

// ───────────────────────── animals ─────────────────────────
export function goat(x, y, s = 1, o = {}) {
  const t = o.t || 0, c = o.color || '#F3EFE6', d = o.dir || 1, line = 'rgba(40,22,14,0.55)', eat = o.eat ? Math.sin(t * 8) * 0.12 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
  E_(0, -4, 90, 14, 'rgba(0,0,0,0.16)');
  for (const lx of [-50, -30, 40, 58]) { Ln([[lx, -70], [lx + (o.walk ? Math.sin(t * 8 + lx) * 8 : 0), -6]], line, 13); Ln([[lx, -70], [lx + (o.walk ? Math.sin(t * 8 + lx) * 8 : 0), -6]], shade(c, -0.08), 9); E_(lx, -6, 7, 5, '#3A2A22'); }
  E_(0, -100, 82, 46, c, line, 3); if (o.spot) E_(-20, -110, 30, 20, o.spot);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -100, 82, 46, 0, 0, TAU); ctx.clip(); E_(20, -70, 90, 30, 'rgba(40,20,10,0.10)'); ctx.restore();
  P([[-80, -112], [-100, -130], [-92, -104]], c, line, 3); // tail
  ctx.save(); ctx.translate(70, -125); ctx.rotate(0.35 + eat + (o.eat ? 0.5 : 0)); ctx.scale(1.3, 1.3);
  P([[0, 0], [22, -40], [52, -22], [70, 10], [56, 22], [22, 18]], c, line, 3); // head
  Ln([[24, -38], [10, -64], [-6, -70]], '#8A7A6A', 7); Ln([[34, -34], [26, -62]], '#8A7A6A', 6);
  P([[20, -26], [-6, -12], [14, -14]], shade(c, -0.12), line, 2); // ear
  E_(40, -14, 4.5, 5, '#2A1A14'); E_(38, -16, 1.5, 1.5, '#fff');
  if (o.mouthC) { glow(64, 14, 46, o.mouthC, 0.5); E_(62, 14, 16, 11, o.mouthC, line, 2); } // stained mouth (haldi etc.)
  P([[48, 20], [46, 44], [40, 20]], shade(c, -0.15)); // beard
  if (o.eat) { Ln([[68, 12], [92, 2]], '#4E9A3A', 6); Ln([[68, 14], [90, 24]], '#5EAE48', 5); }
  ctx.restore();
  if (o.rope) Ln([[70, -120], [o.rope[0] - x, o.rope[1] - y]], '#B8955A', 5);
  ctx.restore();
}
export function cow(x, y, s = 1, o = {}) {
  const t = o.t || 0, c = o.color || '#3A3532', d = o.dir || 1, line = 'rgba(20,12,8,0.6)'; // default: a buffalo
  ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
  E_(0, -4, 150, 20, 'rgba(0,0,0,0.16)');
  for (const lx of [-90, -60, 70, 98]) { Ln([[lx, -110], [lx, -8]], line, 24); Ln([[lx, -110], [lx, -8]], shade(c, -0.05), 19); E_(lx, -8, 12, 7, '#1A1412'); }
  E_(0, -150, 140, 72, c, line, 3); if (o.spot) { E_(-40, -170, 46, 30, o.spot); E_(50, -140, 30, 22, o.spot); }
  Ln([[-138, -168], [-160, -100]], c, 8); E_(-160, -96, 8, 12, '#1A1412');
  ctx.save(); ctx.translate(132, -170); ctx.rotate(0.3 + (o.eat ? 0.5 + Math.sin(t * 6) * 0.08 : 0));
  RR(0, -36, 86, 74, 30, c, line, 3); E_(80, 22, 30, 24, shade(c, 0.25), line, 2); E_(74, 18, 4, 5, '#111'); E_(90, 18, 4, 5, '#111');
  E_(36, -8, 6, 7, '#fff'); E_(37, -7, 3.5, 4, '#111');
  ctx.beginPath(); ctx.moveTo(14, -34); ctx.quadraticCurveTo(-24, -80, 10, -78); ctx.strokeStyle = '#D8CFC0'; ctx.lineWidth = 11; ctx.stroke();
  P([[2, -20], [-30, -6], [-2, 2]], shade(c, -0.1), line, 2);
  ctx.restore();
  ctx.restore();
}
export function dog(x, y, s = 1, o = {}) {
  const t = o.t || 0, c = o.color || '#C98A4A', d = o.dir || 1, line = 'rgba(30,18,10,0.6)';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s); E_(0, -3, 70, 10, 'rgba(0,0,0,0.16)');
  for (const lx of [-38, -22, 30, 44]) { Ln([[lx, -50], [lx, -6]], line, 11); Ln([[lx, -50], [lx, -6]], c, 8); }
  E_(0, -66, 56, 28, c, line, 3); Ln([[-52, -72], [-76, -100 + Math.sin(t * 14) * 10]], c, 9);
  ctx.save(); ctx.translate(52, -90); E_(14, 0, 30, 24, c, line, 3); E_(40, 8, 16, 12, shade(c, 0.15), line, 2); E_(54, 4, 5, 4, '#111'); E_(18, -6, 4, 4.5, '#111'); P([[0, -16], [-8, 10], [8, 2]], shade(c, -0.3)); ctx.restore();
  ctx.restore();
}

// ═════════════════════════ SCENES ═════════════════════════
// Every scene paints the whole frame. mode: 'day' | 'morning' | 'dusk' | 'night' | 'rain' | 'storm'. HZ = horizon y.
export const HZ = 1060;
const SKY = { day: ['#5DA9E2', '#BFE2F6'], morning: ['#86C1EA', '#F6E2B8'], dusk: ['#3D4E8C', '#F39A5A'], night: ['#0C1630', '#263A62'], rain: ['#56677A', '#9AAAB8'], storm: ['#2A3040', '#56606E'] };
export function sky(t, mode = 'day', o = {}) {
  const [a, b] = SKY[mode] || SKY.day, g = ctx.createLinearGradient(0, 0, 0, HZ + 40); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, HZ + 340);
  if (mode === 'night') { for (let i = 0; i < 70; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); E_(rnd(i) * W, rnd(i + 50) * 900, 2 + rnd(i + 3) * 2, 2 + rnd(i + 3) * 2, `rgba(255,255,255,${0.4 + 0.5 * tw})`); }
    if (o.moon !== false) { glow(840, 600, 220, '#FFF3C4', 0.35); E_(840, 600, 66, 66, '#FFF6D8'); E_(868, 582, 58, 58, mixc(a, b, 0.55)); } }
  if (mode === 'day' || mode === 'morning') { if (o.sun !== false) { glow(880, 620, 260, '#FFF1B0', mode === 'morning' ? 0.6 : 0.35); E_(880, 620, 60, 60, mode === 'morning' ? '#FFD27A' : '#FFF4C8'); } }
  if (mode === 'dusk') { glow(540, HZ - 40, 520, '#FFB070', 0.6); E_(540, HZ - 10, 110, 110, '#FFC27A'); }
  const cc = mode === 'night' ? 'rgba(70,85,120,0.9)' : mode === 'rain' || mode === 'storm' ? 'rgba(120,130,145,0.95)' : 'rgba(255,255,255,0.95)';
  const nC = mode === 'rain' || mode === 'storm' ? 7 : 4;
  for (let i = 0; i < nC; i++) { const x = ((rnd(i + 7) * 1400 + t * (12 + rnd(i) * 14)) % 1500) - 220, y = 150 + rnd(i + 2) * 560, s = 0.7 + rnd(i + 4) * 0.7; cloud(x, y, s, cc); }
  if (mode === 'storm' && (Math.floor(t * 3) % 7 === 0)) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, 0, W, H); }
  // birds
  if (mode === 'day' || mode === 'morning' || mode === 'dusk') for (let i = 0; i < 4; i++) { const x = ((rnd(i + 20) * 900 + t * 40) % 1300) - 100, y = 380 + rnd(i + 30) * 260, f = Math.sin(t * 8 + i) * 8; Ln([[x - 16, y - f], [x, y], [x + 16, y - f]], 'rgba(40,40,50,0.6)', 4); }
}
export function cloud(x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; for (const [dx, dy, r] of [[-70, 10, 48], [-20, -18, 62], [42, -6, 54], [88, 14, 40], [10, 22, 50]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); } ctx.fillRect(-110, 10, 230, 42); ctx.restore(); }
function hills(mode) {
  const dark = mode === 'night', rain = mode === 'rain' || mode === 'storm';
  const c1 = dark ? '#1F3A3A' : rain ? '#6E8A78' : '#8CC48A', c2 = dark ? '#173028' : rain ? '#5A7A62' : '#6DAE68';
  ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(-100, HZ); for (let x = -100; x <= W + 100; x += 40) ctx.lineTo(x, HZ - 120 - Math.sin(x / 210) * 50 - Math.sin(x / 90) * 14); ctx.lineTo(W + 100, HZ); ctx.fill();
  ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(-100, HZ); for (let x = -100; x <= W + 100; x += 40) ctx.lineTo(x, HZ - 50 - Math.sin(x / 160 + 2) * 30); ctx.lineTo(W + 100, HZ); ctx.fill();
}
export function tree(x, y, s = 1, mode = 'day', kind = 'round') {
  const dark = mode === 'night', c = dark ? '#1E4A30' : kind === 'mango' ? '#3F8A3E' : '#4E9E46', c2 = dark ? '#173A26' : shade(c, -0.18);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  RR(-14, -150, 28, 150, 8, dark ? '#3A2A20' : '#7A5236');
  if (kind === 'palm') { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; ctx.save(); ctx.translate(0, -150); ctx.rotate(a + Math.PI / 2); E_(0, -60, 18, 70, c, c2, 3); ctx.restore(); } }
  else { for (const [dx, dy, r] of [[-60, -190, 70], [60, -195, 72], [0, -250, 86], [-30, -150, 60], [40, -150, 60]]) E_(dx, dy, r, r, c); for (const [dx, dy, r] of [[50, -170, 60], [30, -230, 50]]) E_(dx, dy, r, r, c2); for (let i = 0; i < 8; i++) E_(-70 + rnd(i) * 140, -260 + rnd(i + 4) * 120, 8, 6, shade(c, 0.15)); }
  ctx.restore();
}
export function hut(x, y, s = 1, mode = 'day', o = {}) {
  const dark = mode === 'night', wall = o.wall || (dark ? '#6A4A34' : '#D9A46A'), roof = dark ? '#4A3A28' : '#B9894A';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  RR(-110, -150, 220, 150, 4, wall, 'rgba(60,30,10,0.4)', 3);
  P([[-140, -140], [0, -250], [140, -140]], roof, 'rgba(60,30,10,0.5)', 3); for (let i = -4; i <= 4; i++) Ln([[i * 28, -140], [i * 6, -240]], shade(roof, -0.2), 3);
  RR(-30, -100, 60, 100, 4, dark ? '#2A1A10' : '#6A4226');
  if (o.window !== false) { RR(52, -110, 40, 36, 3, dark ? '#FFD36A' : '#5A3A22'); if (dark) glow(72, -92, 80, '#FFD36A', 0.35); }
  ctx.restore();
}
export function house(x, y, s = 1, mode = 'day', o = {}) {
  // pakka house: 2 floors, flat roof, parapet, windows; o.pipe draws a roof drain pipe to the left
  const dark = mode === 'night', wall = o.wall || (dark ? '#4A5878' : '#C9D6E8'), trim = o.trim || '#C8323A', lit = dark ? '#FFD36A' : '#4D9BE0';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  RR(-200, -520, 400, 520, 2, wall, 'rgba(30,30,40,0.4)', 3); ctx.fillStyle = trim; ctx.fillRect(-212, -540, 424, 26); ctx.fillRect(-206, -270, 412, 14);
  for (const wy of [-460, -210]) for (const wx of [-130, 50]) { RR(wx, wy, 82, 86, 4, lit, 'rgba(30,30,40,0.5)', 4); Ln([[wx + 41, wy], [wx + 41, wy + 86]], 'rgba(30,30,40,0.5)', 4); Ln([[wx, wy + 43], [wx + 82, wy + 43]], 'rgba(30,30,40,0.5)', 4); if (dark) glow(wx + 41, wy + 43, 110, '#FFD36A', 0.3); }
  if (o.door !== false) RR(-40, -150, 80, 150, 4, dark ? '#3A2A20' : '#8A5A34', 'rgba(30,20,10,0.5)', 3);
  if (o.pipe) { RR(-330, -548, 140, 26, 12, '#8A96A8', 'rgba(30,30,40,0.5)', 3); }
  ctx.restore();
}
function ground(mode, top = HZ, c0) {
  const dark = mode === 'night', rain = mode === 'rain' || mode === 'storm';
  const c = c0 || (dark ? '#3A3026' : rain ? '#8A7A62' : '#C9A577');
  const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, shade(c, 0.06)); g.addColorStop(1, shade(c, -0.18)); ctx.fillStyle = g; ctx.fillRect(-300, top, W + 600, H - top + 300);
  for (let i = 0; i < 40; i++) E_(rnd(i + 3) * W, top + 40 + rnd(i + 8) * (H - top - 60), 10 + rnd(i) * 16, 3 + rnd(i) * 3, rgba('#000000', 0.06));
}

/** khet: crop field in perspective. crop 'green'|'wheat'|'cane'|'chana'|'bare'|'eaten'; med = ridge line down the middle (x at the bottom) */
export function khet(t, mode = 'day', o = {}) {
  sky(t, mode, o); hills(mode);
  const dark = mode === 'night';
  for (const [x, s] of [[80, 0.55], [300, 0.45], [760, 0.5], [1010, 0.6]]) tree(x, HZ - 6, s, mode);
  for (const [x, s] of [[190, 0.32], [880, 0.3]]) hut(x, HZ - 4, s, mode);
  const crop = o.crop || 'green';
  const base = { green: '#7CC25A', wheat: '#E2C25A', cane: '#6DB34F', chana: '#7DBE4E', bare: '#A9814E', eaten: '#9C8A4E' }[crop];
  const col = dark ? shade(base, -0.62) : mode === 'rain' ? shade(base, -0.25) : base;
  const g = ctx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, shade(col, 0.08)); g.addColorStop(1, shade(col, -0.15)); ctx.fillStyle = g; ctx.fillRect(-300, HZ, W + 600, H);
  const vx = 540, vy = HZ - 140;
  for (let i = -14; i <= 14; i++) { const bx = 540 + i * 120; Ln([[lerp(vx, bx, (HZ - vy) / (H - vy)), HZ], [bx, H + 200]], rgba('#000000', dark ? 0.14 : 0.09), 6); }
  if (o.split != null) { const ov = o.split; ctx.fillStyle = dark ? shade(o.splitC || '#B9C25A', -0.62) : (o.splitC || '#B9C25A'); ctx.beginPath(); ctx.moveTo(lerp(vx, ov, (HZ - vy) / (H - vy)), HZ); ctx.lineTo(W + 300, HZ); ctx.lineTo(W + 300, H + 200); ctx.lineTo(ov, H + 200); ctx.fill(); }
  // crop tufts
  if (crop !== 'bare') for (let r = 0; r < 9; r++) { const yy = HZ + 20 + r * r * 11 + r * 18, sc = 0.35 + r * 0.16; for (let k = -6; k <= 6; k++) { const xx = 540 + k * 120 * (0.25 + (yy - HZ) / (H - HZ) * 0.9) + (r % 2) * 30; if (o.skipX && Math.abs(xx - o.skipX) < 60) continue; tuft(xx, yy, sc, crop, dark, t, k + r * 13, o.eatenFrom != null && xx > o.eatenFrom ? 1 : 0); } }
  if (o.med != null) { const mx = o.med; P([[lerp(vx, mx, (HZ - vy) / (H - vy)) - 4, HZ], [lerp(vx, mx, (HZ - vy) / (H - vy)) + 4, HZ], [mx + 30, H + 100], [mx - 30, H + 100]], dark ? '#3A2A1C' : '#8A5A34'); }
}
function tuft(x, y, s, crop, dark, t, i, eaten = 0) {
  if (eaten || crop === 'eaten') { const c = dark ? '#4A4020' : '#8A7A3A'; for (let k = -2; k <= 2; k++) Ln([[x + k * 6 * s, y], [x + k * 7 * s, y - 14 * s]], c, 4 * s); return; }
  const sw = Math.sin(t * 1.6 + i * 0.7) * 4 * s;
  if (crop === 'cane') { for (let k = -1; k <= 1; k++) { Ln([[x + k * 10 * s, y], [x + k * 12 * s + sw, y - 120 * s]], dark ? '#2E4A1E' : '#5E9E3A', 9 * s); } for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(x + k * 12 * s + sw, y - 120 * s); for (let j = 0; j < 3; j++) { ctx.rotate(0.9); E_(0, -24 * s, 6 * s, 30 * s, dark ? '#2E5A1E' : '#7CC25A'); } ctx.restore(); } return; }
  const c = crop === 'wheat' ? (dark ? '#5A4A1A' : '#D9B03A') : (dark ? '#22401C' : '#4F9A3A'), c2 = crop === 'wheat' ? '#F2D46A' : '#6DBE4E';
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 4 * s, y); ctx.quadraticCurveTo(x + k * 10 * s, y - 30 * s, x + k * 14 * s + sw, y - (46 - Math.abs(k) * 6) * s); ctx.strokeStyle = k % 2 ? c : c2; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.stroke(); }
  if (crop === 'chana') for (let k = -1; k <= 1; k++) E_(x + k * 12 * s + sw, y - 40 * s, 5 * s, 5 * s, dark ? '#3A5A2A' : '#C9E07A');
  if (crop === 'wheat') for (let k = -1; k <= 1; k++) E_(x + k * 12 * s + sw, y - 44 * s, 5 * s, 12 * s, dark ? '#6A5A2A' : '#F2C84A');
}

/** gali: village lane between houses */
export function gali(t, mode = 'day', o = {}) {
  sky(t, mode, o); hills(mode);
  tree(140, HZ - 10, 0.5, mode); tree(960, HZ - 10, 0.55, mode);
  hut(220, HZ + 10, 0.7, mode); hut(860, HZ + 10, 0.65, mode, { wall: mode === 'night' ? '#5A4A44' : '#E2B98A' });
  ground(mode, HZ);
  ctx.fillStyle = rgba('#000000', 0.06); ctx.beginPath(); ctx.moveTo(470, HZ); ctx.lineTo(610, HZ); ctx.lineTo(1000, H); ctx.lineTo(80, H); ctx.fill();
  if (o.house !== false) house(o.houseX ?? 1000, HZ + 260, 1, mode, { pipe: o.pipe });
  if (o.hut !== false) hut(o.hutX ?? 70, HZ + 230, 1.4, mode);
}
/** aangan: courtyard inside the mud wall, with charpai, chulha and tulsi */
export function aangan(t, mode = 'day', o = {}) {
  sky(t, mode, o);
  const dark = mode === 'night', wall = dark ? '#5A4434' : '#D8A874';
  ctx.fillStyle = wall; ctx.fillRect(-300, HZ - 260, W + 600, 300); ctx.fillStyle = shade(wall, -0.2); ctx.fillRect(-300, HZ - 270, W + 600, 20);
  for (let i = 0; i < 12; i++) E_(rnd(i) * W, HZ - 230 + rnd(i + 5) * 200, 20, 8, rgba('#000000', 0.05));
  hut(860, HZ + 40, 0.95, mode); RR(120, HZ - 180, 120, 180, 6, dark ? '#2A1A10' : '#7A4A26', 'rgba(0,0,0,0.3)', 4);
  ground(mode, HZ + 30, dark ? '#4A3A2A' : '#D9B486');
  if (o.charpai !== false) charpai(o.charpaiX ?? 250, HZ + 330, 1, mode);
  if (o.tulsi !== false) tulsi(o.tulsiX ?? 830, HZ + 300, 1, mode);
  if (o.chulha) chulha(o.chulha, HZ + 360, t);
}
export function charpai(x, y, s = 1, mode = 'day') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = mode === 'night' ? '#4A3424' : '#8A5A34'; for (const lx of [-150, 150]) RR(lx - 8, -60, 16, 70, 4, w); RR(-170, -80, 340, 26, 6, w); ctx.save(); ctx.beginPath(); ctx.rect(-160, -76, 320, 18); ctx.clip(); for (let i = -20; i < 20; i++) Ln([[i * 18, -80], [i * 18 + 30, -54]], mode === 'night' ? '#8A7A5A' : '#E8D7A8', 4); ctx.restore(); ctx.restore(); }
export function tulsi(x, y, s = 1, mode = 'day') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); RR(-50, -120, 100, 120, 6, mode === 'night' ? '#6A4A3A' : '#E0874A', 'rgba(0,0,0,0.3)', 3); Ln([[0, -118], [0, -200]], '#4A6A2A', 6); for (let i = 0; i < 11; i++) E_(-34 + rnd(i) * 68, -128 - rnd(i + 3) * 80, 16, 11, mode === 'night' ? '#1E4A2A' : (i % 3 ? '#3E9A4A' : '#5DB85A')); ctx.restore(); }
export function chulha(x, y, t) { RR(x - 60, y - 50, 120, 50, 14, '#9A6A44', 'rgba(0,0,0,0.3)', 3); for (let i = 0; i < 3; i++) { const f = Math.sin(t * 12 + i * 2) * 8; P([[x - 30 + i * 30, y - 46], [x - 18 + i * 30, y - 90 - f], [x - 6 + i * 30, y - 46]], i === 1 ? '#FFB43A' : '#FF7A2A'); } glow(x, y - 60, 120, '#FF9A3A', 0.3); }
/** chaupal: the panchayat under the big banyan, with a raised chabutra */
export function chaupal(t, mode = 'day', o = {}) {
  sky(t, mode, o); hills(mode);
  hut(140, HZ + 10, 0.55, mode); hut(950, HZ + 10, 0.6, mode);
  ground(mode, HZ);
  const dark = mode === 'night', c = dark ? '#1E4A30' : '#3F8A3E';
  ctx.save(); ctx.translate(540, HZ + 120);
  RR(-60, -380, 120, 380, 20, dark ? '#3A2A20' : '#6E4A2E'); for (let i = 0; i < 6; i++) Ln([[-180 + i * 70, -360], [-170 + i * 70, -20]], dark ? '#3A2A20' : '#7A5236', 6);
  for (const [dx, dy, r] of [[-300, -460, 150], [300, -470, 150], [0, -560, 190], [-160, -620, 130], [170, -620, 130], [-420, -380, 90], [420, -380, 90]]) E_(dx, dy, r, r * 0.8, c);
  for (const [dx, dy, r] of [[200, -430, 120], [-100, -470, 110]]) E_(dx, dy, r, r * 0.7, shade(c, -0.15));
  ctx.restore();
  if (o.chabutra !== false) { RR(160, HZ + 90, 760, 70, 10, dark ? '#5A5048' : '#C8B8A0', 'rgba(0,0,0,0.25)', 3); ctx.fillStyle = dark ? '#4A4038' : '#B0A088'; ctx.fillRect(160, HZ + 140, 760, 20); }
  if (o.banner) tag(o.banner, 540, HZ + 70, PAL.ui.yellow, 34);
}
/** dukaan: a kirana shop front */
export function dukaan(t, mode = 'day', o = {}) {
  sky(t, mode, o); hills(mode); ground(mode, HZ);
  const dark = mode === 'night', wall = dark ? '#5A4A60' : '#E9D6B0';
  ctx.fillStyle = wall; ctx.fillRect(60, HZ - 420, 960, 700);
  for (let i = 0; i < 8; i++) { P([[60 + i * 120, HZ - 430], [180 + i * 120, HZ - 430], [170 + i * 120, HZ - 330], [70 + i * 120, HZ - 330]], i % 2 ? '#E9473A' : '#F7F1E4', 'rgba(0,0,0,0.2)', 2); }
  RR(130, HZ - 300, 820, 300, 6, dark ? '#2A2030' : '#8A5A34');
  for (let sh = 0; sh < 3; sh++) { ctx.fillStyle = dark ? '#4A3A40' : '#B98A5A'; ctx.fillRect(140, HZ - 210 + sh * 90, 800, 10); for (let k = 0; k < 9; k++) RR(160 + k * 86, HZ - 270 + sh * 90, 50, 58, 6, ['#E8892B', '#3E9A5A', '#C8323A', '#F2C230', '#3466B8'][(k + sh) % 5]); }
  RR(100, HZ + 160, 880, 130, 8, dark ? '#4A3424' : '#A8703E', 'rgba(0,0,0,0.3)', 3);
  for (let k = 0; k < 4; k++) { E_(170 + k * 110, HZ + 160, 50, 30, '#E8D7A8', 'rgba(0,0,0,0.2)', 2); }
  if (o.sign) { RR(260, HZ - 520, 560, 90, 10, '#2A6A4A', '#F2C230', 5); ctx.font = '900 54px Inter'; ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.sign, 540, HZ - 474); }
}
/** nadi: river bank */
export function nadi(t, mode = 'day', o = {}) {
  sky(t, mode, o); hills(mode);
  tree(120, HZ, 0.55, mode, 'palm'); tree(960, HZ, 0.6, mode);
  const dark = mode === 'night', wc = dark ? '#1A2E4A' : '#4A9AD0';
  ctx.fillStyle = wc; ctx.fillRect(-300, HZ, W + 600, 360);
  for (let i = 0; i < 18; i++) { const x = (rnd(i) * W + t * 30) % (W + 100) - 50, y = HZ + 30 + rnd(i + 4) * 320; Ln([[x, y], [x + 50, y]], rgba('#FFFFFF', 0.35), 4); }
  ground(mode, HZ + 360, dark ? '#4A3A2A' : '#D9B486');
  if (o.boat) { ctx.save(); ctx.translate(o.boat, HZ + 200 + Math.sin(t * 2) * 6); P([[-170, 0], [170, 0], [130, 50], [-130, 50]], '#8A5A34', 'rgba(0,0,0,0.3)', 3); ctx.restore(); }
}
/** kamra: inside a room (the night-time indoor scene) */
export function kamra(t, mode = 'day', o = {}) {
  const dark = mode === 'night', wall = o.wall || (dark ? '#3A3A52' : '#E9D9BC');
  ctx.fillStyle = wall; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = dark ? '#2A2A3A' : '#B98A5A'; ctx.fillRect(-300, HZ + 80, W + 600, H);
  RR(620, 520, 300, 320, 8, dark ? '#0C1630' : '#9FD4F2', '#6A4A2A', 12); Ln([[770, 520], [770, 840]], '#6A4A2A', 10);
  if (dark) { E_(800, 620, 40, 40, '#FFF6D8'); }
  if (o.charpai !== false) charpai(330, HZ + 360, 1.2, mode);
  if (o.lamp !== false) { RR(150, HZ - 60, 30, 50, 6, '#8A5A34'); glow(165, HZ - 80, 260, '#FFC64A', dark ? 0.5 : 0.2); E_(165, HZ - 84, 9, 15, '#FF9A2A'); }
}

// weather / lighting layers (draw AFTER characters)
export function rain(t, amt = 1) { ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); const n = Math.round(160 * amt); for (let i = 0; i < n; i++) { const x = (rnd(i) * (W + 300) + t * 220) % (W + 300) - 150, y = (rnd(i + 99) * H + t * 1700) % H; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); } ctx.stroke(); ctx.restore(); }
export function nightTint(a = 0.35) { ctx.fillStyle = `rgba(10,18,50,${a})`; ctx.fillRect(-300, -300, W + 600, H + 600); }
export function vignette(a = 0.35) { const g = ctx.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
export function puddle(x, y, w = 120) { E_(x, y, w, w * 0.18, 'rgba(120,170,210,0.55)'); E_(x - w * 0.2, y - 4, w * 0.4, w * 0.05, 'rgba(255,255,255,0.4)'); }
export function khoonta(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); RR(-10, -90, 20, 92, 5, '#7A5236', 'rgba(0,0,0,0.3)', 3); E_(0, -60, 16, 8, null, '#B8955A', 5); ctx.restore(); }
export function fence(x0, x1, y, s = 1) { for (let x = x0; x <= x1; x += 60 * s) RR(x - 6 * s, y - 90 * s, 12 * s, 92 * s, 4, '#8A6A44'); Ln([[x0, y - 70 * s], [x1, y - 70 * s]], '#8A6A44', 6 * s); Ln([[x0, y - 34 * s], [x1, y - 34 * s]], '#8A6A44', 6 * s); }
export function footprints(x0, y0, x1, y1, n = 6, c = 'rgba(70,45,25,0.6)') { for (let i = 0; i < n; i++) { const k = i / (n - 1); E_(lerp(x0, x1, k) + (i % 2 ? 14 : -14), lerp(y0, y1, k), 9, 6, c); } }

// ═════════════════════════ GRAPHICS (the format's overlays) ═════════════════════════
export const UI = PAL.ui;
const COLS = { y: UI.yellow, r: UI.red, g: UI.green, b: UI.blue, o: UI.orange, w: UI.white };
/** parse "SEEDHA-SAADA {g RAMU} AUR {y JAGGU}!" into colored runs */
export function runs(s) { const out = []; const re = /\{([yrgbowYRGBOW])\s+([^}]*)\}|([^{]+)/g; let m; while ((m = re.exec(s))) { if (m[3]) out.push({ txt: m[3].toUpperCase(), c: UI.white }); else out.push({ txt: m[2].toUpperCase(), c: COLS[m[1].toLowerCase()] }); } return out; }
function wrapRuns(rs, size, maxW) {
  const words = []; rs.forEach((r) => r.txt.split(/(\s+)/).forEach((w) => { if (w) words.push({ txt: w, c: r.c }); }));
  ctx.font = `900 ${size}px Inter`; const lines = [[]]; let wd = 0;
  for (const w of words) { const ww = ctx.measureText(w.txt).width; if (w.txt.trim() && wd + ww > maxW && lines[lines.length - 1].length) { lines.push([]); wd = 0; } if (!w.txt.trim() && !lines[lines.length - 1].length) continue; lines[lines.length - 1].push(w); wd += ww; }
  return lines.map((l) => { while (l.length && !l[l.length - 1].txt.trim()) l.pop(); return l; });
}
/** the top caption: up to 3 lines, uppercase, white + coloured key words, dark edge; kicker = small label above */
export function caption(text, p = 1, o = {}) {
  const size = o.size || 64, y = o.y || 250, maxW = o.maxW || 920, lh = size * 1.12;
  const lines = wrapRuns(runs(String(text)), size, maxW);
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const sc = lerp(0.86, 1, eob(clamp(p))); ctx.globalAlpha = clamp(p * 3);
  const y0 = y - (lines.length - 1) * lh / 2;
  if (o.kicker) { ctx.save(); ctx.font = `900 ${Math.round(size * 0.46)}px Inter`; ctx.letterSpacing = '3px'; const kw = ctx.measureText(o.kicker.toUpperCase()).width, ky = y0 - lh * 0.95; ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(10,12,20,0.55)'; ctx.strokeText(o.kicker.toUpperCase(), 540, ky); ctx.fillText(o.kicker.toUpperCase(), 540, ky); Ln([[540 - kw / 2 - 70, ky], [540 - kw / 2 - 22, ky]], 'rgba(255,255,255,0.8)', 4); Ln([[540 + kw / 2 + 22, ky], [540 + kw / 2 + 70, ky]], 'rgba(255,255,255,0.8)', 4); ctx.restore(); }
  let wcount = 0;
  lines.forEach((l, i) => {
    const wds = l.map((w) => ctx.measureText(w.txt).width), tw = wds.reduce((a, b) => a + b, 0); let x = 540 - tw * sc / 2; const yy = y0 + i * lh;
    ctx.save(); ctx.translate(540, yy); ctx.scale(sc, sc); ctx.translate(-540, -yy);
    x = 540 - tw / 2;
    l.forEach((w, j) => { ctx.lineWidth = size * 0.2; ctx.strokeStyle = 'rgba(12,14,22,0.92)'; ctx.strokeText(w.txt, x, yy + 3); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(w.txt, x + 2, yy + 7); const hot = w.txt.trim() && wcount++ === o.hi; ctx.fillStyle = hot ? '#FFC619' : w.c; ctx.fillText(w.txt, x, yy); x += wds[j]; });
    ctx.restore();
  });
  ctx.restore();
}
/** rounded pill label ("RAMU • KISAN") */
export function tag(text, x, y, color = UI.green, size = 30, p = 1, o = {}) {
  if (p <= 0) return; ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '1px'; if (o.maxW) { const mw = ctx.measureText(text).width; if (mw > o.maxW) { size = Math.floor(size * o.maxW / mw); ctx.font = `900 ${size}px Inter`; } } const w = ctx.measureText(text).width + size * 1.2, h = size * 1.6;
  ctx.translate(x, y); ctx.scale(eob(clamp(p)), eob(clamp(p)));
  RR(-w / 2, -h / 2 + 4, w, h, h / 2, 'rgba(0,0,0,0.3)'); RR(-w / 2, -h / 2, w, h, h / 2, o.fill || '#15171E', color, 4);
  ctx.fillStyle = o.text || color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  if (o.arrow) { const [ax, ay] = o.arrow; Ln([[0, h / 2], [ax - x, ay - y]], color, 5); }
  ctx.restore();
}
/** name chip under a character: "RAMU • KISAN" */
export function nameTag(name, role, x, y, color = UI.green, p = 1, maxW = 0) { tag(role ? `${name} • ${role}` : name, x, y, color, 30, p, { maxW }); }
/** solid sticker label (e.g. "2 FOOT CHORI!") with optional arrow to a point */
export function sticker(text, x, y, color = UI.red, p = 1, arrow) { if (p <= 0) return; tag(text, x, y, '#FFFFFF', 30, p, { fill: color, text: '#FFFFFF' }); if (arrow) { const k = eo(clamp(p)); ctx.save(); ctx.setLineDash([12, 10]); Ln([[x, y + 26], [lerp(x, arrow[0], k), lerp(y + 26, arrow[1], k)]], color, 5); ctx.restore(); } }
/** REWIND: desaturated, wobbly lines and a pill. Draw over the scene for 0.6-1.0 s */
export function rewind(p, t) {
  ctx.save(); ctx.globalAlpha = 0.45 * Math.sin(Math.PI * clamp(p)); ctx.fillStyle = '#B8C4D0'; ctx.globalCompositeOperation = 'saturation'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.5 * Math.sin(Math.PI * clamp(p)); ctx.fillStyle = 'rgba(220,230,255,0.35)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const y = ((rnd(i) * H) + t * 900 * (i % 2 ? 1 : -1)) % H; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, (y + H) % H, W, 8 + rnd(i + 2) * 14); }
  ctx.restore(); if (p > 0.05 && p < 0.95) tag('◀◀  REWIND', 540, 860, '#FFFFFF', 44, 1, { fill: 'rgba(15,17,24,0.92)', text: '#FFFFFF' });
}
/** list of blocked options with red X (or green ✓ when ok:true). shown = how many rows are visible (can be fractional) */
export function xList(items, shown, y = 520, o = {}) {
  items.forEach((it, i) => { const p = clamp(shown - i); if (p <= 0) return; const yy = y + i * 92, w = o.w || 860; ctx.save(); ctx.globalAlpha = clamp(p * 2); ctx.translate(lerp(-120, 0, eo(p)), 0);
    RR(540 - w / 2, yy - 36, w, 72, 16, 'rgba(14,16,24,0.88)', 'rgba(255,255,255,0.18)', 2); const ok = o.ok; RR(540 - w / 2 + 16, yy - 22, 44, 44, 10, ok ? UI.green : UI.red);
    ctx.font = '900 30px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ok ? '✓' : '✕', 540 - w / 2 + 38, yy + 1);
    ctx.textAlign = 'left'; ctx.font = '900 32px Inter'; ctx.fillText(it.toUpperCase(), 540 - w / 2 + 80, yy + 2); ctx.restore(); });
}
/** glowing coin badge ("₹10") */
export function coinBadge(text, x, y, p = 1, t = 0) { if (p <= 0) return; const s = eob(clamp(p)) * (1 + Math.sin(t * 4) * 0.03); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(0, 0, 170, '#FFB33A', 0.55); E_(0, 0, 78, 78, '#F2C230', '#B87A10', 8); E_(0, 0, 60, 60, null, '#D9A21E', 4); ctx.font = '900 46px Inter'; ctx.fillStyle = '#7A4A00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore(); }
/** floating guess pills ("BAAD LAGAYE?") */
export function options(list, p, y = 560, t = 0) { const pos = [[290, y], [800, y + 60], [520, y + 150], [250, y + 250], [790, y + 270]]; list.forEach((s, i) => { const q = clamp(p * list.length - i); if (q <= 0) return; const [x, yy] = pos[i % pos.length]; tag(s.toUpperCase(), x, yy + Math.sin(t * 2 + i) * 8, '#FFFFFF', 30, q, { fill: '#15171E' }); }); }
/** glowing "?" (the unknown answer) */
export function question(x, y, p = 1, t = 0) { if (p <= 0) return; const s = eob(clamp(p)) * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(0, 0, 160, '#6FD3FF', 0.6); ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#0E2A44'; ctx.strokeText('?', 0, 6); ctx.fillStyle = '#FFFFFF'; ctx.fillText('?', 0, 6); ctx.restore(); }
/** HAAN / NA comment buttons */
export function yesNo(p, y = 1700, t = 0) { tag('✓  HAAN!', 330, y + Math.sin(t * 3) * 6, '#FFFFFF', 40, clamp(p * 2), { fill: '#1E9A4A' }); tag('✕  NA!', 750, y + Math.sin(t * 3 + 1) * 6, '#FFFFFF', 40, clamp(p * 2 - 0.3), { fill: '#D33A3A' }); }
/** follow card at the bottom: channel handle + line; the button flips to FOLLOWING at p > 0.7 */
export function followCard(handle, sub, p, y = 1640) {
  if (p <= 0) return; const k = eob(clamp(p * 1.6)); ctx.save(); ctx.translate(540, y + (1 - k) * 200); ctx.globalAlpha = clamp(p * 3);
  RR(-400, -60, 800, 120, 26, 'rgba(14,16,24,0.94)', 'rgba(255,255,255,0.25)', 3); E_(-330, 0, 40, 40, '#F2A93A', '#fff', 4);
  ctx.font = '900 30px Inter'; ctx.fillStyle = '#1A1A1A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(handle.replace('@', '').slice(0, 2).toUpperCase(), -330, 2);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 34px Inter'; ctx.fillText(handle, -272, -16); let fs = 22; ctx.font = `800 ${fs}px Inter`; while (fs > 14 && ctx.measureText(sub.toUpperCase()).width > 430) { fs--; ctx.font = `800 ${fs}px Inter`; } ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(sub.toUpperCase(), -272, 22);
  const done = p > 0.7; RR(180, -32, 190, 64, 32, done ? '#2E3340' : '#1E7BFF'); ctx.font = '900 26px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(done ? 'FOLLOWING ✓' : 'FOLLOW', 275, 2);
  if (p > 0.45 && p < 0.8) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; const cx = 300, cy = 30; P([[cx, cy], [cx, cy + 46], [cx + 12, cy + 34], [cx + 22, cy + 56], [cx + 30, cy + 52], [cx + 20, cy + 32], [cx + 36, cy + 32]], '#fff', '#000', 3); }
  ctx.restore();
}
/** dashed arrow (flows, directions) that draws itself with p */
export function arrow(x0, y0, x1, y1, p = 1, color = UI.yellow) { const k = eo(clamp(p)); if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); ctx.save(); ctx.setLineDash([18, 14]); Ln([[x0, y0], [x, y]], color, 7); ctx.restore(); const a = Math.atan2(y1 - y0, x1 - x0); P([[x + Math.cos(a) * 18, y + Math.sin(a) * 18], [x + Math.cos(a + 2.4) * 26, y + Math.sin(a + 2.4) * 26], [x + Math.cos(a - 2.4) * 26, y + Math.sin(a - 2.4) * 26]], color); }
/** small watermark (the user's handle) */
export function watermark(handle, x = 540, y = 1180) { if (!handle) return; ctx.save(); ctx.font = '800 30px Inter'; ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.textAlign = 'center'; ctx.fillText(handle, x, y); ctx.restore(); }
/** big emoji-free reaction marks over a head: '!' '?' 'zz' 'anger' 'sweat' 'idea' */
export function mark(kind, x, y, p = 1, t = 0) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === '!' || kind === '?') { ctx.font = '900 90px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#14161C'; ctx.strokeText(kind, 0, 0); ctx.fillStyle = kind === '!' ? UI.red : UI.yellow; ctx.fillText(kind, 0, 0); }
  if (kind === 'idea') { glow(0, -20, 120, '#FFE27A', 0.7); E_(0, -30, 34, 38, '#FFE27A', '#B88A10', 4); RR(-16, 4, 32, 18, 4, '#9AA0A8'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; Ln([[Math.cos(a) * 52, -30 + Math.sin(a) * 52], [Math.cos(a) * 70, -30 + Math.sin(a) * 70]], '#FFD23F', 6); } }
  if (kind === 'sweat') { P([[0, -30], [14, 0], [0, 12], [-14, 0]], '#8FD3FF', '#2A6A9A', 3); }
  if (kind === 'anger') { for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); Ln([[8, 8], [26, 8], [26, 26]], UI.red, 8); ctx.restore(); } }
  if (kind === 'zz') { ctx.font = '900 54px Inter'; ctx.fillStyle = '#fff'; ctx.fillText('Z', 0, 0); ctx.font = '900 36px Inter'; ctx.fillText('z', 40, -40 - (t * 20) % 20); }
  ctx.restore();
}
/** quick before/after split title ("PEHLE" | "BAAD MEIN") */
export function splitLabels(a, b, y = 420) { tag(a, 270, y, UI.red, 34); tag(b, 810, y, UI.green, 34); Ln([[540, y + 60], [540, 1900]], 'rgba(255,255,255,0.5)', 6); }
