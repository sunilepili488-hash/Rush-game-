import { mulberry32 } from "./rng";
import { PIECE_LIBRARY } from "./pieces";

export const GRID = 12;
export const CELLS = GRID * GRID;

export const idx = (r, c) => r * GRID + c;
export const rowOf = (i) => Math.floor(i / GRID);
export const colOf = (i) => i % GRID;

export function neighbors4(i) {
  const r = rowOf(i);
  const c = colOf(i);
  const out = [];
  if (r > 0) out.push(i - GRID);
  if (r < GRID - 1) out.push(i + GRID);
  if (c > 0) out.push(i - 1);
  if (c < GRID - 1) out.push(i + 1);
  return out;
}

export const PIECE_COLORS = [
  "#5B9CF6",
  "#F0609F",
  "#3FC9B4",
  "#F5A93B",
  "#9A7BF7",
  "#F2705A",
  "#4FC3E8",
  "#E86BC0",
  "#5FBF7A",
  "#B98BFF",
];

export const SHAPE_NAMES = [
  "Glasswing", "Prism Fang", "Crystal Bloom", "Shard Crest", "Frost Wing", "Opal Shell",
  "Neon Fang", "Quartz Bloom", "Glacier Fin", "Amber Claw", "Violet Drift", "Mica Bloom",
  "Glass Crown", "Prism Sail", "Shard Bloom", "Crystal Fang", "Ice Lantern", "Opal Wing",
  "Glass Anchor", "Neon Crest", "Quartz Wing", "Frost Crown", "Amber Wing", "Violet Fang",
  "Glass Comet", "Prism Tower", "Shard Vessel", "Crystal Gate", "Ice Bloom", "Opal Claw",
];

/* ---------------- silhouette library ----------------
   Pixel art built from identical square cells only.
   "#" = a cell, "." = empty. Every row is exactly GRID wide. */

