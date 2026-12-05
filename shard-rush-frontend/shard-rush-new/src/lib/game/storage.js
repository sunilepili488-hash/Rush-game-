const KEY = "shardrush.profile.v1";

export const DEFAULT_PROFILE = {
  name: "",
  avatarSeed: 7,
  xp: 0,
  matches: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  shapes: 0,
  bestScore: 0,
  streak: 0,
  bestStreak: 0,
  bulbs: 3,
  bulbLog: [],
  history: [],
  aiRecords: {},
  puzzleSeen: [],
  settings: {
    theme: "lavender",
    music: true,
    sfx: true,
    graphics: "high",
    reduceMotion: false,
    autoTheme: true,
  },
};

export function levelFromXp(xp = 0) {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 120)) + 1);
}

export function xpForLevel(level) {
  return Math.pow(level - 1, 2) * 120;
}

export function loadProfile() {
  if (typeof window === "undefined") return { ...DEFAULT_PROFILE };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      settings: { ...DEFAULT_PROFILE.settings, ...(parsed.settings || {}) },
      bulbLog: Array.isArray(parsed.bulbLog) ? parsed.bulbLog : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      aiRecords: parsed.aiRecords || {},
      puzzleSeen: Array.isArray(parsed.puzzleSeen) ? parsed.puzzleSeen : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(profile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* storage full or blocked — game keeps running in memory */
  }
}

export function updateProfile(patch) {
  const next = { ...loadProfile(), ...patch };
  saveProfile(next);
  return next;
}

export function updateSettings(patch) {
  const p = loadProfile();
  const next = { ...p, settings: { ...p.settings, ...patch } };
  saveProfile(next);
  return next;
}

export function addBulbs(amount, reason, extra = {}) {
  const p = loadProfile();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    amount,
    reason,
    balance: Math.max(0, p.bulbs + amount),
    date: new Date().toISOString(),
    ...extra,
  };
  const next = {
    ...p,
    bulbs: Math.max(0, p.bulbs + amount),
    bulbLog: [entry, ...p.bulbLog].slice(0, 60),
  };
  saveProfile(next);
  return next;
}

export function spendBulb() {
  const p = loadProfile();
  if (p.bulbs <= 0) return p;
  return addBulbs(-1, "Hint used");
}

/**
 * Persist a finished match exactly once (guarded by matchId) and apply rewards.
 */
export function recordMatch(result) {
  const p = loadProfile();
  if (p.history.some((h) => h.matchId === result.matchId)) return { profile: p, rewarded: false };

  const won = result.placement === 1;
  const draw = result.placement === 0;
  const streak = won ? p.streak + 1 : draw ? p.streak : 0;
  const xpGain = result.score > 0 ? Math.round(result.score / 2) + (won ? 80 : 25) : 0;

  const aiRecords = { ...p.aiRecords };
  (result.opponents || []).forEach((o) => {
    if (!o.aiId) return;
    const rec = aiRecords[o.aiId] || { played: 0, won: 0 };
    aiRecords[o.aiId] = { played: rec.played + 1, won: rec.won + (result.placement === 1 ? 1 : 0) };
  });

  const next = {
    ...p,
    matches: p.matches + 1,
    wins: p.wins + (won ? 1 : 0),
    losses: p.losses + (!won && !draw ? 1 : 0),
    draws: p.draws + (draw ? 1 : 0),
    shapes: p.shapes + (result.shapes || 0),
    bestScore: Math.max(p.bestScore, result.score || 0),
    xp: p.xp + xpGain,
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    aiRecords,
    bulbs: Math.max(0, p.bulbs + (result.bulbs || 0)),
    history: [
      {
        matchId: result.matchId,
        date: new Date().toISOString(),
        mode: result.mode,
        placement: result.placement,
        players: result.playerCount,
        score: result.score,
        shapes: result.shapes || 0,
        durationMs: result.durationMs,
        bulbs: result.bulbs || 0,
        opponents: (result.opponents || []).map((o) => o.name),
      },
      ...p.history,
    ].slice(0, 40),
  };

  if (result.bulbs) {
    next.bulbLog = [
      {
        id: `${Date.now()}-match`,
        amount: result.bulbs,
        reason: result.bulbReason || "Match reward",
        balance: next.bulbs,
        date: new Date().toISOString(),
      },
      ...next.bulbLog,
    ].slice(0, 60);
  }

  saveProfile(next);
  return { profile: next, rewarded: true };
}

/* ---------------- single-player level challenge ---------------- */

const SOLO_KEY = "shardrush.solo.v1";

export const DEFAULT_SOLO = { level: 1, bestLevel: 1, minutes: 3, cleared: 0 };

export function loadSolo() {
  if (typeof window === "undefined") return { ...DEFAULT_SOLO };
  try {
    const raw = window.localStorage.getItem(SOLO_KEY);
    if (!raw) return { ...DEFAULT_SOLO };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SOLO,
      ...parsed,
      level: Math.max(1, Math.round(Number(parsed.level) || 1)),
      bestLevel: Math.max(1, Math.round(Number(parsed.bestLevel) || 1)),
      minutes: Math.min(20, Math.max(1, Math.round(Number(parsed.minutes) || 3))),
    };
  } catch {
    return { ...DEFAULT_SOLO };
  }
}

export function saveSolo(patch) {
  if (typeof window === "undefined") return { ...DEFAULT_SOLO };
  const next = { ...loadSolo(), ...patch };
  try {
    window.localStorage.setItem(SOLO_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked — progress stays in memory for this session */
  }
  return next;
}

export function rememberPuzzles(ids = []) {
  const p = loadProfile();
  const seen = Array.from(new Set([...p.puzzleSeen, ...ids])).slice(-600);
  saveProfile({ ...p, puzzleSeen: seen });
  return seen;
}
