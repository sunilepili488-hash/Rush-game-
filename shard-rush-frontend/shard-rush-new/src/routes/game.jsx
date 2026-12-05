import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import ConfirmDialog from "@/components/game/ConfirmDialog";
import Countdown from "@/components/game/Countdown";
import GameScreen from "@/components/game/GameScreen";
import ThemeBackground, { THEMES, inkFor } from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import { findPlacement } from "@/lib/game/puzzles";
import { useMatch } from "@/lib/game/useMatch";
import { computeBulbs, formatDuration } from "@/lib/game/rewards";
import { loadProfile, recordMatch, spendBulb } from "@/lib/game/storage";
import { opponentById } from "@/lib/game/opponents";
import { useRoom } from "@/lib/game/useRoom";
import { usePokiGameplay } from "@/lib/poki";
import useGameLayout from "@/hooks/useGameLayout";

export const Route = createFileRoute("/game")({
  validateSearch: (s) => ({
    d: s.d !== undefined ? Number(s.d) : undefined,
    mode: typeof s.mode === "string" ? s.mode : undefined,
    o: typeof s.o === "string" ? s.o : undefined,
    room: typeof s.room === "string" ? s.room : undefined,
    n: s.n !== undefined ? Number(s.n) : undefined,
    auto: s.auto !== undefined ? Number(s.auto) : undefined,
  }),
  head: () => ({ meta: [{ title: "Match — SHARD RUSH" }] }),
  component: GamePage,
});

function nextTheme(current) {
  const others = THEMES.filter((t) => t.id !== current);
  return others[Math.floor(Math.random() * others.length)].id;
}

function GamePage() {
  const search = Route.useSearch();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  if (!profile) return <div className="h-[100dvh] w-full bg-[#E0C3FC]" />;

  if (search.room)
    return (
      <NetView
        room={search.room.toUpperCase()}
        profile={profile}
        auto={search.auto === 1}
        capacity={Math.min(4, Math.max(2, Number(search.n) || 2))}
        durationSec={Math.min(7200, Math.max(60, Number(search.d) || 180))}
      />
    );

  return (
    <MatchView
      key={`${search.d}|${search.mode}|${search.o}`}
      profile={profile}
      durationSec={Math.min(7200, Math.max(10, Number(search.d) || 60))}
      mode={search.mode || "solo"}
      aiIds={(search.o || "").split(",").filter(Boolean).slice(0, 3)}
    />
  );
}