const ART = [
  {
    name: "Dinosaur",
    art: [
      ".........##.",
      "........####",
      "........##..",
      "........##..",
      "..####..##..",
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
    ],
  },
  {
    name: "Dragon",
    art: [
      "##........##",
      "###......###",
      ".####..####.",
      ".##########.",
      "..########..",
      "...######...",
      "..########..",
      ".##.####.##.",
      "##..####..##",
      ".....##.....",
    ],
  },
  {
    name: "Eagle",
    art: [
      "##........##",
      "###......###",
      "####....####",
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
      ".....##.....",
    ],
  },
  {
    name: "Lion",
    art: [
      ".#......#...",
      ".##....##...",
      ".########...",
      ".##########.",
      ".##########.",
      ".########...",
      "..######....",
      "..#.##.#....",
    ],
  },
  {
    name: "Elephant",
    art: [
      "..########..",
      ".####..####.",
      ".##########.",
      ".##########.",
      ".##########.",
      "..########..",
      ".##......##.",
      ".##......##.",
    ],
  },
  {
    name: "Butterfly",
    art: [
      "..##....##..",
      ".####..####.",
      ".##########.",
      "############",
      "############",
      ".##########.",
      "..########..",
      "...######...",
      "..########..",
      ".##########.",
      ".####..####.",
      "..##....##..",
    ],
  },
  {
    name: "Turtle",
    art: [
      "....####....",
      "..########..",
      ".##########.",
      "############",
      ".##########.",
      "..########..",
      ".##..##..##.",
      ".##..##..##.",
    ],
  },
  {
    name: "Wolf",
    art: [
      "..#....#....",
      "..##..##....",
      "..######....",
      ".########...",
      ".##########.",
      ".##########.",
      "..########..",
      "...##..##...",
    ],
  },
  {
    name: "Fox",
    art: [
      "##........##",
      "###......###",
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
    ],
  },
  {
    name: "Peacock",
    art: [
      "##..####..##",
      ".##########.",
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
      ".....##.....",
      ".....##.....",
    ],
  },
  {
    name: "Rocket",
    art: [
      ".....##.....",
      "....####....",
      "....####....",
      "...######...",
      "...######...",
      "..########..",
      "..########..",
      "..########..",
      "...######...",
      "...######...",
      "....####....",
      ".....##.....",
    ],
  },
  {
    name: "Airplane",
    art: [
      "......##....",
      "......##....",
      "..##########",
      "###########.",
      "..##########",
      "......##....",
      "......##....",
      "....######..",
    ],
  },
  {
    name: "Ship",
    art: [
      ".....#......",
      "....##......",
      "...###......",
      "..####......",
      ".#####......",
      ".#######....",
      "###########.",
      "###########.",
    ],
  },
  {
    name: "Castle",
    art: [
      "#..##..##..#",
      "############",
      "############",
      "###.####.###",
      "###.####.###",
      "############",
      "############",
    ],
  },
  {
    name: "Crown",
    art: [
      "#....##....#",
      "##..####..##",
      "############",
      "############",
      "############",
      ".##########.",
      "..########..",
    ],
  },
  {
    name: "Sword",
    art: [
      ".....##.....",
      "....####....",
      "....####....",
      "....####....",
      "....####....",
      "....####....",
      "..########..",
      "....####....",
      ".....##.....",
      ".....##.....",
    ],
  },
  {
    name: "Shield",
    art: [
      ".##########.",
      "############",
      "############",
      "############",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
    ],
  },
  {
    name: "Robot",
    art: [
      "..#.....#...",
      "..#######...",
      "..#.....#...",
      ".##########.",
      ".#..##..#.#.",
      ".##########.",
      "..########..",
      "..#......#..",
    ],
  },
  {
    name: "Car",
    art: [
      "....####....",
      "...######...",
      "..########..",
      "############",
      "############",
      "##..####..##",
    ],
  },
  {
    name: "House",
    art: [
      ".....##.....",
      "....####....",
      "...######...",
      "..########..",
      ".##########.",
      "############",
      "####.##.####",
      "####.##.####",
    ],
  },
  {
    name: "Alien",
    art: [
      ".##......##.",
      ".###....###.",
      "..########..",
      ".##########.",
      ".##########.",
      ".#.##..##.#.",
      "..########..",
      "...##..##...",
    ],
  },
  {
    name: "Monster",
    art: [
      "#..##..##..#",
      "##.##..##.##",
      "############",
      ".##########.",
      "..########..",
      "..########..",
      "...######...",
      "....####....",
    ],
  },
  {
    name: "Diamond",
    art: [
      ".....##.....",
      "....####....",
      "...######...",
      "..########..",
      ".##########.",
      "############",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
      ".....##.....",
    ],
  },
  {
    name: "Ball",
    art: [
      "...######...",
      "..########..",
      ".##########.",
      "############",
      "############",
      ".##########.",
      "..########..",
      "...######...",
    ],
  },
  {
    name: "Gear",
    art: [
      "..#.####.#..",
      ".##.####.##.",
      "############",
      "##.######.##",
      "##.######.##",
      "############",
      ".##.####.##.",
      "..#.####.#..",
    ],
  },
  {
    name: "Fish",
    art: [
      ".....##.....",
      "...######...",
      "..########..",
      ".##########.",
      "..########..",
      "...######...",
      ".....##.....",
    ],
  },
  {
    name: "Key",
    art: [
      ".####.......",
      ".#####......",
      ".#####......",
      ".####.......",
      "..##........",
      "..##........",
      "..##........",
      "..##........",
      "..####......",
    ],
  },
  {
    name: "Star",
    art: [
      ".....##.....",
      ".....##.....",
      "....####....",
      ".##########.",
      "..########..",
      "...######...",
      "..###..###..",
      ".##......##.",
    ],
  },
  {
    name: "Gem",
    art: [
      ".....##.....",
      "....####....",
      "...######...",
      "..########..",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
      ".....##.....",
    ],
  },
  {
    name: "Ghost",
    art: [
      "...####.....",
      "..######....",
      ".########...",
      ".##########.",
      ".##########.",
      ".##########.",
      ".#.##.##.#..",
    ],
  },
  {
    name: "Lantern",
    art: [
      ".....##.....",
      "....####....",
      "...######...",
      "..########..",
      "..########..",
      "...######...",
      ".....##.....",
    ],
  },
  {
    name: "Mushroom",
    art: [
      "..######....",
      ".########...",
      "############",
      "..######....",
      "....##......",
      "....##......",
      "...####.....",
    ],
  },
  {
    name: "Boot",
    art: [
      "..###.......",
      "..###.......",
      "..###.......",
      "..###.......",
      "..####......",
      "..#####.....",
      "..######....",
      ".#######....",
      "########....",
    ],
  },
];

