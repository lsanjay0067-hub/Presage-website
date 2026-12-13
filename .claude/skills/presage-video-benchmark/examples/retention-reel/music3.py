# Soft, low score for the v2 edit (original composition, rendered with FluidR3 GM).
# Warm electric piano + pad + legato strings, no drums. Gentle swell under -$9K .. still -$5K,
# a low point in the close, a near-stop before the CTA, and a quiet resolve on "DM us".
import pretty_midi as pm, numpy as np, subprocess
B = '/tmp/claude-0/s/095838982790/scratchpad/ed/new/v/'
BPM = 84; BEAT = 60 / BPM; BAR = 4 * BEAT; K = 1.3 / 1.2; W = (lambda t: (t if t < 32.0 else (t - 0.141026 if t < 56.46 else t - 0.269231)) * K); PG = (lambda x: x if x < 32.0 else (x + 0.141026 if x < 56.318974 else x + 0.269231)); END = W(66.62)
rng = np.random.default_rng(3)
mid = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name=''):
    i = pm.Instrument(program=prog, name=name); mid.instruments.append(i); return i
keys = inst(4, 'rhodes'); pad = inst(89, 'pad'); strings = inst(48, 'strings'); cello = inst(42, 'cello')
bass = inst(32, 'bass'); violin = inst(40, 'violin'); cel = inst(8, 'celesta')
def n(i, pitch, s, d, v, jit=True):
    if jit: s += rng.normal(0, .008); v += rng.normal(0, 3)
    s = max(0, s)
    if s < END: i.notes.append(pm.Note(velocity=int(np.clip(v, 1, 127)), pitch=int(pitch), start=s, end=min(END, s + d)))
def cc(i, t, v): i.control_changes.append(pm.ControlChange(number=11, value=int(np.clip(v, 0, 127)), time=max(0, t)))
def ramp(i, t0, t1, v0, v1, step=.05):
    t0 = W(t0); t1 = W(t1)
    for t in np.arange(t0, t1, step): cc(i, t, v0 + (v1 - v0) * (t - t0) / (t1 - t0))
    cc(i, t1, v1)

CH = {  # bass, voicing
 'F':  (41, [53, 57, 60, 64]), 'Am': (45, [55, 57, 60, 64]), 'Dm': (38, [53, 57, 60, 62]),
 'Bb': (46, [53, 57, 58, 62]), 'C':  (48, [52, 55, 60, 62]), 'Gm': (43, [53, 55, 58, 62]),
}
MAIN = ['F', 'Am', 'Dm', 'Bb']; LOW = ['Dm', 'Bb', 'F', 'C']
def sec(t):
    t = PG(t / K)
    if t < 2.35: return 'intro'
    if t < 19.3: return 'A'
    if t < 50.2: return 'B'
    if t < 63.35: return 'D'
    if t < 63.81: return 'stop'
    return 'end'

nbars = int(END / BAR) + 1
for b in range(nbars):
    t0 = b * BAR; s = sec(t0 + .01)
    name = (LOW if s == 'low' else MAIN)[b % 4]
    if s in ('stop', 'end'): continue
    root, ch = CH[name]
    # warm pad bed (whole notes)
    pv = {'intro': 34, 'A': 40, 'B': 42, 'swell': 50, 'low': 36, 'D': 44}[s]
    for k in ch: n(pad, k, t0, BAR * 1.02, pv, jit=False)
    # electric piano: soft 8th-note arpeggio (sustained chords in the low point)
    if s == 'low':
        for k in ch: n(keys, k + 12, t0 + .02 * ch.index(k), BAR * .95, 40)
    else:
        pat = [ch[0], ch[2], ch[3] + 0, ch[1] + 12, ch[2] + 12, ch[3], ch[1], ch[2]]
        kv = {'intro': 40, 'A': 44, 'B': 47, 'swell': 50, 'D': 46}[s]
        for e in range(8):
            te = t0 + e * BEAT / 2
            if sec(te) != s and sec(te) in ('stop', 'end'): break
            n(keys, pat[e] + 12, te, BEAT * .9, kv - (6 if e % 2 else 0))
    # low strings / bass
    if s in ('A', 'B', 'swell', 'D'):
        n(cello, root, t0, BAR, {'A': 44, 'B': 48, 'swell': 62, 'D': 50}[s])
    if s in ('B', 'swell', 'D'):
        for q in range(4):
            tq = t0 + q * BEAT
            if sec(tq) in ('stop', 'end'): break
            n(bass, root - 12 if root > 40 else root, tq, BEAT * .8, {'B': 50, 'swell': 58, 'D': 52}[s] - (8 if q % 2 else 0))
    # strings: enter softly in B, carry the swell, warm in D
    if s in ('B', 'swell', 'D') and t0 > 19:
        for k in ch: n(strings, k, t0, BAR * 1.02, 70, jit=False)
    if s == 'swell':
        mel = {'F': 72, 'Am': 72, 'Dm': 74, 'Bb': 74}[name]
        n(violin, mel, t0, BAR * .98, 62); n(violin, mel - 3 if name in ('Am', 'Dm') else mel - 5, t0 + BAR * .5, BAR * .5, 56)

