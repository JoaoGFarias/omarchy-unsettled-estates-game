// ---- Chance: one seeded source, kept as a number inside the state, so a visit can be saved and played again --------
export function chance(g) {
  g.seed = (g.seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(g.seed ^ (g.seed >>> 15), g.seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
