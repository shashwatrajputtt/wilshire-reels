// Boot: fonts → script + timing → captions → shots. draw(t) renders film time t (a pure function of t).
// window.OP is what tools/capture.mjs drives. ?cast=1 draws the cast sheet (no timing needed), ?nocap hides captions.
import { W, H, setCtx, ctx, clamp, eo, eio } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots, castSheet } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const q = new URLSearchParams(location.search);

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const punch = 1 + (sh.punch ?? 0.035) * (1 - eo(clamp(lt / 0.25)));
  const drift = 1 + (sh.zoom ?? 0.035) * eio(clamp(lt / d));
  const [cx, cy] = sh.cam || [540, 1100];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(punch * drift, punch * drift); ctx.translate(-cx, -cy);
  sh.draw(lt, d, t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  if (sh.over) { ctx.save(); sh.over(lt, d, t); ctx.restore(); }          // overlays that must not zoom (lists, cards)
  brand(t);
  if (!q.has('nocap')) drawCaption(t);
  const fade = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// brand layer: navy footer bar (gold text) + the "kalpanik kahani" label, on every frame
function brand(t) {
  const last = T.dur - 3.0 > 0 && t > OP._endAt;
  ctx.save(); ctx.fillStyle = 'rgba(14,26,52,0.92)'; ctx.fillRect(0, 1836, W, 84);
  ctx.fillStyle = '#F2C230'; ctx.fillRect(0, 1836, W, 4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px'; ctx.font = '900 34px Inter'; ctx.fillStyle = '#F2C230';
  ctx.fillText('WILSHIRE BUILDCON CO. | INDORE', 540, 1884);
  if (!last) { ctx.letterSpacing = '0px'; ctx.font = '800 30px Mukta'; const lab = '\u0915\u093E\u0932\u094D\u092A\u0928\u093F\u0915 \u0915\u0939\u093E\u0928\u0940 \u2022 \u0905\u0938\u0932\u0940 \u0916\u092C\u0930/\u0928\u093F\u092F\u092E \u092A\u0930 \u0906\u0927\u093E\u0930\u093F\u0924';
    const w = ctx.measureText(lab).width + 50; ctx.fillStyle = 'rgba(14,26,52,0.88)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 1768, w, 52, 26); ctx.fill(); ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#F4F1EA'; ctx.fillText(lab, 540, 1796); }
  ctx.restore();
}
(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Mukta', 'पांडव');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    OP.script = script;
    if (q.has('cast')) {
      T.dur = 1; OP.duration = () => 1; OP.draw = () => castSheet(script);
      OP.frame = (t, qq = 0.92) => { castSheet(script); return cv.toDataURL('image/jpeg', qq); };
      OP.shots = () => []; OP.captions = () => []; OP.cues = () => []; OP.ready = true; castSheet(script); return;
    }
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP._endAt = shots[shots.length - 1].at;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, qq = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', qq); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '', board: s.board }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: (c.kicker ? `[${c.kicker}] ` : '') + c.text }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
