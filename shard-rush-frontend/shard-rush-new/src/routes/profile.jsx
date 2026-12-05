import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Lightbulb, Pencil, Sparkles, Trophy, X } from "lucide-react";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import { DEFAULT_PROFILE, levelFromXp, loadProfile, updateProfile, xpForLevel } from "@/lib/game/storage";
import { OPPONENTS, opponentById } from "@/lib/game/opponents";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Player Profile — SHARD RUSH" }] }),
  component: ProfilePage,
});

const AVATAR_SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

function Stat({ label, value, tone = "text-[#3b2a5c]" }) {
  return (
    <div className="glass rounded-2xl px-2 py-2 text-center">
      <div className={`font-display text-lg font-extrabold leading-none ${tone}`}>{value}</div>
      <div className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">{label}</div>
    </div>
  );
}

function ProfilePage() {
  const navigate = useNavigate();
  const [p, setP] = useState(DEFAULT_PROFILE);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const loaded = loadProfile();
    setP(loaded);
    setDraft(loaded.name || "");
  }, []);

  const level = levelFromXp(p.xp);
  const curBase = xpForLevel(level);
  const nextBase = xpForLevel(level + 1);
  const xpPct = Math.min(100, Math.round(((p.xp - curBase) / Math.max(1, nextBase - curBase)) * 100));
  const winRate = p.matches ? Math.round((p.wins / p.matches) * 100) : 0;

  const saveName = () => {
    const clean = draft.trim().replace(/\s+/g, " ").slice(0, 16);
    if (clean.length < 2) return;
    setP(updateProfile({ name: clean }));
    setEditing(false);
  };

  const pickAvatar = (seed) => {
    setP(updateProfile({ avatarSeed: seed }));
    setPickerOpen(false);
  };

  const faced = OPPONENTS.filter((o) => p.aiRecords?.[o.id]?.played);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={p.settings.theme}>
        <div className="no-scrollbar h-full overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-2.5 px-3 py-3 sm:px-6 sm:py-5">
            <header className="flex items-center gap-2">
              <button
                onClick={() => navigate({ to: "/" })}
                aria-label="Back"
                className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
              </button>
              <h1 className="font-display text-xl font-extrabold text-[#3b2a5c]">PLAYER PROFILE</h1>
            </header>

            {/* identity */}
            <section className="glass flex items-center gap-3 rounded-[26px] p-3">
              <button onClick={() => setPickerOpen(true)} className="relative shrink-0 active:scale-95">
                <Avatar seed={p.avatarSeed} size={72} className="rounded-[20px]" />
                <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-[#7440D8] text-white shadow">
                  <Pencil className="h-3 w-3" strokeWidth={3} />
                </span>
              </button>
              <div className="min-w-0 flex-1">
                {editing ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      autoFocus
                      value={draft}
                      maxLength={16}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveName()}
                      className="font-display min-w-0 flex-1 rounded-xl border-2 border-white bg-white/85 px-2 py-1 text-base font-extrabold text-[#3b2a5c] outline-none focus:border-[#c77dff]"
                    />
                    <button
                      onClick={saveName}
                      className="grid h-8 w-8 place-items-center rounded-xl bg-[#7440D8] text-white"
                      aria-label="Save name"
                    >
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setDraft(p.name || "");
                      setEditing(true);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <span className="font-display truncate text-xl font-extrabold leading-tight text-[#3b2a5c]">
                      {p.name?.trim() || "Set your name"}
                    </span>
                    <Pencil className="h-3.5 w-3.5 text-[#8a6ab5]" strokeWidth={3} />
                  </button>
                )}
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-display rounded-full bg-[#7440D8] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Level {level}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-extrabold text-amber-600">
                    <Lightbulb className="h-3.5 w-3.5" strokeWidth={3} /> {p.bulbs} bulbs
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/70">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${xpPct}%`, background: "linear-gradient(90deg,#FF8FC7,#9A7BF7)" }}
                  />
                </div>
                <div className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#8a6ab5]">
                  {Math.max(0, p.xp - curBase)} / {Math.max(1, nextBase - curBase)} XP to level {level + 1}
                </div>
              </div>
            </section>

            <section className="grid grid-cols-4 gap-1.5">
              <Stat label="Matches" value={p.matches} />
              <Stat label="Wins" value={p.wins} tone="text-emerald-600" />
              <Stat label="Losses" value={p.losses} tone="text-rose-500" />
              <Stat label="Draws" value={p.draws} />
              <Stat label="Shapes" value={p.shapes} />
              <Stat label="Best" value={p.bestScore} />
              <Stat label="Win rate" value={`${winRate}%`} />
              <Stat label="Streak" value={p.streak} />
            </section>

            {/* bulb history */}
            <section className="glass rounded-[26px] p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                  <Lightbulb className="h-4 w-4 text-amber-500" strokeWidth={2.8} /> Bulb history
                </h2>
                <span className="font-display text-sm font-extrabold text-[#3b2a5c]">{p.bulbs} left</span>
              </div>
              {p.bulbLog.length === 0 ? (
                <p className="text-[11px] font-semibold text-[#8a6ab5]">
                  No bulb activity yet. Win matches to earn bulbs.
                </p>
              ) : (
                <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto no-scrollbar">
                  {p.bulbLog.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between rounded-xl bg-white/55 px-2 py-1 text-[11px] font-bold text-[#4b3670]"
                    >
                      <span className="truncate">{b.reason}</span>
                      <span className="flex items-center gap-2">
                        <span className={b.amount > 0 ? "text-emerald-600" : "text-rose-500"}>
                          {b.amount > 0 ? "+" : ""}
                          {b.amount}
                        </span>
                        <span className="text-[10px] text-[#a893c9]">
                          {new Date(b.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* AI records */}
            <section className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Sparkles className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Rival records
              </h2>
              {faced.length === 0 ? (
                <p className="text-[11px] font-semibold text-[#8a6ab5]">You have not faced a rival yet.</p>
              ) : (
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {faced.map((o) => (
                    <li key={o.id} className="flex items-center gap-2 rounded-xl bg-white/55 px-2 py-1">
                      <Avatar seed={o.avatarSeed} size={26} className="rounded-lg" />
                      <span className="font-display min-w-0 flex-1 truncate text-[12px] font-extrabold text-[#3b2a5c]">
                        {o.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: o.tierColor }}>
                        {p.aiRecords[o.id].won}/{p.aiRecords[o.id].played}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* match history */}
            <section className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Trophy className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Match history
              </h2>
              {p.history.length === 0 ? (
                <p className="text-[11px] font-semibold text-[#8a6ab5]">Your finished matches will appear here.</p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {p.history.map((h) => (
                    <li
                      key={h.matchId}
                      className="flex items-center gap-2 rounded-xl bg-white/55 px-2 py-1.5 text-[11px] font-bold text-[#4b3670]"
                    >
                      <span
                        className={`font-display grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold text-white ${
                          h.placement === 1 ? "bg-amber-400" : h.placement === 2 ? "bg-slate-400" : "bg-[#b3a3cd]"
                        }`}
                      >
                        {h.placement}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {h.mode === "ai" ? "vs CPU" : h.mode === "net" ? "Online" : "Practice"}
                        {h.opponents?.length ? ` · ${h.opponents.join(", ")}` : ""}
                      </span>
                      <span className="font-display shrink-0 text-[#3b2a5c]">{h.score}</span>
                      <span className="shrink-0 text-[10px] text-[#a893c9]">
                        {new Date(h.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="grid grid-cols-2 gap-2 pb-1">
              <GlassButton variant="glass" size="md" onClick={() => navigate({ to: "/settings" })}>
                SETTINGS
              </GlassButton>
              <GlassButton variant="primary" size="md" onClick={() => navigate({ to: "/play" })}>
                PLAY
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>

      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <div className="absolute inset-0 bg-[#2b1846]/45 backdrop-blur-sm" onClick={() => setPickerOpen(false)} />
          <div className="glass sr-pop relative w-full max-w-md rounded-[28px] p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <h3 className="font-display text-lg font-extrabold text-[#3b2a5c]">Choose your avatar</h3>
              <button onClick={() => setPickerOpen(false)} aria-label="Close" className="text-[#6b5a8a]">
                <X className="h-5 w-5" strokeWidth={3} />
              </button>
            </div>
            <div className="grid max-h-[60vh] grid-cols-5 gap-1.5 overflow-y-auto no-scrollbar sm:grid-cols-8">
              {AVATAR_SEEDS.map((seed) => (
                <button
                  key={seed}
                  onClick={() => pickAvatar(seed)}
                  className={`rounded-xl transition active:scale-95 ${
                    p.avatarSeed === seed ? "ring-[3px] ring-[#c77dff]" : ""
                  }`}
                >
                  <Avatar seed={seed} size={52} className="w-full rounded-xl" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