cc(strings, 0, 40)
ramp(strings, 19.3, 22.0, 40, 58)
ramp(strings, 50.2, 52.5, 56, 72)
ramp(strings, 62.3, 63.35, 72, 30)
cc(cello, 0, 85)
for t in (W(5.52), W(19.40), W(50.21)):
    for j, k in enumerate([77, 81, 84]): n(cel, k, t + j * .09, .9, 36)
T = W(63.81)
for k in CH['F'][1]: n(keys, k + 12, T, 2.8, 52, jit=False); n(pad, k, T, 2.8, 46, jit=False); n(strings, k, T, 2.8, 70, jit=False)
n(cello, 41, T, 2.8, 58, jit=False); n(bass, 29, T, 2.2, 56, jit=False)
cc(strings, T - .01, 66); ramp(strings, 65.3, 66.62, 66, 30)
for j, k in enumerate([72, 77, 81, 84, 89]): n(cel, k, T + .05 + j * .11, 1.6, 44 - j * 2, jit=False)
for j, k in enumerate([84, 89]): n(cel, k, W(64.93) + j * .12, 1.4, 34, jit=False)
# ---- movement (still soft, no drums): plucked motif, pizzicato off-beats and answers, a moving bass
kal = inst(108, 'kalimba'); pizz = inst(45, 'pizz'); fb = inst(33, 'fbass')
MOT = {'F': [69, 72, 77, 76, 72], 'Am': [69, 72, 76, 74, 72], 'Dm': [65, 69, 74, 72, 69], 'Bb': [65, 70, 74, 72, 70]}
RH = [0, .75, 1.5, 2.5, 3.25]
for b in range(nbars):
    t0 = b * BAR; s = sec(t0 + .01)
    if s in ('stop', 'end', 'intro'): continue
    name = MAIN[b % 4]; root, ch = CH[name]
    brk = 37.0 <= PG(t0 / K) < 38.7                       # one bar of air before the Meta line
    play = (s == 'D') or (s == 'A' and b % 4 in (0, 2)) or (s == 'B' and b % 4 != 3)
    if play and not brk:
        for q, (be, pt) in enumerate(zip(RH, MOT[name])):
            if s == 'A' and q > 2: break
            if sec(t0 + be * BEAT) in ('stop', 'end'): break
            n(kal, pt + 12 if (s == 'D' and b % 2) else pt, t0 + be * BEAT, BEAT * .9, 60 - (q % 2) * 8)
    if s in ('B', 'D') and not brk:
        if b % 4 == 3:
            for q, pt in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 24]):
                if sec(t0 + (2 + q * .5) * BEAT) in ('stop', 'end'): break
                n(pizz, pt, t0 + (2 + q * .5) * BEAT, BEAT * .4, 54 + q * 3)
        for q in (0.5, 1.5, 2.5, 3.5):
            if sec(t0 + q * BEAT) in ('stop', 'end'): break
            n(pizz, ch[(int(q * 2) + b) % 4] + 12, t0 + q * BEAT, BEAT * .35, 46)
        r0 = root - 12 if root > 40 else root
        for be, pt, v in ((0, r0, 62), (1.5, r0, 50), (2.5, r0 + 7, 52), (3.5, r0 + 12, 46)):
            if sec(t0 + be * BEAT) in ('stop', 'end'): break
            n(fb, pt, t0 + be * BEAT, BEAT * .7, v)
mid.write(B + 'music.mid')
subprocess.run(['fluidsynth', '-ni', '-F', B + 'music_raw.wav', '-r', '48000', '-g', '0.5',
                '/usr/share/sounds/sf2/FluidR3_GM.sf2', B + 'music.mid'], check=True, capture_output=True)
print('ok')
