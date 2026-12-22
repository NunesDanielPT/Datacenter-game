"""Builds assets/tex/*.jpg from CC0 Poly Haven textures (one checkout per category in the folder given as argument).
Each layer becomes two 1024 px images: colour divided by its mean (so the game can tint it), and normal.xy + roughness."""
import subprocess, sys, os, glob
import numpy as np
from PIL import Image
SRC = sys.argv[1]; OUT = 'assets/tex'; os.makedirs(OUT, exist_ok=True); N = 1024
# name: (category, texture). The order and tile sizes live in src/gfx.js
L = dict(plaster=('concrete-2', 'painted_plaster_wall'), stucco=('concrete-3', 'plastered_wall_04'), brick=('brick-and-block-3', 'red_brick'), oldbrick=('brick-and-block-4', 'whitewashed_brick'), concrete=('concrete', 'concrete_wall_008'), cfloor=('concrete', 'concrete_floor_02'), oak=('wood-2', 'oak_veneer_01'), deck=('wood-3', 'weathered_planks'), floor=('wood-2', 'laminate_floor_03'), asphalt=('asphalt-and-bitumen', 'asphalt_04'), calcada=('stone-3', 'pavement_05'), slabs=('brick-and-block-2', 'concrete_pavement'), roof=('ceramic', 'clay_roof_tiles_02'), tiles=('ceramic', 'long_white_tiles'), grass=('ground-and-terrain-3', 'leafy_grass'), forest=('ground-and-terrain-2', 'forest_leaves_02'), rock=('stone-3', 'rock_face_03'), gravel=('ground-and-terrain-2', 'gravel_floor_02'), linen=('textiles-and-leather-2', 'rough_linen'), leather=('textiles-and-leather', 'brown_leather'), metal=('metal', 'blue_metal_plate'), shutter=('metal', 'painted_metal_shutter'), stone=('stone-3', 'rock_wall_08'), terrazzo=('ceramic', 'terrazzo_tiles'), sandstone=('stone-2', 'marble_01'), carpet=('textiles-and-leather', 'dirty_carpet'))
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055)
def img(p, mode='RGB'): return np.asarray(Image.open(p).convert(mode).resize((N, N), Image.LANCZOS), np.float32) / 255
for k, (cat, t) in L.items():
    d = f'{SRC}/tex-{cat}'; fs = [f'{t}/1k/{t}_{s}_1k.jpg' for s in ('diff', 'nor_gl', 'rough', 'ao')]
    have = subprocess.run(['git', '-C', d, 'ls-tree', '-r', '--name-only', 'HEAD', f'{t}/1k'], capture_output=True, text=True).stdout.split()
    if fs[0] not in have: fs[0] = next(f for f in sorted(have) if any(q in f for q in ('_diff', '_col', '_albedo')))
    subprocess.run(['git', '-C', d, 'checkout', '-q', 'HEAD', '--'] + [f for f in fs if f in have], check=True)
    c = lin(img(f'{d}/{fs[0]}')); ao = img(f'{d}/{fs[3]}', 'L')[..., None] if fs[3] in have else 1; c = c * (.55 + .45 * ao); m = c.mean((0, 1)); r = c / m
    Image.fromarray((srgb(np.clip(r * .25, 0, 1)) * 255 + .5).astype('uint8')).save(f'{OUT}/{k}_c.jpg', quality=84, subsampling=0)
    n = img(f'{d}/{fs[1]}'); q = img(f'{d}/{fs[2]}', 'L') if fs[2] in have else np.full((N, N), .7, np.float32); Image.fromarray((np.dstack([n[..., 0], n[..., 1], q]) * 255 + .5).astype('uint8')).save(f'{OUT}/{k}_n.jpg', quality=84, subsampling=0)
    print(k, 'mean', '#%02x%02x%02x' % tuple(int(v * 255) for v in srgb(m)), 'rough %.2f' % q.mean(), 'max %.1f' % r.max(), os.path.getsize(f'{OUT}/{k}_c.jpg') // 1024, os.path.getsize(f'{OUT}/{k}_n.jpg') // 1024)
