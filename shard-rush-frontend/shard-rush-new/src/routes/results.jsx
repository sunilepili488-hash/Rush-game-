import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Crown, Home, Lightbulb, RotateCcw, Sparkles, Trophy } from "lucide-react";
import confetti from "canvas-confetti";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import { formatDuration } from "@/lib/game/rewards";

export const Route = createFileRoute("/results")({
  head: () => ({ meta: [{ title: "Match Results — SHARD RUSH" }] }),
  component: ResultsPage,
});

const MEDALS = ["#F5B93B", "#B9C4D6", "#D08A52", "#9A7BF7"];

function ResultsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("shardrush.lastResult");
      if (!raw) {
        setMissing(true);
        return;
      }
      setData(JSON.parse(raw));
    } catch {
      setMissing(true);
    }
  }, []);

  const won = data?.placement === 1;
  const draw = won && data?.ranking?.[1]?.placement === 1;

  useEffect(() => {
    if (!won) return;
    const shot = () =>
      confetti({
        particleCount: 90,
        spread: 100,
        startVelocity: 42,
        origin: { y: 0.62 },
        colors: ["#FF8FC7", "#9A7BF7", "#7FE0C8", "#FFC46B", "#6FB1FF"],
      });
    shot();
    const t = setTimeout(shot, 550);
    return () => clearTimeout(t);
  }, [won]);

  if (missing) {
    return (
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <ThemeBackground theme="lavender">
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <h1 className="font-display text-2xl font-extrabold text-[#3b2a5c]">No match to show</h1>
            <p className="max-w-xs text-sm font-semibold text-[#6b5a8a]">
              Play a match and your results will appear here.
            </p>
            <GlassButton variant="primary" size="lg" onClick={() => navigate({ to: "/play" })}>
              START A MATCH
            </GlassButton>
          </div>
        </ThemeBackground>
      </div>
    );
  }

  if (!data) return <div className="h-[100dvh] w-full bg-[#E0C3FC]" />;

  const winner = data.ranking[0];
  const me = data.ranking.find((r) => r.key === data.selfKey) || data.ranking[0];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={data.theme || "lavender"}>
        <div className="no-scrollbar flex h-full flex-col overflow-y-auto">
          <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-2.5 px-3 py-3 sm:py-5">
            <header className="sr-pop text-center">
              <div className="font-display text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#8a3fb0]">
                Match complete
              </div>
              <h1 className="logo-word logo-rush mt-1 leading-none" style={{ fontSize: "2.6rem" }}>
                {draw ? "DRAW" : won ? "VICTORY" : me.placement === data.ranking.length ? "NEXT TIME" : "SO CLOSE"}
              </h1>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#6b5a8a]">
                {formatDuration(data.durationSec)} · {data.playerCount}{" "}
                {data.playerCount === 1 ? "player" : "players"}
              </p>
            </header>

            <div className="glass flex items-center gap-3 rounded-[26px] p-3">
              <div className="relative">
                <Avatar seed={winner.avatarSeed} size={62} className="rounded-2xl" />
                <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-[#F5B93B] text-white shadow">
                  <Crown className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">Winner</div>
                <div className="font-display truncate text-xl font-extrabold leading-tight text-[#3b2a5c]">
                  {winner.name}
                </div>
                <div className="text-[11px] font-bold text-[#6b5a8a]">
                  {winner.score} pts · {winner.shapes} shapes
                </div>
              </div>
            </div>

            <ul className="flex flex-col gap-1.5">
              {data.ranking.map((r) => (
                <li
                  key={r.key}
                  className={`glass flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 ${
                    r.key === data.selfKey ? "ring-2 ring-[#c77dff]" : ""
                  }`}
                >
                  <span
                    className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white"
                    style={{ background: MEDALS[r.placement - 1] || "#b3a3cd" }}
                  >
                    {r.placement}
                  </span>
                  <Avatar seed={r.avatarSeed} size={34} className="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="font-display truncate text-sm font-extrabold text-[#3b2a5c]">
                      {r.name}
                      {r.key === data.selfKey && r.name !== "You" ? " (you)" : ""}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8a6ab5]">
                      {r.isAI ? r.tierName || "CPU" : "Player"} · {r.shapes} shapes
                    </div>
                  </div>
                  <div className="font-display shrink-0 text-base font-extrabold text-[#3b2a5c]">{r.score}</div>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-3 gap-2">
              <div className="glass rounded-2xl px-2 py-2 text-center">
                <Trophy className="mx-auto h-4 w-4 text-[#c13be8]" strokeWidth={2.8} />
                <div className="font-display mt-1 text-lg font-extrabold leading-none text-[#3b2a5c]">
                  {me.score}
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Your score</div>
              </div>
              <div className="glass rounded-2xl px-2 py-2 text-center">
                <Sparkles className="mx-auto h-4 w-4 text-[#c13be8]" strokeWidth={2.8} />
                <div className="font-display mt-1 text-lg font-extrabold leading-none text-[#3b2a5c]">
                  {me.shapes}
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Shapes</div>
              </div>
              <div className="glass rounded-2xl px-2 py-2 text-center">
                <Lightbulb className="mx-auto h-4 w-4 text-amber-500" strokeWidth={2.8} />
                <div className="font-display mt-1 text-lg font-extrabold leading-none text-[#3b2a5c]">
                  +{data.bulbs || 0}
                </div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Bulbs</div>
              </div>
            </div>

            <p className="text-center text-[11px] font-bold text-[#6b5a8a]">{data.bulbReason}</p>

            <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
              <GlassButton variant="glass" size="lg" icon={Home} onClick={() => navigate({ to: "/" })}>
                HOME
              </GlassButton>
              <GlassButton
                variant="primary"
                size="lg"
                icon={RotateCcw}
                className="sr-shine"
                onClick={() => navigate({ to: "/play" })}
              >
                PLAY AGAIN
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
