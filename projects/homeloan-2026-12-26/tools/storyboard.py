"""Compose the storyboard image from `node tools/capture.mjs board`:
  python tools/storyboard.py [project=.] [out=review/storyboard.jpg] [cols=4]
Each panel: the frame, shot number + time, and the voice-over line (script.json "roman", else "text") under it.
Long boards are split into several images (storyboard-1.jpg, -2 ...) of max 8 panels each so they stay readable."""
import json, sys, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); OUT = P / (sys.argv[2] if len(sys.argv) > 2 else 'review/storyboard.jpg'); COLS = int(sys.argv[3]) if len(sys.argv) > 3 else 4
B = P / 'review/board'; shots = json.loads((B / 'shots.json').read_text(encoding='utf-8'))
S = json.loads((P / 'script.json').read_text(encoding='utf-8')); lines = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']
font = lambda n: ImageFont.truetype(str(P / 'fonts/Inter-Black.otf'), n)
PW, PH, TXT = 360, 640, 150
def vo_for(s):
    ls = [l for l in lines if l['start'] < s['end'] - 0.05 and l['end'] > s['at'] + 0.05]
    return ' '.join((S['lines'][l['i']].get('roman') or S['lines'][l['i']]['text']) for l in ls)
per = 8; pages = [shots[i:i + per] for i in range(0, len(shots), per)]; outs = []
for pg, group in enumerate(pages):
    rows = (len(group) + COLS - 1) // COLS; Wd = COLS * (PW + 20) + 20; Hd = 110 + rows * (PH + TXT + 30)
    im = Image.new('RGB', (Wd, Hd), (18, 22, 32)); d = ImageDraw.Draw(im)
    d.text((20, 28), f"{S.get('title', 'STORYBOARD').upper()}   ·   STORYBOARD {pg + 1}/{len(pages)}", font=font(34), fill=(255, 210, 63))
    for k, s in enumerate(group):
        i = pg * per + k; c, r = k % COLS, k // COLS; x, y = 20 + c * (PW + 20), 100 + r * (PH + TXT + 30)
        fr = Image.open(B / s['file']).convert('RGB').resize((PW, PH)); im.paste(fr, (x, y))
        d.rounded_rectangle((x + 8, y + 8, x + 118, y + 48), 10, fill=(20, 20, 26)); d.text((x + 18, y + 13), f"#{i + 1}", font=font(26), fill=(255, 255, 255))
        d.text((x + 128, y + 16), f"{s['at']:.1f}-{s['end']:.1f}s", font=font(20), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
        d.text((x, y + PH + 8), ((s.get('note') or '').upper()[:34] + ('…' if len(s.get('note') or '') > 34 else '')), font=font(17), fill=(120, 200, 255))
        for j, ln in enumerate(textwrap.wrap('VO: ' + vo_for(s), 38)[:5]): d.text((x, y + PH + 34 + j * 22), ln, font=font(17), fill=(235, 235, 235))
    o = OUT if len(pages) == 1 else OUT.with_name(f'{OUT.stem}-{pg + 1}{OUT.suffix}'); o.parent.mkdir(parents=True, exist_ok=True); im.save(o, quality=88); outs.append(str(o))
print('\n'.join(outs))
