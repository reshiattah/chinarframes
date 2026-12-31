const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const input = path.join(__dirname, 'public/logo.svg');
const outDir = path.join(__dirname, 'public');

const sizes = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 64, name: 'favicon-64x64.png' },
  { size: 128, name: 'favicon-128x128.png' },
  { size: 256, name: 'favicon-256x256.png' },
  { size: 512, name: 'favicon-512x512.png' },
];

(async () => {
  // Create favicon.ico by combining all sizes
  const sizesForIco = sizes.map(s => ({ size: s.size, name: `${s.name.replace('.png', '')}.ico` }));
  const icoPath = path.join(outDir, 'favicon.ico');
  
  // Create a single image with all sizes
  const sizesData = sizes.map(s => ({ 
    size: s.size, 
    width: s.size, 
    height: s.size, 
    x: 0, 
    y: 0, 
    quality: 100,
    withoutBackground: false 
  }));
  
  await sharp(input)
    .resize(512, 512) // largest size
    .png()
    .toBuffer()
    .then(buffer => {
      return sharp(buffer)
        .composite(sizesData.map(s => ({
          top: s.y,
          left: s.x,
          width: s.width,
          height: s.height
        })))
        .toFormat('ico')
        .toFile(icoPath);
  ));
  
  console.log('Created favicon.ico with multiple sizes');
})().catch(e => { console.error(e); process.exit(1); });