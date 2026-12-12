// Renders the Ascend launcher icons, splash screens and notification icon
// straight into the Android project. Run: npm run icons
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RES = join(root, 'android/app/src/main/res');
const BG = '#04070F';

// The mark: a hexagon frame with a double chevron rising inside it (26 x 26 units).
const MARK = `
  <path d="M13 1.5l10 5.75v11.5L13 24.5 3 18.75V7.25z" stroke="#46D9FF" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M8.5 14.5L13 9.5l4.5 5M8.5 18.5L13 13.5l4.5 5" stroke="#CFF6FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;

// mark centred at (cx, cy), `size` px wide, with a soft cyan glow
function markSvg(cx, cy, size) {
  const s = size / 26;
  return `
  <g filter="url(#glow)" transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${s})" fill="none">${MARK}</g>
  <g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${s})" fill="none">${MARK}</g>`;
}
const defs = (blur) => `
  <defs>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#0E3A55" stop-opacity="0.9"/>
      <stop offset="0.55" stop-color="#081A2B" stop-opacity="0.6"/>
      <stop offset="1" stop-color="${BG}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${blur}"/>
    </filter>
  </defs>`;

// Full square icon (legacy launchers, Play Store): dark tile, halo, mark at ~62%
function fullIcon(n, round) {
  const clip = round ? `<clipPath id="c"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></clipPath>` : `<clipPath id="c"><rect width="${n}" height="${n}" rx="${n * 0.18}"/></clipPath>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}">
  ${defs(0.6)}<defs>${clip}</defs>
  <g clip-path="url(#c)">
    <rect width="${n}" height="${n}" fill="${BG}"/>
    <circle cx="${n / 2}" cy="${n / 2}" r="${n * 0.48}" fill="url(#halo)"/>
    ${markSvg(n / 2, n / 2, n * 0.6)}
  </g></svg>`;
}

// Adaptive icon foreground: 108dp canvas, keep the mark inside the 66dp safe zone
function foreground(n) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}">
  ${defs(0.6)}
  <circle cx="${n / 2}" cy="${n / 2}" r="${n * 0.3}" fill="url(#halo)"/>
  ${markSvg(n / 2, n / 2, n * 0.44)}
  </svg>`;
}

function splash(w, h) {
  const m = Math.min(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  ${defs(0.6)}
  <rect width="${w}" height="${h}" fill="${BG}"/>
  <circle cx="${w / 2}" cy="${h / 2}" r="${m * 0.42}" fill="url(#halo)"/>
  ${markSvg(w / 2, h / 2, m * 0.26)}
  </svg>`;
}

async function png(svg, file) {
  mkdirSync(dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(file);
}

const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(D)) {
  await png(fullIcon(48 * k, false), join(RES, `mipmap-${d}/ic_launcher.png`));
  await png(fullIcon(48 * k, true), join(RES, `mipmap-${d}/ic_launcher_round.png`));
  await png(foreground(108 * k), join(RES, `mipmap-${d}/ic_launcher_foreground.png`));
  const P = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] }[d];
  await png(splash(P[0], P[1]), join(RES, `drawable-port-${d}/splash.png`));
  await png(splash(P[1], P[0]), join(RES, `drawable-land-${d}/splash.png`));
}
await png(splash(480, 320), join(RES, 'drawable/splash.png'));
await png(fullIcon(512, false), join(root, 'assets/icon-512.png'));

writeFileSync(join(RES, 'values/ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);

// Status-bar notification icon: must be white on transparent, so a vector drawable.
writeFileSync(join(RES, 'drawable/ic_stat_ascend.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp"
    android:viewportWidth="26" android:viewportHeight="26">
    <path android:pathData="M13,1.5l10,5.75v11.5L13,24.5 3,18.75V7.25z"
        android:strokeColor="#FFFFFFFF" android:strokeWidth="2" android:strokeLineJoin="round"/>
    <path android:pathData="M8.5,14.5L13,9.5l4.5,5M8.5,18.5L13,13.5l4.5,5"
        android:strokeColor="#FFFFFFFF" android:strokeWidth="2.2" android:strokeLineCap="round" android:strokeLineJoin="round"/>
</vector>
`);
console.log('icons, splash screens and notification icon written');
