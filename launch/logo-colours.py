#!/usr/bin/env python3
"""Samples the brand colours from the logo's pixels (assets/icons/neusicwave-logo-hd.png), so the page and the scene use the logo's own colours, not guesses.
Run: python3 launch/logo-colours.py   (needs ImageMagick 7: magick). Prints hex values for the neon ring, the waveform, the chrome and the vinyl blacks."""
import math, os, subprocess, colorsys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W = H = 1024
raw = subprocess.run(['magick', os.path.join(ROOT, 'assets/icons/neusicwave-logo-hd.png'), '-resize', f'{W}x{H}!', '-depth', '8', 'rgb:-'], capture_output=True, check=True).stdout
px = lambda x, y: tuple(raw[(y * W + x) * 3:(y * W + x) * 3 + 3])
hx = lambda c: '#%02x%02x%02x' % tuple(int(round(v)) for v in c)
sat = lambda c: colorsys.rgb_to_hsv(*[v / 255 for v in c])[1]
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def avg(cs): return tuple(sum(c[i] for c in cs) / len(cs) for i in range(3))
def best(cs, n=6):  # a neon line's colour: its core is near white, so take the brightest pixels that still carry colour (saturation over 0.35), averaged
    cs = sorted([c for c in cs if sat(c) > 0.35], key=max, reverse=True)[:n]; return avg(cs)
def lit(c):  # the same hue and saturation at full brightness: the colour the glow is, without the falloff
    k = 255 / max(c); return tuple(min(255, v * k) for v in c)
cx, cy = 512, 512
# the ring: walk out from the centre along each angle and keep the brightest saturated pixels between radius 420 and 480
def ring(deg):
    a = math.radians(deg); return best([px(int(cx + r * math.cos(a)), int(cy - r * math.sin(a))) for r in range(440, 470)])
# the waveform: the columns of bars between x 110 and 925, around y 680
def wave(x0, x1): return best([px(x, y) for x in range(x0, x1) for y in range(630, 730)], 12)
# chrome: the wordmark's letters (bright greys) and its underline bar
letters = [px(x, y) for x in range(100, 930, 2) for y in range(425, 570, 2) if sat(px(x, y)) < 0.12 and lum(px(x, y)) > 120]
letters.sort(key=lum)
bar = [px(x, y) for x in range(110, 920, 3) for y in range(592, 606)]
bar = [c for c in bar if lum(c) > 100]; bar.sort(key=lum)
# vinyl: the record between the wordmark and the ring, and the page around it
vinyl = [px(x, y) for x in range(250, 780, 4) for y in range(140, 400, 4)]; vinyl.sort(key=lum)
corner = [px(x, y) for x in range(0, 60) for y in range(0, 60)]
out = {
  'ring top-left (135°)': ring(135), 'ring top (90°)': ring(90), 'ring top-right (45°)': ring(45), 'ring right (0°)': ring(0), 'ring bottom (270°)': ring(270), 'ring left (180°)': ring(180),
  'wave left end': wave(110, 200), 'wave quarter': wave(300, 380), 'wave middle': wave(470, 560), 'wave three-quarter': wave(640, 720), 'wave right end': wave(840, 925),
  'chrome highlight (letters, 95th pct)': letters[int(len(letters) * .95)], 'chrome mid (letters, median)': letters[len(letters) // 2], 'chrome shadow (letters, 10th pct)': letters[int(len(letters) * .1)],
  'chrome bar highlight': bar[int(len(bar) * .95)], 'chrome bar shadow': bar[int(len(bar) * .1)],
  'vinyl black (median)': vinyl[len(vinyl) // 2], 'vinyl groove light (95th pct)': vinyl[int(len(vinyl) * .95)], 'vinyl deep (10th pct)': vinyl[int(len(vinyl) * .1)], 'background corner': avg(corner),
}
for k, v in out.items(): print(f'{hx(v)}  {k}' + (f'   full brightness {hx(lit(v))}' if k.startswith(('ring', 'wave')) else ''))
