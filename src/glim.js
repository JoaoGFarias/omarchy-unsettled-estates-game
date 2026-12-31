// ---- Light: what the lamps of a house do to every part of its floor plan, worked out before it is drawn -------------
// Four spots to a cell each way. Each holds red, green, blue and the way the light comes from, x and z. The page puts
// this into a picture that every surface looks itself up in, so any number of lamps costs the same.
import { CELL, middle } from './estate.js';
import { clear } from './space.js';

export const FINE = 4, REACH = 13;
// hues: { fire: [r, g, b], ... }   lit(lamp): how brightly that lamp burns now, 0 to 1
export function lightMap(house, open, hues, lit = () => 1) {
  const w = house.w * FINE, h = house.h * FINE, glow = new Float32Array(w * h * 3), way = new Float32Array(w * h * 2), size = CELL / FINE;
  for (const lamp of house.lamps) {
    const power = lamp.power * lit(lamp), { x, z } = middle(house, lamp.cell), hue = hues[lamp.hue], lx = x + (lamp.off?.[0] ?? 0), lz = z + (lamp.off?.[1] ?? 0); if (!power) continue;
    const near = v => Math.floor((v - REACH) / size), far = v => Math.ceil((v + REACH) / size);
    for (let j = Math.max(0, near(lz)); j < Math.min(h, far(lz)); j++) for (let i = Math.max(0, near(lx)); i < Math.min(w, far(lx)); i++) {
      const px = (i + 0.5) * size, pz = (j + 0.5) * size, dx = lx - px, dz = lz - pz, d = Math.hypot(dx, dz);
      if (d >= REACH || house.solid[Math.floor(j / FINE) * house.w + Math.floor(i / FINE)] || !clear(house, open, px, pz, lx, lz)) continue;
      const k = power / (1 + (d / 2.6) ** 2) * (1 - d / REACH) ** 2, at = j * w + i;
      for (let c = 0; c < 3; c++) glow[at * 3 + c] += hue[c] * k;
      way[at * 2] += dx / (d + 0.5) * k; way[at * 2 + 1] += dz / (d + 0.5) * k;
    }
  }
  // Earth takes the light of the floor beside it, so that a wall is as bright as the ground at its foot.
  const from = glow.slice(), fromWay = way.slice();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const solid = (a, b) => house.solid[Math.floor(b / FINE) * house.w + Math.floor(a / FINE)]; if (!solid(i, j)) continue;
    let n = 0; const at = j * w + i, sum = [0, 0, 0, 0, 0];
    for (let b = Math.max(0, j - 1); b <= Math.min(h - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(w - 1, i + 1); a++) if (!solid(a, b)) { const o = b * w + a; n++; for (let c = 0; c < 3; c++) sum[c] += from[o * 3 + c]; sum[3] += fromWay[o * 2]; sum[4] += fromWay[o * 2 + 1]; }
    if (n) { for (let c = 0; c < 3; c++) glow[at * 3 + c] = sum[c] / n; way[at * 2] = sum[3] / n; way[at * 2 + 1] = sum[4] / n; }
  }
  return { w, h, glow, way };
}