function MatchView({ profile, durationSec, mode, aiIds }) {
  const navigate = useNavigate();

  const specs = useMemo(() => {
    const self = {
      name: profile.name?.trim() || "You",
      avatarSeed: profile.avatarSeed,
      isAI: false,
    };
    const ais = aiIds.map((id) => {
      const o = opponentById(id);
      return {
        name: o.name,
        avatarSeed: o.avatarSeed,
        isAI: true,
        aiId: o.id,
        pieceMs: o.pieceMs,
        accuracy: o.accuracy,
        tierName: o.tierName,
      };
    });
    return [self, ...ais];
  }, [aiIds, profile]);

  const { state, dispatch } = useMatch({ durationSec, mode, players: specs, countdown: 3600 });

  const [selected, setSelected] = useState(null);
  const [bulbs, setBulbs] = useState(profile.bulbs);
  const [theme, setTheme] = useState(profile.settings.theme);
  const [askExit, setAskExit] = useState(false);
  const [pop, setPop] = useState(null);

  const finishedRef = useRef(false);
  const shapesRef = useRef(state.players[0].shapes);
  const scoreRef = useRef(state.players[0].score);

  const self = state.players[0];
  const opponents = state.players.slice(1);
  const counting = state.now < state.startsAt;
  const remainMs = Math.max(0, state.endsAt - Math.max(state.now, state.startsAt));
  const ink = inkFor(theme);
  const layout = useGameLayout();
  usePokiGameplay(!counting);

  const onSelect = useCallback((id) => setSelected(id), []);
  const onPlace = useCallback(
    (pieceId, r, c) => {
      dispatch({ type: "place", pieceId, r, c });
      setSelected(null);
    },
    [dispatch]
  );
  const onRemove = useCallback((cell) => dispatch({ type: "remove", cell }), [dispatch]);

  useEffect(() => {
    if (self.score === scoreRef.current) return;
    const delta = self.score - scoreRef.current;
    scoreRef.current = self.score;
    if (delta > 0) {
      setPop({ id: Date.now(), amount: delta });
      const t = setTimeout(() => setPop(null), 900);
      return () => clearTimeout(t);
    }
  }, [self.score]);

  useEffect(() => {
    if (self.shapes <= shapesRef.current) return;
    shapesRef.current = self.shapes;
    confetti({
      particleCount: 60,
      spread: 78,
      startVelocity: 34,
      origin: { y: 0.72 },
      colors: ["#FF8FC7", "#9A7BF7", "#7FE0C8", "#FFC46B", "#6FB1FF"],
    });
    setTheme((prev) => nextTheme(prev));
  }, [self.shapes]);

  useEffect(() => {
    if (state.status !== "finished" || finishedRef.current) return;
    finishedRef.current = true;

    const me = state.results.find((r) => r.key === "p0");
    const opps = state.players.slice(1).map((p) => ({
      name: p.name,
      aiId: p.aiId,
      avatarSeed: p.avatarSeed,
      bulbs: p.aiId ? opponentById(p.aiId).bulbs : 0,
      score: p.score,
      isAI: true,
    }));
    const { bulbs: earned, reason } = computeBulbs({
      mode,
      placement: me.placement,
      opponents: opps,
      playerCount: state.players.length,
    });
    const matchId = `${state.matchSeed}-${state.startedAt}`;

    recordMatch({
      matchId,
      mode,
      placement: me.placement,
      playerCount: state.players.length,
      score: me.score,
      shapes: me.shapes,
      durationMs: state.endsAt - state.startedAt,
      bulbs: earned,
      bulbReason: reason,
      opponents: opps,
    });

    const payload = {
      matchId,
      mode,
      durationSec,
      ranking: state.results,
      selfKey: "p0",
      score: me.score,
      shapes: me.shapes,
      placement: me.placement,
      playerCount: state.players.length,
      bulbs: earned,
      bulbReason: reason,
      theme,
    };
    try {
      sessionStorage.setItem("shardrush.lastResult", JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    navigate({ to: "/results" });
  }, [
    state.status,
    state.results,
    mode,
    durationSec,
    navigate,
    state.players,
    state.matchSeed,
    state.startedAt,
    state.endsAt,
    theme,
  ]);

  const useHint = () => {
    if (counting) return;
    if (bulbs <= 0) {
      toast("No hint bulbs left", { description: "Win matches to earn more bulbs." });
      return;
    }
    if (!selected) {
      toast("Pick a shard first", { description: "Tap a shard, then tap the bulb." });
      return;
    }
    const piece = self.puzzle.pieces.find((p) => p.id === selected);
    if (!piece) return;
    const spot = findPlacement(piece, self.puzzle, self.occupied, piece.solution);
    if (!spot) {
      toast("No room for that shard", { description: "Remove a shard or pick another one." });
      return;
    }
    dispatch({ type: "place", pieceId: piece.id, r: spot.r, c: spot.c });
    setSelected(null);
    setBulbs(spendBulb().bulbs);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={theme}>
        <GameScreen
          layout={layout}
          timer={formatDuration(remainMs / 1000)}
          bulbs={bulbs}
          onHint={useHint}
          onExit={() => setAskExit(true)}
          disabled={counting}
          counting={counting}
          self={self}
          opponents={opponents.map((p) => ({
            key: p.key,
            name: p.name,
            avatarSeed: p.avatarSeed,
            score: p.score,
            pct: Math.round(
              (Object.keys(p.occupied).length / (p.puzzle.cells.length || 1)) * 100
            ),
            puzzle: p.puzzle,
            occupied: p.occupied,
            tierName: p.tierName,
          }))}
          ink={ink}
          pop={pop}
          selectedId={selected}
          onSelect={onSelect}
          onPlace={onPlace}
          onRemove={onRemove}
        />
      </ThemeBackground>

      {counting && <Countdown startsAt={state.startsAt} now={state.now} />}

      <ConfirmDialog
        open={askExit}
        title="Leave the match?"
        message="Your score will not be saved and no bulbs will be awarded."
        confirmLabel="Leave"
        onCancel={() => setAskExit(false)}
        onConfirm={() => navigate({ to: "/" })}
      />
    </div>
  );
}

/* ---------------- live multiplayer ---------------- */

function NetView({ room, profile, auto, capacity, durationSec }) {
  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now());
  const [theme, setTheme] = useState(profile.settings.theme);
  const doneRef = useRef(false);

  const { state, seat, status, send } = useRoom(room, profile, {
    onKicked: () => navigate({ to: "/" }),
    autoStart: auto,
    capacity,
    durationSec,
  });

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!state || state.status !== "finished" || !state.results || doneRef.current) return;
    const mine = state.results.find((r) => r.seat === seat);
    if (!mine) return;
    doneRef.current = true;

    const playerCount = state.results.length;
    const { bulbs, reason } = computeBulbs({ mode: "net", placement: mine.placement, playerCount });
    const matchId = `net-${state.startsAt}-${seat}`;
    recordMatch({
      matchId,
      mode: "net",
      placement: mine.placement,
      playerCount,
      score: mine.score,
      shapes: mine.shapes,
      durationMs: Math.max(0, state.endsAt - state.startsAt),
      bulbs,
      bulbReason: reason,
      opponents: state.results.filter((r) => r.seat !== seat).map((r) => ({ name: r.name })),
    });
    const payload = {
      matchId,
      mode: "net",
      durationSec: state.durationSec,
      ranking: state.results.map((r) => ({ ...r, key: `s${r.seat}`, isAI: false })),
      selfKey: `s${seat}`,
      score: mine.score,
      shapes: mine.shapes,
      placement: mine.placement,
      playerCount,
      bulbs,
      bulbReason: reason,
      theme,
    };
    try {
      sessionStorage.setItem("shardrush.lastResult", JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    navigate({ to: "/results" });
  }, [state, seat, theme, navigate]);

  if (!state) {
    return (
      <div className="grid h-[100dvh] w-full place-items-center bg-[#E0C3FC]">
        <div className="text-center">
          <div className="font-display text-lg font-extrabold text-[#3b2a5c]">
            {status === "error" ? "Room unavailable" : "Joining room…"}
          </div>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
            {status === "error" ? "The match may have already started" : room}
          </p>
          <GlassButton
            variant="glass"
            size="sm"
            className="mt-3"
            onClick={() => navigate({ to: auto ? "/" : "/friends" })}
          >
            {auto ? "BACK TO MENU" : "BACK TO LOBBY"}
          </GlassButton>
        </div>
      </div>
    );
  }

  if (state.status === "lobby") {
    // online matches have no lobby: the room starts itself the moment it fills
    if (state.autoStart) {
      return (
        <div className="grid h-[100dvh] w-full place-items-center bg-[#E0C3FC] px-6">
          <div className="text-center">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#7440D8]" strokeWidth={2.6} />
            <div className="font-display mt-3 text-lg font-extrabold text-[#3b2a5c]">Match found</div>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
              {state.players.length} of {state.capacity} players in · starting
            </p>
            <GlassButton variant="glass" size="sm" className="mt-3" onClick={() => navigate({ to: "/" })}>
              LEAVE
            </GlassButton>
          </div>
        </div>
      );
    }
    return (
      <div className="grid h-[100dvh] w-full place-items-center bg-[#E0C3FC] px-6">
        <div className="glass max-w-xs rounded-[26px] p-5 text-center">
          <div className="font-display text-lg font-extrabold text-[#3b2a5c]">Waiting for the host</div>
          <p className="mt-1 text-[11px] font-semibold text-[#6b5a8a]">
            The match has not started yet. Head back to the lobby to ready up.
          </p>
          <GlassButton
            variant="primary"
            size="md"
            className="mt-3 w-full"
            onClick={() => navigate({ to: "/friends", search: { join: room } })}
          >
            GO TO LOBBY
          </GlassButton>
        </div>
      </div>
    );
  }

  const armed = state.startsAt && now >= state.startsAt;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={theme}>
        {armed ? (
          <NetTable room={state} seat={seat} send={send} profile={profile} theme={theme} setTheme={setTheme} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1">
            <div className="font-display text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#8a3fb0]">
              Match starts in
            </div>
            <div className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#6b5a8a]">
              {state.players.length} players ready
            </div>
          </div>
        )}
      </ThemeBackground>
      {!armed && state.startsAt > 0 && <Countdown startsAt={state.startsAt} now={now} />}
    </div>
  );
}

