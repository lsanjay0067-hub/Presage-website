# Graza email reel: the working build (20 Dec 2026)

This is the build behind `graza_email_v4.mp4`, a 70.4 s headshot reel (v3 was 66.7 s; v4 added the date, customer icons, real emails over the face, a violin bed and one more closing line). It is the worked example for Part 0A of the rulebook. Copy the folder for a new headshot reel and change the script, the takes and the scenes.

No media is stored here. The camera files, the brand's emails and photos, the font, the music and the sound effects stay outside the repo.

## What the job was

Two iPhone recordings of Sanjay reading the script, several takes of each line. Some lines were said to camera. Most of the middle was read with his head down. The reel uses the best complete take of every line for sound, shows his face only where he looks at the camera, and covers everything else with white-card graphics built from Graza's real emails.

## Run order

Every script runs from this folder. Paths to the camera files are constants at the top of each script.

| # | Command | What it does | Check |
|---|---|---|---|
| 1 | Denoise each recording to `../a_clean48.wav`, `../b_clean48.wav`, then transcribe with word times to `../a_w2.json`, `../b_w2.json` | Clean voice and a word-level transcript of every take | Read the transcript against the script. List every take of every line |
| 2 | `python3 gaze_full.py` | Scans both recordings at 5 fps and writes `gaze_full.json` | Print the camera-facing stretches with the words said in them. This tells you which lines can show the face |
| 3 | `python3 gaze_takes.py` | 30 fps gaze on the chosen face takes, writes `gaze30.json` and prints where the head drops | The cut-away time for each face clip is 0.1 to 0.2 s before the first "down" run |
| 4 | `python3 plan.py` | Builds the voice track from the take list `S` (file, time range, caption, speed, cut-away time). Writes `cut.wav`, `plan.json`, `data.js` | Transcribe `cut.wav`. Run `check_joins.py`. Total length |
| 5 | Edit `video.html` | All graphics, captions and the sound cue list, as one deterministic `render(t)` | `node pv.js <name> t1 t2 ...` writes stills on a brown background. Look at every scene before rendering |
| 6 | `node dump.js` | Writes `tl.json`: card windows and sound cues | Cue count and any two cues closer than 0.12 s |
| 7 | `for w in 0 1 2 3; do node render.js $w 4 & done; wait` | Renders the graphics layer with motion blur to `ov0..3.mov` (transparent, premultiplied) | Each file has its share of the frames. Total equals length times 30 |
| 8 | `mkdir -p st && python3 comp.py st 0.6 2.5 5.0 ...` then `python3 comp.py` | Tonemaps and grades the face clips, frames them, composites the graphics, adds grain. Writes `video.mp4` | Stills first: framing, colour against the approved frame, cuts in and out of cards |
| 9 | `python3 aud.py` | Sound effects from the cue list, voice chain, music, master. Writes `mix.wav` | -14 LUFS within 1, true peak at or under -1 dBTP, loudness range 3 or more |
| 10 | Mux `video.mp4` and `mix.wav`, then `check_video.py --mode headshot --script script.txt` | Final file and the benchmark | Contact sheets at 2 fps of the whole file. Frames around every card entry and exit |

## Files

| File | Role |
|---|---|
| `plan.py` | The edit decision list. One row per line of the script: mode `F` (face) or `C` (card), source file, time range, caption text, speed, cut-away time. Splits inside a take are given as two ranges and joined at an energy minimum |
| `gaze_full.py`, `gaze_takes.py` | Camera-facing measurement with MediaPipe Face Landmarker. Facing means nose ratio at or under 0.47 and eye-look-down at or under 0.45 |
| `video.html` | Scenes, captions, lower-third inserts and `cue(t, name, gain)` calls. Reads `data.js` so every animation is keyed to a spoken word: `w('st','sixty')` |
| `email_lines.js` | The text of Graza's apology email, typeset as a page, with marks for the lines that get highlighted |
| `pv.js` | Scene stills and a contact sheet |
| `dump.js` | Exports card windows and cues |
| `render.js` | Chromium capture. Six sub-frames per output frame across half a frame of time, averaged, for motion blur |
| `grade.py`, `lut.npy` | The grade Sanjay approved on one frame (round 8) |
| `comp.py` | Face clips, framing, grade, composite, grain, encode |
| `aud.py` | Sound effects, voice, music, master |
| `script.txt` | Voiceover and every on-screen line, for the benchmark |
| `benchmark_report.md` | The automatic gates for v4 |

