# v2 mix: natural stereo voice on top, soft score very low, ~1 soft SFX per visual beat (frame-locked to video2.html).
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
B = '/tmp/claude-0/s/095838982790/scratchpad/ed/new/v/'; SR = 48000; K = 1.3 / 1.2; W = (lambda t: (t if t < 32.0 else (t - 0.141026 if t < 56.46 else t - 0.269231)) * K); DUR = W(66.62); N = int(DUR * SR)
rng = np.random.default_rng(11)
PGv = lambda x: np.where(x < 32.0, x, np.where(x < 56.318974, x + 0.141026, x + 0.269231))
T = lambda d: np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def env(n, a, d):
    t = np.arange(n) / SR; e = np.exp(-t / d); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def db(x): return 10 ** (x / 20)

# ---------- soft, natural sound design ----------
def air(d=.5, lo=300, hi=2600):            # soft whoosh: swept band noise, smooth bell envelope
    n = int(d * SR); nz = rng.standard_normal(n); out = np.zeros(n); seg = 960
    for i in range(0, n, seg):
        u = i / n; c = lo + (hi - lo) * np.sin(np.pi * u) ** 1.2
        out[i:i+seg] = bp(nz[i:i+seg], c * .55, c * 1.5)[:len(out[i:i+seg])]
    e = np.sin(np.pi * np.arange(n) / n) ** 2.2
    return lp(out, 5000) * e
def swish(): return air(.34, 600, 3400) * .8
def softpop():                              # rounded bloop, no chirpy synth top
    d = .14; n = int(d * SR); t = T(d); f = 380 + 260 * (1 - np.exp(-t / .02))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .035)
    return lp(x + bp(rng.standard_normal(n), 800, 3000) * env(n, .0005, .004) * .15, 3500)
def tick():                                 # soft woodblock
    d = .09; n = int(d * SR); t = T(d)
    x = np.sin(2 * np.pi * 1150 * t) * env(n, .0008, .018) + .4 * np.sin(2 * np.pi * 2480 * t) * env(n, .0008, .009)
    return lp(x + bp(rng.standard_normal(n), 1500, 5000) * env(n, .0003, .003) * .3, 6000)
def clink(f0=2350, hits=(0, .045, .11), g=(1, .55, .3)):   # coin clink, small bounce
    d = .7; n = int(d * SR); out = np.zeros(n)
    for o, gg in zip(hits, g):
        s = int(o * SR); m = n - s; t = np.arange(m) / SR
        x = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t / dk) for r, a, dk in
                ((1, .6, .22), (2.32, .45, .14), (3.86, .3, .08), (5.1, .2, .05)))
        x += bp(rng.standard_normal(m), 3000, 9000) * np.exp(-t / .003) * .25
        out[s:] += x * gg
    return lp(out, 9000) * .55
def ding(f=1760):                           # soft glass notification
    d = 1.2; n = int(d * SR); t = T(d)
    x = (np.sin(2 * np.pi * f * t) * .6 + np.sin(2 * np.pi * f * 1.5 * t) * .25 + np.sin(2 * np.pi * f * 2.76 * t) * .08) * env(n, .003, .32)
    return lp(x, 7000)
def thud():                                 # stamp: low body + paper slap
    d = .45; n = int(d * SR); t = T(d); f = 60 + 70 * np.exp(-t / .03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .09)
    return x + lp(rng.standard_normal(n), 2200) * env(n, .0005, .012) * .45
def paper(d=.55):                           # receipt printing / paper slide
    n = int(d * SR); nz = bp(rng.standard_normal(n), 900, 5500)
    am = np.abs(lp(rng.standard_normal(n), 35)); am /= am.max()
    e = np.sin(np.pi * np.arange(n) / n) ** 1.5
    return nz * (.35 + .65 * am) * e * .6
def lowdrop():                              # soft sub swell for -$9K
    d = 1.2; n = int(d * SR); t = T(d); f = 62 - 22 * (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .02, .45)
def sparkle():                              # logo
    d = 1.4; n = int(d * SR); x = np.zeros(n)
    for j, f in enumerate([2093, 2637, 3136, 4186]):
        s = int(j * .07 * SR); m = n - s; t = np.arange(m) / SR
        x[s:] += np.sin(2 * np.pi * f * t) * np.exp(-t / .35) * (.5 - j * .08)
    return lp(x, 8000)
GEN = dict(air=lambda: air(), airbig=lambda: air(.7, 220, 2200), swish=swish, pop=softpop, tick=tick, clink=clink,
           clinkhi=lambda: clink(2800, (0, .05), (1, .4)), ding=ding, dinghi=lambda: ding(2093), thud=thud, paper=paper,
           lowdrop=lowdrop, sparkle=sparkle)
LEV = dict(air=-30, airbig=-27, swish=-33, pop=-27, tick=-31, clink=-28, clinkhi=-30, ding=-31, dinghi=-32, thud=-24,
           paper=-31, lowdrop=-26, sparkle=-33)   # peak dBFS before master (voice speech peaks ~ -8)

