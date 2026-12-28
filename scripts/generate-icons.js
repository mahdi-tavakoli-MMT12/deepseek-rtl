/**
 * Generates clean gradient rounded-square PNG icons with pure Node.js (zero dependencies).
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function drawRoundedIcon(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const r = size * 0.22;

  // Simple glyph mask for "RTL" directional bars (clean & readable at 16px..256px)
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter type None

    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;

      // Signed distance to rounded rectangle
      const cx = Math.abs(x - (size - 1) / 2) - (size / 2 - r);
      const cy = Math.abs(y - (size - 1) / 2) - (size / 2 - r);
      const dist = Math.hypot(Math.max(cx, 0), Math.max(cy, 0)) + Math.min(Math.max(cx, cy), 0) - r;

      if (dist > 0.5) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }

      const alpha = dist <= -0.5 ? 255 : Math.round((0.5 - dist) * 255);
      const t = (x + y) / (2 * size);

      // Indigo (#4f46e5) -> Sky Blue (#0ea5e9) gradient
      let red = Math.round(79 + (14 - 79) * t);
      let green = Math.round(70 + (165 - 70) * t);
      let blue = Math.round(229 + (233 - 229) * t);

      // Normalized coordinates [0..1]
      const nx = x / size;
      const ny = y / size;

      // Draw crisp right-aligned RTL paragraph lines + left arrow indicator
      const isLine1 = ny >= 0.25 && ny <= 0.34 && nx >= 0.24 && nx <= 0.78;
      const isLine2 = ny >= 0.44 && ny <= 0.53 && nx >= 0.36 && nx <= 0.78;
      const isLine3 = ny >= 0.63 && ny <= 0.72 && nx >= 0.48 && nx <= 0.78;

      // Small arrow pointing left at bottom-left
      const inArrowTip =
        nx >= 0.19 && nx <= 0.35 && Math.abs(ny - 0.675) <= (nx - 0.19) * 0.9;

      if (isLine1 || isLine2 || isLine3 || inArrowTip) {
        red = 255;
        green = 255;
        blue = 255;
      }

      raw[px] = red;
      raw[px + 1] = green;
      raw[px + 2] = blue;
      raw[px + 3] = alpha;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function saveIcon(targetPath, size) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, drawRoundedIcon(size));
}

saveIcon(path.join(ROOT, 'extension', 'icons', 'icon16.png'), 16);
saveIcon(path.join(ROOT, 'extension', 'icons', 'icon48.png'), 48);
saveIcon(path.join(ROOT, 'extension', 'icons', 'icon128.png'), 128);
saveIcon(path.join(ROOT, 'desktop', 'assets', 'icon.png'), 256);

console.log('✓ Generated extension icons (16/48/128) and desktop icon (256)');