## The approved look, in order

1. HDR to SDR: `zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p`
2. Crop and zoom (chin fixed at y 935 of 1920)
3. Per-channel LUT (`lut.npy`)
4. Light sharpen: 1.3 times the frame minus 0.3 times a 1.6 px blur
5. `grade(hue=6.5, knee=16.0, comp=0.14, sc=0.118, gam=0.87, lift=0.012, sh=0.09)`
6. Warmth: Lab a +4.5, b +10, weighted so deep shadows stay neutral
7. Graphics composited on top
8. Grain at 3%, strongest in the midtones, over everything

## What the gaze scan found

Camera-facing takes existed for the hook, "the part people miss", the brand-channel line, the closing lines and the CTA. Every take of the plain-text email section, the 58% line, the "one rule" line and the "discount code" line was read head-down, so those are cards. Camera-facing retakes of the stats lines exist, but one restarts after "replied" and the other says "who would order in last 60 days", so the clean head-down take was used for sound and covered.

Face time came to about 15.6 s of 66.7 s in v3. v4 adds 3.7 s more to camera ("when things are tough, your customers are the ones who support you first").

## Benchmark result for v4

17 of 22 automatic gates pass. The five that fail, with the reason:

| Gate | Measured | Why |
|---|---|---|
| Skin saturation | 0.60 (band 0.28 to 0.58) | Face-only stills measure 0.56 to 0.58. The reading is lifted by warm food photos on the cards |
| 25th percentile | 61 (band 8 to 45) | Approved frame measures 52. He asked for the shadows to be lifted |
| Median | 95 (band 25 to 80) | Approved frame measures 100 |
| 95th percentile | 218 (limit 215) | White insert cards over the face |
| Has a climax | +1.6 dB at 26% | The headshot rule is an even level with no swell |

No threshold was changed. These are reported to Sanjay with the numbers. (v3 passed 15 of 22: face brightness read 145 at the edge of its band and shot rhythm read 0.75 s.)

## Sound levels in v4 (the 21 Dec rule: voice, then effects, then music)

| Layer | Level |
|---|---|
| Voice | -16.0 LUFS |
| Sound effects | loudest 50 ms of each, median -27.5 dBFS |
| Music | -34.1 LUFS, 0.4 s windows median -39.3 dBFS |
| Mix | -14.0 LUFS, true peak -1.7 dBTP, loudness range 3.0 LU |

The effects sit about 12 dB over the music. The music is levelled with a slow 3 s gain rider first, so a loud bar never climbs over an effect. The track is a violin and cello duet from a Creative Commons library (CC BY 4.0), so the post caption needs its credit line.

## Sources for the figures

- Email sent December 2022. No source gives the day, so the card shows month and year only.
- 78% open rate, 58% normal open rate, 35,544 recipients, 868 replies: Wall Street Journal, as quoted by PR Daily.
- "11 month old 5 person business": the email's own text.
- 835 words: one count says 835, another 834.
- "No buy button at the top": the closest published wording is Klaviyo's case study, "keeping all calls to action below the fold".

## Mistakes made on the way (do not repeat)

- v1 and v2 showed clips where he looks down. Measure gaze before picking what is on screen.
- v2 cut "almost 900 people replied" inside a stumbled take and the cut was audible. Use a take where the whole phrase is clean.
- A 3.5 to 1 voice compressor flattened the loudness range to 2.0. The gentler 1.6 to 1 chain keeps it at 3.0.
- Chromium saves a fully opaque screenshot as an RGB PNG, which breaks the ffmpeg pipe mid-stream and drops frames. Keep one transparent pixel in the card (`clip-path` notch) so every frame is RGBA.
- Images with a z-index painted over the SVG ticks and chips. Put `isolation:isolate` on the image layers.
- Counters showed 0 before rolling. Start the roll when the block appears.
- v3 showed You / Teammate / Writer cards on "every email should sound like you". He wanted the brand's real emails there. When a line is about emails, show the emails.
- v3 had the music close to the effects. The order is voice, then effects, then music, with a clear gap between each.
