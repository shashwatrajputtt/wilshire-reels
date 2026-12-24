"""Estimated timing with NO voice yet: script.json -> data/lines.json + data/words.json (for storyboards and drafts).
  python tools/estimate.py [project=.] [--wps 2.6]
Hindi/Hinglish narration (ElevenLabs, natural pace) runs ~2.5-2.8 words/s. Word length comes from its letters
(Devanagari matras ignored), commas add 0.25 s, sentence ends 0.45 s. The real voice-over replaces both files later
(tools/align_dp.py) and everything re-times itself."""
import argparse, json, re
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('project', nargs='?', default='.'); ap.add_argument('--wps', type=float, default=2.6)
a = ap.parse_args(); P = Path(a.project)
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
MARKS = re.compile(r'[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963!?,।.\-"“”\'…]')
t = float(S.get('lead', 0.3)); lines, words = [], []
for i, ln in enumerate(S['lines']):
    toks = ln['text'].split(); lets = [len(MARKS.sub('', w)) or 1 for w in toks]
    unit = (len(toks) / a.wps) / sum(l + 2.0 for l in lets); start = t
    for w, l in zip(toks, lets):
        d = (l + 2.0) * unit; words.append({'w': w, 'line': i, 's': round(t, 3), 'e': round(t + d * 0.92, 3)}); t += d
        if re.search(r'[,]$', w): t += 0.25
        elif re.search(r'[।.!?…]$', w) and w is not toks[-1]: t += 0.4
    lines.append({'i': i, 'text': ln['text'], 'start': round(start, 3), 'end': round(t, 3)}); t += 0.45
dur = t + float(S.get('outro', 1.0))
(P / 'data').mkdir(exist_ok=True)
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'lines': lines, 'estimated': True}, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'estimated {dur:.1f} s, {len(words)} words, {len(lines)} lines')
