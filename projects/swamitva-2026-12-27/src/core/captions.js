// Top captions in the Desi Kahani look: each script line has "cap" (Roman Hinglish, {y WORD} colours) and optional
// "kicker" (small label above). "|" in cap splits a line into several captions, placed in proportion to the line.
// "capAt": ["शब्द", ...] = the spoken word each part after the first starts on (exact; else placed by word share).
// Captions hold until the next one starts (or 0.4 s after a line that is followed by a pause).
import { T, lineWords } from './timing.js';
import { caption } from './desi.js';
import { clamp } from './lib.js';
let caps = [];
export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const l = T.lines[i]; if (!l || !ln.cap) return;
    const parts = ln.cap.split('|').map((s) => s.trim()).filter(Boolean);
    const n = parts.map((p) => p.replace(/\{[yrgbow]\s+|\}/g, '').split(/\s+/).length), N = n.reduce((a, b) => a + b, 0);
    let acc = 0;
    const ws = lineWords(i); // anchor each part to the spoken word at the same position (pauses fall between words, not inside them)
    parts.forEach((p, j) => { const nm = (w) => String(w).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}']+/gu, '');
      const anchor = j && ln.capAt && ln.capAt[j - 1] ? ws.find((w) => nm(w.w).startsWith(nm(ln.capAt[j - 1]))) : null;
      const at = anchor ? anchor.s : ws.length ? ws[Math.min(ws.length - 1, Math.round(acc / N * ws.length))].s : l.start + (l.end - l.start) * acc / N; caps.push({ line: i, s: (j ? at : l.start) - 0.08, text: p, kicker: ln.kicker || '', size: ln.capSize, w0: acc, wn: n[j], wN: N }); acc += n[j]; });
  });
  caps.forEach((c, k) => { const nx = caps[k + 1], le = T.lines[c.line].end; c.e = nx ? (nx.s - le > 0.8 && nx.line !== c.line ? le + 0.4 : nx.s) : T.dur; });
  return caps;
}
export const captionList = () => caps;
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const prev = caps[caps.indexOf(c) - 1], same = prev && prev.text === c.text;
  // word-by-word: the spoken word turns gold (position of the current voice word mapped onto the caption's words)
  const lw = lineWords(c.line); let wi = -1; lw.forEach((w, k) => { if (w.s <= t + 0.02) wi = k; });
  let hi = -1; if (wi >= 0 && lw.length) { const w = lw[wi], fr = (wi + clamp((t - w.s) / Math.max(0.05, w.e - w.s))) / lw.length, g = fr * c.wN; hi = g >= c.w0 && g < c.w0 + c.wn ? Math.floor(g - c.w0) : -1; }
  caption(c.text, same ? 1 : clamp((t - c.s) / 0.22), { kicker: c.kicker, size: c.size, hi });
}
