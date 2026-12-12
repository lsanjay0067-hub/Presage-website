# Reference 01: Founder agency film

`reference.mp4` (1280×720, 30 fps, 2:26). A founder talks to camera and the film cuts out to clean UI and code graphics, then back.
`frames/` holds 1 fps contact sheets, headshot stills, the pointer close-up sequence and a pixel frame.

## Sanjay's takeaways (in his words, tidied)

1. **Context transitions.** Animation lives on the cut. Text animation and graphic animation carry the story from one beat to the next.
2. **Headshot look.** Copy the colours closely: clean skin tone, a soft S curve, not too dark, controlled highlights and shadows, and the warm brick wall and green plants behind.
3. **Graphic cutaways.**
   - Sound is synced to every graphic move.
   - UI-like and code-like animation stays clean and minimal, with soft colours.
   - Close-ups on the context: on the pointer sequence only one point is shown, and it travels left to right, framed tight.
4. **Pixel animations and pixel layouts.**
5. **Audio.** The voice is clear and should be matched. The music is too slow and too low, so ours needs more energy.

## Measured from the frames

### Headshot grade (wide 1:05, medium 0:20, close 0:50)

| Measure | Wide | Close-up |
|---|---|---|
| Luma 0.5% / 5% (black point) | 6 / 11 | 4 / 8 |
| Luma median | 37 | 43 |
| Luma 95% / 99.5% | 162 / 226 (window) | 143 / 159 |
| Median saturation | 0.63 | 0.55 |

- **Curve:** blacks sit just above zero (4–6 of 255, never crushed to 0) and the mids are low (about 40). In the close-ups the highlights roll off softly near 160, with no hot spots. The result is a gentle S curve: dense, warm shadows and a soft shoulder.
- **Skin:** about RGB 152 / 122 / 100 (`#987A64`). It reads as warm, natural peach, neither orange nor pink, and it stays consistent across shots.
- **Shadows:** about RGB 38 / 20 / 13 (`#26140D`). Shadows are tinted warm brown, not teal.
- **Set palette (wide):**
  - Brick and wall: `#532A17` `#3F180A` `#2B150C` `#654933`
  - Window: `#AAA892`
  - Black t-shirt: `#161416`
  - Deep shadow: `#0E0B0A`
- **Set palette (close-up, background out of focus):** `#452A19` `#401B0C` `#A38C76` `#957762` `#613B27`
- **Plants:** dark desaturated green, used as an accent at the frame edges, never saturated.
- **Lens:** wide shots are deep and clean. Close-ups use a shallow depth of field with the background softly blurred, and the window and building light bloom gently.

### Graphic cutaways

- Dark backgrounds are a flat `#191919` (not pure black). White type is `#E2E2E2`, with the brightest whites around `#FEFEFE`. There are also white or off-white canvas scenes with a faint dot grid.
- One accent colour, a soft orange: about `#F2875A`.
- The type is a clean grotesk in light and regular weights, set small to medium. Single words or short phrases sit inside a rounded dark chip.

### Motion patterns to borrow

- **Pointer close-up (1:34–1:40):** a thin horizontal line with small diamonds and squares (grey, white and one orange). The camera follows a single point moving left to right, tightly framed. Nodes such as "Deploy", "PRs" and "Security" pass through as dark rounded chips with an in and an out port. It then cuts to a spiral of cards and avatars, with words appearing in outlined chips ("Challenges", "getting").
- **Testimonial cards** stack and slide. A key phrase is highlighted in orange inside the quote.
- **An arrow** leads into a line of text that builds word by word (0:25–0:30).
- **Cursor and text field:** "Build three variants…" types out, then a cursor clicks Build (0:31–0:33).
- **Pixel type and pixel transitions:**
  - "A Return to Code" is set in pixel type over a dithered columns texture.
  - "$107M" is a pixel number.
  - Pixel blocks scatter and assemble on cuts (1:11, 2:01, 2:04).
- **Typing with an orange caret** over a large ghosted line ("homepage update / nate marketing", 2:06).
- **Logo and wordmark builds** use a short reveal on dark (1:47, 2:22).
- **Cuts land on the sound.** Every graphic move has a matching soft UI sound.

### Audio

- The voice is clean and present (high-passed, lightly compressed). It sits at about the same RMS as the music-only stretches (about −25 to −27 dB). The music rises in the cutaways.
- Sanjay's note: the music is too slow and too low here. Ours should have more drive, dynamics and a climax (see the sound brief we write next).
