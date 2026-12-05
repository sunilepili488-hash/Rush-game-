import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Crown } from "lucide-react";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { DEFAULT_PROFILE, loadProfile } from "@/lib/game/storage";
import { OPPONENTS, scoreRange } from "@/lib/game/opponents";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({ meta: [{ title: "Rival Ladder — SHARD RUSH" }] }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const navigate = useNavigate();
  const [p, setP] = useState(DEFAULT_PROFILE);

  useEffect(() => {
    setP(loadProfile());
  }, []);

  const rows = useMemo(() => {
    const rivals = OPPONENTS.map((o) => {
      const [, hi] = scoreRange(o, 180);
      return {
        key: o.id,
        name: o.name,
        avatarSeed: o.avatarSeed,
        tierName: o.tierName,
        tierColor: o.tierColor,
        rating: Math.round(hi * 0.8),
        accuracy: o.accuracy,
        isSelf: false,
      };
    });
    const you = {
      key: "you",
      name: p.name?.trim() || "You",
      avatarSeed: p.avatarSeed,
      tierName: `LEVEL ${Math.max(1, Math.floor(Math.sqrt(Math.max(0, p.xp) / 120)) + 1)}`,
      tierColor: "#C13BE8",
      rating: p.bestScore,
      accuracy: p.matches ? Math.round((p.wins / p.matches) * 100) : 0,
      isSelf: true,
    };
    return [...rivals, you].sort((a, b) => b.rating - a.rating);
  }, [p]);

  const myIndex = rows.findIndex((r) => r.isSelf);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={p.settings.theme}>
        <div className="flex h-full flex-col">
          <header className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-3 sm:px-6">
            <button
              onClick={() => navigate({ to: "/" })}
              aria-label="Back"
              className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-extrabold leading-none text-[#3b2a5c]">RIVAL LADDER</h1>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                You are #{myIndex + 1} of {rows.length}
              </p>
            </div>
          </header>

          <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-2 sm:px-6">
            <ul className="mx-auto flex max-w-2xl flex-col gap-1.5">
              {rows.map((r, i) => (
                <li
                  key={r.key}
                  className={`glass flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 ${
                    r.isSelf ? "ring-[3px] ring-[#c77dff]" : ""
                  }`}
                >
                  <span
                    className={`font-display grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${
                      i === 0 ? "bg-amber-400 text-white" : i < 3 ? "bg-white/85 text-[#6b4a9c]" : "bg-white/55 text-[#8a6ab5]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <Avatar seed={r.avatarSeed} size={34} className="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="font-display flex items-center gap-1 truncate text-sm font-extrabold text-[#3b2a5c]">
                      {r.name}
                      {i === 0 && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" strokeWidth={3} />}
                    </div>
                    <div className="text-[9px] font-extrabold uppercase tracking-wider" style={{ color: r.tierColor }}>
                      {r.tierName} · {r.accuracy}% accuracy
                    </div>
                  </div>
                  <div className="font-display shrink-0 text-base font-extrabold text-[#3b2a5c]">{r.rating}</div>
                </li>
              ))}
            </ul>
            <p className="mx-auto mt-3 max-w-2xl text-center text-[10px] font-semibold leading-snug text-[#8a6ab5]">
              Rival ratings come from their measured solving pace. Your rating is your best match score.
            </p>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
