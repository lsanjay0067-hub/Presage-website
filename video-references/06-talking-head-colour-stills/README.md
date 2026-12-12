# Reference 06: Talking-head colour (notes only)

These notes were measured from three screenshots of a founder talking-head reel (desk wide, mic medium, dark close-up). The images themselves are not stored, at Sanjay's request.

**What to take:** the colour layout, the skin colour and the palette. Treat this as the default look for face-to-camera footage, where the face is always clearly visible.

## The core rule: the face is the brightest, warmest thing in frame

| Still | Face luma (median) | Whole-frame luma (median) |
|---|---|---|
| Desk wide | 112 | 52 |
| Mic medium | 115 | 59 |
| Dark close-up | 122 | 24 |

The face sits at about 110–125 / 255 in every shot. The background is 2–5× darker, so the face reads clearly without looking studio-lit.

## Tone curve: a soft S, not crushed

These are frame luma percentiles (2 / 5 / 15 / 25 / 50 / 75 / 85 / 95 / 98), with the phone UI excluded:

| Still | Luma at each percentile |
|---|---|
| Desk wide | 0 / 0 / 1 / 15 / 46 / 100 / 125 / 175 / 231 |
| Mic medium | 0 / 0 / 6 / 18 / 45 / 116 / 135 / 169 / 216 |
| Dark close-up | 0 / 0 / 4 / 17 / 24 / 42 / 80 / 139 / 170 |

How to read it:

- **Toe (shadows):** the darkest values only come from the black tee and mic. Everything else (hair, background shadows, shadow side of the face) sits in a soft, rolled-off toe at about 15–40, with detail kept. **Do not push blacks to zero.** Shape the toe so shadows are deep but still hold texture.
- **Low mids held down:** the median sits at about 45 (or 24 in the dark close-up). This gives the moody, rich base.
- **Upper mids lifted:** the 75–85% values jump to about 100–135, which is where the face lives. This is the steep middle of the S that gives skin its pop.
- **Shoulder (highlights):** a long, gentle roll-off. The 95th percentile is only about 140–175, and almost nothing reaches pure white (≤0.7% clipped). Lamps and windows glow softly, and skin never clips.
- **Tints:**
  - Shadows (8–40) are a warm neutral with a hint of plum-brown: `#1B161A` / `#1F1817`.
  - Highlights (180–245) are a soft warm pink-neutral: `#DACECA` / `#E1D0CF`.
  - Not teal and orange. Both ends stay warm-neutral.

**Curve to dial in (approximate, input → output in %):** 0 → 4, 10 → 7, 25 → 17, 50 → 44, 70 → 66, 85 → 80, 95 → 89, 100 → 94.
That lifts the toe slightly, keeps the mids low, gives a steep face band and rolls off the shoulder.

## Skin (consistent across all three)

| Part | Colour |
|---|---|
| Lit side (cheek, forehead) | `#C18F7E` to `#D09282` |
| Mid tone | `#996654` to `#AE6E5B` |
| Shadow side | `#5A372D` to `#5E3A35` |

- **Hue:** warm red-orange, about 15–20°. Healthy and slightly tanned, not orange and not pink.
- **Saturation:** about 0.42–0.46. Natural, with no beauty-filter smoothing. Texture and stubble stay visible.
- **Light:** soft key from one side (about one stop difference across the face) and a gentle shadow side that keeps shape.

## Palette and layout

- **Background, warm version (office):**
  - Amber and brick bokeh: `#8C6150`, `#705643`, `#89705D`
  - Warm greys: `#9E7E71`, `#C0B0A8`
  - Plants as dark accents
- **Background, cool version (close-up):** charcoal and neutral greys `#18161A`, `#1B181C`, `#201D20`, with a faint brown-grey `#534040` and a steel-grey light streak on one side.
- **Wardrobe:** a black tee that merges with the shadows, so the face and hands are the only bright skin areas.
- **Frame saturation:** low overall (median 0.15–0.31). Colour lives in the skin and the warm bokeh.
- **Depth:** a shallow depth of field. The background is readable but soft.

## Grade recipe (starting point)

1. Apply the soft S curve above, with a lifted toe and a rolled-off shoulder. Don't crush or clip anything.
2. Bring the face to about 110–125 luma, with a face mask if needed, so it's the brightest area.
3. Make skin similar to the swatches above, warm red-orange at about 0.45 saturation. Close is fine; it doesn't need an exact match.
4. Tint shadows warm-plum neutral and highlights warm pink-neutral.
5. Keep background saturation low, warm (amber) or neutral (charcoal) per scene.
6. No teal-and-orange push and no heavy vignette.

## Text on screen (seen in the stills)

- **Captions:** a single word in clean white sans, centred over the chest, with a soft shadow ("intentionally", "Facebook ads").
- **Stats:** a big bold number with a small line under it ("$700M / generated on meta"), plus a hand-drawn arrow pointing at the subject.
- **Hook title:** white text on a rounded black box at the top ("Black Friday Ads You NEED To Launch").
