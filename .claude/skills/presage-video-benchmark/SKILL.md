---
name: presage-video-benchmark
description: Presage's video rulebook and approval benchmark. Read it in full before any Presage video work, and every time a new reference is sent. This covers editing Sanjay's talking-head footage (colour, cuts, music, sound effects, mid-explanation animation), explainer and motion-graphics videos, static-to-animated explainers, and reels. Every job starts with the asset map and asset benchmark in Part 3A, and every video must pass the final benchmark check in Part 9 before it is delivered.
---

# Presage video rulebook and benchmark

This is the single rulebook every Presage video goes through. It combines Sanjay's direction, his do's and don'ts, and the readings of every reference video, measured frame by frame.

**Order of authority:**
1. Sanjay's message for the current job
2. This rulebook
3. A new reference he sends with the job

A new reference adds to the look. It never cancels a rule here unless Sanjay says so.

Detailed readings and measurements live in `video-references/01-…` to `06-…` in this repo. Reference 07 is written out in Part 8, because its video was deliberately not stored.

---

## Part 0. The job, step by step (Sanjay's process, 13 Dec 2026)

Every headshot reel follows these six stages in this order. Each stage ends with a check, and the next stage does not start until that check passes or Sanjay approves. The worked example is in `examples/retention-reel/`.

| # | Stage | What happens | Check before moving on |
|---|---|---|---|
| 1 | **Context** | Read the script or brief. Re-read this rulebook, the approved asset board and the references. Note the emphasis lines Sanjay names (hook, key claims, ending) | The script passes Part 2. The emphasis lines are written down |
| 2 | **Assets** | Map every asset the script needs, build what is missing, recolour to mint (Part 3A) | Asset benchmark passes (`check_assets.py`). Board sent to Sanjay if anything new was built |
| 3 | **Voice and video** | Sanjay uploads the voice memo and the camera file. Clean the voice, cut it to the script, sync the camera to it, cut the video the same way, mute the camera sound | Voice and sync checks below |
| 4 | **Colour, on one frame** | Grade a single still of the most prominent face frame. Send before and after. Change only that one frame until Sanjay approves | Sanjay's approval. Then the same chain is applied to the whole clip, with the colour gates run on it |
| 5 | **Build** | Captions, cut-away scenes, face zooms, music, sound effects, mix | Stills at every beat reviewed before the full render (animation flow, layout, labels readable) |
| 6 | **Final benchmark** | Full render | Part 9, plus lip sync and the sound checks. Deliver with the report |

### Stage 3 in detail: voice and video
- **The recording will not match the script word for word.** Transcribe it with word timestamps and cut to what was said. Use the best take of each line, remove fillers and false starts, and cap pauses at about 0.26 s. Captions are written from the recording, not the script.
- **Clean-up when the memo has room noise or echo** (Sanjay asked for this on 13 Dec): noise reduction, dereverb, light EQ and one gentle compressor, then level to -16 LUFS. Check the tail after word endings drops (this job: -11 dB to -16 dB) and that the cleaned file is the same length as the source, to the sample.
- **Speed:** 1.2x is the approved pace (1.3x was judged too fast). Use Rubber Band R3 so pitch is kept.
- **Sync:** band-passed envelope cross-correlation in windows, then a straight-line fit of offset and drift. Cut the video with frame counts taken from the output frame index so error cannot build up.
- **Checks for this stage:**
  - Re-transcribe the cut and read it against the script for sense.
  - **Join check:** `python3 scripts/check_joins.py cut_voice.wav edl.json --model <asr model folder>`. It transcribes each side of every join on its own and flags doubled words ("and… but", "so… so"). A whole-file transcript hides these. On this job it found both that Sanjay heard.
  - Lip sync: voice lag under 5 ms per piece and picture within one frame.
- A cut made later (a stray word removed after the build) is taken out of sound and picture by the same whole number of frames, and every later time in the build shifts by that amount.

### Stage 4 in detail: colour on one frame
- Pick the frame where the face is most prominent: eyes to camera, mid-sentence, typical light.
- Send one image: original beside the grade. Edit only this frame between rounds. No video renders until it is approved.
- Global corrections only (curve, colour balance, saturation, noise reduction). **No masks, no darkened background, no separate curve for the subject.** Sanjay rejected a masked "podcast look" on 13 Dec.
- When he approves, save the chain to `build/grade.txt`, apply it to the whole clip and run the colour gates. Report every gate that fails with its number.

### Stage 5 in detail: the build
- **Face or visual:** the face is on screen for the hook, the lines Sanjay marks as emphasis, and the ending. Everything he explains, and every stretch where his eyes are off the camera (reading the laptop), is covered by a full-screen visual. On a 72 s reel the face had about 17 s.
- **Framing:** closer than the camera frame. Base 1.2x, punch-ins 1.3 to 1.4x on emphasis words, 1.5x at most on the closing line. Hard cut to each new zoom, then a slow 2 to 3% push. From 20 Dec 2026 headshot reels use the tighter crop in Part 0A (chin fixed, base 1.75x to 1.88x).
- **Emphasis is made with visuals, never with the music.** A big caption, a punch-in, or a full-frame moment (the no-entry sign landing on a dashboard). The music stays level.
- **Each visual shows the mechanism of its line** so it reads with the sound off. Example: money leaves "YOUR MONEY", goes to "META ADS", comes back into the email tile, and the label flips to "EMAIL REVENUE".
- **Captions** follow Part 5 and Part 0A. On white cards the caption line stays at the centre of the frame with the graphic above and below it; the graphic does not repeat the caption's sentence.
- **Labels inside graphics** are at least 22 px in a 1080-wide frame, or a phone cannot read them.
- Render overlays to their own files first and composite in one pass (`examples/retention-reel/render.js`). Preview stills at every beat before the full render.

---

## Part 0A. Headshot reel system (Sanjay's standing rules, 20 Dec 2026)

These rules came out of the Graza email reel: three versions and one long change list. Sanjay's words: "I can't keep on instructing you." So they apply to every headshot reel from now on without him repeating them. Where an older line in this rulebook says something different, this part wins. The working build, with every script, is in `examples/graza-reel/`.

### The rules that are never broken

