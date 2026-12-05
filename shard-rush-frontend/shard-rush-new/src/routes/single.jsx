import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, Play } from "lucide-react";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import { DEFAULT_PROFILE, loadProfile } from "@/lib/game/storage";
import { formatDuration } from "@/lib/game/rewards";

export const Route = createFileRoute("/single")({
  head: () => ({ meta: [{ title: "Single Player — SHARD RUSH" }] }),
  component: SingleSetupPage,
});

const LENGTHS = [
  { id: "quick", label: "QUICK", desc: "1 minute", min: 1 },
  { id: "standard", label: "STANDARD", desc: "3 minutes", min: 3 },
  { id: "long", label: "LONG", desc: "5 minutes", min: 5 },
  { id: "custom", label: "CUSTOM", desc: "Your timer", min: null },
];

function SingleSetupPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [minutes, setMinutes] = useState(3);
  const [custom, setCustom] = useState(false);
  const [customMin, setCustomMin] = useState("2");

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const applyCustom = (value) => {
    const m = Math.min(120, Math.max(1, Math.round(Number(value) || 1)));
    setCustomMin(String(m));
    setMinutes(m);
  };

  const start = () => navigate({ to: "/solo", search: { auto: 1, m: minutes } });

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
                  SINGLE PLAYER
                </h1>
                <p className="mt-1 text-[11px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
                  Pick your clock
                </p>
              </div>
            </header>

            <section className="glass rounded-[26px] p-3.5">
              <h2 className="font-display mb-2.5 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Clock className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Match length
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {LENGTHS.map((l) => {
                  const active = l.min === null ? custom : !custom && minutes === l.min;
                  return (
                    <button
                      key={l.id}
                      onClick={() => {
                        if (l.min === null) {
                          setCustom(true);
                          applyCustom(customMin);
                        } else {
                          setCustom(false);
                          setMinutes(l.min);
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
                      if (Number.isFinite(n) && n >= 1) setMinutes(Math.min(120, Math.round(n)));
                    }}
                    onBlur={() => applyCustom(customMin)}
                    className="font-display ml-auto w-20 rounded-xl border-2 border-white bg-white px-2 py-1.5 text-center text-base font-extrabold text-[#3b2a5c] outline-none focus:border-[#c77dff]"
                  />
                </div>
              )}

              <p className="font-display mt-2.5 rounded-2xl bg-white/60 px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-[#6b4a9c]">
                Match clock · {formatDuration(minutes * 60)}
              </p>
            </section>

            <div className="mt-auto pt-1">
              <GlassButton variant="primary" size="xl" icon={Play} className="w-full" onClick={start}>
                START GAME
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
