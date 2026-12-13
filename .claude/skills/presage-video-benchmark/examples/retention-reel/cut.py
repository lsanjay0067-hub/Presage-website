"""Cut the best takes out of the full recording. Writes edl_voice.json (source times,
so the same cuts can be applied to the video) and voice_cut.wav."""
import json, sys, numpy as np, soundfile as sf
SRC = sys.argv[1] if len(sys.argv) > 1 else 'voice_dry.wav'
x, sr = sf.read(SRC)
H = int(sr * 0.005)
rms = np.sqrt(np.add.reduceat(x[:len(x) // H * H] ** 2, np.arange(0, len(x) // H * H, H)) / H)
db = 20 * np.log10(rms + 1e-7)
TH = -42.0
sp = db > TH
f = lambda t: int(round(t / 0.005))

def onset(a):                      # walk back from the first word to where speech really starts
    i = f(a + 0.04); lim = f(a - 0.35); q = 0
    while i > lim:
        q = q + 1 if not sp[i] else 0
        if q >= 8: break           # 40 ms of quiet
        i -= 1
    return (i + q) * 0.005 - 0.045

def offset(b, lim):                # walk forward from the last word to where speech ends
    i = f(b + 0.12); L = f(min(lim, b + 1.4)); q = 0
    while i < L:
        q = q + 1 if not sp[i] else 0
        if q >= 24: break          # 120 ms of quiet
        i += 1
    return min((i - q) * 0.005 + 0.11, lim - 0.02)

def dip(t, w=0.09):                # mid-sentence cut: quietest point near t
    a, b = f(t - w), f(t + w)
    return (a + int(np.argmin(db[a:b]))) * 0.005

# (label, first word time, last word time, next word time, start mode, end mode)
SEG = [
 ('hook',            0.00,  10.48, 12.99, 'on', 'off'),
 ('example + but',  12.99,  21.00, 21.23, 'on', 'dip'),
 ('quarter',        28.03,  30.35, 31.38, 'on', 'off'),
 ('counted twice',  31.62,  33.70, 34.26, 'dip', 'off'),
 ('every $100',     34.26,  45.14, 46.02, 'on', 'off'),
 ('new customers',  75.83,  76.47, 76.47, 'on', 'dip'),
 ('takes $54',      79.43,  82.79, 83.67, 'dip', 'off'),
 ('never comes back', 92.50, 94.26, 96.66, 'on', 'off'),
 ('meta takes $30 again', 100.82, 104.74, 105.46, 'on', 'off'),
 ('not growth + meta disappears', 108.73, 115.93, 117.61, 'on', 'off'),
 ('strong product', 130.20, 136.20, 136.60, 'on', 'off'),
 ('orders 2 3 4',   162.76, 165.16, 165.48, 'on', 'off'),
 ('ritual',         179.74, 187.58, 188.22, 'on', 'off'),
 ('check this',     215.77, 220.65, 221.37, 'on', 'off'),
 ('cta',            253.75, 260.95, 263.70, 'on', 'off'),
]
MAXGAP = 0.26                      # longest silence kept inside a take
edl = []
for lab, a, b, nx, sm, em in SEG:
    s = onset(a) if sm == 'on' else dip(a)
    e = offset(b, nx) if em == 'off' else dip(nx)
    s = max(0, s)
    # tighten long pauses inside the take
    i, j, parts, cur = f(s), f(e), [], s
    k = i
    while k < j:
        if not sp[k]:
            r = k
            while r < j and not sp[r]: r += 1
            if (r - k) * 0.005 > MAXGAP and k > i and r < j:
                parts.append((cur, k * 0.005 + MAXGAP * 0.45)); cur = r * 0.005 - MAXGAP * 0.45
            k = r
        else: k += 1
    parts.append((cur, e))
    for n, (p, q) in enumerate(parts):
        edl.append({'label': lab, 'src_in': round(p, 3), 'src_out': round(q, 3), 'join': 'tight' if (n == 0 and sm == 'dip') or n > 0 else 'beat'})
# assemble with short crossfades
X = int(sr * 0.012); out = np.zeros(0); t = 0.0
for n, c in enumerate(edl):
    seg = x[int(c['src_in'] * sr):int(c['src_out'] * sr)].copy()
    seg[:X] *= np.linspace(0, 1, X); seg[-X:] *= np.linspace(1, 0, X)
    c['out_in'] = round(len(out) / sr, 3)
    out = np.concatenate([out, seg]); c['out_out'] = round(len(out) / sr, 3)
sf.write('voice_cut.wav', out, sr, subtype='PCM_24')
json.dump(edl, open('edl_voice.json', 'w'), indent=1)
for c in edl: print(f"{c['out_in']:6.2f}-{c['out_out']:6.2f}  src {c['src_in']:7.2f}-{c['src_out']:7.2f}  {c['label']}")
print('total', round(len(out) / sr, 2), 's  cuts', len(edl))