function NetTable({ room, seat, send, profile, theme, setTheme }) {
  const navigate = useNavigate();
  const puzzleId = room.puzzles?.[String(seat)];
  const { state: match, dispatch } = useMatch({
    durationSec: room.durationSec,
    mode: "net",
    players: [{ name: profile.name?.trim() || "You", avatarSeed: profile.avatarSeed, isAI: false }],
    puzzleIds: [puzzleId],
    startedAt: room.startsAt,
    endsAt: room.endsAt,
  });

  const [selected, setSelected] = useState(null);
  const [bulbs, setBulbs] = useState(profile.bulbs);
  const [askExit, setAskExit] = useState(false);
  const [pop, setPop] = useState(null);

  const self = match.players[0];
  const others = room.players.filter((p) => p.seat !== seat);
  const remain = Math.max(0, match.endsAt - Math.max(match.now, match.startsAt));
  const ink = inkFor(theme);
  const layout = useGameLayout();
  usePokiGameplay(match.status === "playing");
  const shapesRef = useRef(self.shapes);
  const scoreRef = useRef(self.score);

  const onSelect = useCallback((id) => setSelected(id), []);
  const onPlace = useCallback(
    (pieceId, r, c) => {
      dispatch({ type: "place", pieceId, r, c });
      setSelected(null);
    },
    [dispatch]
  );
  const onRemove = useCallback((cell) => dispatch({ type: "remove", cell }), [dispatch]);

  useEffect(() => {
    send({
      type: "score",
      score: self.score,
      shapes: self.shapes,
      filled: Object.keys(self.occupied).length,
      total: self.puzzle.cells.length,
    });
  }, [self.score, self.shapes, send, self.occupied, self.puzzle.cells.length]);

  useEffect(() => {
    if (self.score !== scoreRef.current) {
      const delta = self.score - scoreRef.current;
      scoreRef.current = self.score;
      if (delta > 0) {
        setPop({ id: Date.now(), amount: delta });
        const t = setTimeout(() => setPop(null), 900);
        return () => clearTimeout(t);
      }
    }
  }, [self.score]);

  useEffect(() => {
    if (self.shapes <= shapesRef.current) return;
    shapesRef.current = self.shapes;
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.72 },
      colors: ["#FF8FC7", "#9A7BF7", "#7FE0C8", "#FFC46B", "#6FB1FF"],
    });
    setTheme((prev) => nextTheme(prev));
  }, [self.shapes, setTheme]);

  useEffect(() => {
    if (match.status !== "finished") return;
    send({ type: "done", score: self.score, shapes: self.shapes });
  }, [match.status, send, self.score, self.shapes]);

  const useHint = () => {
    if (bulbs <= 0) {
      toast("No hint bulbs left", { description: "Win matches to earn more bulbs." });
      return;
    }
    if (!selected) {
      toast("Pick a shard first", { description: "Tap a shard, then tap the bulb." });
      return;
    }
    const piece = self.puzzle.pieces.find((p) => p.id === selected);
    if (!piece) return;
    const spot = findPlacement(piece, self.puzzle, self.occupied, piece.solution);
    if (!spot) {
      toast("No room for that shard");
      return;
    }
    dispatch({ type: "place", pieceId: piece.id, r: spot.r, c: spot.c });
    setSelected(null);
    setBulbs(spendBulb().bulbs);
  };

  return (
    <div className="flex h-full flex-col">
      <GameScreen
        layout={layout}
        timer={formatDuration(remain / 1000)}
        bulbs={bulbs}
        onHint={useHint}
        onExit={() => setAskExit(true)}
        self={self}
        opponents={others.map((p) => ({
          key: p.seat,
          name: p.name,
          avatarSeed: p.avatarSeed,
          score: p.score,
          pct: p.total ? Math.round((p.filled / p.total) * 100) : 0,
          tierName: "Player",
        }))}
        ink={ink}
        pop={pop}
        selectedId={selected}
        onSelect={onSelect}
        onPlace={onPlace}
        onRemove={onRemove}
      />

      {match.status === "finished" && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-[#2b1846]/50 backdrop-blur-sm">
          <div className="glass rounded-3xl px-6 py-5 text-center">
            <div className="font-display text-xl font-extrabold text-[#3b2a5c]">Time!</div>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
              Collecting final scores
            </p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={askExit}
        title="Leave the match?"
        message="Your score will not be saved and no bulbs will be awarded."
        confirmLabel="Leave"
        onCancel={() => setAskExit(false)}
        onConfirm={() => navigate({ to: "/" })}
      />
    </div>
  );
}
