#!/usr/bin/env python3
"""Presage asset benchmark. Runs after asset_plan.py and before any editing.

  python3 check_assets.py --map build/asset_map.json --renders build/renders \
      --sources build/video.html --out build/asset_report.md

Gates
  A  Map      every beat has an asset, the map was reviewed, nothing left to build
  B  Renders  every 3D PNG: transparent, big enough, not cropped, on palette, high contrast
  C  Sources  kit HTML/SVG/JS: Stack Sans only, no weight >= 600, colours neutral or green
Exit code 1 on any FAIL. Never loosen a threshold to pass; ask Sanjay.
"""
import argparse, colorsys, glob, json, os, re, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from asset_plan import KIT, TILE_ICONS, KIT_DIR  # noqa: E402

GREEN_HUE = (95, 172)      # degrees; brand mint #BDF7B8 is ~115, kit green #4FD98A is ~146
MIN_SIDE = 1000
MIN_SPREAD = 45       # calibrated on the approved v6 set (lowest approved: white envelope, 49)
ROWS = []


def row(gate, item, ok, detail):
    ROWS.append((gate, item, 'PASS' if ok else 'FAIL', detail))
    return ok


def check_map(path, renders):
    m = json.load(open(path))
    row('A Map', 'reviewed by Claude', m.get('reviewed') is True, 'set "reviewed": true after reading every beat')
    empty = [b['id'] for b in m['beats'] if not b.get('assets')]
    row('A Map', 'every beat has an asset', not empty, f'empty beats: {empty}' if empty else f"{len(m['beats'])} beats covered")
    flagged = [b['id'] for b in m['beats'] if b.get('needs_review')]
    row('A Map', 'no unresolved review flags', not flagged, f'beats still flagged: {flagged}' if flagged else 'none')
    heavy = [b['id'] for b in m['beats'] if len(b.get('assets', [])) > 4]
    row('A Map', 'at most 4 assets per beat', not heavy, f'too busy: {heavy}' if heavy else 'ok')
    unknown, tobuild, missing, files = [], [], [], set()
    for b in m['beats']:
        for x in b.get('assets', []):
            if x['kit'] not in KIT:
                unknown.append(f"{b['id']}:{x['kit']}")
            if x['kit'] == 'tile' and x['content'] not in TILE_ICONS and x.get('status') != 'ready':
                tobuild.append(f"tile:{x['content']}")
            elif x.get('status') == 'to_build':
                tobuild.append(f"{x['kit']}:{x['content']}")
            if x['kit'] == 'object3d' or x.get('file'):
                f = x.get('file') or x['content'] + '.png'
                p = next((q for q in (os.path.join(renders, f), os.path.join(KIT_DIR, 'renders', f)) if os.path.exists(q)), None)
                (files.add(p) if p else missing.append(f))
    row('A Map', 'only kit asset types', not unknown, ', '.join(unknown) or 'ok')
    row('A Map', 'nothing left to build', not tobuild, ', '.join(sorted(set(tobuild))) or 'ok')
    row('A Map', 'every 3D file exists', not missing, ', '.join(sorted(set(missing))) or f'{len(files)} files')
    return files


def check_png(p):
    name = os.path.basename(p)
    im = Image.open(p)
    if im.mode != 'RGBA':
        return row('B Render', name, False, f'mode {im.mode}, needs transparent RGBA')
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3] / 255
    h, w = al.shape
    bad = []
    if max(w, h) < MIN_SIDE:
        bad.append(f'{w}x{h} under {MIN_SIDE}px')
    c = 8
    if max(al[:c, :c].max(), al[:c, -c:].max(), al[-c:, :c].max(), al[-c:, -c:].max()) > 0.02:
        bad.append('corners not transparent')
    edge = np.concatenate([al[0], al[-1], al[:, 0], al[:, -1]])
    if (edge > 0.5).mean() > 0.005:
        bad.append('object cropped by the frame edge')
    cov = (al > 0.5).mean()
    if not 0.04 <= cov <= 0.80:
        bad.append(f'coverage {cov:.0%} outside 4-80%')
    op = al > 0.6
    if op.sum() < 500:
        return row('B Render', name, False, 'almost empty')
    px = rgb[op]
    mx, mn = px.max(1), px.min(1)
    sat = (mx - mn) / np.maximum(mx, 1)
    s = (sat > 0.22) & (mx > 60)
    hue_note = 'neutral'
    if s.mean() > 0.01:
        q = px[s][:: max(1, int(s.sum() / 40000))] / 255
        hs = np.array([colorsys.rgb_to_hsv(*t)[0] * 360 for t in q])
        on = ((hs >= GREEN_HUE[0]) & (hs <= GREEN_HUE[1])).mean()
        hue_note = f'{on:.0%} of colour in brand green'
        if on < 0.97:
            bad.append(f'off-palette colour ({hue_note})')
    luma = px @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    spread = np.percentile(luma, 98) - np.percentile(luma, 3)
    if spread < MIN_SPREAD:
        bad.append(f'flat: highlight to shadow spread {spread:.0f} under {MIN_SPREAD}')
    return row('B Render', name, not bad, '; '.join(bad) or f'{w}x{h}, cover {cov:.0%}, {hue_note}, contrast {spread:.0f}')


