import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Download, Info, Music, Palette, ShieldAlert, Sparkles, Trash2, Volume2 } from "lucide-react";
import ThemeBackground, { THEMES } from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import ConfirmDialog from "@/components/game/ConfirmDialog";
import SourceExport from "@/components/game/SourceExport";
import { DEFAULT_PROFILE, levelFromXp, loadProfile, updateProfile, updateSettings } from "@/lib/game/storage";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — SHARD RUSH" }] }),
  component: SettingsPage,
});

function Toggle({ label, icon: Icon, value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex w-full items-center gap-2 rounded-2xl bg-white/55 px-3 py-2 text-left transition active:scale-[0.99]"
    >
      {Icon ? <Icon className="h-4 w-4 text-[#8a6ab5]" strokeWidth={2.6} /> : null}
      <span className="flex-1 text-[12px] font-extrabold uppercase tracking-wider text-[#5b4680]">{label}</span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          value ? "bg-[#7440D8]" : "bg-[#d8c9ef]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            value ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function SettingsPage() {
  const navigate = useNavigate();
  const [p, setP] = useState(DEFAULT_PROFILE);
  const [reset, setReset] = useState(false);

  useEffect(() => {
    setP(loadProfile());
  }, []);

  const set = (patch) => setP(updateSettings(patch));
  const level = levelFromXp(p.xp);

  const resetAll = () => {
    const fresh = { ...DEFAULT_PROFILE, settings: { ...DEFAULT_PROFILE.settings, theme: p.settings.theme } };
    updateProfile(fresh);
    setP(loadProfile());
    setReset(false);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={p.settings.theme}>
        <div className="no-scrollbar h-full overflow-y-auto">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-2.5 px-3 py-3 sm:px-6 sm:py-5">
            <header className="flex items-center gap-2">
              <button
                onClick={() => navigate({ to: "/" })}
                aria-label="Back"
                className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
              </button>
              <h1 className="font-display text-xl font-extrabold text-[#3b2a5c]">SETTINGS</h1>
            </header>

            <section className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Palette className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Background theme
              </h2>
              <div className="grid grid-cols-4 gap-1.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => set({ theme: t.id })}
                    className={`relative flex flex-col items-center gap-1 rounded-2xl p-1.5 transition active:scale-95 ${
                      p.settings.theme === t.id ? "ring-[3px] ring-[#c77dff]" : ""
                    }`}
                  >
                    <span
                      className="h-9 w-full rounded-xl border border-white shadow-inner"
                      style={{ background: `linear-gradient(160deg, ${t.glow}, ${t.accent})` }}
                    />
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#5b4680]">
                      {t.name}
                    </span>
                    {p.settings.theme === t.id && (
                      <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-[#7440D8] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={4} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[10px] font-bold text-[#8a6ab5]">
                In matches the background shifts to a new theme each time you complete a silhouette.
              </p>
            </section>

            <section className="glass flex flex-col gap-1.5 rounded-[26px] p-3">
              <h2 className="font-display mb-1 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Volume2 className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Audio & graphics
              </h2>
              <Toggle label="Music" icon={Music} value={p.settings.music} onChange={(v) => set({ music: v })} />
              <Toggle label="Sound effects" icon={Volume2} value={p.settings.sfx} onChange={(v) => set({ sfx: v })} />
              <Toggle
                label="Reduced motion"
                icon={Sparkles}
                value={p.settings.reduceMotion}
                onChange={(v) => set({ reduceMotion: v })}
              />
              <div className="flex items-center gap-2 rounded-2xl bg-white/55 px-3 py-2">
                <Sparkles className="h-4 w-4 text-[#8a6ab5]" strokeWidth={2.6} />
                <span className="flex-1 text-[12px] font-extrabold uppercase tracking-wider text-[#5b4680]">
                  Graphics
                </span>
                <div className="flex gap-1">
                  {["low", "medium", "high"].map((g) => (
                    <button
                      key={g}
                      onClick={() => set({ graphics: g })}
                      className={`font-display rounded-lg px-2 py-1 text-[10px] font-extrabold uppercase transition ${
                        p.settings.graphics === g ? "bg-[#7440D8] text-white" : "bg-white/80 text-[#4b3670]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-2 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                Account
              </h2>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="rounded-2xl bg-white/55 px-2 py-2 text-center">
                  <div className="font-display truncate text-sm font-extrabold text-[#3b2a5c]">
                    {p.name?.trim() || "—"}
                  </div>
                  <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Name</div>
                </div>
                <div className="rounded-2xl bg-white/55 px-2 py-2 text-center">
                  <div className="font-display text-sm font-extrabold text-[#3b2a5c]">{level}</div>
                  <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Level</div>
                </div>
                <div className="rounded-2xl bg-white/55 px-2 py-2 text-center">
                  <div className="font-display text-sm font-extrabold text-[#3b2a5c]">{p.matches}</div>
                  <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">Matches</div>
                </div>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[10px] font-semibold leading-snug text-[#8a6ab5]">
                <Info className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={3} />
                Profile, stats, bulbs and preferences are saved on this device.
              </p>
            </section>

            <section className="cartoon-panel p-3">
              <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <Download className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Export game
              </h2>
              <SourceExport />
            </section>

            <section className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                <ShieldAlert className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} /> Developer
              </h2>
              <GlassButton
                variant="glass"
                size="sm"
                icon={Trash2}
                className="w-full text-rose-600"
                onClick={() => setReset(true)}
              >
                Reset local progress
              </GlassButton>
            </section>

            <div className="pb-1">
              <GlassButton variant="primary" size="lg" className="w-full" onClick={() => navigate({ to: "/" })}>
                DONE
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>

      <ConfirmDialog
        open={reset}
        title="Reset local progress?"
        message="This clears your name, stats, bulbs and match history on this device."
        confirmLabel="Reset"
        onCancel={() => setReset(false)}
        onConfirm={resetAll}
      />
    </div>
  );
}
