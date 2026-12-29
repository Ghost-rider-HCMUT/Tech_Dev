import zlib from 'node:zlib';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function sdRoundedBox(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - hx + r;
  const qy = Math.abs(py - cy) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h);
}

// Signed distance to an isometric diamond (representing an N-Layer slab)
function sdDiamond(px, py, cx, cy, rx, ry) {
  const ax = Math.abs(px - cx) / rx;
  const ay = Math.abs(py - cy) / ry;
  return (ax + ay - 1) * Math.min(rx, ry) * 0.72;
}

/**
 * Generate a crisp, anti-aliased RGBA PNG app icon for Laravel N-Layer Academy
 * in pure Node.js (zero dependencies).
 * Features 3 stacked isometric N-Layer slabs in Laravel Crimson, Coral & Cyan.
 * @param {number} size - Width & height in pixels (180, 192, 512)
 * @param {{ maskable?: boolean }} options
 * @returns {Buffer}
 */
export function generateAppIconPng(size, { maskable = false } = {}) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const aa = 1.6 / size;
  const artScale = maskable ? 0.70 : 0.90;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    const uy = ((y + 0.5) / size) * 2 - 1;

    for (let x = 0; x < size; x++) {
      const ux = ((x + 0.5) / size) * 2 - 1;
      const px = ux / artScale;
      const py = uy / artScale;

      // Deep midnight obsidian-navy gradient background
      const diag = clamp((ux + uy + 2) / 4, 0, 1);
      let r = lerp(12, 22, diag);
      let g = lerp(15, 20, diag);
      let b = lerp(28, 38, diag);

      // Warm Laravel crimson ambient glow
      const rad = Math.hypot(px, py + 0.06);
      const glow = Math.exp(-rad * rad * 2.3);
      r += glow * 115;
      g += glow * 26;
      b += glow * 44;

      let alpha = 255;
      if (!maskable) {
        const bgDist = sdRoundedBox(ux, uy, 0, 0, 0.96, 0.96, 0.40);
        const bgCov = 1 - smoothstep(-aa, aa, bgDist);
        if (bgCov <= 0.002) {
          const p = rowStart + 1 + x * 4;
          raw[p] = 0; raw[p + 1] = 0; raw[p + 2] = 0; raw[p + 3] = 0;
          continue;
        }
        const rimCov = 1 - smoothstep(0, aa * 2.4, Math.abs(bgDist + 0.024));
        r = lerp(r, 244, rimCov * 0.45);
        g = lerp(g, 63, rimCov * 0.45);
        b = lerp(b, 94, rimCov * 0.45);
        alpha = Math.round(bgCov * 255);
      }

      // Layer 3 (Bottom — Data Layer: Cyan/Emerald outline chevron)
      const b1 = sdSegment(px, py, -0.52, 0.24, 0.0, 0.54);
      const b2 = sdSegment(px, py, 0.0, 0.54, 0.52, 0.24);
      const bottomLine = Math.min(b1, b2) - 0.055;
      const bottomCov = 1 - smoothstep(-aa * 1.5, aa * 1.5, bottomLine);
      if (bottomCov > 0) {
        r = lerp(r, 56, bottomCov);
        g = lerp(g, 189, bottomCov);
        b = lerp(b, 248, bottomCov);
      }

      // Layer 2 (Middle — Business Logic Layer: Amber/Coral chevron)
      const m1 = sdSegment(px, py, -0.52, 0.02, 0.0, 0.32);
      const m2 = sdSegment(px, py, 0.0, 0.32, 0.52, 0.02);
      const midLine = Math.min(m1, m2) - 0.058;
      const midCov = 1 - smoothstep(-aa * 1.5, aa * 1.5, midLine);
      if (midCov > 0) {
        r = lerp(r, 251, midCov);
        g = lerp(g, 113, midCov);
        b = lerp(b, 133, midCov);
      }

      // Layer 1 (Top — Entry/Presentation Layer: Solid Laravel Crimson Isometric Diamond)
      const dTop = sdDiamond(px, py, 0.0, -0.22, 0.56, 0.31);
      const topFill = 1 - smoothstep(-aa * 1.4, aa * 1.4, dTop);
      if (topFill > 0) {
        const gt = clamp((px + 0.55) / 1.1, 0, 1);
        const tr = lerp(255, 225, gt);
        const tg = lerp(75, 29, gt);
        const tb = lerp(45, 72, gt);
        // Subtle inner highlight
        const innerDist = sdDiamond(px, py, 0.0, -0.22, 0.44, 0.24);
        const innerMask = 1 - smoothstep(-aa * 1.5, aa * 1.5, innerDist);
        const fr = lerp(tr, 255, innerMask * 0.14);
        const fg = lerp(tg, 130, innerMask * 0.14);
        const fb = lerp(tb, 120, innerMask * 0.14);
        r = lerp(r, fr, topFill);
        g = lerp(g, fg, topFill);
        b = lerp(b, fb, topFill);
      }

      // Crisp minimal geometric code-chevron "< >" / diamond core inside top prism (Tech Dev brand)
      const c1 = sdSegment(px, py, -0.05, -0.31, -0.17, -0.22);
      const c2 = sdSegment(px, py, -0.17, -0.22, -0.05, -0.13);
      const c3 = sdSegment(px, py, 0.05, -0.31, 0.17, -0.22);
      const c4 = sdSegment(px, py, 0.17, -0.22, 0.05, -0.13);
      const lDist = Math.min(c1, c2, c3, c4) - 0.032;
      const lCov = 1 - smoothstep(-aa * 1.5, aa * 1.5, lDist);
      if (lCov > 0) {
        r = lerp(r, 255, lCov);
        g = lerp(g, 255, lCov);
        b = lerp(b, 255, lCov);
      }

      const p = rowStart + 1 + x * 4;
      raw[p] = clamp(Math.round(r), 0, 255);
      raw[p + 1] = clamp(Math.round(g), 0, 255);
      raw[p + 2] = clamp(Math.round(b), 0, 255);
      raw[p + 3] = alpha;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