const SHAPES = ART.map(({ name, art }) => {
  const raw = [];
  art.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === "#") raw.push({ r, c });
  });
  const minR = Math.min(...raw.map((x) => x.r));
  const maxR = Math.max(...raw.map((x) => x.r));
  const minC = Math.min(...raw.map((x) => x.c));
  const maxC = Math.max(...raw.map((x) => x.c));
  const cells = raw.map(({ r, c }) => ({ r: r - minR, c: c - minC }));
  return { name, cells, rows: maxR - minR + 1, cols: maxC - minC + 1, area: cells.length };
});

/* ---------------- difficulty tiers ---------------- */

export const TIERS = [
  { id: "easy", min: 30, max: 40, target: 35 },
  { id: "medium", min: 40, max: 55, target: 48 },
  { id: "hard", min: 55, max: 70, target: 62 },
  { id: "expert", min: 65, max: 85, target: 75 },
  { id: "master", min: 75, max: 95, target: 86 },
];

export function tierForCells(n) {
  const v = Number(n) || 0;
  for (const t of TIERS) if (v <= t.max) return t;
  return TIERS[TIERS.length - 1];
}

export function targetCellsForLevel(level = 0) {
  const i = Math.max(0, Math.min(TIERS.length - 1, Math.floor(level) || 0));
  return TIERS[i].target;
}

/* ---------------- silhouette building ---------------- */