HEX = re.compile(r'#([0-9a-fA-F]{6})\b|0x([0-9a-fA-F]{6})\b')


def check_source(p):
    name = os.path.basename(p)
    s = open(p, encoding='utf-8', errors='ignore').read()
    fams = set(f.strip(' \'"') for f in re.findall(r'font-family[:=]\s*["\']?([^;"\'}<>]+)', s))
    badf = sorted(f for f in fams if f and not re.match(r'^(SS|Stack Sans)', f))
    row('C Source', f'{name}: Stack Sans only', not badf, ', '.join(badf) or 'ok')
    ws = [int(x) for x in re.findall(r'font-weight[:=]\s*["\']?(\d{3})\b(?!\s+\d)', s)]
    row('C Source', f'{name}: no weight 600+', not [x for x in ws if x >= 600], f'max weight used {max(ws) if ws else "n/a"}')
    off = set()
    for m in HEX.finditer(s):
        v = m.group(1) or m.group(2)
        r, g, b = (int(v[i:i + 2], 16) for i in (0, 2, 4))
        if max(r, g, b) - min(r, g, b) <= 30:
            continue
        hdeg = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[0] * 360
        if not GREEN_HUE[0] <= hdeg <= GREEN_HUE[1]:
            off.add('#' + v.lower())
    row('C Source', f'{name}: neutral or brand green only', not off, ', '.join(sorted(off)) or 'ok')
    shadow = re.findall(r'text-shadow\s*:\s*(?!none|0 0 0)[^;"]+', s)
    row('C Source', f'{name}: no text shadows', not shadow, f'{len(shadow)} text-shadow rules' if shadow else 'ok')


MANUAL = [
    'Each asset is recognisably one of the 14 approved panels (assets/kit/approved_board_v6.jpg), not a new style.',
    'The asset on each beat shows the exact thing the line says. Numbers on screen match the script.',
    'One thing stands out per frame; everything else is dim (panel 04 rule).',
    'Type is small and clean: tracking -3% or tighter, no shadows, gradient only grey to white.',
    'Glass tiles have the double glowing rim and a line icon. No filled or emoji-style icons.',
    '3D is matte clay or chrome only, with green under-light. No grained metal, no plastic colours.',
    'Green is used for the body colour, brand mint #BDF7B8 for highlights. No second accent.',
    'A contact sheet of every asset was looked at before editing started.',
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--map'); ap.add_argument('--renders', default=os.path.join(KIT_DIR, 'renders'))
    ap.add_argument('--all-renders', action='store_true', help='check every PNG in --renders, not only mapped ones')
    ap.add_argument('--sources', nargs='*', default=[]); ap.add_argument('--out', default='asset_report.md')
    a = ap.parse_args()
    files = set()
    if a.map:
        files = check_map(a.map, a.renders)
    if a.all_renders or not a.map:
        files |= set(glob.glob(os.path.join(a.renders, '*.png')))
    for f in sorted(files):
        check_png(f)
    for sfile in a.sources:
        check_source(sfile)
    fails = [r for r in ROWS if r[2] == 'FAIL']
    L = ['# Presage asset benchmark', '', f"**Verdict: {'REJECTED' if fails else 'AUTOMATIC GATES PASSED'}** "
         f"({len(ROWS) - len(fails)}/{len(ROWS)} passed)", '', '| Gate | Item | Result | Detail |', '|---|---|---|---|']
    L += [f'| {g} | {i} | {r} | {d} |' for g, i, r, d in ROWS]
    L += ['', '## Manual gates (tick each, one line on how it was checked)', ''] + [f'- [ ] {x}' for x in MANUAL]
    open(a.out, 'w').write('\n'.join(L) + '\n')
    for g, i, r, d in ROWS:
        if r == 'FAIL':
            print('FAIL', g, '|', i, '|', d)
    print(f"{len(ROWS) - len(fails)}/{len(ROWS)} passed -> {a.out}")
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
