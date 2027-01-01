// Walking on a map of square cells, and finding the way on it. No drawing in here.
// Several games share this file, so it is the same in all of them. A game never changes it: it hands `grid` what it wants
// different, and says itself what stands in a cell and where one can't go.
export function grid(own) {
  const g = {
    cell: 2, // how wide a cell is, in metres
    piece: 0.2, // a longer way than this is walked in pieces, so that nobody gets through a thin door
    // Straight neighbours before corners, so that sliding along a wall never catches on the join of two cells.
    around: [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ],

    // Moves body { x, z, r } by (dx, dz). After each piece, settle() puts it right where it is in something.
    walk(body, dx, dz, settle) {
      const parts = Math.max(1, Math.ceil(Math.hypot(dx, dz) / g.piece));
      for (let i = 0; i < parts; i++) {
        body.x += dx / parts;
        body.z += dz / parts;
        settle();
      }
    },

    // Asks about the cell a body is in and the eight round it: visit(cell, x, z, here), x and z being the cell's corner.
    near(w, body, visit) {
      const cx = Math.floor(body.x / g.cell);
      const cz = Math.floor(body.z / g.cell);
      for (const [a, b] of g.around) visit((cz + b) * w + cx + a, (cx + a) * g.cell, (cz + b) * g.cell, !a && !b);
    },

    // Keeps a body `reach` metres from a point. True if it was nearer.
    fromPoint(body, px, pz, reach) {
      const dx = body.x - px;
      const dz = body.z - pz;
      const d = Math.hypot(dx, dz);
      // Stryker disable EqualityOperator: exactly that far there is nothing to push
      if (d >= reach || d === 0) return false;
      // Stryker restore EqualityOperator
      body.x = px + (dx / d) * reach;
      body.z = pz + (dz / d) * reach;
      return true;
    },

    // Keeps it out of a box. True if it was in it.
    fromBox: (body, x0, z0, x1, z1) => g.fromPoint(body, Math.min(x1, Math.max(x0, body.x)), Math.min(z1, Math.max(z0, body.z)), body.r),

    // How many cells everyone has to walk to reach one cell, for the whole map at once: FAR where there is no way.
    // shut(next, from) says where one can't go. The map must have a border that is shut.
    far: 65535,
    flood(w, from, shut, out) {
      out.fill(g.far);
      out[from] = 0;
      const queue = [from];
      for (const c of queue)
        for (const step of [1, w, -1, -w]) {
          // Stryker disable ArithmeticOperator: the four steps are the same ones backwards
          const next = c + step;
          // Stryker restore ArithmeticOperator
          if (out[next] !== g.far || shut(next, c)) continue;
          out[next] = out[c] + 1;
          queue.push(next);
        }
      return out;
    },
    ...own,
  };
  return g;
}
