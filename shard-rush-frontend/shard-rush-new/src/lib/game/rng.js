/** Deterministic PRNG so a puzzle id always rebuilds the same puzzle. */
export function mulberry32(a) {
  let t = a >>> 0;
  return function rng() {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

export function pickWeighted(list, rng) {
  const total = list.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [value, w] of list) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return list[list.length - 1][0];
}

export function pickOne(arr, rng) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}
