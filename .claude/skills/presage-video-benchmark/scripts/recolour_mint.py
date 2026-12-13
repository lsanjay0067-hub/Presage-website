#!/usr/bin/env python3
"""Recolour the kit's 3D renders from kit green to the brand mint #BDF7B9 (Sanjay's rule, 13 Dec 2026).
usage: recolour_mint.py assets/kit/renders build/r     (writes the same file names into the output folder)"""
import sys, glob, os, numpy as np, cv2
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(src, '*.png')):
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED); hsv = cv2.cvtColor(im[..., :3].astype(np.float32) / 255, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    g = np.clip((s - 0.12) / 0.2, 0, 1) * ((h > 95) & (h < 175))          # how green the pixel is
    h2 = h + (121 - h) * g                                                # mint hue
    s2 = s * (1 - g) + np.clip(s * 0.50, 0, 0.34) * g                     # mint is pale
    v2 = v * (1 - g) + np.clip(v * 1.10 + 0.03, 0, 1) * g
    im[..., :3] = np.clip(cv2.cvtColor(np.dstack([h2, s2, v2]).astype(np.float32), cv2.COLOR_HSV2BGR) * 255, 0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(out, os.path.basename(f)), im)
print('recoloured', len(glob.glob(os.path.join(src, '*.png'))))
