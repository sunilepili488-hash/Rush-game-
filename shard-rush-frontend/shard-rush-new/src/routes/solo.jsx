import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, Minus, Play, Plus, RotateCcw, Trophy, Zap } from "lucide-react";
import ThemeBackground, { inkFor } from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import GameScreen from "@/components/game/GameScreen";
import ConfirmDialog from "@/components/game/ConfirmDialog";
import Countdown from "@/components/game/Countdown";
import { canPlaceAt, cellsAt, generatePuzzle, idx, TIERS } from "@/lib/game/puzzles";
import { DEFAULT_PROFILE, loadProfile, loadSolo, saveSolo } from "@/lib/game/storage";
import { formatDuration } from "@/lib/game/rewards";
import useGameLayout from "@/hooks/useGameLayout";
import { commercialBreak, happyTime, usePokiGameplay } from "@/lib/poki";

export const Route = createFileRoute("/solo")({
  validateSearch: (s) => ({
    auto: s.auto !== undefined ? Number(s.auto) : undefined,
    m: s.m !== undefined ? Number(s.m) : undefined,
  }),
  head: () => ({ meta: [{ title: "Level Challenge — SHARD RUSH" }] }),
  component: SoloPage,
});

const TIME_OPTIONS = [1, 3, 5];
const COUNTDOWN_MS = 3600;

/** Levels get harder every two levels; the back half of a level adds one tier. */
function tierForLevel(level, indexInLevel, required) {
  const base = Math.min(TIERS.length - 1, Math.floor((level - 1) / 2));
  const bump = required > 1 && indexInLevel >= Math.ceil(required / 2) ? 1 : 0;
  return Math.min(TIERS.length - 1, base + bump);
}

function makePuzzle(level, indexInLevel, required, seed) {
  const tier = tierForLevel(level, indexInLevel, required);
  const extra = level > 9 ? Math.min(8, (level - 9) * 2) : 0;
  return generatePuzzle(seed, { cells: TIERS[tier].target + extra, level: tier });
}

function SoloPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const layout = useGameLayout();

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(loadSolo);
  const [phase, setPhase] = useState("select");
  const [minutes, setMinutes] = useState(3);
  const [level, setLevel] = useState(1);

  const [puzzle, setPuzzle] = useState(null);
  const [occupied, setOccupied] = useState({});
  const [placements, setPlacements] = useState({});
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [startsAt, setStartsAt] = useState(0);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState(null);

  const [selected, setSelected] = useState(null);
  const [pop, setPop] = useState(null);
  const [askExit, setAskExit] = useState(false);
  const [theme, setTheme] = useState("lavender");

  const advanceRef = useRef(null);
  const liveRef = useRef({});
  liveRef.current = {
    phase,
    level,
    minutes,
    done,
    deadline,
    startedAt,
    startsAt,
    puzzle,
    occupied,
    placements,
  };

  useEffect(() => {
    const p = loadProfile();
    const s = loadSolo();
    setProfile(p);
    setSaved(s);
    setTheme(p.settings.theme);
    setLevel(s.level);
    setMinutes(s.minutes);
    // the setup screens hand the chosen clock over through ?m=
    if (search.auto) startLevel(s.level, Math.min(120, Math.max(1, Math.round(Number(search.m) || s.minutes))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimeout(advanceRef.current), []);

  usePokiGameplay(phase === "playing");

  useEffect(() => {
    if (phase !== "playing") return undefined;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase]);

  const endLevel = useCallback((passed, puzzlesDone) => {
    const s = liveRef.current;
    if (s.phase !== "playing") return;
    const elapsed = Math.max(0, Math.min(s.deadline, Date.now()) - s.startedAt);
    setResult({ passed, puzzles: puzzlesDone, elapsed, level: s.level });
    setPhase(passed ? "complete" : "failed");
    if (passed) {
      happyTime(1);
      const prev = loadSolo();
      const next = saveSolo({
        level: s.level + 1,
        bestLevel: Math.max(prev.bestLevel || 1, s.level + 1),
        minutes: s.minutes,
        cleared: (prev.cleared || 0) + 1,
      });
      setSaved(next);
      commercialBreak();
    }
  }, []);

  useEffect(() => {
    if (phase !== "playing" || !deadline) return;
    if (now >= deadline) endLevel(false, liveRef.current.done);
  }, [now, deadline, phase, endLevel]);

  const startLevel = useCallback((lvl, mins) => {
    clearTimeout(advanceRef.current);
    const seed = (Math.random() * 2 ** 31) >>> 0;
    const t0 = Date.now();
    const begin = t0 + COUNTDOWN_MS;
    setLevel(lvl);
    setMinutes(mins);
    setPuzzle(makePuzzle(lvl, 0, mins, seed));
    setOccupied({});
    setPlacements({});
    setScore(0);
    setDone(0);
    setStartedAt(begin);
    setStartsAt(begin);
    setDeadline(begin + mins * 60000);
    setNow(t0);
    setResult(null);
    setSelected(null);
    setPop(null);
    setPhase("playing");
    setSaved(saveSolo({ level: lvl, minutes: mins }));
  }, []);

  const place = useCallback(
    (pieceId, r, c) => {
      const s = liveRef.current;
      if (s.phase !== "playing" || !s.puzzle) return;
      if (Date.now() < s.startsAt) return;
      const piece = s.puzzle.pieces.find((p) => p.id === pieceId);
      if (!piece || s.placements[pieceId]) return;
      if (!canPlaceAt(piece, r, c, s.puzzle, s.occupied)) return;

      const nextOccupied = { ...s.occupied };
      cellsAt(piece, r, c).forEach(({ r: rr, c: cc }) => {
        nextOccupied[idx(rr, cc)] = piece.id;
      });
      const nextPlacements = { ...s.placements, [pieceId]: { r, c } };
      setOccupied(nextOccupied);
      setPlacements(nextPlacements);
      setScore((v) => v + piece.size * 10);
      setPop({ id: Date.now(), amount: piece.size * 10 });
      setTimeout(() => setPop(null), 900);
      setSelected(null);

      if (Object.keys(nextOccupied).length >= s.puzzle.cells.length) {
        const cleared = s.done + 1;
        if (cleared >= s.minutes) {
          endLevel(true, cleared);
          return;
        }
        setDone(cleared);
        setScore((v) => v + 120);
        advanceRef.current = setTimeout(() => {
          const seed = (Math.random() * 2 ** 31) >>> 0;
          setPuzzle(makePuzzle(s.level, cleared, s.minutes, seed));
          setOccupied({});
          setPlacements({});
          setSelected(null);
        }, 700);
      }
    },
    [endLevel]
  );

  const remove = useCallback((cell) => {
    const s = liveRef.current;
    if (s.phase !== "playing") return;
    const pieceId = s.occupied[cell];
    if (!pieceId) return;
    const piece = s.puzzle.pieces.find((p) => p.id === pieceId);
    const spot = s.placements[pieceId];
    if (!piece || !spot) return;
    const nextOccupied = { ...s.occupied };
    cellsAt(piece, spot.r, spot.c).forEach(({ r, c }) => delete nextOccupied[idx(r, c)]);
    const nextPlacements = { ...s.placements };
    delete nextPlacements[pieceId];
    setOccupied(nextOccupied);
    setPlacements(nextPlacements);
    setScore((v) => Math.max(0, v - piece.size * 10));
  }, []);

  const pick = useCallback((id) => setSelected(id), []);

  const ink = inkFor(theme);

  if (phase === "select") {
    return (
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <ThemeBackground theme={theme}>
          <div className="no-scrollbar h-full overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-xl flex-col gap-3 px-3 py-3 sm:px-5 sm:py-5">
              <header className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => navigate({ to: "/" })}
                  aria-label="Back"
                  className="cartoon-chip grid h-11 w-11 shrink-0 place-items-center text-[#4b3670] active:translate-y-0.5"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={3} />
                </button>
                <div className="min-w-0">
                  <h1 className="font-display text-2xl font-extrabold leading-none text-[#3b2a5c] sm:text-3xl">
                    LEVEL CHALLENGE
                  </h1>
                  <p className="mt-1 text-[11px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
                    Solo run · one clock
                  </p>
                </div>
              </header>

              <section className="cartoon-panel flex items-center gap-3 p-3">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(180deg,#BC9BFF,#8A55EE)] text-white shadow-[0_2px_10px_rgba(116,64,216,0.22)]">
                  <Zap className="h-7 w-7" strokeWidth={2.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8a6ab5]">
                    Your level
                  </div>
                  <div className="font-display text-3xl font-extrabold leading-none text-[#3b2a5c]">
                    LEVEL {saved.level}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-[10px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
                    Best
                  </div>
                  <div className="font-display flex items-center justify-end gap-1 text-lg font-extrabold text-[#c13be8]">
                    <Trophy className="h-4 w-4" strokeWidth={2.8} /> {saved.bestLevel}
                  </div>
                </div>
              </section>

              <section className="cartoon-panel p-3">
                <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                  <Clock className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Total time
                </h2>
                <div className="grid grid-cols-4 gap-1.5">
                  {TIME_OPTIONS.map((m) => {
                    const active = minutes === m;
                    return (
                      <button
                        key={m}
                        onClick={() => {
                          setMinutes(m);
                          saveSolo({ minutes: m });
                          setSaved(loadSolo());
                        }}
                        className={`font-display rounded-2xl px-1 py-3 text-[13px] font-extrabold transition duration-150 ${
                          active
                            ? "bg-[linear-gradient(180deg,#BC9BFF,#8A55EE)] text-white shadow-[0_2px_10px_rgba(116,64,216,0.24)]"
                            : "border border-white bg-white/80 text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.1)] hover:bg-white/95"
                        }`}
                      >
                        {m} MIN
                      </button>
                    );
                  })}
                  <button
                    onClick={() => {
                      const next = minutes === 1 || minutes === 3 || minutes === 5 ? 7 : minutes;
                      setMinutes(next);
                      saveSolo({ minutes: next });
                      setSaved(loadSolo());
                    }}
                    className={`font-display rounded-2xl px-1 py-3 text-[13px] font-extrabold transition duration-150 ${
                      ![1, 3, 5].includes(minutes)
                        ? "bg-[linear-gradient(180deg,#FF8AC8,#F1549F)] text-white shadow-[0_2px_10px_rgba(216,53,140,0.24)]"
                        : "border border-white bg-white/80 text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.1)] hover:bg-white/95"
                    }`}
                  >
                    CUSTOM
                  </button>
                </div>

                {![1, 3, 5].includes(minutes) && (
                  <div className="sr-rise mt-2 flex items-center justify-between gap-2 rounded-2xl bg-white/70 p-2">
                    <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-[#7b5aa8]">
                      Custom minutes
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const v = Math.max(1, minutes - 1);
                          setMinutes(v);
                          saveSolo({ minutes: v });
                          setSaved(loadSolo());
                        }}
                        aria-label="Fewer minutes"
                        className="grid h-9 w-9 place-items-center rounded-xl border border-white bg-white text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.12)] transition active:translate-y-px"
                      >
                        <Minus className="h-4 w-4" strokeWidth={3} />
                      </button>
                      <span className="font-display w-8 text-center text-xl font-extrabold tabular-nums text-[#3b2a5c]">
                        {minutes}
                      </span>
                      <button
                        onClick={() => {
                          const v = Math.min(20, minutes + 1);
                          setMinutes(v);
                          saveSolo({ minutes: v });
                          setSaved(loadSolo());
                        }}
                        aria-label="More minutes"
                        className="grid h-9 w-9 place-items-center rounded-xl border border-white bg-white text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.12)] transition active:translate-y-px"
                      >
                        <Plus className="h-4 w-4" strokeWidth={3} />
                      </button>
                    </div>
                  </div>
                )}

                <p className="mt-2 rounded-2xl bg-white/60 px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-[#6b4a9c]">
                  Finish {minutes} {minutes === 1 ? "puzzle" : "puzzles"} in {minutes}{" "}
                  {minutes === 1 ? "minute" : "minutes"} total
                </p>
              </section>

              <div className="mt-auto pt-1">
                <GlassButton
                  variant="primary"
                  size="xl"
                  icon={Play}
                  className="sr-shine w-full"
                  onClick={() => startLevel(saved.level, minutes)}
                >
                  START LEVEL {saved.level}
                </GlassButton>
              </div>
            </div>
          </div>
        </ThemeBackground>
      </div>
    );
  }

  const counting = phase === "playing" && now < startsAt;
  const remain = Math.max(0, (deadline - Math.max(now, startsAt)) / 1000);
  const self = {
    name: profile.name?.trim() || "You",
    avatarSeed: profile.avatarSeed,
    occupied,
    placements,
    puzzle,
    score,
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={theme}>
        {puzzle && (
          <GameScreen
            layout={layout}
            timer={formatDuration(remain)}
            disabled={counting}
            badge={`LVL ${level} · PUZZLE ${Math.min(done + 1, minutes)}/${minutes}`}
            onExit={() => setAskExit(true)}
            self={self}
            opponents={[]}
            ink={ink}
            pop={pop}
            selectedId={selected}
            onSelect={pick}
            onPlace={place}
            onRemove={remove}
          />
        )}
      </ThemeBackground>

      {counting && <Countdown startsAt={startsAt} now={now} />}

      {phase === "complete" && result && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-[#2b1846]/55 px-5 backdrop-blur-sm">
          <div className="cartoon-panel sr-pop w-full max-w-sm p-5 text-center">
            <div className="font-display text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#8a6ab5]">
              Level {result.level}
            </div>
            <div className="font-display mt-1 text-3xl font-extrabold leading-none text-[#3b2a5c]">
              LEVEL CLEARED
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-white/70 px-2 py-2">
                <div className="font-display text-xl font-extrabold text-[#3b2a5c]">
                  {result.puzzles}/{minutes}
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
                  Puzzles
                </div>
              </div>
              <div className="rounded-2xl bg-white/70 px-2 py-2">
                <div className="font-display text-xl font-extrabold text-[#3b2a5c]">
                  {formatDuration(result.elapsed / 1000)}
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
                  Time taken
                </div>
              </div>
            </div>
            <GlassButton
              variant="primary"
              size="lg"
              className="mt-4 w-full"
              onClick={() => {
                const next = result.level + 1;
                commercialBreak().then(() => startLevel(next, minutes));
              }}
            >
              CONTINUE TO LEVEL {result.level + 1}
            </GlassButton>
          </div>
        </div>
      )}

      {phase === "failed" && result && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-[#2b1846]/55 px-5 backdrop-blur-sm">
          <div className="cartoon-panel sr-pop w-full max-w-sm p-5 text-center">
            <div className="font-display text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#8a6ab5]">
              Level {result.level}
            </div>
            <div className="font-display mt-1 text-3xl font-extrabold leading-none text-[#c13be8]">
              TIME'S UP
            </div>
            <p className="mt-2 text-[12px] font-extrabold uppercase tracking-wider text-[#6b4a9c]">
              {result.puzzles} of {minutes} puzzles completed
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <GlassButton
                variant="primary"
                size="lg"
                icon={RotateCcw}
                className="w-full"
                onClick={() => startLevel(result.level, minutes)}
              >
                RETRY LEVEL
              </GlassButton>
              <GlassButton variant="glass" size="md" className="w-full" onClick={() => navigate({ to: "/" })}>
                EXIT
              </GlassButton>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={askExit}
        title="Leave the level?"
        message="Your progress in this level will be lost."
        confirmLabel="Leave"
        onCancel={() => setAskExit(false)}
        onConfirm={() => {
          clearTimeout(advanceRef.current);
          navigate({ to: "/" });
        }}
      />
    </div>
  );
}