1. **No footage of Sanjay looking down. Not one clip.** He called it "very unprofessional". Measure it with the gaze scripts. Do not judge it by eye.
2. **Sound is its own layer and it never stops.** Build the voice track first, from the best takes. The picture sits on top. When his head is about to drop, the picture cuts to a graphic 0.1 to 0.2 s earlier and the voice carries on underneath. A line that was only ever read head-down is still used for sound and is fully covered by a graphic.
3. **Best complete takes only.** A phrase is never cut in the middle and never patched from two takes. If a take stumbles inside the phrase, use another take where he finished the whole thing. An audible cut is a failed edit.
4. **Captions sit at the centre of the frame**: centred, white on footage, ink on white cards, two or three words at a time. **Never a drop shadow, stroke, glow or box on any text, "even by mistake".** The only help allowed is a faint dark band behind the caption line on footage: full width, soft top and bottom, 5 to 15% opacity.
5. **Every graphic is on a clean white background.** This replaces the dark graphics look for headshot reels.
6. **Graphics are built from the brand's real material**: its real emails, its real product photos, the real text of the email being discussed. Never a recreated logo and never a generated brand image. A mock-up is allowed only for something generic (a made-up discount email from no one) and is never passed off as the brand's.
7. **Motion is Seed and Magic Mind**: things slide up into the screen with motion blur, on a whoosh. Emails stack, inbox rows flow, counters roll, one email scales down to reveal a grid. A plain fade-in of a flat chart is "pretty plain" and gets rejected.
8. **Colour is approved on one frame first.** Nothing else is built until he says yes. Then the same chain goes on every face clip, and grain goes on top of the whole video, graphics included.
9. **The face is tight, clear and in focus**, cropped like the reference headshots. Nothing sits on the face.
10. **The CTA starts on camera and ends on a white card.** He says the first words to camera ("Comment AUDIT and I'll"), then the card shows the offer as a motion graphic. The reel never ends on a looking-down clip.
11. **Always send the file.** A finished video is sent as a file in the chat with its report, never just described.

### Takes and gaze

