"""Own Hindi recording -> word timing, no speech model.
Speech segments from ffmpeg silencedetect; a dynamic program splits the script's words into those segments so each
segment's duration matches its words' akshara length, strongly preferring long pauses at punctuation.
  python tools/align_dp.py <project> <audio> [noise_dB=-35] [min_pause=0.12]
Long videos: the DP is O(segments x words^2) per pass. Above ~600 words run it per chapter (see SKILL.md) or expect minutes."""
import json, re, subprocess, sys
from pathlib import Path
P = Path(sys.argv[1]); SRC = sys.argv[2]
NOISE = sys.argv[3] if len(sys.argv) > 3 else '-35'; MINP = sys.argv[4] if len(sys.argv) > 4 else '0.12'
S = json.loads((P / 'script.json').read_text(encoding='utf-8')); LEAD, OUTRO = S.get('lead', 0.35), S.get('outro', 1.0)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', f'silencedetect=noise={NOISE}dB:d={MINP}', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC], capture_output=True, text=True).stdout)
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
segs, cur = [], 0.0
for a, b in zip(ss, se):
    if a - cur > 0.15: segs.append([cur, a])
    elif segs: segs[-1][1] = a
    cur = b
if dur - cur > 0.1: segs.append([cur, dur])
toks = [(w, i) for i, ln in enumerate(S['lines']) for w in ln['text'].split()]
MARKS = re.compile(r'[ऀ-ःऺ-ॏ॑-ॗॢॣ!?,।.\-"“”\'…]')
wt = [len(MARKS.sub('', w)) + 1.0 for w, _ in toks]
punct = [bool(re.search(r'[,।!?."”…]$', w)) for w, _ in toks]
lineEnd = [k == len(toks) - 1 or toks[k + 1][1] != toks[k][1] for k in range(len(toks))]
N, M = len(toks), len(segs); pre = [0.0]
if M > N: sys.exit(f'{M} speech segments but only {N} words: raise min_pause (e.g. 0.2) or lower noise_dB (e.g. -40)')
for x in wt: pre.append(pre[-1] + x)
def solve(c):
    INF = float('inf'); best = [[INF] * (N + 1) for _ in range(M + 1)]; arg = [[0] * (N + 1) for _ in range(M + 1)]; best[0][0] = 0
    for j in range(1, M + 1):
        d = segs[j - 1][1] - segs[j - 1][0]
        for i in range(j, N - (M - j) + 1):
            gap = segs[j][0] - segs[j - 1][1] if j < M else 1.0
            pen = 0 if (i == N or punct[i - 1]) else (0.5 + 14 * max(0, min(gap, 0.6) - 0.05)) * (0.5 if lineEnd[i - 1] else 1)
            if i < N and punct[i - 1] and gap < 0.12: pen += 0.6
            for k in range(j - 1, i):
                if best[j - 1][k] == INF: continue
                err = (d - c * (pre[i] - pre[k])) / (0.12 + 0.12 * d); v = best[j - 1][k] + err * err + pen
                if v < best[j][i]: best[j][i] = v; arg[j][i] = k
    cuts, i = [], N
    for j in range(M, 0, -1): k = arg[j][i]; cuts.append((k, i)); i = k
    return cuts[::-1]
c = sum(b - a for a, b in segs) / pre[-1]
for _ in range(3):
    cuts = solve(c); rates = [(segs[j][1] - segs[j][0]) / (pre[b] - pre[a]) for j, (a, b) in enumerate(cuts)]; c = sorted(rates)[len(rates) // 2]
words = []
for (a, b), (k0, k1) in zip(segs, cuts):
    tot = pre[k1] - pre[k0]; cc = a; print(f'{a:7.2f}-{b:7.2f}  {" ".join(w for w, _ in toks[k0:k1])}')
    for k in range(k0, k1):
        d = (b - a) * wt[k] / tot; words.append({'w': toks[k][0], 'line': toks[k][1], 's': round(cc + LEAD, 3), 'e': round(cc + d * 0.95 + LEAD, 3)}); cc += d
lines = [{'i': i, 'text': ln['text'], 'start': [w for w in words if w['line'] == i][0]['s'], 'end': [w for w in words if w['line'] == i][-1]['e']} for i, ln in enumerate(S['lines'])]
(P / 'data').mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-af', f'adelay={int(LEAD * 1000)}', '-ac', '1', '-ar', '24000', str(P / 'data/narration.wav')], check=True)
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur + LEAD + OUTRO, 3), 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'data/words.txt').write_text('\n'.join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<3d} {w['w']}" for w in words), encoding='utf-8')
for l in lines: print(f"L{l['i']:<3} {l['start']:7.2f}-{l['end']:7.2f}  {l['text']}")
