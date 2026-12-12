# Reference 05: Vector icon morph (animation and sound sync)

`reference.mp4` (720×874, 30 fps, 0:23.5). The top half is the final render. The bottom half is the After Effects viewport breakdown.

**What to take:** the vector animation and the sound, specifically how the sound is synced to the animation. Nothing else.

`frames/sequence_5fps.jpg` shows every 0.2 s. `audio/full_sound.wav` is the full sound and `frames/waveform.png` its waveform.

## The loop (about 6.5 s, played three times)

All black shapes on a pale lilac-grey (`#E6E1EA` family).

| Time in loop | Animation | Sound |
|---|---|---|
| 0.0–0.4 | A black circle pops in, overshoots, and settles larger | One deep sub "plop" on the pop |
| 0.6–0.9 | The circle shrinks to a dot, shoots to the right, then drops to the lower left | Silence |
| 1.0–1.2 | The dot splits into three status icons (signal bars, wifi, battery), each popping in about 0.1 s apart | Three soft pops, exactly on each icon (0.98 / 1.14 / 1.23 s) |
| 1.2–2.4 | The battery drains: pill, then square, then a thin line | Quiet |
| 2.4–3.3 | The signal bars collapse into a row of dots. The line bends into an arc and starts to orbit the wifi | Four small ticks, one per dot (2.97 / 3.16 / 3.23 / 3.30 s) |
| 3.3–4.2 | The dots travel along the curve and settle under the wifi. The arc wraps into a ring | Three settle clicks (3.90 / 3.99 / 4.13 s) |
| 4.2–5.2 | Hold, with a slight breathing scale | Silence |
| 5.2–5.9 | The ring and wifi scale up past the frame (a zoom-through) into a giant wifi glyph | The loudest moment: a sub impact and swell (about −8 dB peak) |
| 6.0–6.4 | Blank frame | Silence, then the loop restarts |

## Sync rules worth copying

- **One sound per birth:** every new shape gets its own hit on the exact frame it appears. Staggered elements get staggered hits, never one sound for the group.
- **Morphs are mostly silent.** Sound marks events (appear, split, settle, impact), not continuous motion.
- **Silence is part of the design.** Between events the track drops to near silence (−66 to −96 dB). That's what makes each hit read.
- **Low and soft:** 57% of the energy is below 80 Hz and 34% is 80–300 Hz, with almost no highs. The hits are rounded sub plops and soft thocks, not clicky or bright UI blips.
- **One big moment per loop:** the zoom-through gets the only large sub impact. Everything else stays small.
- **Motion feel:** fast-in, soft overshoot on every pop. Shapes travel on curved paths, never straight lines. Strokes are thick and rounded, with round caps.
