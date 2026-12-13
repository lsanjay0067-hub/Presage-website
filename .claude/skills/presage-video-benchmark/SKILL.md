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
- **Tracking (Sanjay's rule, Dec 2026):** big type (48 px and up) is set at −2% to −3% letter spacing (−0.02em to −0.03em). Small text stays near 0.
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
- **Colour:** greys and white, plus green. Kit green `#4FD98A` is the body colour, brand mint `#BDF7B8` is for highlights, and deep green `#1F9A5B` is for the dark end of a gradient. There is no second accent.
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
4. **Captions:**
   - One short phrase at a time, Stack Sans Regular 44 px, white with a soft shadow, centred around the chest or lower third.
   - Key words go in the accent colour or a selection highlight.
   - Never repeat a headline that's already on screen.
5. **Stats on footage:** a big number with a small line under it ("$360 / per customer") and an optional hand-drawn arrow. Use this sparingly.
6. **Hook:** the first 1.5 s must carry the hook visually: a number, a contrast or the motion chain starting. No logo intro.

---

## Part 6. Sound rules

### Voice
- **Sanjay's own voice** is first choice. It must sound like his voice memo (Sanjay's rule, Dec 2026):
  - Keep the memo in **stereo**. A mono fold-down of a stereo phone memo sounds phasey and "weird".
  - Process as little as possible: a high-pass around 70 Hz only. No noise reduction, de-esser stack or heavy compression unless there's a real, audible problem.
  - Speed-ups (1.3–1.4x) use a formant-safe stretcher (Rubber Band R3 engine), with short equal-power crossfades (about 25 ms) at every cut.
  - Prove the sync: transcribe the camera audio and the memo with word timestamps, line them up, and check lip-sync on every camera clip after the cut. Never trust a single cross-correlation peak.
- **AI voice** only when there's no recording. It should be clear, close and calm (references 02 and 07): an even pace with short phrases and pauses the visuals fill. Pick a mid or light voice for bright pieces, and a deep calm voice for serious explainers.

### Music (Sanjay's direction)
- **Talking-head TOF reels (Sanjay's rule, Dec 2026):** music is soft and very low under the voice (about 15–18 dB under the speech). Use felt or electric piano, a warm pad and legato strings, with no drums. Any climax is a gentle swell, never a loud bed. This overrides "never too low" below for headshot reels.
- **Never:** isolated, thin, random, dull or too slow. No generic loop that never changes.
- **Always:**
  - A track with ups, downs, a deliberate pause or low point, and a clear climax in the back half.
  - Build with risers into each close-up section, then one stop (silence or near silence) just before the final line, and a final hit on the logo or CTA (references 02 and 07).
- **Character:** clean, high quality, intense when the brief calls for it.
  - A classical or strings layer (violin, cello, pizzicato) mixed with a modern bed: warm low end and bright plucks.
  - Tempo 85–120 BPM to match the edit. Sub-bass drops only on the 1–2 biggest reveals.
- **Source:** real produced music only: a licensed track, stems Sanjay supplies, or a royalty-free library track he approves. Synthesized placeholder pads are allowed only as a labelled draft, never as a final.

### Sound effects
- **Talking-head TOF reels (Sanjay's rule, Dec 2026):** keep effects minimal and natural, like the Seed and Magic Mind references. About one soft sound per visual beat (roughly 0.5–1 per second), exactly on its frame: soft air whooshes on cuts, rounded pops on chips, coin clinks on coins, wood ticks on numbers, a glass ding on notifications, a paper stamp on labels. Never stack many small events. This overrides the density rule below for headshot reels.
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
- Final master: **−14 LUFS integrated (±1), true peak ≤ −1 dBTP, loudness range 3–10 LU.** No dead air longer than 1.5 s except the deliberate stop.

---

## Part 7. Production pipeline (how we build)

0. **Assets first:** run Part 3A (asset map, build what is missing, asset benchmark). Nothing below starts until the asset report passes.
1. **Plan:** write the script and beat sheet (line → visual → sound) and check it against Part 2. The visual column comes from the reviewed asset map.
2. **Animation:** code-rendered HTML scenes with a deterministic `render(t)`, captured with Playwright, then encoded with ffmpeg. Use the Stack Sans font from `assets/`. The sound-effect event list is generated from the same timeline, so sound is frame-locked.
3. **Footage:** cut first, then grade (Part 3 curve, face lift, skin check), then add inserts and captions.
4. **Audio:**
   - Voice chain, then the music edit (cut the track to the edit's sections: build, pause, climax).
   - Then sound effects from the event list, then the master to −14 LUFS.
5. **Previews:** contact sheets at key beats, checked against this rulebook before the full render.
6. **Benchmark:** run Part 9 and fix until it passes. Only then deliver.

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
| 08 | Seed + Magic Mind TOF breakdowns (notes only) | **The template for TOF headshot reels:** 5 s product hook with a rolling number, then the face, then proof inserts every 3–8 s showing the real emails, inbox stack and journey arc, then a "Send me a DM" pill. 1–3 word captions low on a black gradient. Cuts every about 2 s. Music bed about 92–103 BPM under the voice. About 5 sound effects per second, about 6 in the hook. See `video-references/08-…` | Peaks over 0 dBFS. Light Presage graphics (light only for a brand's own world) |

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

- [ ] The asset report from Part 3A passed before editing began, and every asset in the render is from the kit.
- [ ] Font is Stack Sans Headline throughout. No mono-caps label style, no weights of 600 or above.
- [ ] None of the banned chrome from Part 3.
- [ ] Copy follows Part 2 (founder tone, 1–4 words per beat, real or "Say…" numbers, sources shown).
- [ ] Every mid-explanation animation matches the exact line being said and is framed close.
- [ ] Objects flow into each other and the camera follows. No unrelated cuts.
- [ ] Graphics on a fully dark background, one accent, clean and minimal.
- [ ] Footage grade: soft S (not crushed), even natural light across the frame (no face spotlight), skin warm and similar to the swatches.
- [ ] Music has build, a low point or pause, a climax and a final hit, and is real produced music. Strings layer where the brief calls for intensity.
- [ ] One sound per object on its frame, silence between, big hits only on big moments.
- [ ] Voice clear and on top. Pace natural. No mispronunciations.
- [ ] Motion feels fast-in and soft-out, smooth at 60 fps, with nothing linear or jittery.
- [ ] The whole thing is understandable on one watch with sound at phone volume. Inbound or outbound ending is correct.

### 9.3 Delivery
- Deliver only with the report. The report shows every automatic gate passing and every manual gate ticked, with one line per manual gate saying how it was checked.
- If anything is still a placeholder (AI voice, draft music), say so in the delivery message. That counts as unapproved until Sanjay accepts it.
