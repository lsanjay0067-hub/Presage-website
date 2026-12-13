#!/usr/bin/env python3
"""Presage video benchmark checker.

Measures a finished video against the hard gates in SKILL.md (Part 9) and
prints a PASS / FAIL report. Manual gates (font, copy, context, taste) are
listed for the reviewer; the video is only approved when every automatic gate
passes AND every manual gate is ticked.

Usage:
  python3 check_video.py VIDEO.mp4 --mode reel|long|explainer|headshot \
      [--script script.txt] [--out report.md]

Needs: ffmpeg/ffprobe on PATH, numpy, pillow, scipy, librosa.
"""
import argparse, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image

MODES = {
    # w, h (or None = either orientation ok), min/max duration seconds, shot length band (s)
    'reel':      dict(size=(1080, 1920), dur=(15, 95),   shot=(0.6, 4.0)),
    'long':      dict(size=(1920, 1080), dur=(60, 1800), shot=(1.0, 8.0)),
    'explainer': dict(size=None,         dur=(15, 180),  shot=(0.6, 5.0)),
    'headshot':  dict(size=None,         dur=(10, 1800), shot=(0.8, 8.0)),
}

KILL_WORDS = ['elevate', 'unlock', 'seamless', 'journey', 'transform', 'game-changer', 'game changer',
              'leverage', 'supercharge', 'skyrocket', 'delve', 'actually']
KILL_PATTERNS = [(r'—|–', 'em/en dash'), (r';', 'semicolon'), (r'\.\.\.|…', 'ellipsis'),
                 (r"\bit'?s not [^.]{1,40}, it'?s\b", '"It\'s not X, it\'s Y"'), (r'#\w+', 'hashtag')]
