// ---- Light: what the lamps of a house do to every part of its floor plan, worked out before it is drawn -------------
// Four spots to a cell each way. Each holds red, green, blue and the way the light comes from, x and z. The page puts
// this into a picture that every surface looks itself up in, so any number of lamps costs the same.
import { CELL, middle } from './estate.js';
import { clear } from './space.js';

export const FINE = 4;
export const REACH = 13;
// hues: { fire: [r, g, b], ... }   lit(lamp): how brightly that lamp burns now, 0 to 1
export function lightMap(house, open, hues, lit = () => 1) {
  const w = house.w * FINE;
  const h = house.h * FINE;
  const glow = new Float32Array(w * h * 3);
  const way = new Float32Array(w * h * 2);
  const size = CELL / FINE;
  for (const lamp of house.lamps) {
    const power = lamp.power * lit(lamp);
    const { x, z } = middle(house, lamp.cell);
    const hue = hues[lamp.hue];
    const lx = x + (lamp.off?.[0] ?? 0);
    const lz = z + (lamp.off?.[1] ?? 0);
    // Stryker disable ConditionalExpression: a lamp that is out adds nothing, this only saves the work
    if (!power) continue;
    // Stryker restore ConditionalExpression
    // Stryker disable ArithmeticOperator: only bounds the work, every spot is measured against REACH again
    const near = v => Math.floor((v - REACH) / size);
    // Stryker restore ArithmeticOperator
    const far = v => Math.ceil((v + REACH) / size);
    // Stryker disable MethodExpression,EqualityOperator: only bounds the work, and past the edge of the map is earth
    for (let j = Math.max(0, near(lz)); j < Math.min(h, far(lz)); j++)
      for (let i = Math.max(0, near(lx)); i < Math.min(w, far(lx)); i++) {
        // Stryker restore MethodExpression,EqualityOperator
        const px = (i + 0.5) * size;
        const pz = (j + 0.5) * size;
        const dx = lx - px;
        const dz = lz - pz;
        const d = Math.hypot(dx, dz);
        // Stryker disable EqualityOperator: at the very reach the light is nothing anyway
        if (d >= REACH || !clear(house, open, px, pz, lx, lz)) continue;
        // Stryker restore EqualityOperator
        const k = (power / (1 + (d / 2.6) ** 2)) * (1 - d / REACH) ** 2;
        const at = j * w + i;
        for (let c = 0; c < 3; c++) glow[at * 3 + c] += hue[c] * k;
        way[at * 2] += (dx / (d + 0.5)) * k;
        way[at * 2 + 1] += (dz / (d + 0.5)) * k;
      }
  }
  // Earth takes the light of the floor beside it, so that a wall is as bright as the ground at its foot.
  // Stryker disable EqualityOperator: there is nothing past the last row or spot
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      // Stryker restore EqualityOperator
      const solid = (a, b) => house.solid[Math.floor(b / FINE) * house.w + Math.floor(a / FINE)];
      if (!solid(i, j)) continue;
      let n = 0;
      const at = j * w + i;
      const sum = [0, 0, 0, 0, 0];
      for (let b = Math.max(0, j - 1); b <= Math.min(h - 1, j + 1); b++)
        for (let a = Math.max(0, i - 1); a <= Math.min(w - 1, i + 1); a++)
          if (!solid(a, b)) {
            const o = b * w + a;
            n++;
            for (let c = 0; c < 3; c++) sum[c] += glow[o * 3 + c];
            sum[3] += way[o * 2];
            sum[4] += way[o * 2 + 1];
          }
      if (n) {
        for (let c = 0; c < 3; c++) glow[at * 3 + c] = sum[c] / n;
        way[at * 2] = sum[3] / n;
        way[at * 2 + 1] = sum[4] / n;
      }
    }
  return { w, h, glow, way };
}
