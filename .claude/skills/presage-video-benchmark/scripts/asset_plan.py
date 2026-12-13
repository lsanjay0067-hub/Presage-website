#!/usr/bin/env python3
"""Presage asset map. Run this FIRST, before any sync, cut or animation work.

Reads the voiceover script, splits it into beats and proposes which kit asset
carries each beat. The output is a first draft: Claude must read every beat,
correct the picks, then set "reviewed": true in asset_map.json.

  python3 asset_plan.py script.txt --out build/
"""
import argparse, json, os, re, sys

KIT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'kit')

# The approved kit (v6 board). 2d = live vector built in the video HTML from
# kit_board.html. 3d = transparent PNG rendered by studio3d.html.
KIT = {
    'gradient_text':    ('2d', 'Panel 01. One line, grey to white gradient, small square after it'),
    'clean_text':       ('2d', 'Panel 11. One short white line, no shadow, tracking -3% or tighter'),
    'chrome_text':      ('3d', 'Panel 02. One word in chrome with soft white glow'),
    'perspective_text': ('2d', 'Panel 10. Two numbers lying on a grid, key one green, other blurred'),
    'number_column':    ('2d', 'Panel 07. Small white label + green arrow beside a column of dim numbers'),
    'layer_stack':      ('2d', 'Panel 03. Smoky isometric slabs, green glow on the layer that matters, pill labels'),
    'windows_symbol':   ('2d', 'Panel 04. Dim wireframe dashboards with one glowing green symbol'),
    'icon_flow':        ('2d', 'Panel 05. Glass tiles joined by gradient bars'),
    'tile':             ('2d', 'Panel 06. One glass tile with a glowing line icon'),
    'analytics_curve':  ('2d', 'Panel 08. Grey curve, green dots, glass panels, label box'),
    'emboss_vector':    ('2d', 'Panel 09. Dark embossed outline of an object'),
    'pill_label':       ('2d', 'Short spaced-caps label in a hairline pill'),
    'dot_matrix':       ('2d', 'Panel 13. A render turned into a dot grid'),
    'object3d':         ('3d', 'Panels 12 and 14. Matte clay object with green under-light'),
}
TILE_ICONS = {'user', 'mail', 'bag', 'loop', 'pill', 'chart', 'ad', 'dollar', 'n1', 'n2', 'n3', 'n4'}
OBJECTS_3D = {'coin', 'coin_pct', 'coin_dark', 'stack6', 'bottle', 'capsule', 'pills', 'envelope', 'card', 'slot'}

# (pattern, [(kit, content)], why)
RULES = [
    (r'\bcounted twice\b|\bdouble[- ]count', [('windows_symbol', 'Meta Ads + Email dashboards, green x2')], 'two systems claiming one order'),
    (r'\bdisappear|\bturned? off\b|\bstopp?ed\b', [('windows_symbol', 'dashboards with green no-entry')], 'something removed'),
    (r'\bemail', [('tile', 'mail'), ('object3d', 'envelope')], 'email'),
    (r'\bmeta\b|\bads?\b|\bpaid\b', [('tile', 'ad')], 'paid ads'),
    (r'\bcustomers?\b', [('tile', 'user')], 'customer'),
    (r'\bfirst orders?\b|\borders? (two|three|four|2|3|4)\b|\bsecond order\b', [('icon_flow', 'order 1 > 2 > 3 > 4')], 'order sequence'),
    (r'\bbuy|\borders?\b|\bcheckout\b', [('tile', 'bag')], 'purchase'),
    (r'\brevenue\b|\bmoney\b|\bprofit\b|\bspend', [('object3d', 'coin')], 'money'),
    (r'\bmargin\b|\bgrowth\b|\bLTV\b|\bcap\b', [('tile', 'chart')], 'performance'),
    (r'\bretention\b|\bcome[s]? back\b|\bcircle\b|\bagain\b|\brepeat', [('tile', 'loop'), ('analytics_curve', 'retention')], 'repeat behaviour'),
    (r'\bsupplement|\bproduct\b|\bbrand\b', [('object3d', 'bottle'), ('emboss_vector', 'bottle')], 'the product'),
    (r'\broutine\b|\bdaily\b|\bcapsule|\bpill', [('object3d', 'pills'), ('tile', 'pill')], 'habit'),
    (r'\bCOGS\b|\bshipping\b|\bpayroll\b|\bcosts?\b', [('pill_label', 'cost line')], 'cost line'),
    (r'\bDM\b|\bcomment\b|\bfollow\b', [('clean_text', 'CTA keyword'), ('pill_label', 'keyword')], 'call to action'),
    (r'\bcheck\b|\?$', [('clean_text', 'the question, verbatim')], 'question to the viewer'),
]
NUM = re.compile(r'\$\s?\d[\d,.]*\s?[KkMm]?|\d[\d.]*\s?%|\d+\s?to\s?\d+\s?%')


