import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bot, Check, Play, Timer, Users } from "lucide-react";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import NameGate from "@/components/game/NameGate";
import { DEFAULT_PROFILE, loadProfile } from "@/lib/game/storage";
import { durationLabel } from "@/lib/game/rewards";
import { OPPONENTS } from "@/lib/game/opponents";

export const Route = createFileRoute("/play")({
  head: () => ({ meta: [{ title: "Robot Match — SHARD RUSH" }] }),
  component: RobotSetupPage,
});

const LENGTHS = [
  { id: "quick", label: "QUICK", desc: "1 minute", sec: 60 },
  { id: "standard", label: "STANDARD", desc: "3 minutes", sec: 180 },
  { id: "long", label: "LONG", desc: "5 minutes", sec: 300 },
  { id: "custom", label: "CUSTOM", desc: "Your clock", sec: null },
];

const SEATS = [2, 3, 4];

/** All 20 rivals, grouped by their existing difficulty tiers. */
const TIER_GROUPS = OPPONENTS.reduce((acc, o) => {
  const group = acc.find((g) => g.name === o.tierName);
  if (group) group.players.push(o);
  else acc.push({ name: o.tierName, color: o.tierColor, players: [o] });
  return acc;
}, []);

function RobotSetupPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [durationSec, setDurationSec] = useState(180);
  const [custom, setCustom] = useState(false);
  const [customMin, setCustomMin] = useState("2");
  const [players, setPlayers] = useState(2);
  const [picked, setPicked] = useState([]);
  const [gate, setGate] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const required = players - 1;
  const ready = picked.length === required;

  const applyCustom = (value) => {
    const m = Math.min(120, Math.max(1, Math.round(Number(value) || 1)));
    setCustomMin(String(m));
    setDurationSec(m * 60);
  };

  const choosePlayers = (n) => {
    setPlayers(n);
    setPicked((prev) => prev.slice(0, n - 1));
  };

  const toggle = (id) => {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= required) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const start = () => {
    if (!ready) return;
    if (!profile.name?.trim()) {
      setGate(true);
      return;
    }
    navigate({ to: "/game", search: { d: durationSec, mode: "ai", o: picked.join(",") } });
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={profile.settings.theme}>
        <div className="no-scrollbar h-full overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-3 px-3 py-3 sm:px-6 sm:py-6">
            <header className="flex items-center gap-2">
              <button
                onClick={() => navigate({ to: "/" })}
                aria-label="Back"
                className="glass grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[#4b3670] transition active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-xl font-extrabold leading-none text-[#3b2a5c] sm:text-2xl">
                  ROBOT MATCH
                </h1>
                <p className="mt-1 text-[11px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
                  Clock · players · rivals
                </p>
              </div>
            </header>

            <section className="glass rounded-[26px] p-3.5">
              <h2 className="font-display mb-2.5 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Timer className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Match length
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {LENGTHS.map((l) => {
                  const active = l.sec === null ? custom : !custom && durationSec === l.sec;
                  return (
                    <button
                      key={l.id}
                      onClick={() => {
                        if (l.sec === null) {
                          setCustom(true);
                          applyCustom(customMin);
                        } else {
                          setCustom(false);
                          setDurationSec(l.sec);
                        }
                      }}
                      className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-2 py-2 transition duration-150 ${
                        active
                          ? "bg-[linear-gradient(180deg,#BC9BFF,#8A55EE)] text-white shadow-[0_2px_10px_rgba(116,64,216,0.26)]"
                          : "border border-white bg-white/75 text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.1)] hover:bg-white/90"
                      }`}
                    >
                      <span className="font-display text-[13px] font-extrabold leading-tight">{l.label}</span>
                      <span className={`mt-0.5 text-[11px] font-bold ${active ? "text-white/85" : "text-[#8a6ab5]"}`}>
                        {l.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {custom && (
                <div className="sr-rise mt-2.5 flex items-center gap-2 rounded-2xl bg-white/70 p-2.5">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#7b5aa8]">
                    Minutes
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={customMin}
                    onChange={(e) => {
                      const v = e.target.value;
                      setCustomMin(v);
                      const n = Number(v);
                      if (Number.isFinite(n) && n >= 1) setDurationSec(Math.min(120, Math.round(n)) * 60);
                    }}
                    onBlur={() => applyCustom(customMin)}
                    className="font-display ml-auto w-20 rounded-xl border-2 border-white bg-white px-2 py-1.5 text-center text-base font-extrabold text-[#3b2a5c] outline-none focus:border-[#c77dff]"
                  />
                </div>
              )}
            </section>

            <section className="glass rounded-[26px] p-3.5">
              <h2 className="font-display mb-2.5 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Users className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Players
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {SEATS.map((n) => {
                  const active = players === n;
                  return (
                    <button
                      key={n}
                      onClick={() => choosePlayers(n)}
                      className={`flex min-h-[70px] flex-col items-center justify-center rounded-2xl px-1 transition duration-150 ${
                        active
                          ? "bg-[linear-gradient(180deg,#FF8AC8,#F1549F)] text-white shadow-[0_2px_10px_rgba(216,53,140,0.24)]"
                          : "border border-white bg-white/75 text-[#4b3670] shadow-[0_1px_4px_rgba(90,60,150,0.1)] hover:bg-white/90"
                      }`}
                    >
                      <span className="font-display text-lg font-extrabold leading-none">{n}P</span>
                      <span className={`mt-1 text-[10px] font-bold ${active ? "text-white/85" : "text-[#8a6ab5]"}`}>
                        1 you + {n - 1} bot{n - 1 > 1 ? "s" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 flex items-center justify-center gap-1.5 rounded-2xl bg-white/60 px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-[#6b4a9c]">
                <Bot className="h-3.5 w-3.5" strokeWidth={2.8} /> {players} players · {durationLabel(durationSec)}
              </p>
            </section>

            <section className="glass rounded-[26px] p-3.5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                  <Bot className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Rivals
                </h2>
                <span
                  className={`font-display rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                    ready ? "bg-emerald-100 text-emerald-700" : "bg-white/80 text-[#6b4a9c]"
                  }`}
                >
                  {picked.length}/{required} picked
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {TIER_GROUPS.map((g) => (
                  <div key={g.name}>
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: g.color }} />
                      <span
                        className="text-[9px] font-extrabold uppercase tracking-[0.18em]"
                        style={{ color: g.color }}
                      >
                        {g.name}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {g.players.map((o) => {
                        const active = picked.includes(o.id);
                        return (
                          <button
                            key={o.id}
                            onClick={() => toggle(o.id)}
                            aria-pressed={active}
                            aria-label={`${o.name} · ${o.tierName}`}
                            className={`flex items-center gap-1.5 rounded-xl p-1.5 text-left transition duration-150 ${
                              active ? "bg-white ring-2 ring-[#8A55EE]" : "bg-white/55 hover:bg-white/85"
                            }`}
                          >
                            <Avatar seed={o.avatarSeed} size={32} className="rounded-lg" />
                            <span className="min-w-0 flex-1">
                              <span className="font-display block truncate text-[12px] font-extrabold leading-tight text-[#3b2a5c]">
                                {o.name}
                              </span>
                              <span className="block truncate text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
                                <span style={{ color: o.tierColor }}>{o.tierName}</span> · {o.accuracy}%
                              </span>
                            </span>
                            {active && <Check className="h-4 w-4 shrink-0 text-[#8A55EE]" strokeWidth={3.2} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-auto pt-1">
              <GlassButton variant="primary" size="xl" icon={Play} className="w-full" onClick={start} disabled={!ready}>
                {ready ? "START GAME" : `PICK ${required - picked.length} RIVAL${required - picked.length > 1 ? "S" : ""}`}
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
