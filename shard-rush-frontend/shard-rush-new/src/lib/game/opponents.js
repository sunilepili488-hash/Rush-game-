const TIERS = [
  { max: 2, id: "beginner", name: "BEGINNER", color: "#3FBF8F", bulbs: 1 },
  { max: 5, id: "intermediate", name: "INTERMEDIATE", color: "#3E9BE8", bulbs: 2 },
  { max: 9, id: "advanced", name: "ADVANCED", color: "#8B6CF0", bulbs: 3 },
  { max: 15, id: "expert", name: "EXPERT", color: "#E8883B", bulbs: 4 },
  { max: 18, id: "master", name: "MASTER", color: "#E85D9B", bulbs: 5 },
  { max: 20, id: "grandmaster", name: "GRANDMASTER", color: "#C13BE8", bulbs: 6 },
];

export function tierFor(rank) {
  return TIERS.find((t) => rank <= t.max) || TIERS[TIERS.length - 1];
}

const RAW = [
  ["Mica", 45, 2600, "Slow", "Learns the board as she plays. Friendly, unhurried, easily distracted by a pretty shape.", 101],
  ["Jon", 50, 2400, "Slow", "Places by instinct and usually gets there. Cheerful, a little clumsy under pressure.", 102],
  ["Freddy", 56, 2200, "Steady", "Careful starter who warms up fast. Never rushes the first piece.", 103],
  ["Brock", 61, 2000, "Steady", "Big hands, bold placements. Goes for the big pieces first, every time.", 104],
  ["Axel", 65, 1850, "Steady", "Cool and methodical. Cleans the edges before touching the middle.", 105],
  ["Nico", 69, 1700, "Brisk", "Plays the corners like a chessboard. Quietly ruthless once he's ahead.", 106],
  ["Zara", 73, 1550, "Brisk", "Reads the silhouette before she touches a piece. Precise, focused, no wasted moves.", 107],
  ["Dexter", 76, 1420, "Brisk", "Fast hands, faster eyes. Loves a shape with awkward gaps.", 108],
  ["Leo", 79, 1320, "Fast", "Momentum player. Once a piece snaps in, the next three follow in seconds.", 109],
  ["Mia", 82, 1200, "Fast", "Solves from the outside in and never second-guesses herself.", 110],
  ["Ryan", 85, 1100, "Fast", "Plays the clock as much as the board. Steady pressure, no panic.", 111],
  ["Chloe", 87, 1000, "Fast", "Elegant, economical solving. Makes hard shapes look obvious.", 112],
  ["Ethan", 89, 920, "Very fast", "Reads three placements ahead. Rarely revisits a decision.", 113],
  ["Bella", 91, 850, "Very fast", "Aggressive opener, clean finisher. Punishes a slow start.", 114],
  ["Noah", 93, 780, "Very fast", "Treats every puzzle like a sprint. His mistakes are rare and small.", 115],
  ["Ruby", 95, 700, "Very fast", "Surgical. Places pieces where the silhouette wants them, not where they fit.", 116],
  ["Victor", 96, 640, "Extreme", "Calculating and cold. Never places a piece he might have to take back.", 117],
  ["Raven", 97, 580, "Extreme", "Reads the whole board in one look. Unnervingly calm when behind.", 118],
  ["Orion", 98, 520, "Extreme", "Almost machine-like pattern recognition with a showman's timing.", 119],
  ["Magnus", 99, 380, "Extreme", "The one to beat. Sees the finished shape before the first piece lands.", 120],
];

export const OPPONENTS = RAW.map(([name, accuracy, pieceMs, speed, personality, avatarSeed], i) => {
  const rank = i + 1;
  const tier = tierFor(rank);
  return {
    id: `ai-${rank}`,
    rank,
    name,
    accuracy,
    pieceMs,
    speed,
    personality,
    avatarSeed,
    tier: tier.id,
    tierName: tier.name,
    tierColor: tier.color,
    bulbs: tier.bulbs,
  };
});

export const OPPONENT_NAMES = OPPONENTS.map((o) => o.name);

export function opponentById(id) {
  return OPPONENTS.find((o) => o.id === id) || OPPONENTS[0];
}

/** Expected score range shown on the selection card, derived from real pacing. */
export function scoreRange(op, durationSec = 180) {
  const cellsPerShape = 42;
  const shapeMs = op.pieceMs * 10;
  const shapes = Math.max(0, Math.floor((durationSec * 1000) / (shapeMs * 1.08)));
  const base = shapes * (cellsPerShape * 10 + 100);
  return [Math.round(base * 0.55), Math.round(base * 1.15)];
}

export function avgShapeSeconds(op) {
  return Number(((op.pieceMs * 10) / 1000).toFixed(1));
}
