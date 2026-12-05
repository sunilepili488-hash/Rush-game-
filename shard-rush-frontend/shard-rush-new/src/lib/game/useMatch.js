import { useEffect, useReducer } from "react";
import { mulberry32 } from "./rng";
import {
  canPlaceAt,
  cellsAt,
  countFilled,
  findPlacement,
  generatePuzzle,
  idx,
  puzzleFromId,
  targetCellsForLevel,
} from "./puzzles";

function makePlayer(spec, i, matchSeed, cells, now) {
  const seed = (matchSeed + i * 2654435761) >>> 0;
  return {
    key: `p${i}`,
    name: spec.name,
    avatarSeed: spec.avatarSeed,
    isAI: !!spec.isAI,
    aiId: spec.aiId || null,
    tierName: spec.tierName || null,
    pieceMs: spec.pieceMs || 2400,
    accuracy: spec.accuracy ?? 100,
    puzzle: generatePuzzle(seed, { cells, level: 0 }),
    occupied: {},
    placements: {},
    score: 0,
    shapes: 0,
    level: 0,
    moves: 0,
    nextAt: now + Math.round((spec.pieceMs || 2400) * 1.4),
    pendingAt: 0,
  };
}

export function createMatch(opts) {
  const now = Date.now();
  const matchSeed = opts.matchSeed ?? Math.floor(Math.random() * 2 ** 31);
  const cells = targetCellsForLevel(0);
  const startedAt = opts.startedAt ?? now + (opts.countdown ?? 0);
  const endsAt = opts.endsAt ?? startedAt + opts.durationSec * 1000;
  const players = opts.players.map((spec, i) => {
    const p = makePlayer(spec, i, matchSeed, cells, now);
    if (opts.puzzleIds && opts.puzzleIds[i]) {
      p.puzzle = puzzleFromId(opts.puzzleIds[i]);
      p.occupied = {};
      p.placements = {};
    }
    // nobody solves (and no timer runs) before the countdown finishes
    p.nextAt = startedAt + Math.round(p.pieceMs * 1.2);
    return p;
  });
  return {
    matchSeed,
    status: "playing",
    startedAt,
    startsAt: startedAt,
    endsAt,
    now,
    durationSec: opts.durationSec,
    mode: opts.mode,
    players,
    results: null,
  };
}

function clonePlayer(p) {
  return { ...p, occupied: { ...p.occupied }, placements: { ...p.placements } };
}

function advancePuzzle(state, p, i, now) {
  const next = clonePlayer(p);
  next.level = p.shapes;
  next.puzzle = generatePuzzle(
    (state.matchSeed + i * 7919 + (p.shapes + 1) * 104729) >>> 0,
    { cells: targetCellsForLevel(next.level), level: next.level }
  );
  next.occupied = {};
  next.placements = {};
  next.pendingAt = 0;
  next.nextAt = now + Math.round(next.pieceMs * (1 + next.puzzle.pieces.length * 0.02));
  return next;
}

function applyPlacement(p, piece, r, c) {
  const next = clonePlayer(p);
  const cells = cellsAt(piece, r, c);
  cells.forEach(({ r: rr, c: cc }) => {
    next.occupied[idx(rr, cc)] = piece.id;
  });
  next.placements[piece.id] = { r, c };
  next.score += piece.size * 10;
  const filled = countFilled(next.occupied);
  if (filled >= next.puzzle.cells.length) {
    next.score += 100;
    next.shapes += 1;
    next.pendingAt = Date.now() + 950;
  }
  return next;
}

function rankPlayers(players) {
  const sorted = [...players].sort((a, b) => b.score - a.score || b.shapes - a.shapes || a.name.localeCompare(b.name));
  let place = 1;
  return sorted.map((p, i) => {
    if (i > 0 && sorted[i - 1].score !== p.score) place = i + 1;
    return {
      key: p.key,
      name: p.name,
      avatarSeed: p.avatarSeed,
      isAI: p.isAI,
      aiId: p.aiId,
      tierName: p.tierName,
      score: p.score,
      shapes: p.shapes,
      placement: place,
    };
  });
}

function tick(state, now) {
  if (state.status !== "playing") return { ...state, now };
  if (state.startsAt && now < state.startsAt) return { ...state, now };
  const players = state.players.map((p, i) => {
    let cur = p;
    if (cur.pendingAt && now >= cur.pendingAt) {
      cur = advancePuzzle(state, cur, i, now);
    }
    if (!cur.isAI || now < cur.nextAt) return cur;

    const rng = mulberry32((state.matchSeed + i * 7919 + cur.moves * 104729) >>> 0);
    const success = rng() < cur.accuracy / 100;
    let next = clonePlayer(cur);
    next.moves += 1;

    if (success) {
      const open = next.puzzle.pieces.filter((pc) => !next.placements[pc.id]);
      if (open.length) {
        const piece = open[Math.floor(rng() * open.length) % open.length];
        const spot = findPlacement(piece, next.puzzle, next.occupied, piece.solution);
        if (spot && canPlaceAt(piece, spot.r, spot.c, next.puzzle, next.occupied)) {
          next = applyPlacement(next, piece, spot.r, spot.c);
        }
      }
    }
    const jitter = 0.82 + rng() * 0.55;
    next.nextAt = now + Math.round(next.pieceMs * jitter * (success ? 1 : 2.3));
    return next;
  });

  if (now >= state.endsAt) {
    return { ...state, players, now, status: "finished", results: rankPlayers(players) };
  }
  return { ...state, players, now };
}

function reducer(state, action) {
  switch (action.type) {
    case "tick":
      return tick(state, action.now);

    case "place": {
      if (state.startsAt && state.now < state.startsAt) return state;
      const p = state.players[action.player ?? 0];
      const piece = p.puzzle.pieces.find((pc) => pc.id === action.pieceId);
      if (!piece || p.placements[piece.id]) return state;
      if (!canPlaceAt(piece, action.r, action.c, p.puzzle, p.occupied)) return state;
      const updated = applyPlacement(p, piece, action.r, action.c);
      const players = state.players.map((pl, i) => (i === (action.player ?? 0) ? updated : pl));
      return { ...state, players };
    }

    case "remove": {
      if (state.startsAt && state.now < state.startsAt) return state;
      const i = action.player ?? 0;
      const p = state.players[i];
      const pieceId = p.occupied[action.cell];
      if (!pieceId) return state;
      const piece = p.puzzle.pieces.find((pc) => pc.id === pieceId);
      const spot = p.placements[pieceId];
      if (!piece || !spot) return state;
      const next = clonePlayer(p);
      cellsAt(piece, spot.r, spot.c).forEach(({ r, c }) => delete next.occupied[idx(r, c)]);
      delete next.placements[pieceId];
      next.score = Math.max(0, next.score - piece.size * 10);
      const players = state.players.map((pl, k) => (k === i ? next : pl));
      return { ...state, players };
    }

    case "finish": {
      if (state.status === "finished") return state;
      return { ...state, status: "finished", results: rankPlayers(state.players), now: action.now ?? state.now };
    }

    default:
      return state;
  }
}

export function useMatch(opts) {
  const [state, dispatch] = useReducer(reducer, opts, createMatch);

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "tick", now: Date.now() }), 250);
    return () => clearInterval(id);
  }, []);

  return { state, dispatch };
}

export { rankPlayers };
