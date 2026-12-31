const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const input = path.join(__dirname, 'public/logo.svg');
const outDir = path.join(__dirname, 'public');

const sizes = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'android-chrome-192x192.png' },
  { size: 512, name: 'android-chrome-512x512.png' },
];

(async () => {
  for (const { size, name } of sizes) {
    await sharp(input)
      .resize(size, size, { fit: 'cover', background: { r: 184, g: 148, b: 30, alpha: 1 } })
      .png()
      .toFile(path.join(outDir, name));
    console.log('Created', name);
  }
  console.log('Done generating favicons');
})().catch(e => { console.error(e); process.exit(1); });
