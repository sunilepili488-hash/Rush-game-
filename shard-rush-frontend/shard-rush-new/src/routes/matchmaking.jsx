import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Users, X } from "lucide-react";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import { DEFAULT_PROFILE, loadProfile, updateProfile } from "@/lib/game/storage";
import { durationLabel } from "@/lib/game/rewards";
import { useQueue } from "@/lib/game/useRoom";

export const Route = createFileRoute("/matchmaking")({
  validateSearch: (s) => ({
    d: s.d !== undefined ? Number(s.d) : undefined,
    count: s.count !== undefined ? Number(s.count) : undefined,
  }),
  head: () => ({ meta: [{ title: "Online Match — SHARD RUSH" }] }),
  component: MatchmakingPage,
});

function guestName() {
  return `Guest ${Math.floor(1000 + Math.random() * 9000)}`;
}

function MatchmakingPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const durationSec = Math.min(7200, Math.max(60, Number(search.d) || 180));
  const capacity = Math.min(4, Math.max(2, Number(search.count) || 2));
  const [profile, setProfile] = useState(null);

  // guests are real players too — they get a name instead of being sent to a form
  useEffect(() => {
    const saved = loadProfile();
    setProfile(saved.name?.trim() ? saved : updateProfile({ name: guestName() }));
  }, []);

  const { queue, status, start, stop } = useQueue(
    `q${capacity}`,
    profile || DEFAULT_PROFILE,
    capacity,
    durationSec,
    (msg) => {
      stop();
      navigate({
        to: "/game",
        search: { room: msg.code, d: msg.durationSec || durationSec, n: msg.capacity || capacity, auto: 1 },
      });
    }
  );

  // instant matchmaking: entering the page is joining the queue
  useEffect(() => {
    if (profile?.name?.trim()) start();
  }, [profile?.name, start]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={(profile || DEFAULT_PROFILE).settings.theme}>
        <div className="no-scrollbar flex h-full flex-col overflow-y-auto">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-3 py-3 sm:px-6 sm:py-6">
            <header className="flex items-center gap-2">
              <button
                onClick={() => {
                  stop();
                  navigate({ to: "/friends" });
                }}
                aria-label="Cancel search"
                className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
              </button>
              <div>
                <h1 className="font-display text-xl font-extrabold leading-none text-[#3b2a5c]">ONLINE MATCH</h1>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                  {capacity} players · {durationLabel(durationSec)}
                </p>
              </div>
            </header>

            <div className="glass flex flex-col items-center rounded-[28px] p-5 text-center">
            <div className="relative grid h-24 w-24 place-items-center">
              <span className="absolute inset-0 rounded-full bg-[#f0e2ff]" />
              <span className="sr-pulse absolute inset-0 rounded-full" />
              <Loader2 className="relative h-10 w-10 animate-spin text-[#7440D8]" strokeWidth={2.6} />
            </div>
            <div className="font-display mt-3 text-2xl font-extrabold text-[#3b2a5c]">
              {Math.min(queue.count, capacity)} OF {capacity} PLAYERS FOUND
            </div>
            <p className="mt-1 text-[11px] font-semibold text-[#6b5a8a]">
              {status === "matched"
                ? "Match found — starting now…"
                : "The match starts by itself the moment everyone is in."}
            </p>

            <div className="mt-3 flex w-full flex-wrap items-center justify-center gap-1.5">
              {(queue.players || []).map((p, i) => (
                <span key={i} className="flex items-center gap-1.5 rounded-full bg-white/70 py-1 pl-1 pr-2.5">
                  <Avatar seed={p.avatarSeed} size={22} className="rounded-full" />
                  <span className="font-display text-[11px] font-extrabold text-[#3b2a5c]">{p.name}</span>
                </span>
              ))}
              {Array.from({ length: Math.max(0, capacity - (queue.count || 0)) }, (_, i) => (
                <span
                  key={`slot-${i}`}
                  className="grid h-8 w-8 place-items-center rounded-full border-2 border-dashed border-white/80 text-[#b3a3cd]"
                >
                  <Users className="h-3.5 w-3.5" strokeWidth={2.6} />
                </span>
              ))}
            </div>

            <GlassButton
              variant="glass"
              size="md"
              icon={X}
              className="mt-4 w-full"
              onClick={() => {
                stop();
                navigate({ to: "/friends" });
              }}
            >
              CANCEL SEARCH
            </GlassButton>
            </div>
          </div>
        </div>
      </ThemeBackground>
    </div>
  );
}
