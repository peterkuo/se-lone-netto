// Nordic fjord-blue & warm gold-accent geometric emblem for SE Net Salary & Tax Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (!lenSq) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.042;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Clean Nordic cross bar & stylized 'K' / % diagonal on fjord blue (#1e466e).
      const inCard = nx >= 0.14 && nx <= 0.86 && ny >= 0.18 && ny <= 0.82;
      const cornerCut =
        (nx < 0.22 && ny < 0.26 && Math.hypot(nx - 0.22, ny - 0.26) > 0.08) ||
        (nx > 0.78 && ny < 0.26 && Math.hypot(nx - 0.78, ny - 0.26) > 0.08) ||
        (nx < 0.22 && ny > 0.74 && Math.hypot(nx - 0.22, ny - 0.74) > 0.08) ||
        (nx > 0.78 && ny > 0.74 && Math.hypot(nx - 0.78, ny - 0.74) > 0.08);

      const dBar1 = distSegment(x + 0.5, y + 0.5, n * 0.29, n * 0.34, n * 0.29, n * 0.66);
      const dBar2 = distSegment(x + 0.5, y + 0.5, n * 0.29, n * 0.50, n * 0.48, n * 0.34);
      const dBar3 = distSegment(x + 0.5, y + 0.5, n * 0.35, n * 0.45, n * 0.50, n * 0.66);

      const dNet = distSegment(x + 0.5, y + 0.5, n * 0.58, n * 0.42, n * 0.73, n * 0.42);
      const dEq1 = distSegment(x + 0.5, y + 0.5, n * 0.58, n * 0.54, n * 0.73, n * 0.54);
      const dEq2 = distSegment(x + 0.5, y + 0.5, n * 0.58, n * 0.64, n * 0.73, n * 0.64);

      const isK = Math.min(dBar1, dBar2, dBar3) < stroke;
      const isGold = dNet < stroke * 0.92;
      const isLines = Math.min(dEq1, dEq2) < stroke * 0.72;

      let rgb = 0x1e466e; // Deep Swedish fjord blue background
      if (inCard && !cornerCut) {
        rgb = 0xf5f3ec; // Warm Nordic linen inner card
        if (isK) rgb = 0x1e466e;
        else if (isGold) rgb = 0xc9932c; // Swedish crown warm gold
        else if (isLines) rgb = 0x246454; // Sage net accent
      }
      data.writeUIntBE(rgb, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
