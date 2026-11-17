#!/usr/bin/env python3
"""Prepare supplied brand wordmarks; do not generate or substitute other logos."""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = Path('/home/ubuntu/upload')
OUT = ROOT / 'assets/images/brand-logos'
SOURCE_ROOT = OUT / 'sources'
INPUTS = {
    'melbet': ('gold', 'EC2960E0-1EA5-446F-8DD6-B6658A073E7D.png'),
    'winwin': ('light_green', '42C5EEEA-AE25-42FD-B445-D4472B17D4AC.png'),
    'paripesa': ('royal_blue', 'D17D5516-590C-426B-971F-1863F79FBFF1.png'),
    'linebet': ('green', 'B1CE4A66-A3C1-4D8E-AE67-FC0C36BB4BDF.png'),
}
OUT.mkdir(parents=True, exist_ok=True)
for brand, (theme, filename) in INPUTS.items():
    source = SOURCE_ROOT / filename
    if not source.is_file():
        source = UPLOADS / filename
    original = Image.open(source).convert('RGBA')
    alpha = original.getchannel('A')
    bounds = alpha.point(lambda x: 255 if x > 128 else 0).getbbox()
    if not bounds:
        raise ValueError(f'No visible foreground: {filename}')
    bounds = (max(0, bounds[0] - 4), max(0, bounds[1] - 4),
              min(original.width, bounds[2] + 4), min(original.height, bounds[3] + 4))
    cropped = original.crop(bounds)
    light = np.array(cropped).copy()
    dark = light.copy()
    rgb = light[:, :, :3].astype('int16')
    visible = light[:, :, 3] > 0
    neutral = rgb.max(axis=2) - rgb.min(axis=2) < 30
    brightness = rgb.mean(axis=2)
    # Adapt foreground contrast only; retain letter shapes, alpha and brand accent.
    if brand == 'melbet':
        mask = visible & neutral & (brightness > 145)
        light[mask, :3] = [28, 40, 54]
    elif brand in ('winwin', 'linebet'):
        mask = visible & neutral & (brightness < 110)
        dark[mask, :3] = [242, 246, 250]
    elif brand == 'paripesa':
        # The supplied deep-blue lettering needs a light version on dark headers.
        blue_letters = visible & (rgb[:, :, 2] > rgb[:, :, 0] + 20) & (brightness < 115)
        dark[blue_letters, :3] = [219, 235, 255]
    assert np.array_equal(light[:, :, 3], dark[:, :, 3])
    Image.fromarray(light, 'RGBA').save(OUT / f'{brand}-light.png')
    Image.fromarray(dark, 'RGBA').save(OUT / f'{brand}-dark.png')
    metadata = {
        'brand': brand, 'theme': theme, 'source': filename,
        'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
        'crop': bounds,
        'variants': {'light': f'{brand}-light.png', 'dark': f'{brand}-dark.png'},
        'note': 'Logotype fourni par l’utilisateur. Aucun caractère redessiné. Même contour alpha ; contrastes adaptés au fond sans changer la marque.',
    }
    (OUT / f'{brand}-source.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')
    print(f'{brand} → {theme}: {cropped.width}×{cropped.height}, variantes PNG RGBA prêtes', flush=True)
