# Presage video benchmark report

**File:** graza_email_v3.mp4  
**Mode:** headshot  
**Automatic gates:** FAIL (15/22)

| Area | Gate | Result | Measured |
|---|---|---|---|
| Format | Resolution | PASS | 1080x1920 (short side >= 1080) |
| Format | Frame rate | PASS | 30.00 fps (>= 30, 60 preferred for motion pieces) |
| Format | Duration | PASS | 66.7s (band 10-1800s) |
| Format | Has audio | PASS | audio stream present |
| Colour | Face brightness | **FAIL** | skin luma 145 (95-145, ref 110-125) |
| Colour | Even light, no face spotlight | PASS | face / frame median = 1.52 (0.9-2.2: face reads clearly but the room is not crushed around it) |
| Colour | Skin hue warm | PASS | skin hue 23 deg (6-28, ref 15-20) |
| Colour | Skin saturation natural | **FAIL** | skin sat 0.60 (0.28-0.58, ref ~0.45) |
| Colour | Soft S toe (not crushed) | **FAIL** | frame 25th pct luma 63 (8-45) |
| Colour | Low mids held | **FAIL** | frame median luma 96 (25-80) |
| Colour | Rolled-off shoulder | **FAIL** | 95th pct 220 (<= 215), clipped 0.32% (<= 1%) |
| Edit | Shot length rhythm | **FAIL** | median shot/beat 0.75s (band 0.8-8.0s), 19 cuts or beats |
| Edit | No dead holds | PASS | longest near-static stretch 1.5s (<= 4s, end card excepted) |
| Sound | Integrated loudness | PASS | -14.0 LUFS (-14 +/- 1) |
| Sound | True peak | PASS | -1.7 dBTP (<= -1.0) |
| Sound | Dynamics (ups and downs) | PASS | LRA 3.0 LU (3-10) |
| Sound | Music never too low | PASS | quietest 10% of the mix -20.5 dBFS (>= -42) |
| Sound | No dead air | PASS | longest near-silence 0.0s (<= 1.5s deliberate pause) |
| Sound | Has a climax | **FAIL** | loudest 4s window +1.5 dB over median at 28% of runtime (>= +2.5 dB, after 45%) |
| Sync | Cuts land on sound | PASS | 100% of cuts/beats have a sound on them (>= 70%) |
| Sync | Sound-effect density | PASS | 5.99 sound events/s (>= 1.2) |
| Copy | Kill list and AI labels | PASS | clean |

## Manual gates (reviewer must tick every one)

- [ ] Font is Stack Sans Headline (Regular 400 / Light 300 / Thin 200) everywhere; no mono uppercase label style
- [ ] No AI-looking chrome: no "PRESAGE - RETENTION NOTES", no chapter counters, no x/y readouts, no filler labels
- [ ] Copy is 1-4 words per beat on screen; every number is real and sourced or starts with "Say"
- [ ] Every mid-explanation animation shows the exact idea being said (context match), framed close
- [ ] Objects connect and flow (one turns into the next, camera follows); no unrelated cuts
- [ ] Music has ups, downs, a pause and a climax; strings/violin layer where the brief calls for intensity; never random or dull
- [ ] Every object that appears has its own sound on its frame; big hits only on big moments
- [ ] Voice is clear, close and on top of the music; pace natural
- [ ] Watched start to finish with sound at phone volume: nothing confusing, nothing cheap

**Verdict:** REJECTED. Fix every FAIL above and re-run.
