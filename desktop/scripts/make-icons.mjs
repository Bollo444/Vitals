// Generates PNG + ICO app icons from src-tauri/icons/icon.svg using sharp.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = path.join(root, 'src-tauri', 'icons', 'icon.svg');
const outDir = path.join(root, 'src-tauri', 'icons');

const pngs = [
  ['32x32.png', 32],
  ['128x128.png', 128],
  ['128x128@2x.png', 256],
  ['icon.png', 512],
  ['Square30x30Logo.png', 30],
  ['Square44x44Logo.png', 44],
  ['Square71x71Logo.png', 71],
  ['Square89x89Logo.png', 89],
  ['Square107x107Logo.png', 107],
  ['Square142x142Logo.png', 142],
  ['Square150x150Logo.png', 150],
  ['Square284x284Logo.png', 284],
  ['Square310x310Logo.png', 310],
  ['StoreLogo.png', 50],
];

for (const [name, size] of pngs) {
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, name));
  console.log('wrote', name);
}

// Multi-size ICO: 16, 24, 32, 48, 64, 128, 256.
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const pngBuffers = [];
for (const s of icoSizes) {
  pngBuffers.push(await sharp(svg, { density: 384 }).resize(s, s).png().toBuffer());
}
const count = icoSizes.length;
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(count, 4);
const entries = [];
let offset = 6 + 16 * count;
const body = [];
for (let i = 0; i < count; i++) {
  const s = icoSizes[i];
  const e = Buffer.alloc(16);
  e.writeUInt8(s >= 256 ? 0 : s, 0);
  e.writeUInt8(s >= 256 ? 0 : s, 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngBuffers[i].length, 8);
  e.writeUInt32LE(offset, 12);
  entries.push(e);
  body.push(pngBuffers[i]);
  offset += pngBuffers[i].length;
}
const ico = Buffer.concat([header, ...entries, ...body]);
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);
console.log('wrote icon.ico', ico.length, 'bytes');