def beats(text):
    text = re.sub(r'\s+', ' ', text.strip())
    return [s.strip() for s in re.split(r'(?<=[.?!])\s+', text) if s.strip()]


def plan_beat(s):
    out, why = [], []
    nums = NUM.findall(s)
    if len(nums) >= 3:
        out += [('layer_stack', ' / '.join(nums)), ('number_column', ' / '.join(nums))]; why.append('3+ numbers: a split')
    elif len(nums) == 2:
        out.append(('perspective_text', ' vs '.join(nums))); why.append('2 numbers: a comparison')
    elif len(nums) == 1:
        out.append(('gradient_text', nums[0])); why.append('1 number: the headline figure')
    for pat, assets, w in RULES:
        if re.search(pat, s, re.I):
            out += assets; why.append(w)
    seen, uniq = set(), []
    for a in out:
        if a not in seen:
            seen.add(a); uniq.append(a)
    return uniq[:4], why          # 4 at most per beat: clean and minimal


def status(kit, content):
    if kit == 'tile':
        return 'ready' if content in TILE_ICONS else 'to_build'
    if kit == 'object3d':
        ok = content in OBJECTS_3D and os.path.exists(os.path.join(KIT_DIR, 'renders', content + '.png'))
        return 'ready' if ok else 'to_build'
    return 'ready'                # live 2d builders exist; content is set at build time


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script'); ap.add_argument('--out', default='.')
    a = ap.parse_args()
    bs = beats(open(a.script, encoding='utf-8').read())
    m = {'reviewed': False, 'kit_version': 'v6', 'beats': []}
    for i, s in enumerate(bs, 1):
        picks, why = plan_beat(s)
        fallback = not picks
        if fallback:
            picks = [('clean_text', 'key phrase of this line')]
        m['beats'].append({'id': i, 'text': s, 'why': why, 'needs_review': fallback,
                           'assets': [{'kit': k, 'content': c, 'type': KIT[k][0], 'status': status(k, c)} for k, c in picks]})
    os.makedirs(a.out, exist_ok=True)
    json.dump(m, open(os.path.join(a.out, 'asset_map.json'), 'w'), indent=1)

    need = {}
    for b in m['beats']:
        for x in b['assets']:
            key = (x['kit'], x['content'] if x['kit'] in ('tile', 'object3d') else '')
            need.setdefault(key, {'beats': [], 'status': x['status']})['beats'].append(b['id'])
    L = ['# Asset map (draft, needs review)', '', f'{len(bs)} beats. Kit v6.', '', '## What to make', '',
         '| Asset | Type | Status | Used in beats |', '|---|---|---|---|']
    for (k, c), v in sorted(need.items()):
        L.append(f"| {k}{': ' + c if c else ''} | {KIT[k][0]} | {v['status']} | {', '.join(map(str, v['beats']))} |")
    L += ['', '## Beat by beat', '', '| # | Line | Assets | Flag |', '|---|---|---|---|']
    for b in m['beats']:
        asx = '; '.join(f"{x['kit']} ({x['content']})" for x in b['assets'])
        L.append(f"| {b['id']} | {b['text']} | {asx} | {'REVIEW: no rule matched' if b['needs_review'] else ''} |")
    open(os.path.join(a.out, 'asset_map.md'), 'w').write('\n'.join(L) + '\n')
    tb = [k for k, v in need.items() if v['status'] == 'to_build']
    print(f"{len(bs)} beats, {len(need)} distinct assets, {len(tb)} to build, "
          f"{sum(b['needs_review'] for b in m['beats'])} beats flagged for review")
    print('wrote', os.path.join(a.out, 'asset_map.json'), 'and asset_map.md')


if __name__ == '__main__':
    sys.exit(main())
