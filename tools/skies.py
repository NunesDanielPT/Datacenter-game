"""Builds assets/sky/*.jpg from CC0 Poly Haven skies: upper part only, sun turned to the centre and removed, stored as sqrt(x / 6)."""
import subprocess, sys, os
import numpy as np, cv2
os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
SRC = sys.argv[1] + '/h-pure-skies'; os.makedirs('assets/sky', exist_ok=True)
for k, n in dict(day='kloofendal_48d_partly_cloudy_puresky', gold='evening_road_01_puresky', dusk='belfast_sunset_puresky').items():
    f = f'{n}/{n}_2k.hdr'; subprocess.run(['git', '-C', SRC, 'checkout', '-q', 'HEAD', '--', f], check=True)
    a = cv2.imread(f'{SRC}/{f}', cv2.IMREAD_UNCHANGED)[..., :3].astype(np.float32); H, W = a.shape[:2]; L = a.mean(2); s = cv2.GaussianBlur(np.minimum(L, 200), (0, 0), 6); y, x = np.unravel_index(s[:H // 2].argmax(), s[:H // 2].shape)
    a = np.roll(a, W // 2 - x, 1); up = a[:int(H * .53)]; m = np.median(up[:H // 2].reshape(-1, 3).mean(1)); print(k, 'sun el %.0f' % (90 - y / H * 180), 'max', L.max(), 'median %.3f' % m, 'horizon', a[int(H * .49)].mean(0)[::-1])
    k2 = {'day': .5, 'gold': .34, 'dusk': .2}[k] / m; e = np.sqrt(np.clip(up * k2 / 6, 0, 1)); cv2.imwrite(f'assets/sky/{k}.jpg', (e * 255 + np.random.rand(*e.shape) - .0).clip(0, 255).astype('uint8'), [cv2.IMWRITE_JPEG_QUALITY, 93, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, 0x111111])
