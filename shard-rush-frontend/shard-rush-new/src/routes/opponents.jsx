import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bot, Check, Zap } from "lucide-react";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import NameGate from "@/components/game/NameGate";
import { DEFAULT_PROFILE, loadProfile } from "@/lib/game/storage";
import { OPPONENTS, avgShapeSeconds, scoreRange } from "@/lib/game/opponents";
import { durationLabel } from "@/lib/game/rewards";

export const Route = createFileRoute("/opponents")({
  validateSearch: (s) => ({
    d: s.d !== undefined ? Number(s.d) : undefined,
    count: s.count !== undefined ? Number(s.count) : undefined,
  }),
  head: () => ({ meta: [{ title: "Play With Robot — SHARD RUSH" }] }),
  component: OpponentsPage,
});

function OpponentsPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const durationSec = Math.min(7200, Math.max(60, Number(search.d) || 60));
  const [robots, setRobots] = useState(Math.min(3, Math.max(1, Number(search.count) || 1)));
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [picked, setPicked] = useState(() =>
    OPPONENTS.slice(0, Math.min(3, Math.max(1, Number(search.count) || 1))).map((o) => o.id)
  );
  const [gate, setGate] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const changeRobots = (n) => {
    setRobots(n);
    setPicked(OPPONENTS.slice(0, n).map((o) => o.id));
  };

  const toggle = (id) => {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      if (prev.length >= robots) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const chosen = useMemo(() => OPPONENTS.filter((o) => picked.includes(o.id)), [picked]);

  const start = () => {
    if (!profile.name?.trim()) {
      setGate(true);
      return;
    }
    navigate({ to: "/game", search: { d: durationSec, mode: "ai", o: picked.join(",") } });
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={profile.settings.theme}>
        <div className="flex h-full flex-col">
          <header className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-3 sm:px-6">
            <button
              onClick={() => navigate({ to: "/play", search: { d: durationSec } })}
              aria-label="Back"
              className="glass grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-lg font-extrabold leading-none text-[#3b2a5c] sm:text-xl">
                PLAY WITH ROBOT
              </h1>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                {durationLabel(durationSec)} · {robots + 1} players
              </p>
            </div>
            <div className="glass flex items-center gap-1 rounded-2xl p-1">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  onClick={() => changeRobots(n)}
                  className={`font-display h-8 w-11 rounded-xl text-[11px] font-extrabold transition ${
                    robots === n ? "bg-[#7440D8] text-white" : "bg-white/70 text-[#4b3670]"
                  }`}
                >
                  {n + 1}P
                </button>
              ))}
            </div>
          </header>

          <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-2 sm:px-6">
            <div className="mx-auto grid max-w-5xl gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {OPPONENTS.map((o) => {
                const active = picked.includes(o.id);
                const rec = profile.aiRecords?.[o.id];
                const [lo, hi] = scoreRange(o, durationSec);
                return (
                  <button
                    key={o.id}
                    onClick={() => toggle(o.id)}
                    className={`glass relative flex gap-2 rounded-[22px] p-2 text-left transition active:scale-[0.99] ${
                      active ? "ring-[3px] ring-[#c77dff]" : ""
                    }`}
                  >
                    <div className="relative shrink-0">
                      <Avatar seed={o.avatarSeed} size={62} className="rounded-2xl shadow-sm" />
                      {active && (
                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#7440D8] text-white shadow">
                          <Check className="h-3 w-3" strokeWidth={4} />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-1">
                        <h3 className="font-display truncate text-[15px] font-extrabold leading-none text-[#3b2a5c]">
                          {o.name}
                        </h3>
                        <span
                          className="shrink-0 text-[9px] font-extrabold uppercase tracking-wider"
                          style={{ color: o.tierColor }}
                        >
                          {o.tierName}
                        </span>
                      </div>
                      <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] font-bold text-[#6b5a8a]">
                        <span>Accuracy {o.accuracy}%</span>
                        <span>Speed {o.speed}</span>
                        <span>Shape {avgShapeSeconds(o)}s</span>
                        <span className="truncate">
                          Score {lo}–{hi}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[10px] font-semibold leading-tight text-[#7b6a99]">
                        {o.personality}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-wider">
                        <span className="flex items-center gap-0.5 text-amber-600">
                          <Zap className="h-3 w-3" strokeWidth={3} /> {o.bulbs} bulb{o.bulbs > 1 ? "s" : ""}
                        </span>
                        {rec?.played ? (
                          <span className="text-[#8a6ab5]">
                            {rec.won}/{rec.played} beaten
                          </span>
                        ) : (
                          <span className="text-[#b3a3cd]">Not faced yet</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="shrink-0 px-3 pb-3 pt-1 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <div className="glass no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto rounded-2xl px-2 py-1.5">
                <Bot className="h-4 w-4 shrink-0 text-[#8a6ab5]" strokeWidth={2.6} />
                <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
                  Lineup
                </span>
                {chosen.map((o) => (
                  <span
                    key={o.id}
                    className="font-display shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-extrabold text-[#4b3670]"
                  >
                    {o.name}
                  </span>
                ))}
              </div>
              <GlassButton variant="primary" size="xl" className="sr-shine w-full" onClick={start}>
                START MATCH
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>

      <NameGate
        open={gate}
        onClose={() => setGate(false)}
        onSaved={(p) => {
          setProfile(p);
          setGate(false);
          setTimeout(start, 60);
        }}
      />
    </div>
  );
}
