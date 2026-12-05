/**
 * The shard library: 22 distinct polyominoes, every one between 2 and 6 cells.
 * Silhouettes are cut using these shapes only, so each puzzle is made of
 * library shards and is solvable by construction.
 *
 * "#" = a cell, "." = empty. Rotations are generated at build time below.
 */
const LIBRARY_ART = [
  ["line2", "line", ["##"]],
  ["line3", "line", ["###"]],
  ["line4", "line", ["####"]],
  ["line5", "line", ["#####"]],
  ["line6", "line", ["######"]],
  ["square4", "square", ["##", "##"]],
  ["rect6", "square", ["###", "###"]],
  ["corner3", "corner", ["#.", "##"]],
  ["corner4", "corner", ["#.", "#.", "##"]],
  ["corner5", "corner", ["#..", "#..", "###"]],
  ["corner6", "corner", ["#...", "#...", "#...", "###"]],
  ["tee4", "T", ["###", ".#."]],
  ["tee5", "T", ["###", ".#.", ".#."]],
  ["tee6", "T", ["####", ".##."]],
  ["zig4", "zigzag", [".##", "##."]],
  ["zig5", "zigzag", ["##.", ".##", "..#"]],
  ["cross5", "plus", ["..#", "###", "..#"]],
  ["cup5", "U", ["#.#", "###"]],
  ["hook5", "hook", ["##", "##", "#."]],
  ["stem5", "Y", [".#", "##", ".#", ".#"]],
  ["stair5", "stair", ["#...", "##..", ".##."]],
  ["hook6", "hook", ["##.", "###", "..#"]],
];

function parse(art) {
  const cells = [];
  art.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === "#") cells.push({ r, c });
  });
  return cells;
}

function normalize(cells) {
  const minR = Math.min(...cells.map((c) => c.r));
  const minC = Math.min(...cells.map((c) => c.c));
  return cells.map((c) => ({ r: c.r - minR, c: c.c - minC }));
}

function rotate(cells) {
  const maxR = Math.max(...cells.map((c) => c.r));
  return normalize(cells.map((c) => ({ r: c.c, c: maxR - c.r })));
}

function withRotations(cells) {
  const seen = new Set();
  const out = [];
  let cur = normalize(cells);
  for (let i = 0; i < 4; i++) {
    const key = cur
      .map((c) => `${c.r}:${c.c}`)
      .sort()
      .join("|");
    if (!seen.has(key)) {
      seen.add(key);
      out.push({
        cells: cur,
        w: Math.max(...cur.map((c) => c.c)) + 1,
        h: Math.max(...cur.map((c) => c.r)) + 1,
      });
    }
    cur = rotate(cur);
  }
  return out;
}

export const PIECE_LIBRARY = LIBRARY_ART.map(([id, kind, art]) => {
  const cells = normalize(parse(art));
  return {
    id,
    kind,
    size: cells.length,
    w: Math.max(...cells.map((c) => c.c)) + 1,
    h: Math.max(...cells.map((c) => c.r)) + 1,
    rotations: withRotations(cells),
  };
});

export const MAX_PIECE_CELLS = Math.max(...PIECE_LIBRARY.map((p) => p.size));

export const LIBRARY_KINDS = Array.from(new Set(PIECE_LIBRARY.map((p) => p.kind)));
