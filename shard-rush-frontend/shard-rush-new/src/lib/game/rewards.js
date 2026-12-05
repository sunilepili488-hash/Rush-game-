export function computeBulbs({ mode, placement, opponents = [], playerCount = 2 }) {
  if (mode === "solo") return { bulbs: 0, reason: "Practice match" };
  if (mode === "ai") {
    if (placement !== 1) return { bulbs: 0, reason: "No reward — win to earn bulbs" };
    const best = Math.max(0, ...opponents.map((o) => o.bulbs || 0));
    return { bulbs: best, reason: `Beat a rival (${best} bulb${best === 1 ? "" : "s"})` };
  }
  if (placement === 1) {
    const n = playerCount >= 4 ? 3 : playerCount === 3 ? 2 : 1;
    return { bulbs: n, reason: `Online win (${n} bulb${n === 1 ? "" : "s"})` };
  }
  if (placement === 2 && playerCount >= 4) return { bulbs: 1, reason: "Online runner-up" };
  return { bulbs: 0, reason: "No reward this match" };
}

export function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function durationLabel(sec) {
  if (sec < 60) return `${sec}s`;
  const m = Math.round(sec / 60);
  return `${m} min`;
}
