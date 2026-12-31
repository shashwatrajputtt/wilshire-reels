# gold3d (PURANI theme, 31 Dec 2026 se band; ab templates/aadmi3d use karo)

Reference video: `templates/gold3d-reference.mp4`. Har nayi reel isi jaisi dikhni chahiye.

## Kaise banayein
1. Folder ko repo ke bahar copy karo: `cp -r templates/gold3d /tmp/reel && cd /tmp/reel && npm i`
2. Voice `vo.mp3` yahin rakho. Har shabd ka start/end time ElevenLabs ke `creative_get_flow_run_status` ke `media[].words` mein milta hai.
3. `film.js`:
   - `SH` = shots. Har shot: `a`/`b` (start/end, voice ke seconds), `pose(t)` (3D camera + kaunsa prop dikhe), `c(t)` (2D zoom), `back()` (prop ke PEECHHE ka text), `front()` (aage ka text). Aakhri shot ka `b` = `END`; `DUR` = END + 2.5.
   - Text: `big` (bada gold Anton shabd, peechhe), `word` (safed chhota shabd), `arc` (gol ghoomta text), `swoosh` (narangi line), `tile` (narangi card), `tick`. Har text ka `t0` = us shabd ka asli start time.
   - 3D props (functions `podium, plot, house, tree, paper/doc, bank`, groups `cash, bank, col, key`): naye topic ke liye naye props isi style mein jodo (RoundedBox, `mat` ke rang).
4. Frames dekho: `node render.mjs at 0.5 1.2 3 ...` -> `st/*.jpg`
5. Audio: `audio.py` mein `D`, whoosh/hit/pop/ding ke times aur RUKO wala music-stop (1.36-2.1) nayi timing se badlo; `python3 audio.py` -> `mix.wav`
6. Poora render: `node render.mjs full <DUR>` -> `fr/%04d.jpg` (30 fps). Phir:
   `ffmpeg -y -framerate 30 -i fr/%04d.jpg -i mix.wav -vf format=yuv420p,scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 17 -af loudnorm=I=-14:TP=-1:LRA=9 -ar 48000 -c:a aac -b:a 192k -t <DUR> -movflags +faststart out.mp4`

## Kabhi mat badlo
Bhoora parda + maroon podium, gold/narangi + safed text, Anton + Inter, prop ke peechhe bada shabd, neeche handle aur disclaimer, safed end card par asli logo + WhatsApp. Navy/neela background nahi.
