import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Bot,
  Lightbulb,
  Play,
  Settings as SettingsIcon,
  Sparkles,
  Trophy,
  User,
  Users,
} from "lucide-react";
import Avatar from "@/components/game/Avatar";
import Logo from "@/components/game/Logo";
import ThemeBackground, { THEMES } from "@/components/game/ThemeBackground";
import { GlassLink } from "@/components/game/GlassButton";
import { DEFAULT_PROFILE, levelFromXp, loadProfile } from "@/lib/game/storage";
import { OPPONENTS } from "@/lib/game/opponents";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SHARD RUSH — Place Smart. Race Fast." },
      {
        name: "description",
        content:
          "A competitive glass-shard puzzle race. Fill the silhouette, beat the clock and outpace up to three rivals.",
      },
    ],
  }),
  component: HomePage,
});

function StatPill({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/60 px-2 py-1.5 text-center">
      <div className="font-display text-lg font-extrabold leading-none text-[#3b2a5c]">{value}</div>
      <div className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">{label}</div>
    </div>
  );
}

const ROTATE_MS = 7000;

function HomePage() {
  const [p, setP] = useState(DEFAULT_PROFILE);
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    const saved = loadProfile();
    setP(saved);
    setTheme(saved.settings.theme);
  }, []);

  // silent crossfade through every theme — homepage only
  useEffect(() => {
    const id = setInterval(() => {
      setTheme((cur) => {
        const i = THEMES.findIndex((t) => t.id === cur);
        return THEMES[(i + 1) % THEMES.length].id;
      });
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  const level = levelFromXp(p.xp);
  const winRate = p.matches ? Math.round((p.wins / p.matches) * 100) : 0;
  const displayName = p.name?.trim() || "Set your name";

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={theme || p.settings.theme}>
        <div className="no-scrollbar h-full overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-3 px-3 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-5">
            {/* top bar */}
            <header className="flex shrink-0 items-center justify-between gap-2">
              <Link
                to="/profile"
                className="glass flex min-w-0 items-center gap-2 rounded-2xl p-1.5 pr-3 transition active:scale-95"
              >
                <Avatar seed={p.avatarSeed} size={40} className="rounded-xl shadow-sm" />
                <span className="min-w-0 leading-tight">
                  <span className="font-display block max-w-[130px] truncate text-sm font-extrabold text-[#3b2a5c]">
                    {displayName}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                    Level {level}
                  </span>
                </span>
              </Link>

              <div className="flex items-center gap-2">
                <div className="glass flex items-center gap-1.5 rounded-2xl px-3 py-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" strokeWidth={2.8} />
                  <span className="font-display text-base font-extrabold text-[#3b2a5c]">{p.bulbs}</span>
                </div>
                <Link
                  to="/settings"
                  aria-label="Settings"
                  className="glass grid h-10 w-10 place-items-center rounded-2xl text-[#4b3670] transition active:scale-95"
                >
                  <SettingsIcon className="h-5 w-5" strokeWidth={2.6} />
                </Link>
              </div>
            </header>

            {/* main menu */}
            <main className="flex flex-1 flex-col items-center justify-center gap-3 sm:gap-4">
              <Logo />

              <div className="sr-rise flex flex-col items-center gap-1.5 text-center" style={{ animationDelay: "0.15s" }}>
                <div className="glass rounded-full px-4 py-1.5">
                  <span className="font-display text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#8a3fb0] sm:text-sm">
                    Place smart. Race fast.
                  </span>
                </div>
                <p className="max-w-[24rem] text-[13px] font-semibold leading-snug text-[#5d4680] sm:text-sm">
                  Snap glass shards into the silhouette and finish more shapes than anyone before the clock runs out.
                </p>
              </div>

              <div className="sr-rise flex w-full max-w-[19.5rem] flex-col items-stretch gap-3 sm:max-w-md" style={{ animationDelay: "0.25s" }}>
                <GlassLink
                  to="/single"
                  variant="primary"
                  size="xl"
                  icon={Play}
                  className="w-full border-2 border-white text-[1.25rem]"
                >
                  PLAY NOW
                </GlassLink>
                <GlassLink
                  to="/play"
                  variant="blue"
                  size="lg"
                  icon={Bot}
                  className="w-full border-2 border-white text-[1rem]"
                >
                  PLAY WITH ROBOT
                </GlassLink>
                <GlassLink
                  to="/friends"
                  variant="teal"
                  size="lg"
                  icon={Users}
                  className="w-full border-2 border-white text-[1rem]"
                >
                  PLAY WITH FRIENDS
                </GlassLink>
              </div>

              <nav className="grid w-full max-w-md grid-cols-4 gap-2">
                {[
                  { to: "/profile", label: "Profile", icon: User },
                  { to: "/leaderboard", label: "Ranks", icon: Trophy },
                  { to: "/how-to-play", label: "How to Play", icon: BookOpen },
                  { to: "/settings", label: "Settings", icon: SettingsIcon },
                ].map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="glass flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-[#4b3670] transition active:scale-95"
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2.6} />
                    <span className="w-full text-center text-[9px] font-extrabold uppercase leading-tight tracking-normal">
                      {label}
                    </span>
                  </Link>
                ))}
              </nav>
            </main>

            {/* cards below the menu */}
            <section className="grid w-full gap-3 md:grid-cols-2">
              <div className="glass rounded-[24px] p-3">
                <div className="mb-2 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#c13be8]" strokeWidth={2.8} />
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                    Your record
                  </h2>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <StatPill label="Matches" value={p.matches} />
                  <StatPill label="Win rate" value={`${winRate}%`} />
                  <StatPill label="Best" value={p.bestScore} />
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <div className="flex items-center justify-between rounded-2xl bg-white/55 px-2.5 py-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7b5aa8]">Shapes</span>
                    <span className="font-display text-sm font-extrabold text-[#3b2a5c]">{p.shapes}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/55 px-2.5 py-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7b5aa8]">Streak</span>
                    <span className="font-display text-sm font-extrabold text-[#3b2a5c]">{p.streak}</span>
                  </div>
                </div>
              </div>

              <div className="glass rounded-[24px] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                    Rival ladder
                  </h2>
                  <Link to="/leaderboard" className="text-[10px] font-extrabold uppercase tracking-wider text-[#c13be8]">
                    See all
                  </Link>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {[...OPPONENTS]
                    .slice(-3)
                    .reverse()
                    .map((o) => (
                      <li key={o.id} className="flex items-center gap-2 rounded-2xl bg-white/55 px-2 py-1">
                        <Avatar seed={o.avatarSeed} size={30} className="rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <div className="font-display truncate text-[13px] font-extrabold leading-tight text-[#3b2a5c]">
                            {o.name}
                          </div>
                          <div
                            className="text-[9px] font-extrabold uppercase tracking-wider"
                            style={{ color: o.tierColor }}
                          >
                            {o.tierName}
                          </div>
                        </div>
                        <span className="font-display text-[13px] font-extrabold text-[#6b4a9c]">{o.accuracy}%</span>
                      </li>
                    ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
