/**
 * Google Play store graphics, built from the brand sources in the repo root:
 *
 *   npx tsx scripts/build-store-assets.mts
 *
 * Output (mobile/store-assets/):
 *   - icon-512.png             512×512 32-bit PNG  (Play "App icon")
 *   - feature-graphic.png      1024×500 PNG, no alpha (Play "Feature graphic")
 */
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const out = resolve(root, "mobile/store-assets");
await mkdir(out, { recursive: true });

const BLACK = "#0A0A0A";
const RED = "#FF1A2D";

// ---- App icon: the round logo badge on black, full-bleed square ----
await sharp(resolve(root, "logo1.png"))
  .resize(512, 512, { fit: "cover" })
  .flatten({ background: BLACK })
  .ensureAlpha()
  .png({ compressionLevel: 9 })
  .toFile(resolve(out, "icon-512.png"));

// ---- Feature graphic: portrait on the left, wordmark + tagline on the right ----
const W = 1024;
const H = 500;
const photoW = 470;
const photo = await sharp(resolve(root, "ahmedlogo.png"))
  .resize(photoW, H, { fit: "cover", position: "top" })
  .toBuffer();

// Fade the portrait's right edge into the black panel.
const fade = Buffer.from(
  `<svg width="${photoW}" height="${H}" xmlns="http://www.w3.org/2000/svg">
     <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
       <stop offset="0.55" stop-color="${BLACK}" stop-opacity="0"/>
       <stop offset="1" stop-color="${BLACK}" stop-opacity="1"/>
     </linearGradient></defs>
     <rect width="100%" height="100%" fill="url(#g)"/>
   </svg>`,
);

const textX = 735; // centre of the right panel
const text = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
     <style>
       .en { font-family: 'Segoe UI', Arial, sans-serif; }
       .ar { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; }
     </style>
     <!-- Two separate words, not one <text> with a <tspan>: librsvg lays out
          coloured spans left-to-right, which printed the name as "عماد أحمد". -->
     <text x="${textX + 8}" y="165" text-anchor="start" class="ar" font-size="58" font-weight="700" fill="#FFFFFF">أحمد</text>
     <text x="${textX - 8}" y="165" text-anchor="end" class="ar" font-size="58" font-weight="700" fill="${RED}">عماد</text>
     <text x="${textX}" y="232" text-anchor="middle" class="en" font-size="44" font-weight="800" letter-spacing="2" fill="#FFFFFF">AHMED <tspan fill="${RED}">EMAD</tspan></text>
     <rect x="${textX - 60}" y="262" width="120" height="4" rx="2" fill="${RED}"/>
     <text x="${textX}" y="322" text-anchor="middle" class="ar" font-size="30" fill="#E5E5E5">تدريب شخصي · متابعة أونلاين</text>
     <text x="${textX}" y="368" text-anchor="middle" class="en" font-size="24" fill="#A3A3A3">Personal Training · Online Coaching</text>
   </svg>`,
);

await sharp({ create: { width: W, height: H, channels: 3, background: BLACK } })
  .composite([
    { input: photo, left: 0, top: 0 },
    { input: fade, left: 0, top: 0 },
    { input: text, left: 0, top: 0 },
  ])
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(resolve(out, "feature-graphic.png"));

for (const f of ["icon-512.png", "feature-graphic.png"]) {
  const file = resolve(out, f);
  const [m, s] = await Promise.all([sharp(file).metadata(), stat(file)]);
  console.log(`  ${f.padEnd(22)} ${m.width}×${m.height}  alpha=${m.hasAlpha}  ${(s.size / 1024).toFixed(0)} KB`);
}
