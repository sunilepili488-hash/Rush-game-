import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Lightbulb, MousePointerClick, Shapes, Timer, Trophy, Users } from "lucide-react";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";

export const Route = createFileRoute("/how-to-play")({
  head: () => ({ meta: [{ title: "How to Play — SHARD RUSH" }] }),
  component: HowToPlay,
});

const STEPS = [
  {
    icon: Shapes,
    title: "Read the silhouette",
    text: "Every puzzle is a 10×10 glass board with a target outline. Only the outlined cells need filling.",
  },
  {
    icon: MousePointerClick,
    title: "Drag a shard into place",
    text: "Drag a shard from your tray onto the board, or tap a shard then tap a cell. Green preview means it fits.",
  },
  {
    icon: Trophy,
    title: "Score and finish",
    text: "Every filled cell is 10 points. Filling the whole silhouette adds a 100 point bonus and a brand new puzzle.",
  },
  {
    icon: Lightbulb,
    title: "Use a hint bulb",
    text: "Tap a shard, then tap the bulb counter. One bulb snaps that shard into a legal spot. No bulb is spent if nothing fits.",
  },
  {
    icon: Timer,
    title: "Beat the clock",
    text: "The match clock runs for everyone at the same time. When it hits zero, the highest score wins.",
  },
  {
    icon: Users,
    title: "Take on rivals",
    text: "Play solo, challenge up to three CPU rivals, or open a private room and invite friends with a code or QR.",
  },
];

function HowToPlay() {
  const navigate = useNavigate();

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme="mint">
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
              <h1 className="font-display text-xl font-extrabold text-[#3b2a5c]">HOW TO PLAY</h1>
            </header>

            <div className="glass rounded-[26px] p-3 text-center">
              <div className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-[#8a3fb0]">
                Place smart. Race fast.
              </div>
              <p className="mt-1 text-[12px] font-semibold leading-snug text-[#6b5a8a]">
                SHARD RUSH is a speed puzzle race. Fill your glass silhouette before your rivals fill theirs.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.title} className="glass flex gap-2.5 rounded-[22px] p-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#efe4ff] text-[#7440D8]">
                      <Icon className="h-5 w-5" strokeWidth={2.6} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-[13px] font-extrabold leading-tight text-[#3b2a5c]">
                        {s.title}
                      </h2>
                      <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#6b5a8a]">{s.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="glass rounded-[26px] p-3">
              <h2 className="font-display mb-1.5 text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                Scoring
              </h2>
              <ul className="flex flex-col gap-1 text-[11px] font-semibold text-[#5b4680]">
                <li className="flex justify-between rounded-xl bg-white/55 px-2 py-1">
                  <span>Each filled cell</span>
                  <span className="font-display font-extrabold text-[#3b2a5c]">+10</span>
                </li>
                <li className="flex justify-between rounded-xl bg-white/55 px-2 py-1">
                  <span>Completed silhouette</span>
                  <span className="font-display font-extrabold text-[#3b2a5c]">+100</span>
                </li>
                <li className="flex justify-between rounded-xl bg-white/55 px-2 py-1">
                  <span>Removing a shard</span>
                  <span className="font-display font-extrabold text-rose-500">−10 per cell</span>
                </li>
                <li className="flex justify-between rounded-xl bg-white/55 px-2 py-1">
                  <span>Win vs CPU (beginner → grandmaster)</span>
                  <span className="font-display font-extrabold text-amber-600">1 → 6 bulbs</span>
                </li>
              </ul>
            </div>

            <div className="pb-1">
              <GlassButton variant="primary" size="lg" className="w-full" onClick={() => navigate({ to: "/play" })}>
                GOT IT — LET'S PLAY
              </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
