// Capture the numbered squares by following four-connected distance fields.
const tile = 65536;
let board;
let fields;
let points;

function distanceField(point) {
  const w = board.width;
  const origin = Math.floor(point.y / tile) * w + Math.floor(point.x / tile);
  const depth = new Int32Array(board.open.length).fill(-1);
  const queue = new Int32Array(depth.length);
  let read = 0;
  let write = 1;
  depth[origin] = 0;
  queue[0] = origin;
  while (read < write) {
    const cell = queue[read++];
    for (const next of adjacent(cell)) {
      if (board.open[next] && depth[next] < 0) {
        depth[next] = depth[cell] + 1;
        queue[write++] = next;
      }
    }
  }
  return depth;
}

function adjacent(cell) {
  const w = board.width;
  const result = [];
  if (cell % w > 0) result.push(cell - 1);
  if (cell % w < w - 1) result.push(cell + 1);
  if (cell >= w) result.push(cell - w);
  if (cell + w < board.open.length) result.push(cell + w);
  return result;
}

globalThis.controller = {
  draft() { return ["apc", "apc", "apc", "apc"]; },
  hello(h) {
    board = { width: h.map.width, open: h.map.terrain.map(t => h.rules.terrainSpeed[t] > 0) };
    points = h.objectives;
    fields = points.map(distanceField);
  },
  tick(o) {
    if (!o.canMove) return {units: []};
    const units = [];
    const assigned = new Array(points.length).fill(0);
    for (const u of o.units.filter(u => u.alive)) {
      const cell = Math.floor(u.y / tile) * board.width + Math.floor(u.x / tile);
      let best = -1;
      let highest = -Infinity;
      for (let i = 0; i < fields.length; i++) {
        const distance = fields[i][cell];
        if (distance < 0) continue;
        const score = points[i].weight / ((1 + assigned[i]) * (9 + distance));
        if (score > highest) {
          best = i;
          highest = score;
        }
      }
      if (best < 0) continue;
      assigned[best]++;
      const goal = points[best];
      if (Math.hypot(u.x - goal.x, u.y - goal.y) < goal.radius * 0.65) continue;
      const depth = fields[best];
      const next = adjacent(cell).find(n => depth[n] >= 0 && depth[n] < depth[cell]);
      const x = next === undefined ? goal.x : (next % board.width + 0.5) * tile;
      const y = next === undefined ? goal.y : (Math.floor(next / board.width) + 0.5) * tile;
      const wanted = Math.atan2(y - u.y, x - u.x) * 4096 / (2 * Math.PI);
      const turn = ((wanted - u.heading + 6144) % 4096) - 2048;
      units.push({id: u.id, steer: Math.round(Math.max(-1, Math.min(1, turn / 80)) * tile),
                  throttle: Math.abs(turn) < 340 ? tile : 0});
    }
    return {units};
  }
};