# ---------- cue list: one sound per visual beat, frame-locked to video2.html ----------
J = json.load(open(B + 'ev.json'))
J['ev'] = [(W(t), k) for t, k in J['ev']]; J['scn'] = [(W(a), W(b)) for a, b in J['scn']]; J['face'] = [W(t) for t in J['face']]
MAP = dict(pop=('pop', 0), pop2=('pop', 2), click=('tick', -1), tick=('tick', -3), whoosh=('air', -2), rise=('swish', -3), thump=('thud', -5), chime=('dinghi', -4))
E = [(t, MAP[k][0], MAP[k][1]) for t, k in J['ev']]
MAP['whoosh'] = ('air', 0)
E = [(t, MAP[k][0], MAP[k][1]) for t, k in J['ev']]
wh = [t for t, k in J['ev'] if k == 'whoosh']
E += [(a - .04, 'air', -1) for a, b in J['scn'] if not any(abs(a - w) < .25 for w in wh)]      # soft whoosh on every cut into a visual
E += [(b - .02, 'swish', -3) for a, b in J['scn'] if not any(abs(b - a2) < .05 for a2, b2 in J['scn'])]   # and back to the face
E += [(t, 'tick', -3) for t in J['face'][1:]]                                                 # click on each face punch-in
E += [(W(64.93), 'pop', 1)]
E.sort()
# small room so the effects sit in the same space as the voice
irn = int(.38 * SR); ir = rng.standard_normal(irn) * np.exp(-np.arange(irn) / SR / .09); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
sfx = np.zeros((N, 2))
for t, k, g in E:
    x = GEN[k](); x = x / np.abs(x).max() * db(LEV[k] + g + 3)
    wet = fftconvolve(x, ir)[:len(x) + irn // 2] * .22
    y = np.zeros(len(wet)); y[:len(x)] += x; y += wet
    s = int(t * SR); m = min(len(y), N - s)
    pan = {'swish': .25, 'clink': -.1, 'clinkhi': .1}.get(k, 0)
    sfx[s:s+m, 0] += y[:m] * (1 - max(0, pan)); sfx[s:s+m, 1] += y[:m] * (1 + min(0, pan))
json.dump([dict(t=t, type=k) for t, k, g in E], open(B + 'sfx_events.json', 'w'))

# ---------- voice (stereo, natural) ----------
v, sr = sf.read(B + '../voice_12.wav', dtype='float64'); assert sr == SR
if v.ndim == 1: v = np.stack([v, v], 1)
voice = np.zeros((N, 2)); voice[:min(N, len(v))] = v[:N]
mono = voice.mean(1); act_r = np.sqrt(np.convolve(mono ** 2, np.ones(2400) / 2400, 'same'))
speech_rms = np.sqrt(np.mean(mono[act_r > act_r.max() * .1] ** 2))
voice *= db(-20) / speech_rms
vg = np.interp(PGv(np.arange(N) / SR / K), [0, 8.3, 8.8, 36.8, 37.2, 43.0, 43.6, 60.6, 60.9, 66.62], [1.5, 1.5, -1.2, -1.2, 1.5, 1.5, -1.2, -1.2, 1.5, 1.5])
voice *= db(vg)[:, None]   # emphasis riding: hook, counted twice, Meta-gone climax and the ending sit forward                                   # speech RMS ~ -20 dBFS

# ---------- music: soft, very low, gently ducked ----------
m, _ = sf.read(B + 'music_raw.wav', dtype='float64')
music = np.zeros((N, 2)); music[:min(N, len(m))] = m[:N]
music = np.stack([lp(music[:, 0], 9000), lp(music[:, 1], 9000)], 1)
mr = np.sqrt(np.mean(music[int(3 * SR):int(20 * SR)].mean(1) ** 2))
music *= db(-35) / mr                                           # bed ~17 dB under the speech
act = (np.sqrt(np.convolve(voice.mean(1) ** 2, np.ones(2400) / 2400, 'same')) > db(-38)).astype(float)
k = int(.3 * SR); act = np.convolve(act, np.ones(k) / k, 'same')
tt = np.arange(N) / SR
duckdepth = np.interp(PGv(tt / K), [0, 63.3, 63.4, 99], [.35, .35, 0, 0])
duck = 1 - duckdepth * np.clip(act, 0, 1)
shape = np.interp(PGv(tt / K), [0, 2.3, 2.5, 63.0, 63.35, 63.81, 65.0, 66.62], [1.15, 1.15, 1, 1, .3, 1.35, 1.5, 1.5])   # no swell: same level all the way, a stop before the CTA
music = music * (duck * shape)[:, None]

mix = voice + music + sfx
f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(B + 'mix_pre.wav', mix, SR, subtype='FLOAT')
sf.write(B + 'stem_voice.wav', voice, SR, subtype='FLOAT'); sf.write(B + 'stem_music.wav', music, SR, subtype='FLOAT'); sf.write(B + 'stem_sfx.wav', sfx, SR, subtype='FLOAT')
# two-pass loudnorm to -14 LUFS, TP -1.5
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', B + 'mix_pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
      f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', B + 'mix_pre.wav', '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le', B + 'mix.wav'], check=True)
print('events', len(E), 'per s', round(len(E) / DUR, 2), 'input I', js['input_i'])