AI_LABELS = [r'retention notes', r'\b0\d\s*/\s*0\d\b', r'shows up here', r'\bx:\s*\d+', r'\by:\s*\d+']


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = sh(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate',
            '-show_entries', 'format=duration', '-of', 'json', path])
    j = json.loads(r.stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    a = [s for s in j['streams'] if s['codec_type'] == 'audio']
    n, d = v['r_frame_rate'].split('/')
    return dict(w=v['width'], h=v['height'], fps=float(n) / float(d), dur=float(j['format']['duration']), audio=bool(a))


def loudness(path):
    r = sh(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    txt = r.stderr
    def grab(key):
        m = re.findall(key + r':\s+(-?[\d.]+)', txt)
        return float(m[-1]) if m else None
    return dict(I=grab('I'), LRA=grab('LRA'), TP=grab('Peak'))


def scene_cuts(path):
    r = sh(['ffmpeg', '-i', path, '-vf', "select='gt(scene,0.18)',showinfo", '-f', 'null', '-'])
    return [float(x) for x in re.findall(r'pts_time:([\d.]+)', r.stderr)]


def frames(path, step, tmp):
    sh(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps=1/{step},scale=540:-2', os.path.join(tmp, 'f_%04d.png')])
    fs = sorted(f for f in os.listdir(tmp) if f.startswith('f_'))
    return [(i * step, os.path.join(tmp, f)) for i, f in enumerate(fs)]


def frame_stats(p):
    im = Image.open(p).convert('RGB')
    a = np.asarray(im).astype(float)
    Y = .2126 * a[..., 0] + .7152 * a[..., 1] + .0722 * a[..., 2]
    hsv = np.asarray(im.convert('HSV')).astype(float)
    H, S, V = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    h, w = Y.shape
    # skin candidates in the central area (where a talking head sits)
    c = np.zeros_like(Y, bool); c[int(h * .1):int(h * .75), int(w * .2):int(w * .8)] = True
    skin = c & (H < 35) & (S > .18) & (S < .7) & (V > .25)
    skin_share = skin.sum() / c.sum()
    st = dict(p=np.percentile(Y, [1, 10, 25, 50, 75, 95, 99]).tolist(),
              clip_hi=float((Y >= 252).mean()), crush=float((Y <= 2).mean()),
              med=float(np.median(Y)), skin_share=float(skin_share))
    if skin_share > 0.03:
        sy = Y[skin]
        st.update(skin_luma=float(np.median(sy)), skin_hue=float(np.median(H[skin])),
                  skin_sat=float(np.median(S[skin])), face_vs_frame=float(np.median(sy) / max(np.median(Y), 1)))
    # accent hues in graphic frames: saturated + bright pixels, bucketed by 30 deg
    sat = (S > .45) & (V > .45)
    buckets = np.bincount((H[sat] // 30).astype(int), minlength=12) if sat.any() else np.zeros(12)
    st['accent_hues'] = int((buckets > max(150, 0.002 * Y.size)).sum())
    st['thumb'] = np.asarray(im.convert('L').resize((96, 96 * h // w))).astype(float)
    return st


def audio_checks(path, tmp):
    import librosa
    wav = os.path.join(tmp, 'a.wav')
    sh(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', '22050', wav])
    y, sr = librosa.load(wav, sr=None)
    if len(y) < sr:
        return {}
    hop = sr // 2
    rms = librosa.feature.rms(y=y, frame_length=hop, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-9)
    core = db[2:-2] if len(db) > 6 else db
    on = librosa.onset.onset_detect(y=y, sr=sr, units='time')
    # 4 s loudness windows to find the climax
    win = max(1, int(4 / 0.5))
    smooth = np.convolve(core, np.ones(win) / win, mode='valid') if len(core) > win else core
    peak_i = int(np.argmax(smooth)) if len(smooth) else 0
    return dict(onsets=on.tolist(), onset_rate=len(on) / (len(y) / sr),
                floor_db=float(np.percentile(core, 10)), median_db=float(np.median(core)),
                climax_rise=float(smooth.max() - np.median(smooth)) if len(smooth) else 0.0,
                climax_pos=float((peak_i + win / 2) * 0.5 / (len(y) / sr)),
                dead_air=float(longest_run(core < -45) * 0.5))


def longest_run(mask):
    best = cur = 0
    for m in mask:
        cur = cur + 1 if m else 0
        best = max(best, cur)
    return best


def text_checks(path):
    t = open(path, encoding='utf-8').read()
    low = t.lower()
    hits = [w for w in KILL_WORDS if re.search(r'\b' + re.escape(w) + r'\b', low)]
    hits += [name for pat, name in KILL_PATTERNS if re.search(pat, t, re.I)]
    hits += ['AI-style label: ' + pat for pat in AI_LABELS if re.search(pat, low)]
    return hits


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('--mode', default='reel', choices=MODES)
    ap.add_argument('--script', help='text file with every on-screen line and the voiceover script')
    ap.add_argument('--out')
    a = ap.parse_args()
    M = MODES[a.mode]
    gates = []  # (area, name, passed, detail)
    def gate(area, name, ok, detail):
        gates.append((area, name, bool(ok), detail))

    info = probe(a.video)
    if M['size']:
        gate('Format', 'Resolution', (info['w'], info['h']) == M['size'], f"{info['w']}x{info['h']} (need {M['size'][0]}x{M['size'][1]})")
    else:
        gate('Format', 'Resolution', min(info['w'], info['h']) >= 1080, f"{info['w']}x{info['h']} (short side >= 1080)")
    gate('Format', 'Frame rate', info['fps'] >= 29.9, f"{info['fps']:.2f} fps (>= 30, 60 preferred for motion pieces)")
    gate('Format', 'Duration', M['dur'][0] <= info['dur'] <= M['dur'][1], f"{info['dur']:.1f}s (band {M['dur'][0]}-{M['dur'][1]}s)")
    gate('Format', 'Has audio', info['audio'], 'audio stream present')

    with tempfile.TemporaryDirectory() as tmp:
        fr = frames(a.video, 0.5, tmp)
        stats = [(t, frame_stats(p)) for t, p in fr]
        aud = audio_checks(a.video, tmp) if info['audio'] else {}
    cuts = scene_cuts(a.video)
    L = loudness(a.video) if info['audio'] else {}

    # ---------- colour ----------
    foot = [s for _, s in stats if 'skin_luma' in s]
    graph = [s for _, s in stats if 'skin_luma' not in s and s['med'] < 60]
    if a.mode == 'headshot' or len(foot) > 0.3 * len(stats):
        sl = np.median([s['skin_luma'] for s in foot]); hue = np.median([s['skin_hue'] for s in foot])
        sat = np.median([s['skin_sat'] for s in foot]); fv = np.median([s['face_vs_frame'] for s in foot])
        p25 = np.median([s['p'][2] for s in foot]); p50 = np.median([s['p'][3] for s in foot]); p95 = np.median([s['p'][5] for s in foot])
        clip = np.median([s['clip_hi'] for s in foot])
        gate('Colour', 'Face brightness', 95 <= sl <= 145, f'skin luma {sl:.0f} (95-145, ref 110-125)')
        gate('Colour', 'Even light, no face spotlight', 0.9 <= fv <= 2.2, f'face / frame median = {fv:.2f} (0.9-2.2: face reads clearly but the room is not crushed around it)')
        gate('Colour', 'Skin hue warm', 6 <= hue <= 28, f'skin hue {hue:.0f} deg (6-28, ref 15-20)')
        gate('Colour', 'Skin saturation natural', 0.28 <= sat <= 0.58, f'skin sat {sat:.2f} (0.28-0.58, ref ~0.45)')
        gate('Colour', 'Soft S toe (not crushed)', 8 <= p25 <= 45, f'frame 25th pct luma {p25:.0f} (8-45)')
        gate('Colour', 'Low mids held', 25 <= p50 <= 80, f'frame median luma {p50:.0f} (25-80)')
        gate('Colour', 'Rolled-off shoulder', p95 <= 215 and clip <= 0.01, f'95th pct {p95:.0f} (<= 215), clipped {clip*100:.2f}% (<= 1%)')
    if graph:
        bg = np.median([s['p'][3] for s in graph]); acc = max(s['accent_hues'] for s in graph)
        gate('Colour', 'Graphic background fully dark', bg <= 14, f'graphic frame median luma {bg:.0f} (<= 14)')
        gate('Colour', 'One accent colour', acc <= 2, f'max saturated hue families in a frame: {acc} (<= 2, ideally 1)')

    # ---------- edit / motion ----------
    if len(cuts) < 3:  # motion pieces transition softly: use visual change events as beats
        cuts = [t1 for (t0, s0), (t1, s1) in zip(stats, stats[1:])
                if abs(s0['med'] - s1['med']) > 1.5 or abs(s0['p'][5] - s1['p'][5]) > 6]
    pts = [0.0] + cuts + [info['dur']]
    shots = np.diff(pts)
    med_shot = float(np.median(shots)) if len(shots) else info['dur']
    gate('Edit', 'Shot length rhythm', M['shot'][0] <= med_shot <= M['shot'][1], f'median shot/beat {med_shot:.2f}s (band {M["shot"][0]}-{M["shot"][1]}s), {len(cuts)} cuts or beats')
    still = 0; run = 0
    body = [x for x in stats if x[0] < info['dur'] - 3.5]  # end card may hold
    dif = [np.abs(s0['thumb'] - s1['thumb']).mean() for (_, s0), (_, s1) in zip(body, body[1:])]
    floor = max(0.35, 1.2 * float(np.percentile(dif, 10))) if dif else 0.35  # grain/noise floor
    for d in dif:
        same = d < floor
        run = run + 0.5 if same else 0; still = max(still, run)
    gate('Edit', 'No dead holds', still <= 4.0, f'longest near-static stretch {still:.1f}s (<= 4s, end card excepted)')

    # ---------- sound ----------
    if L:
        gate('Sound', 'Integrated loudness', L['I'] is not None and -15.0 <= L['I'] <= -13.0, f"{L['I']} LUFS (-14 +/- 1)")
        gate('Sound', 'True peak', L['TP'] is not None and L['TP'] <= -1.0, f"{L['TP']} dBTP (<= -1.0)")
        gate('Sound', 'Dynamics (ups and downs)', L['LRA'] is not None and 3.0 <= L['LRA'] <= 10.0, f"LRA {L['LRA']} LU (3-10)")
    if aud:
        gate('Sound', 'Music never too low', aud['floor_db'] >= -42, f"quietest 10% of the mix {aud['floor_db']:.1f} dBFS (>= -42)")
        gate('Sound', 'No dead air', aud['dead_air'] <= 1.5, f"longest near-silence {aud['dead_air']:.1f}s (<= 1.5s deliberate pause)")
        gate('Sound', 'Has a climax', aud['climax_rise'] >= 2.5 and aud['climax_pos'] >= 0.45, f"loudest 4s window +{aud['climax_rise']:.1f} dB over median at {aud['climax_pos']*100:.0f}% of runtime (>= +2.5 dB, after 45%)")
        on = np.array(aud['onsets'])
        if len(cuts) >= 3 and len(on):
            synced = np.mean([np.min(np.abs(on - c)) <= 0.26 for c in cuts])  # beats sampled at 0.5 s
            gate('Sync', 'Cuts land on sound', synced >= 0.7, f'{synced*100:.0f}% of cuts/beats have a sound on them (>= 70%)')
        gate('Sync', 'Sound-effect density', aud['onset_rate'] >= 1.2, f"{aud['onset_rate']:.2f} sound events/s (>= 1.2)")

    # ---------- copy ----------
    if a.script:
        hits = text_checks(a.script)
        gate('Copy', 'Kill list and AI labels', not hits, 'clean' if not hits else 'found: ' + ', '.join(sorted(set(hits))))

    manual = [
        'Font is Stack Sans Headline (Regular 400 / Light 300 / Thin 200) everywhere; no mono uppercase label style',
        'No AI-looking chrome: no "PRESAGE - RETENTION NOTES", no chapter counters, no x/y readouts, no filler labels',
        'Copy is 1-4 words per beat on screen; every number is real and sourced or starts with "Say"',
        'Every mid-explanation animation shows the exact idea being said (context match), framed close',
        'Objects connect and flow (one turns into the next, camera follows); no unrelated cuts',
        'Music has ups, downs, a pause and a climax; strings/violin layer where the brief calls for intensity; never random or dull',
        'Every object that appears has its own sound on its frame; big hits only on big moments',
        'Voice is clear, close and on top of the music; pace natural',
        'Watched start to finish with sound at phone volume: nothing confusing, nothing cheap',
    ]

    auto_ok = all(g[2] for g in gates)
    lines = [f'# Presage video benchmark report', '', f'**File:** {os.path.basename(a.video)}  ', f'**Mode:** {a.mode}  ',
             f'**Automatic gates:** {"PASS" if auto_ok else "FAIL"} ({sum(g[2] for g in gates)}/{len(gates)})', '',
             '| Area | Gate | Result | Measured |', '|---|---|---|---|']
    lines += [f'| {ar} | {n} | {"PASS" if ok else "**FAIL**"} | {d} |' for ar, n, ok, d in gates]
    lines += ['', '## Manual gates (reviewer must tick every one)', ''] + [f'- [ ] {m}' for m in manual]
    lines += ['', f'**Verdict:** {"Automatic gates pass. Approve only after every manual gate is ticked." if auto_ok else "REJECTED. Fix every FAIL above and re-run."}']
    rep = '\n'.join(lines)
    print(rep)
    if a.out:
        open(a.out, 'w').write(rep + '\n')
    sys.exit(0 if auto_ok else 1)


if __name__ == '__main__':
    main()
