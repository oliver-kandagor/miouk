// Redraws the Android launcher layers from the official Memotic logo
// (Downloads/Chocolate Brown Checkmark Badge.png, 1254 px, transparent):
// the adaptive foreground and its monochrome twin at five densities, plus the
// white notification icon. Deterministic: the badge is trimmed to its own
// bounds and centred at 62% of the 108 dp canvas, inside the 66 dp safe zone.
//
//   node scripts/ikon-res.mjs [path/to/logo.png]
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from './env.mjs';

const LOGO = process.argv[2] ?? '/Users/kanda/Downloads/Chocolate Brown Checkmark Badge.png';
const RES = join(ROOT, 'apps/mobile/android/app/src/main/res');
const SIZES = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
/** The badge's own soft edge is transparent: at 0.82 of the canvas the solid mark lands near 60%, inside Android's 66 dp safe zone. */
const SHARE = 0.82;

// One PNG's alpha bounds, printed as "left top right bottom" by Python's PIL below.
const trim = (file) =>
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
print(*im.split()[3].getbbox())
`, file], { encoding: 'utf8' }).trim();

for (const [density, px] of Object.entries(SIZES)) {
  const dir = join(RES, `drawable-${density}`);
  mkdirSync(dir, { recursive: true });
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
logo = Image.open(sys.argv[1]).convert('RGBA')
box = logo.split()[3].getbbox()
mark = logo.crop(box)
canvas = int(sys.argv[2]); share = float(sys.argv[3]); out = sys.argv[4]
side = round(canvas * share)
scale = min(side / mark.width, side / mark.height)
mark = mark.resize((max(1, round(mark.width * scale)), max(1, round(mark.height * scale))), Image.LANCZOS)

fg = Image.new('RGBA', (canvas, canvas), (0, 0, 0, 0))
fg.paste(mark, ((canvas - mark.width) // 2, (canvas - mark.height) // 2), mark)
fg.save(out + '/ic_launcher_foreground.png')

# Monochrome: the same silhouette in white, which Android tints.
white = Image.new('RGBA', mark.size, (255, 255, 255, 0))
white.putalpha(mark.split()[3])
mono = Image.new('RGBA', (canvas, canvas), (0, 0, 0, 0))
mono.paste(white, ((canvas - mark.width) // 2, (canvas - mark.height) // 2), white)
mono.save(out + '/ic_launcher_monochrome.png')
`, LOGO, String(px), String(SHARE), dir]);

  // The notification icon: 24 dp, white, so the system can tint it.
  const stat = Math.round(px / 4.5);
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
logo = Image.open(sys.argv[1]).convert('RGBA')
mark = logo.crop(logo.split()[3].getbbox())
px = int(sys.argv[2])
scale = min(px / mark.width, px / mark.height) * 0.92
mark = mark.resize((max(1, round(mark.width * scale)), max(1, round(mark.height * scale))), Image.LANCZOS)
white = Image.new('RGBA', mark.size, (255, 255, 255, 0))
white.putalpha(mark.split()[3])
out = Image.new('RGBA', (px, px), (0, 0, 0, 0))
out.paste(white, ((px - mark.width) // 2, (px - mark.height) // 2), white)
out.save(sys.argv[3])
`, LOGO, String(stat), join(dir, 'ic_stat_memotic.png')]);
  console.log(`${density}: foreground ${px}px, notification ${stat}px`);
}
console.log(`source: ${LOGO} (alpha bounds ${trim(LOGO)})`);