function isConnected(set) {
  if (set.size === 0) return false;
  const start = set.values().next().value;
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.pop();
    for (const n of neighbors4(cur)) {
      if (set.has(n) && !seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return seen.size === set.size;
}

function boundsOf(list) {
  let minR = GRID;
  let maxR = -1;
  let minC = GRID;
  let maxC = -1;
  for (const i of list) {
    const r = rowOf(i);
    const c = colOf(i);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }
  return { minR, minC, rows: maxR - minR + 1, cols: maxC - minC + 1 };
}

function placeCentered(shape) {
  const offR = Math.floor((GRID - shape.rows) / 2);
  const offC = Math.floor((GRID - shape.cols) / 2);
  return shape.cells.map(({ r, c }) => idx(r + offR, c + offC)).sort((a, b) => a - b);
}

function fitTo(list, target, rng) {
  const set = new Set(list);
  let guard = 0;
  while (set.size > target && guard++ < 500) {
    let victim = -1;
    let best = 99;
    for (const cell of set) {
      let nb = 0;
      for (const n of neighbors4(cell)) if (set.has(n)) nb++;
      if (nb < best || (nb === best && rng() < 0.35)) {
        best = nb;
        victim = cell;
      }
    }
    if (victim < 0) break;
    set.delete(victim);
    if (!isConnected(set)) set.add(victim);
  }
  guard = 0;
  while (set.size < target && guard++ < 500) {
    const frontier = [];
    for (const cell of set) {
      for (const n of neighbors4(cell)) if (!set.has(n)) frontier.push(n);
    }
    if (!frontier.length) break;
    set.add(frontier[Math.floor(rng() * frontier.length)]);
  }
  return [...set].sort((a, b) => a - b);
}

/* ---------------- piece cutting ---------------- */

/** Eight distinct shard colours: blue, pink, green, orange, purple, red, cyan, yellow. */
const PIECE_PALETTE = [
  { name: "blue", base: "#4E9CF0", light: "#A9D6FF", dark: "#2A63B8" },
  { name: "pink", base: "#F45FA8", light: "#FFB3D8", dark: "#B32B72" },
  { name: "green", base: "#3FC98A", light: "#A8F0CE", dark: "#1E8A5C" },
  { name: "orange", base: "#FF9A3C", light: "#FFD09B", dark: "#C96A12" },
  { name: "purple", base: "#9B6CF5", light: "#D3BBFF", dark: "#6633C4" },
  { name: "red", base: "#F25C5C", light: "#FFB0B0", dark: "#B32E2E" },
  { name: "cyan", base: "#35C6E8", light: "#A6ECFA", dark: "#127E9B" },
  { name: "yellow", base: "#FFD23F", light: "#FFED9E", dark: "#C79A0A" },
];

const LIB_ROTATIONS = PIECE_LIBRARY.flatMap((shape) =>
  shape.rotations.map((rot) => ({ cells: rot.cells, size: rot.cells.length }))
);

function shapeFits(rot, r0, c0, remaining) {
  for (const cell of rot.cells) {
    const rr = r0 + cell.r;
    const cc = c0 + cell.c;
    if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID) return false;
    if (!remaining.has(idx(rr, cc))) return false;
  }
  return true;
}

function growChunk(start, remaining, rng, limit) {
  const chunk = [start];
  const seen = new Set(chunk);
  while (chunk.length < limit) {
    const frontier = [];
    for (const cell of chunk) {
      for (const n of neighbors4(cell)) if (remaining.has(n) && !seen.has(n)) frontier.push(n);
    }
    if (!frontier.length) break;
    const next = frontier[Math.floor(rng() * frontier.length)];
    seen.add(next);
    chunk.push(next);
  }
  return chunk;
}

function connectedComponent(start, remaining) {
  const seen = new Set([start]);
  const queue = [start];
  const out = [];
  while (queue.length) {
    const cur = queue.pop();
    out.push(cur);
    for (const nb of neighbors4(cur)) {
      if (remaining.has(nb) && !seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return out;
}

/** True when removing this shard would strand a lone cell nobody can fill. */
function strandsCell(remaining, poly) {
  const left = new Set(remaining);
  poly.forEach((c) => left.delete(c));
  const seen = new Set();
  for (const cell of left) {
    if (seen.has(cell)) continue;
    const comp = connectedComponent(cell, left);
    if (comp.length === 1) return true;
    comp.forEach((c) => seen.add(c));
  }
  return false;
}

/**
 * Cuts a silhouette using shards from the piece library only: every shard is
 * connected, never overlaps another, never exceeds six cells, and together
 * they cover the silhouette exactly — so the puzzle is always solvable.
 */
function cutPieces(cells, rng) {
  const remaining = new Set(cells);
  const polys = [];
  let guard = 0;

  while (remaining.size > 0 && guard++ < 4000) {
    // start from the most constrained cell so the silhouette never strands a hole
    let start = null;
    let fewest = 99;
    for (const cell of remaining) {
      let n = 0;
      for (const nb of neighbors4(cell)) if (remaining.has(nb)) n++;
      if (n < fewest || (n === fewest && rng() < 0.25)) {
        fewest = n;
        start = cell;
      }
    }

    // a small remainder becomes one shard outright, so nothing is ever stranded
    const component = connectedComponent(start, remaining);
    if (component.length <= 6) {
      component.forEach((c) => remaining.delete(c));
      polys.push(component);
      continue;
    }

    const candidates = [];
    for (const rot of LIB_ROTATIONS) {
      if (rot.size > remaining.size) continue;
      for (const anchor of rot.cells) {
        const r0 = rowOf(start) - anchor.r;
        const c0 = colOf(start) - anchor.c;
        if (shapeFits(rot, r0, c0, remaining)) {
          candidates.push({ rot, r0, c0, score: rot.size + rng() * 2.6 });
        }
      }
    }

    if (!candidates.length) {
      const chunk = growChunk(start, remaining, rng, 6);
      chunk.forEach((c) => remaining.delete(c));
      polys.push(chunk);
      continue;
    }

    candidates.sort((a, b) => b.score - a.score);
    let chosen = null;
    for (const cand of candidates) {
      const poly = cand.rot.cells.map((c) => idx(cand.r0 + c.r, cand.c0 + c.c));
      if (!strandsCell(remaining, poly)) {
        chosen = poly;
        break;
      }
    }
    if (!chosen) {
      const cand = candidates[0];
      chosen = cand.rot.cells.map((c) => idx(cand.r0 + c.r, cand.c0 + c.c));
    }
    chosen.forEach((c) => remaining.delete(c));
    polys.push(chosen);
  }

  // any stray single cell joins a neighbouring shard that still has room
  for (const stray of polys.filter((p) => p.length === 1)) {
    const cell = stray[0];
    const host = polys.find(
      (p) => p !== stray && p.length < 6 && p.some((c) => neighbors4(c).includes(cell))
    );
    if (!host) continue;
    host.push(cell);
    polys.splice(polys.indexOf(stray), 1);
  }

  return polys.map((poly, index) => {
    const minR = Math.min(...poly.map(rowOf));
    const minC = Math.min(...poly.map(colOf));
    const norm = poly.map((i) => ({ r: rowOf(i) - minR, c: colOf(i) - minC }));
    const w = Math.max(...norm.map((n) => n.c)) + 1;
    const h = Math.max(...norm.map((n) => n.r)) + 1;
    return {
      id: `pc${index}`,
      cells: norm,
      size: norm.length,
      w,
      h,
      solution: { r: minR, c: minC },
      color: PIECE_PALETTE[index % PIECE_PALETTE.length],
    };
  });
}

/* ---------------- public API ---------------- */

export function generatePuzzle(seed, { cells = 34, level = 0 } = {}) {
  const rng = mulberry32(seed >>> 0);
  const requested = Math.max(24, Math.min(95, Math.round(Number(cells) || 34)));
  const tier = tierForCells(requested);

  const nearest = [...SHAPES].sort(
    (a, b) => Math.abs(a.area - requested) - Math.abs(b.area - requested) || a.name.localeCompare(b.name)
  );
  const pool = nearest.slice(0, 5);
  const shape = pool[Math.floor(rng() * pool.length) % pool.length];

  const placed = placeCentered(shape);
  const list = fitTo(placed, requested, rng);
  const pieces = cutPieces(list, rng);
  const box = boundsOf(list);

  return {
    id: `${(seed >>> 0).toString(36)}-${requested}-${level}`,
    seed: seed >>> 0,
    name: shape.name,
    tier: tier.id,
    level,
    cells: list,
    set: new Set(list),
    box,
    pieces,
  };
}

export function puzzleFromId(id) {
  const [s, c, l] = String(id).split("-");
  return generatePuzzle(parseInt(s, 36) || 1, { cells: Number(c) || 34, level: Number(l) || 0 });
}

export function cellsAt(piece, r, c) {
  return piece.cells.map((cell) => ({ r: r + cell.r, c: c + cell.c }));
}

export function canPlaceAt(piece, r, c, puzzle, occupied) {
  if (r < 0 || c < 0 || r + piece.h > GRID || c + piece.w > GRID) return false;
  for (const cell of piece.cells) {
    const i = idx(r + cell.r, c + cell.c);
    if (!puzzle.set.has(i) || occupied[i]) return false;
  }
  return true;
}

export function findPlacement(piece, puzzle, occupied, prefer) {
  if (prefer && canPlaceAt(piece, prefer.r, prefer.c, puzzle, occupied)) return prefer;
  for (let r = 0; r <= GRID - piece.h; r++) {
    for (let c = 0; c <= GRID - piece.w; c++) {
      if (canPlaceAt(piece, r, c, puzzle, occupied)) return { r, c };
    }
  }
  return null;
}

export function countFilled(occupied) {
  return Object.keys(occupied).length;
}
