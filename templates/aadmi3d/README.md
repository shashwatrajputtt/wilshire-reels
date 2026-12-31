# aadmi3d: Wilshire Buildcon ki FIXED reel theme (Shashwat ne 31 Dec 2026 ko chuni; gold3d ki jagah)

Reference video: `templates/aadmi3d-reference.mp4`. Har nayi reel isi jaisi dikhni chahiye: wahi moochh wala 3D cartoon aadmi (laal vest, cream kurta) khud bolkar samjhata hai.

## Kaise banayein
1. Repo ke bahar copy karo: `cp -r templates/aadmi3d /tmp/reel && cd /tmp/reel && npm i`
2. Voice `vo.mp3` yahin rakho, phir `python3 lip.py` -> `lip.json` (honth isi se hilte hain; har nayi voice par zaroori).
3. `film.js` badlo:
   - `CW` = captions. `/` se line alag, `|` se shabd alag, har shabd ke baad asli start time. Jo shabd upar bade title mein hai use caption mein mat likho: us jagah `#a <time>` likho (caption chhup jaata hai). Ek shabd do baar kabhi na dikhe.
   - `KEY` = peele rang wale zaroori shabd.
   - `SH` = scenes: `a`/`b` (start/end), `c` (background rang), `n` (optional chhota note [text, time]), `d(t)` = 3D: `show('prop')`, `act(t,{...})`, `CAM(...)`; `g(g,t)` = upar ka title `txt(...)`.
   - `act`: `p` jagah, `ry` ghoomna, `L`/`R` haath ka nishana (kv se keyframes), `lp`/`rp` haath: open/point/fist, `lh`/`rh` ungliyon ki disha, `wide` hairaan aankhen (0-1), `brow`, `ang`, `look`, `hy` sir ghumana.
   - `BL` = palak jhapakne ke times. `END` = aakhri scene ka `b`; `DUR` = END + 2.6.
   - Naye topic ke naye props `init()` mein `grp('naam')` se jodo (bx, cy, sp, house, tree, paper/paperT, label). Kaagaz par NAMOONA (SAMPLE) rahe.
4. Frames dekho: `node render.mjs at 0.5 1.2 3 ...` -> `st/*.jpg`
5. `audio.py`: `D` = DUR; music rukne ke times, `sting`, whoosh/hit/pop/ding ke times nayi timing se badlo; `python3 audio.py` -> `mix.wav`
6. Render: `node render.mjs full <DUR>` (background mein; kareeb 0.4 sec prati frame) -> `fr/%04d.jpg`, phir:
   `ffmpeg -y -framerate 30 -i fr/%04d.jpg -i mix.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 18 -af loudnorm=I=-14:TP=-1:LRA=9 -ar 48000 -c:a aac -b:a 192k -t <DUR> -movflags +faststart out.mp4`

## Layout
Title upar (chehre aur baalon ke upar na aaye), aadmi beech ya left, prop right mein poora dikhe, caption y=1500, neeche handle + disclaimer. Aadmi close-up aur door wale shot badal-badal kar.

## Kabhi mat badlo
Aadmi ka chehra, baal, moochh, kapde; chatak ek-rang background (peela, laal, hara, narangi, jamuni; neela/navy nahi); Lilita One mote akshar gehri outline ke saath; safed end card par asli logo + WhatsApp.
