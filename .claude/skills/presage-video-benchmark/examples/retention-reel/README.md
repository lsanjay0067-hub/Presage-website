# Retention reel (13 Dec 2026): working sources

The build files for the first reel made with the full step-by-step process in Part 0 of the rulebook. Copy them into a new job's `build/` folder and edit; do not run them in place. Paths inside point at the old working folder and need changing.

| File | What it does |
|---|---|
| `wpe.py` | Dereverb step of the voice clean-up |
| `cut.py`, `edl_voice.json` | Voice cut list: best take per line, snapped to speech onsets, pauses capped |
| `sync.py`, `vcut.py`, `edl_av.json` | Camera-to-memo sync and the matching frame-exact video cut |
| `grade_d.txt` | The approved colour chain for this room (white wall, big window) |
| `video.html` | The whole timeline: kit builders, 14 cut-away scenes, captions, face zoom list, sound cue list |
| `prev.js`, `prevo.js` | Still previews at chosen times (with and without the face layer) |
| `facez.py` | Closer framing and punch-ins on the graded headshot |
| `render.js` | Overlay render in four parallel workers to PNG-in-MOV, composited in one ffmpeg pass afterwards |
| `music3.py` | The soft score with movement (plucked motif, pizzicato, bass), no drums, no swell |
| `mix3.py`, `ev.json` | Sound effects from the cue list, voice riding on emphasis lines, mix to -14 LUFS |
| `script.txt` | Every caption and on-screen label, for the copy gate |

`video.html` expects `ss.ttf` (Stack Sans Headline) and `r/*.png` (the kit renders, recoloured with `scripts/recolour_mint.py`) beside it.
