# Reference 02: AI cost product film

`reference.mp4` (1080×608, 25 fps, 0:58). This is a re-encode: the original upload was 102 MB, over GitHub's 100 MB limit.
The film is a product explainer about AI spend. It moves between lifestyle shots, UI, and close-up "context" animations built on money imagery.
`frames/` holds 2 fps contact sheets, 6 fps strips of each close-up you flagged, and an audio spectrogram.

## What Sanjay wants from it

1. **Clean and minimal everywhere.** Every visual is chosen to fit the line being said.
2. **Sound.** The music is the main inspiration. Our AI voiceover should sound like this one.
3. **Close-up context animations.** These are the big takeaway: explaining the copy through animated visuals, framed very close. A reel needs a little more breathing room, but should stay close.
   - The curve over the dollar bill
   - The coins on blue
   - The close-up after that, and the other vector-and-money close-ups

## The close-ups, beat by beat

| Time | Shot | What moves | Why it works |
|---|---|---|---|
| 0:00–0:04 | Black background, objects in a row | A row of real objects (receipts, coins, sticky notes, crumpled paper, cards) slides in from both sides, then scatters outward into space | The cold open sums up "money spent on many small things" in one gesture |
| 0:17–0:19.5 | **Curve over dollar bill** | Background: an extreme close-up of the engraving on a $100 bill (portrait eye), warm sepia and grey with a dashed white grid. A thick white line draws an S-curve, flat then up, peak, down. A solid orange ball (`#F28C1C`) rides the line. Yellow "100" and "10" numbers float like data around the peak. The camera pushes in slightly as the ball climbs | One idea per frame: spend going up and down. Only the line, the ball and the numbers move. The money texture tells you it's about cost without any words |
| 0:25.5–0:28 | **Coins on blue** | Soft periwinkle-blue paper texture (about `#8FA9D9`) with a huge faint "$" watermark. A diagonal line of silver coins stamped with AI-company-style logos rolls up and to the right like a domino chain. Light-blue UI text ("Worked for 10s · 5.9 tokens · $0.03") types in at the left and right | Each coin is one run of the tool, so the coin flow is the cost flow. The type stays the same blue as the background, so it reads as a quiet caption |
| 0:28–0:29 | Budget vs usage chart | An extreme close-up on one hover point of a line chart. A white tooltip shows "Budget $34.37 · Usage $22.52 · Gap $11.85", with an orange budget line and a blue usage line. The numbers tick as the crosshair slides | The camera stays on the single data point that matters |
| 0:32–0:34 | Banknote collage | Vertical strips of banknote close-ups (pink, teal, grey and sepia portraits) wipe in behind a white "Create rule" modal. Then a hard cut to a clean white table | Money texture as a transition. The UI stays the hero |
| 0:42–0:46 | Chart sequence | "April forecast is ready" notification on a laptop, then a cut to a full-frame green bar chart (bars grow with white value bubbles), then an orange area chart, a blue step line with a tooltip, and a pink area chart with a red peak marker. Each lasts about 0.7–1 s, at the pace of the beat | Each chart gets its own flat colour world (green, orange, blue, pink). A fast, rhythmic cut list in which each beat lands on a new chart |
| 0:46–0:51 | Dashboard rows with coins | On black, the UI panels slide left in a row, with a row of coloured coins (green, blue, coral) and banknote pieces drifting underneath, in parallax | The whole system shown at once, kept calm by the black background |
| 0:51–0:58 | Logo end | Small icons gather into "wonderful AI", which types to "wonderful AI OS", then the Instagram handle | Ends quiet and minimal, with a final audio sting |

**Patterns to reuse:**
- One idea per close-up.
- A real texture for context (money engraving, paper) with one clean vector element on top (a line and a dot, or a coin chain).
- One accent colour per shot.
- Short holds of about 1–2.5 s.
- Cuts land on the music.
- Text sits in the shot's own colour family, never boxed in a heavy style.

## Colour

- **Lifestyle shots:** warm and sunny with soft shadows, a beige floor (`#E8D5CC` family), real skin tones and gentle contrast.
- **Close-ups:** each sits in its own flat field:
  - Sepia and grey banknote
  - Periwinkle-blue paper
  - Green `#3E8E63`
  - Orange `#F4B26A`
  - Light blue `#BFD3F0`
  - Pink `#F2C7C7`
- **Accents:** orange `#F28C1C` (the ball) and red for peaks.
- **UI:** white cards with soft shadows and grey text. Highlighted text uses a blue selection.

## Sound (measured)

- **Loudness:** −13.9 LUFS integrated with a loudness range of only 3.5 LU. That means dense, compressed and always present, never dull or quiet.
- **Tempo and key:** about 112 BPM with a D major tonal centre. It's bright and forward-moving.
- **Spectrum:**
  - 54% of the energy sits at 300 Hz–3 kHz and 35% at 80–300 Hz.
  - Little sub (9%) and little top (3%).
  - The result is a warm, full midrange: plucked and percussive (about 45% percussive) over a sustained tonal bed.
- **Structure (from the spectrogram):**
  - Section change and sweep at about 18.5 s, entering the dollar-curve close-up.
  - Dips at about 40.5 s and 45 s.
  - Stop to silence at about 54 s, then a single final hit at 55 s on the logo (the loudest moment, −7 dB).
  - The music builds and releases in sections rather than looping flat.
- **Voiceover:**
  - Talks almost continuously over the music, with a mid pitch (median f0 about 190 Hz, likely a female or light voice).
  - Clear and evenly paced, sitting on top of a dense mix rather than ducking the music hard.
  - Only measured, not heard. Sanjay to confirm the exact voice character he wants matched.

## How it feeds our videos

- **Context close-ups:** for retention topics, use money and commerce textures (banknote engraving, receipts, card, coin) with one vector element telling the idea:
  - A churn curve with a ball
  - A coin chain for repeat orders
  - A tooltip on the one number that matters
- **Reel framing:** vertical 1080×1920, close-up framing kept, but with about 8–10% safe margin so captions and UI fit.
- **Music:** about 110–120 BPM, bright warm mids, sectioned with risers into each close-up, one stop before the end, and a final sting on the logo. Mixed loud and present (about −14 LUFS), with the voice riding on top.