- Scan the full recordings first (`gaze_full.py`, 5 fps) and print every camera-facing stretch with the words said in it. Facing means nose ratio at or under 0.47 and eye-look-down at or under 0.45. This list decides which lines can show his face.
- Then measure the chosen face takes at 30 fps (`gaze_takes.py`) to find the frame the head drops. The cut-away goes 0.1 to 0.2 s before it.
- For each line pick the take in this order: the whole phrase is clean, the wording is on script, he faces the camera. A clean head-down take beats a camera-facing take with a stumble.
- In the report, tell Sanjay which lines had no clean camera-facing take. Re-recording those to camera is the only way to get more face time.
- **Speed is set by Sanjay per job.** Graza: 1.4x up to "It went to everyone who'd ordered in the last 60 days", 1.2x after. One slow line may be sped up to match its neighbours (1.3x was used once) so the flow is even. Gaps between phrases stay at 0.1 to 0.26 s.
- A splice inside a take (to remove a kill-list word such as "actually") is made only at an energy minimum, then checked with `check_joins.py`.
- When Sanjay strikes a scripted line, do not replace it with new voice. Graza: the spoken brand intro was removed and the brand is introduced by a lower-third card instead (real product photo, name, one-line descriptor, two facts taken from the brand's own email).
- iPhone footage is 10-bit HLG. Tonemap before anything else: `zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p`.

### Picture

- **Framing:** the chin is fixed at 48.7% of the frame height (y 935 of 1920) and the eyes land near 37%. Base zoom is 1.75x to 1.88x of the camera frame. Consecutive clips alternate between two zooms so every cut changes size. Punch in 5 to 10% on the key word. A slow 2% push runs inside every clip.
- **Zoom where attention drops**, and always inside the first 3 s.
- **On camera:** small inserts sit under the caption, over the chest (58 to 78% of the height): a brand card, a notification toast, a pill label, a row of tiles. They pop in on the spoken word.
- **Off camera:** a full-screen white card. It slides up in 0.24 s and leaves upward in 0.2 s.
- **Card layout (1080×1920):** top zone y 240 to 890, caption line centred at y 1000, bottom zone y 1110 to 1540, source line near y 1530. Keep the right 12% of the bottom zone clear for the app's buttons.
- **Type and colour:** Stack Sans at weight 500 or under. Ink `#0B0F0C` on white. Mint `#BDF7B9` is the accent, dark green `#1F4A30` for strong fills. Red only for a strike-through or a typo underline.
- **No shadows anywhere in the layout.** Cards separate from white with a hairline border or a flat mint offset.
- **Assets for these reels are the brand's real material.** Still map them first: script line, the real asset that shows it, where it came from. The dark 3D kit and its render gates in Part 3A are not used on white cards. The one place another typeface is allowed is a replica of the brand's own email, set in a plain system font so it reads as the real thing.
- **Sources on screen:** every claim has a small source line. An illustrative curve is labelled "Illustration".
- **Motion blur:** render six sub-frames per output frame across half a frame of time and average them (`render.js`).
- **Grain:** 3%, strongest in the midtones, added after the composite.

### Scene vocabulary (reuse and extend)

| Line is about | Scene |
|---|---|
| What went wrong | Real product photos dropped on white as polaroids, each labelled with a problem from the brand's own words |
| "No big discount, no polished design" | Three or four emails stacked on top of each other: generic discount mock-ups struck out, then the brand's own polished emails |
| The exact email | The real text typeset as a page that scrolls, with highlights on the quoted lines and a counter rolling to the word count |
| The subject line | Inbox rows flowing past, the brand's row lands and the subject types on |
| Who it went to, open rate | A dot grid that fills, envelopes flying across, the figure rolling under it |
| A customer quote | A mailbox, an envelope drops out and opens, the letter rises with an avatar and the quote typing word by word |
| Before and after | Two bars, with a dashed bracket on the part that was "already there" |
| A rule about their emails | One real email fills the frame, then scales down into a grid of real emails, each ticked |
| The long game | A compounding curve with an email on every step, a conveyor of real emails under it |
| "Most brands" | A grey inbox of discount subject lines and a dashed coupon |
| The audit offer | Email cards, a magnifying glass passing over them, ticks landing |

### Sound

- Every animation in the graphics file calls `cue(t, name, gain)`, so the cue list comes from the same timeline as the picture. Export it with `dump.js`.
- Prune to **one sound per action**: drop the whoosh on card exits, then keep the highest-priority cue inside any 0.33 s window. The result is about 1.2 sounds per second.
- Palette: pops at three pitches, ticks at two, a flick, keys for typing, a soft bass-boosted whoosh on card entries, a paper slap for polaroids, a marker for strike-throughs, a mailbox and an envelope. No coin sounds.
- **Level order, always (Sanjay's rule, 21 Dec 2026): voice on top of everything, sound effects much louder than the music, music lowest.** Measure it, don't guess:
  - Voice about -16 LUFS.
  - Music about -34 LUFS, which is 18 dB under the voice. This replaces the older "13 to 15 dB under".
  - Each effect's loudest 50 ms sits at least 10 dB above the music's typical level (median of 0.4 s windows) and stays under the voice.
  - If the music track has loud and quiet passages, level it first (slow 3 s gain rider) so a loud bar never climbs over an effect.
- Music has no drums and a 0.4 s stop before the closing line. Violin or a small string duet was asked for on the Graza reel (21 Dec 2026). Sanjay approved the track used there: "Simple Duet" by Kevin MacLeod, a slow violin and cello duet, at -34 LUFS. A library track under a Creative Commons licence needs its credit line in the post caption, so say so in the delivery message.
- **Voice chain for a noisy phone recording:** denoise, high-pass at 70 Hz, a small low and presence lift, a gentle 1.6 to 1 compressor, a limiter. Keep the loudness range at 3 LU or more. A 3.5 to 1 compressor flattened it to 2.0.
- **Master:** plain gain to -14 LUFS and a peak limiter. No dynamic normaliser.

### Checks before delivery

1. Stills at every beat before the full render. Compare one face still with the approved colour frame, by eye and by number.
2. Contact sheets of the whole render at 2 fps, plus single frames around every card entry and exit.
3. Frame count, loudness, join check, a transcript of the final file read against the script.
4. `check_video.py --mode headshot`.

**Benchmark gates that fail under these rules.** No threshold has been changed. Report each with its number and say why:
- Face brightness and the three frame-brightness gates, when the grade Sanjay approved measures outside the bands (Graza: the approved frame itself reads skin luma 147 and median 100).
- "Has a climax", because the headshot rule is an even level with no swell.
- "Graphic background fully dark", in the modes that run it, because the cards are white on his instruction.

Open question for Sanjay: should headshot mode skip the climax gate and accept an approved grade in place of the brightness bands?

### The report that goes with the file

Short and plain. What changed against his list. What could not be done and why. Which lines had no camera-facing take. Every on-screen claim that is not verified, with where the number came from. Anything illustrative or mocked up. That the sound was checked by measurement and transcript, not by ear. Any generation credits spent and the balance left.

---

## Part 1. Job types and what to ask first

| Job | What it is | Ask before starting (only what's missing) |
|---|---|---|
| **A. Headshot edit** | Sanjay talks to camera, and the video gets graded, cut and given music, sound effects and close-up explainer animations at the points he's explaining something | The footage and its length, reel or long form, the topic or post it's for, inbound or outbound, the CTA, and any must-keep lines |
| **B. Explainer animation** | No footage. Voice and vector or 3D motion graphics explain one idea | The script (or the content source), the voice (his own or AI), length, and the CTA |
| **C. Reel** | Vertical 9:16, 15–90 s, built from A or B | Same as above, plus the hook line |
| **D. Long form** | 16:9, chapters, slower pacing, more room to breathe | Chapter list and length |
| **E. Content animation** | Short loop or single explainer beat for a post or static carousel | The one idea and where it'll be posted |

**Content:** content ideas come from the Drive "Presage X Content Engine" (playbook, December posts sheet, content bank). For inbound, end on value plus a save or comment prompt. For outbound, end on a direct, personal offer.

---

## Part 2. Copy and voice rules (founder tone)

- **Voice:** first person, as Sanjay: warm, plain, specific. Speak like a founder explaining to a peer, not an ad.
- **On screen:** 1–4 words per beat. One idea per frame. Two-line phrases use a white line plus a dimmer grey line.
- **Kill list (never in voiceover, captions or on-screen text):**
  - No em dashes or en dashes, semicolons, ellipses or hashtags.
  - No "It's not X, it's Y".
  - None of these words: elevate, unlock, seamless, journey, transform, actually, leverage, supercharge, skyrocket, game-changer, delve.
- **Honesty:**
  - Never invent a number.
  - Real stats are cited on screen in small text ("Source · Klaviyo 2026 benchmarks").
  - Illustrative maths starts with "Say…" and is labelled as illustrative.
  - Never mention location.
  - Never describe Presage as branding or design. Presage does retention through the email channel.
- **CTA patterns:**
  - Inbound: "Save this before January." or "Comment 'margin'…"
  - Outbound: "If you want, I'll run these numbers on your store. Just reply."
- **Pronunciation:** respell anything an AI voice might get wrong (Klaviyo → "Clay-vee-oh").

---

## Part 3. Look: type, layout and colour

### Type
- **Font:** Stack Sans Headline only. The file is in `assets/StackSansHeadline.ttf` (variable 200–700, OFL licence).
  - Headlines: Light 300.
  - Hero numbers: Thin 200.
  - Captions, chips and UI labels: Regular 400.
  - Never 600 or above.
- **Size on a 1080×1920 reel:**

  | Role | Size | Note |
  |---|---|---|
  | Hero numbers | 250–320 px | |
  | Statements | 72–104 px | |
  | Captions | 44 px | |
  | Small UI text inside a graphic | 22–30 px | |
  | Source lines | 19–22 px, grey | Only allowed as citations |

  For 16:9, scale by frame height.
- **Small text:** monospace caps (reference 04 style) is allowed only as a deliberate quiet typed line (for example an end card). It is never a label system.
- **Tracking (Sanjay's rule, Dec 2026):** big type (48 px and up) is set at −2% to −3% letter spacing (−0.02em to −0.03em). Small text stays near 0. Captions are tighter and have their own sizes in Part 5.
- **Layout:** one subject per frame, big negative space, centred or tied to the object it labels. Keep 8–10% safe margins in reels, and keep the right side and bottom clear of the app's buttons and caption.

### Banned on screen (Sanjay's don'ts)
- No AI-looking chrome:
  - No "PRESAGE · RETENTION NOTES" header.
  - No chapter counters ("01 / 05 · …").
  - No progress bars as decoration.
  - No helper lines like "YOUR RESULT SHOWS UP HERE".
  - No processing or "system" text.
- No label-style kickers in spaced-out mono caps ("SHOPIFY · ORDERS · FEBRUARY"). If a context line is needed, write it as normal small text in Stack Sans, like a sub-header. The one exception is the kit's pill label (Part 3A): Stack Sans, three words at most, inside a hairline pill.
- No raw `x: / y: / h:` coordinate readouts. Measurement overlays (reference 03) may only carry real metrics, such as `AOV $45` or `Day 20–45`.
- Never use more than one accent colour in a frame.

### Graphics colour (explainers, animation inserts)
**Headshot reels use white cards instead (Part 0A, 20 Dec 2026).** The dark look below stays for explainers, brand films and motion pieces unless Sanjay says otherwise.

- **Background:** completely dark, near black `#000000` to `#050607`. A faint hairline grid or very soft dark glass panels (`#0B0D0F` to `#16191C`) are allowed. No coloured backgrounds. Glow is allowed only where the kit in Part 3A has it: the chrome word, the glass tile rims and the one green stand-out symbol.
- **Text:** off-white `#EEEEEE` to `#F7F4F8`. Secondary text is grey `#83888D` to `#C4C6C8`.
- **One accent per piece**, used only on the thing that matters (the active word, the line being drawn, the key number):
  - Default: soft mint-green `#BDF7B8`, or the reference 07 emerald `#25CB80` to `#53DB84` for stronger moments.
  - Alternatives: soft orange `#F2875A` (reference 01) or the orange ball `#F28C1C` (reference 02).
- **Not fully on brand:** keep the brand mint as the accent at most. The rest stays neutral.
- **Close-up "context" worlds** (reference 02) may use one flat colour field per shot (sepia banknote, periwinkle paper `#8FA9D9`, green `#3E8E63`, orange `#F4B26A`, pink `#F2C7C7`), with one vector element on top. Use them only inside a close-up insert, never for the whole video.

### Footage grade (Sanjay's headshot)
Measured from references 01 and 06.

- **Even, natural light across the whole frame (Sanjay's rule).** Never spotlight or relight only the face. No masked face lifts and no darkened backgrounds that look edited. The face should read clearly and warmly because the whole frame is exposed well. Skin luma 105–140 (out of 255).
- **Bright windows and practical lights** are tamed with a global highlight roll-off, never with local masks.
- **Tone curve:** a soft S. **Never push blacks to zero.**
  - Lifted toe, low mids, a steep band where the face sits, and a long rolled-off shoulder.
  - Starting curve (input → output %): 0→4, 10→7, 25→17, 50→44, 70→66, 85→80, 95→89, 100→94.
  - As an ffmpeg filter: `curves=all='0/0.04 0.1/0.07 0.25/0.17 0.5/0.44 0.7/0.66 0.85/0.80 0.95/0.89 1/0.94'`
- **Approved chain for the bright white room (13 Dec 2026):** `hqdn3d=3:2.5:7:6`, then `curves=all='0/0.03 0.1/0.055 0.25/0.145 0.5/0.42 0.7/0.655 0.85/0.795 0.95/0.87 1/0.905'`, a small warm colour balance, plant greens desaturated, saturation 1.08, light unsharp. Sanjay asked for more S-curve, a slightly darker frame and more noise reduction than the starting curve gives. Full chain: `examples/retention-reel/grade_d.txt`. Skin measured luma 109, saturation 0.45.
- **Open question:** in this room the three frame-brightness gates (25th percentile, median, 95th percentile) fail even with the approved grade, because the walls and window are white. The thresholds have not been changed. Report the failures and ask Sanjay whether the video gets an exception.
- **Shadows** stay detailed (hair, shadow side of the face) and only black clothing goes near black. Highlights roll off: under 1% of the frame clips, and practical lights may glow softly.
- **Skin:** similar, not exact.
  - Lit `#C18F7E` to `#D09282`, mid `#996654` to `#AE6E5B`, shade `#5A372D` to `#5E3A35`.
  - Warm red-orange hue of 15–20°, saturation about 0.45.
  - Keep texture: no smoothing filter.
- **Tints:** shadows warm plum-brown neutral (`#1B161A`), highlights warm pink-neutral (`#DED0CE`). **No teal-and-orange and no heavy vignette.**
- **Set:**
  - Warm version: brick and amber background blur (`#532A17`, `#705643`, `#8C6150`), soft window light `#AAA892`, muted dark-green plants.
  - Cool version: charcoal `#18161A` with one steel light streak.
  - Background saturation stays low.
- **Lens feel:** shallow depth of field on close-ups, deeper on wide shots. Cut between wide, medium and close for rhythm.

---

## Part 3A. Assets: the kit, the asset map and the asset benchmark

**This part runs first.** Before the sync, the cut or any animation, map every asset the script needs and pass the asset benchmark. Sanjay approved this look on 13 Dec 2026 after rejecting three earlier ones (coloured plastic, grained gunmetal, mixed glass and metal). The approved board is `assets/kit/approved_board_v6.jpg`. It is the quality bar: a new asset must look like it belongs on that board.

### The approved look
- **Background:** near black, with a very soft lighter patch on one side. Nothing else behind the subject.
- **Colour:** greys and white, plus the brand mint `#BDF7B9`. Mint is the accent on everything: vectors, glows, caption key words and the 3D objects (Sanjay's rule, 13 Dec 2026, replacing kit green `#4FD98A` as the body colour). The dark end of a mint gradient is `#74C686`. There is no second accent.
- **Recolour step:** the kit's 3D renders are stored in kit green. Run `python3 scripts/recolour_mint.py assets/kit/renders build/r` and use the recoloured copies. In the 2D builders set `G1`, `G2` to `#BDF7B9` and `G3` to `#74C686`.
- **Type:** Stack Sans Headline at weight 300 to 400, with tracking at −3% or tighter. Keep it small and clean, with no shadows. The only text gradient is grey to white along the line.
- **Labels:** short spaced caps in a hairline pill, in Stack Sans (never mono), three words at most. This is the one place spaced caps are allowed.
- **3D:** matte clay (white, dark grey, green) with a green light from below, or chrome for a single word. No grained metal, no glossy plastic, no glass pills.
- **One thing stands out per frame.** Everything else is dim wireframe or dark grey.

### The kit (14 approved panels)
The 2D pieces are live vectors in `assets/kit/kit_board.html`; copy the builder functions into the video HTML and animate them there. The 3D pieces are transparent PNGs rendered by `assets/kit/studio3d.html`.

| Kit name | Board panel | What it is | Use it for |
|---|---|---|---|
| `gradient_text` | 01 | One line fading grey to white, small square after it | The headline figure of a beat |
| `chrome_text` | 02 | One word in chrome with a soft white glow | The one word or number a section is about |
| `layer_stack` | 03 | Smoky isometric slabs, green glow on one layer, pill labels | A split of a total |
| `windows_symbol` | 04, 04b | Dim wireframe dashboards with one glowing green symbol (no-entry, ×2) | Systems, tools, something removed or double counted |
| `icon_flow` | 05 | Glass tiles joined by grey-to-green-to-white bars | A journey or a sequence |
| `tile` | 06 | Glass tile, double glowing rim, line icon (`user mail bag loop pill chart ad dollar n1–n4`) | One noun |
| `number_column` | 07 | Small white label and green arrow beside a column of dim numbers | A list of amounts |
| `analytics_curve` | 08 | Grey curve, green dots, glass panels, label box | A trend |
| `emboss_vector` | 09 | Dark embossed outline of an object | A quiet product background |
| `perspective_text` | 10 | Two numbers lying on a grid, key one green, the other blurred | A comparison of two numbers |
| `clean_text` | 11 | One short white line | A statement or question said verbatim |
| `object3d` | 12, 14 | Clay objects: `coin coin_pct coin_dark stack6 bottle capsule pills envelope card slot` | Physical things and money |
| `dot_matrix` | 13 | Any render turned into a dot grid | A transition or the end card |
| `pill_label` | 03, 05 | Spaced-caps label in a pill | Naming a layer or a step |

Known gap: there is no hand model, so the coin drops on its own.

### Step 1. Map the assets
```bash
python3 .claude/skills/presage-video-benchmark/scripts/asset_plan.py script.txt --out build/
```
This splits the script into beats and drafts `build/asset_map.json` and `asset_map.md`. The draft comes from keyword rules and always over-picks. Claude then reads every beat and rewrites the picks:
- Each beat gets one to three assets (four at most) that show the exact thing the line says.
- Numbers in `content` are copied from the script, never rounded or invented.
- A noun the kit has no icon or object for is marked `"status": "to_build"`.
- When the read-through is done, set `"reviewed": true`.

### Step 2. Build what is missing
Add the icon to `ICON` in the kit, or the object to `BUILD` in `studio3d.html` plus a line in `jobs3d.json`, then render:
```bash
cd .claude/skills/presage-video-benchmark/assets/kit && npm i three@0.170.0   # once
node render_kit.js 3d            # transparent PNGs into renders/
node render_kit.js board         # every 2D panel into board_out/
```
New pieces use the existing materials, line weight and colours. Then set their status to `ready`.

### Step 3. Asset benchmark
```bash
python3 .claude/skills/presage-video-benchmark/scripts/check_assets.py --map build/asset_map.json --all-renders --sources build/video.html --out build/asset_report.md
```

| Gate | Checks | Pass |
|---|---|---|
| A Map | Reviewed, coverage, load, completeness | Map marked reviewed. Every beat has an asset. No review flags. Four assets at most per beat. Only kit types. Nothing left `to_build`. Every 3D file exists |
| B Renders | Each 3D PNG | Transparent RGBA. Long side 1000 px or more. Corners clear, object not cropped. Covers 4–80% of the frame. At least 97% of coloured pixels in brand green (hue 95–172°). Highlight-to-shadow spread 45 or more |
| C Sources | Kit and video HTML/JS | Stack Sans only. No weight of 600 or above. Every hex colour is neutral or brand green. No text shadows |

The report ends with eight manual gates (matches the board, matches the line, one stand-out per frame, type, tiles, 3D materials, green use, contact sheet viewed). Tick each with one line on how it was checked.

Any FAIL stops the job. Editing does not start until the asset report passes. The contrast floor of 45 was set from the approved set (its flattest piece, the white envelope, measures 49); do not lower it.

---

## Part 4. Motion rules

- **Feel:** fast-in, soft-out.
  - Text and objects use expo-out or quint-out.
  - Shapes moving across the frame use cubic or quart in-out.
  - Pops use a small overshoot (about 6–10%) and settle.
  - Nothing is linear except tickers and scrolling strips.
- **Pace:** a little faster than our first reel.
  - Reveals take 0.25–0.5 s and holds 0.8–2.5 s. No static hold over 4 s except the end card.
  - Render at **60 fps** for motion pieces (30 fps minimum), so it stays smooth while faster.
- **Continuous chain** (reference 07, the main rule): objects turn into the next object instead of cutting.
  - A pixel becomes a "$", the "$" becomes a coin, the coin drops into a house, the house sits under the word.
  - Every scene starts where the last line, dot or shape ended.
- **Camera follows the subject** (references 01 and 07):
  - Track a single dot or point along a line, left to right, framed tight.
  - Ride the line as it draws to the next node.
  - Push in to one icon, then pull back to reveal the system.
  - Pan with a frame that hops along a row of items.
- **Connection:** thin lines (1–2 px, accent or 60% white) connect cause to effect. Lines draw on just ahead of the camera, with nodes and small corner squares on a hairline grid.
- **One big moment per section:** a full-frame scale-up (a ban sign, a chip stack, a zoom-through, a number). Everything between big moments stays small and precise.
- **Vector style** (reference 05): thick rounded strokes with round caps. Shapes travel on curves, never straight lines. A circle collapsing into a dot is the house transition.
- **Pixel and dot style** (references 01 and 07): pixel type for hero numbers, and pixel or dot images building in and dissolving out. Our dot-matrix "P" and wordmark fit this.
- **Text animation:**
  - Words reveal one at a time with a small rise and a blur-to-sharp.
  - Key words flip to the accent colour.
  - Lines may type on with a caret.
  - Sentences may wipe on behind a vertical light bar.
  - Numbers roll like a clock.
  - A brand reveal may sweep in large and blurred, then settle small and sharp.
- **Close-up context animations** (reference 02, the main rule for mid-explanation inserts):
  - One idea per close-up: a real texture for context (banknote engraving, receipt, card, coin, ice) with one clean vector element on top (a curve with a ball, a coin chain, a tooltip on one number).
  - Frame as close as reference 02, with reel safe margins.
- **Match cut on a fixed circle** (reference 03): to compare scale or metrics, keep one circle in place and cut real objects through it, adding thin-line metric tiles.
- **Macro inserts** (reference 04): extreme close-ups (scales, ice crystals, product texture), shallow focus, slow push-ins of 1–1.5 s.

- **3D objects (Sanjay's rule, Dec 2026, reference 02 style):** explainer inserts use photoreal 3D renders, not flat line icons: embossed metal coins (silver, mint, copper, with stamped "$", star, envelope or "%"), coin stacks as bars, amber dropper bottle, paper shopping bags, receipts, a charcoal "AD SPEND" card, envelopes, clay figures for customers, a metal bucket. Render them in a soft-box studio (contrasty reflections, filmic tone mapping, transparent PNG) and give them a spring entrance, a slow float and a soft floor glow. One object (or one row of them) per beat, with its number under it.

### Retention visual library (reuse and extend)
- **Second-order flow:** Klaviyo-style node flow (Trigger → Delay → Split → Email) with the line drawing and a dot riding it.
- **Repeat orders:** a coin chain or an orders stack, with "Returning customer" lighting up.
- **CLV maths:** tiles with rolling numbers and a pixel-number hero.
- **Churn and failed payments:** a curve with a ball dropping, or a card going declined → retry → recovered.
- **Pause before cancel:** a modal with a cursor click and a toast.
- **Order ladder:** a dot hopping steps along curved paths.

Labels on these are normal Stack Sans text. Klaviyo and Shopify appear by name only: generic UI, never their logos.

---

## Part 5. Edit rules (headshot jobs)

1. **Clean the talk:**
   - Remove dead air, false starts, repeated lines and breaths over 0.3 s.
   - Keep natural pauses that land a point.
   - Use J- and L-cuts so the voice carries across cuts.
2. **Rhythm:**
   - Reels: a visual change every 1.5–3 s (punch-in 110–120%, angle change, insert or text beat).
   - Long form: every 3–6 s.
3. **Animation inserts in the middle:** whenever Sanjay explains a mechanism, number or comparison, cut to a close-up context animation (Part 4) for exactly that line, then back to his face. The insert must show what he's saying at that moment, nothing generic.
4. **Captions** (measured from Sanjay's two reference frames, 13 Dec 2026; sizes for a 1080-wide frame):
   - **Normal lines:** Stack Sans, weight 350, 68 px, tracking -4.5%, line height 0.96. Two to five words, one or two lines, shown as a whole phrase.
   - **Important lines:** weight 300, 124 px, tracking -4%, line height 0.84, up to three lines. Words appear one at a time on the spoken word. The key word is mint.
   - White, centred. **No drop shadow, stroke, glow or box, ever** (Sanjay, 20 Dec 2026: "even by mistake"). On headshot reels the caption line sits at the centre of the frame (y 1000 of 1920) and the only help allowed is a faint dark band behind it, 5 to 15% opacity (Part 0A). On white cards the text is ink.
   - Headshot reels from 20 Dec use one caption size: weight 500, 68 px, tracking -1.6 px, two or three words, one line.
   - Big captions are for the hook, the lines Sanjay names, and the closing call to action. Three to eight per reel.
   - Captions follow the recording and may tidy a spoken slip. They never repeat a headline that is already on screen.
5. **Stats on footage:** a big number with a small line under it ("$360 / per customer") and an optional hand-drawn arrow. Use this sparingly.
6. **Hook:** the first 1.5 s must carry the hook visually: a number, a contrast or the motion chain starting. No logo intro.

---

## Part 6. Sound rules

### Voice
- **Sanjay's own voice** is first choice. It must sound like his voice memo (Sanjay's rule, Dec 2026):
  - Keep the memo in **stereo**. A mono fold-down of a stereo phone memo sounds phasey and "weird".
  - Process as little as possible: a high-pass around 70 Hz only. No noise reduction, de-esser stack or heavy compression unless there's a real, audible problem.
  - When the memo does have room noise or echo, or Sanjay asks for a cleaner voice, use the clean-up in Part 0, stage 3.
  - Speed is 1.2x (approved 13 Dec 2026; 1.3x was too fast). Use a formant-safe stretcher (Rubber Band R3 engine), with short equal-power crossfades (about 25 ms) at every cut.
  - Prove the sync: transcribe the camera audio and the memo with word timestamps, line them up, and check lip-sync on every camera clip after the cut. Never trust a single cross-correlation peak.
- **Voice-only memos (no camera), approved chain, 27 Dec 2026.** Three heavier chains were rejected as "robotic" or "too AI" before this one was approved:
  - Mono mix and a 70 Hz high-pass only. No noise reduction, no compressor, no loudness normaliser, no EQ matching beyond a very light cap (at most +4 dB above 500 Hz).
  - Speed up in the time domain (ffmpeg `atempo`), never with a phase vocoder. Set the tempo per line from that line's own speaking rate (1.17 to 1.28) so the pace sounds even.
  - Even out the level with a plain gain per line. Join lines with 35 ms crossfades and leave only a short breath (about 0.1 s) between sections. No gaps.
  - Make it louder with plain volume and a peak limiter, nothing else. "Raise the volume, do not amplify the effect."
- **AI voice** only when there's no recording. It should be clear, close and calm (references 02 and 07): an even pace with short phrases and pauses the visuals fill. Pick a mid or light voice for bright pieces, and a deep calm voice for serious explainers.

### Music (Sanjay's direction)
- **Talking-head TOF reels (Sanjay's rule, Dec 2026):** music is soft and low under the voice (about 18 dB under the speech since 21 Dec 2026, and always quieter than the sound effects). Use felt or electric piano, a warm pad and legato strings, with no drums. This overrides "never too low" below for headshot reels.
- **No swell on the climax (13 Dec 2026).** Sanjay called it unnecessary. The level stays even; the only event is a short stop before the closing line.
- **It must still be interesting (13 Dec 2026).** A flat pad and arpeggio was rejected as boring. Give it movement without drums: a plucked melody that changes between sections, pizzicato off-beats with a short answer every fourth bar, and a bass line that moves. See `examples/retention-reel/music3.py`.
- **Never:** isolated, thin, random, dull or too slow. No generic loop that never changes.
- **Always:**
  - A track with ups, downs, a deliberate pause or low point, and a clear climax in the back half.
  - Build with risers into each close-up section, then one stop (silence or near silence) just before the final line, and a final hit on the logo or CTA (references 02 and 07).
- **Character:** clean, high quality, intense when the brief calls for it.
  - A classical or strings layer (violin, cello, pizzicato) mixed with a modern bed: warm low end and bright plucks.
  - Tempo 85–120 BPM to match the edit. Sub-bass drops only on the 1–2 biggest reveals.
- **Source:** real produced music only: a licensed track, stems Sanjay supplies, or a royalty-free library track he approves. Synthesized placeholder pads are allowed only as a labelled draft, never as a final.

### Sound effects
- **Talking-head TOF reels (Sanjay's rule, Dec 2026):** keep effects minimal and natural, like the Seed and Magic Mind references. About one soft sound per visual beat (roughly 1 to 1.3 per second after his 13 Dec note asking for more), exactly on its frame. Never stack many small events. This overrides the density rule below for headshot reels.
- **Palette for these reels (13 Dec 2026): clicks, pops and whooshes only.** A soft whoosh on every cut into a visual, a click on each connector and face punch-in, a pop on each tile and label. **No coin or money sounds.**
- Never use audio taken from a reference video in published work.
- **One sound per object, on its exact frame** (reference 05):
  - Every element that appears, splits, settles or connects gets its own small sound.
  - Staggered elements get staggered sounds.
  - Morphs in progress stay mostly silent.
- **Palette** (references 05 and 07, plus the ice from 04):
  - Soft, rounded sub plops for pops.
  - Tight ticks for counters and documents.
  - Pixel crackle for pixel builds.
  - Soft whooshes on hands and camera moves.
  - Rising tones while lines draw.
  - Clicks on node connections.
  - Crunchy ice sweeps as tactile transitions.
  - Deep sub impacts only on the big moments.
- **Restraint:** between events, sound effects drop out so each hit reads. Big hits happen only on big visual moments (1–3 per minute).
- **Density:** in motion sections, about 2–5 small events per second.

### Mix
- Voice on top at all times. Duck the music lightly under speech (3–6 dB), never hard.
- **Headshot reels (21 Dec 2026):** voice, then sound effects, then music. The effects are clearly louder than the music. Numbers are in Part 0A, Sound.
- Final master: **−14 LUFS integrated (±1), true peak ≤ −1 dBTP, loudness range 3–10 LU.** No dead air longer than 1.5 s except the deliberate stop.

---

## Part 7. Production pipeline (how we build)

0. **Assets first:** run Part 3A (asset map, build what is missing, asset benchmark). Nothing below starts until the asset report passes.
1. **Plan:** write the script and beat sheet (line → visual → sound) and check it against Part 2. The visual column comes from the reviewed asset map.
2. **Animation:** code-rendered HTML scenes with a deterministic `render(t)`, captured with Playwright, then encoded with ffmpeg. Use the Stack Sans font from `assets/`. The sound-effect event list is generated from the same timeline, so sound is frame-locked.
3. **Footage:** cut first, then grade on one approved frame (Part 0, stage 4), then add inserts and captions.
4. **Audio:**
   - Voice chain, then the music edit (cut the track to the edit's sections: build, pause, climax).
   - Then sound effects from the event list, then the master to −14 LUFS.
5. **Previews:** contact sheets at key beats, checked against this rulebook before the full render.
6. **Benchmark:** run Part 9 and fix until it passes. Only then deliver.

### Voiceover explainers with one continuous scene (leaky bucket, 27 Dec 2026)

- **One metaphor, one scene.** The whole script plays on a single object (the bucket) that changes state. Labels name each part in the founder's words, and a black name tag lands when the Presage term is said.
- **Keep the camera moving.** Push in on each section as it is named (each leak), hold, and pull back out when the level rises. Add a slow drift and moving water so no frame sits still. The header, the label column and the captions stay fixed on screen while the scene moves under them; leader lines follow the camera.
- **Check the fixed type against every camera position.** A zoom can slide a bright object under the header or the caption. Preview each camera keyframe before the full render.
- **Sound for this format:** paper sounds on camera moves and on anything made of paper (envelopes), a slap when a plug lands, a flick on each name tag, pops for holes. Still one sound per action.
- **3D version:** render full-quality still plates in Blender Cycles (one physics run of the marbles; a plate with n marbles shows the n lowest), then move everything else in the compositor: marble sprites, plug passes, camera crop and the type overlay. A full per-frame 3D render takes many hours on this machine; plates take a few minutes each.
- **Counters must add up.** "Poured in" is "stayed" plus "lost" on every frame.

---

## Part 8. Reference digest

Full detail is in `video-references/`. One line each on what we take from it:

| # | Reference | Take | Don't take |
|---|---|---|---|
| 01 | Founder agency film | Context transitions on the cut. Headshot grade (warm, soft S, skin, brick and plants). Clean UI and code cutaways synced to sound. The single-point pointer close-up moving left to right. Pixel type. Clear voice | Its music (too slow and low) |
| 02 | AI cost product film | Close-up context animations (curve over a $100 bill, coins on blue, tooltip on one number, chart run). Clean, minimal, context-matched visuals. Music: bright, sectioned, loud and present. The AI voice style | |
| 03 | Circles match cut | Fixed-circle match cuts. Geometric thin-line metric mapping with sample tiles. One saturated hue per shot | Its sound. Raw x/y numbers (only real metrics) |
| 04 | Sushi on ice | Quiet typed text and its size (cap height about 1.5% of frame height). Grade (deep warm shadows, pink-white ice). Macro close-ness. The ice-sweep sound | Its music |
| 05 | Vector icon morph | Vector morph chain (circle → dot → icons → ring → zoom-through). One sound per shape on its frame, silence between, soft low plops, one big sub hit | Its pastel background |
| 06 | Talking-head stills | Face brightest and warmest, the soft S curve, skin swatches, low background saturation, single-word captions, the big-number stat style | The rounded black title box (use only if Sanjay asks) |
| 07 | Mortgage AI launch film (notes only) | The main explainer template, below | |
| 08 | Seed + Magic Mind TOF breakdowns (notes only) | **The template for TOF headshot reels:** 5 s product hook with a rolling number, then the face, then proof inserts every 3–8 s showing the real emails, inbox stack and journey arc, then a "Send me a DM" pill. 1–3 word captions. Cuts every about 2 s. Music bed about 92–103 BPM under the voice. See `video-references/08-…`. From 20 Dec 2026: white graphics, captions at the centre, and the motion vocabulary in Part 0A | Peaks over 0 dBFS. Its sound-effect density (ours is one sound per action) |

**Reference 07 in detail.** A launch film for a mortgage product, 74 s, 16:9.

- **Flow:** one continuous object chain. A pixel becomes a dotted "$", then a green coin, then a pixel hand drops it into a house, which lands under "Income." with the coin as the "o".
  - A glowing frame hops along an endless row of documents (Thousands of → Endless → Documents → Spreadsheets → Manual calculations).
  - The camera rides a dot along a wave ("analyze"), pans to "calculate" and "understand income", with the line drawing just ahead.
  - It pushes into a person icon, rides the green progress line, and pulls back to a three-node timeline.
- **Big moments:**
  - A list of income types branches into "Every income type."
  - A green ban sign scales to fill the frame.
  - AI chips stack with a green scan glow.
  - A globe gets a signal ping.
  - Chrome type sweeps in for "Introducing" and the logo.
- **Colours:** true black, hairline grid, charcoal glass panels, chrome and glass 3D icons. One emerald accent (`#25CB80` to `#53DB84`) on the key word, line or number. Off-white text.
- **Copy:** 1–4 words per beat ("Hours of work." / "Not another calculator." / "An entirely new way." / "AI at the core."). Light grotesk type, centred, with dim second lines.
- **Audio:**
  - The voice is deep, calm and male (about 94 Hz), in short phrases with gaps.
  - The music is about 86 BPM, A major/minor, a warm low bed plus a bright pulsing pluck, with two sub drops (the reveal and the timer).
  - The master is −14 LUFS with a loudness range of 4.9.
  - Sound effects come about 4–5 per second, one per object: pixel crackle, coin pop, document ticks, line risers, node clicks, clock ticks.

**When Sanjay sends a new reference:**
1. Read it frame by frame (contact sheets at 2 fps, 6 fps strips of the moments he names, colour sampling, an audio spectrogram and an onset analysis).
2. Take only what he says to take.
3. Add a folder to `video-references/` (or notes only if he says not to store it).
4. Add one row here.

The rules above still apply.

**Reference 10 (20 Dec 2026, notes only):** two headshot reel screenshots for crop and colour, a colour-reference portrait, and Sanjay's image of Graza's real plain-text apology email. Take: the tight headshot crop, a warm sun-lit grade with lifted shadows and grain, and the rule that the real email is shown as itself. The email was re-typeset from his image so it can scroll and highlight. Don't take: anyone's artwork or audio.

**Reference 09 (13 Dec 2026, notes only):** a Magic Mind customer-journey reel plus two caption frames. Take: the caption sizes and spacing in Part 5, the mix of big and small captions, and soft click and pop sounds. Don't take: its audio, its money sounds, its light backgrounds.

---

## Part 9. Benchmark and approval (strict)

No video is delivered until it passes both halves. The asset benchmark in Part 3A is a separate, earlier gate: its report is delivered alongside this one.

### 9.1 Automatic gates
Run:

```bash
python3 .claude/skills/presage-video-benchmark/scripts/check_video.py OUTPUT.mp4 --mode reel|long|explainer|headshot --script script.txt --out benchmark_report.md
```

`script.txt` holds every on-screen line plus the voiceover. The script measures:

| Area | Gate | Pass |
|---|---|---|
| Format | Resolution, fps, duration, audio | Reel 1080×1920. Long form 1920×1080. 30 fps or more (60 for motion). Duration within the mode's band |
| Colour (footage) | Face brightness | Skin luma 95–145. No spotlight look (the face must not glow against the room) |
| Colour (footage) | Skin hue / saturation | 6–28° / 0.28–0.58 |
| Colour (footage) | Soft S | 25th percentile 8–45, median 25–80, 95th percentile ≤ 215, clipping ≤ 1% |
| Colour (graphics) | Dark background / one accent | Graphic frame median luma ≤ 14. At most 2 saturated hue families per frame |
| Edit | Rhythm / no dead holds | Median shot or beat within the mode's band. No static stretch over 4 s (end card excepted) |
| Sound | Loudness / peak / dynamics | −14 ±1 LUFS. True peak ≤ −1 dBTP. Loudness range 3–10 LU |
| Sound | Music not too low / no dead air / climax | Quietest 10% of the mix ≥ −42 dBFS. Silence ≤ 1.5 s. Loudest 4 s window at least +2.5 dB over the median, after 45% of the runtime |
| Sync | Cuts on sound / sound-effect density | At least 70% of cuts or beats have a sound on them. At least 1.2 sound events per second |
| Copy | Kill list and AI labels | No kill-list words or punctuation, no "retention notes", no chapter counters, no "shows up here", no x/y readouts |

Any FAIL means the video is rejected. Fix it and re-run. Never loosen a threshold to make a video pass. If a threshold is wrong for a deliberate creative choice, ask Sanjay first.

### 9.2 Manual gates
Claude reviews the full render frame by frame from contact sheets, and the audio from the spectrogram and onsets. Tick every item in the report:

- [ ] The six stages of Part 0 were followed in order: the join check passed, and the colour was approved by Sanjay on a single frame before it was applied.
- [ ] Headshot reels: no frame shows Sanjay looking down (gaze numbers in the report), the voice track has no audible cut, and every rule in Part 0A holds.
- [ ] No drop shadow, stroke or box on any text.
- [ ] The asset report from Part 3A passed before editing began, and every asset in the render is from the kit.
- [ ] Font is Stack Sans Headline throughout. No mono-caps label style, no weights of 600 or above.
- [ ] None of the banned chrome from Part 3.
- [ ] Copy follows Part 2 (founder tone, 1–4 words per beat, real or "Say…" numbers, sources shown).
- [ ] Every mid-explanation animation matches the exact line being said and is framed close.
- [ ] Objects flow into each other and the camera follows. No unrelated cuts.
- [ ] Graphics on a fully dark background (white cards on headshot reels, Part 0A), one accent, clean and minimal.
- [ ] Footage grade: soft S (not crushed), even natural light across the frame (no face spotlight), skin warm and similar to the swatches.
- [ ] Music has build, a low point or pause, a climax and a final hit, and is real produced music. Strings layer where the brief calls for intensity.
- [ ] One sound per object on its frame, silence between, big hits only on big moments.
- [ ] Voice clear and on top. Pace natural. No mispronunciations.
- [ ] Motion feels fast-in and soft-out, smooth at 60 fps, with nothing linear or jittery.
- [ ] The whole thing is understandable on one watch with sound at phone volume. Inbound or outbound ending is correct.

### 9.3 Delivery
- Deliver only with the report. The report shows every automatic gate passing and every manual gate ticked, with one line per manual gate saying how it was checked.
- If anything is still a placeholder (AI voice, draft music), say so in the delivery message. That counts as unapproved until Sanjay accepts it.
