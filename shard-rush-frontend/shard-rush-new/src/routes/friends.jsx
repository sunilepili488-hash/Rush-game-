import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Copy, Crown, Globe, LogIn, Plus, QrCode, Users, X } from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/game/Avatar";
import ThemeBackground from "@/components/game/ThemeBackground";
import { GlassButton } from "@/components/game/GlassButton";
import NameGate from "@/components/game/NameGate";
import { DEFAULT_PROFILE, loadProfile } from "@/lib/game/storage";
import { inviteUrl, makeRoomCode, qrUrl, useRoom } from "@/lib/game/useRoom";

export const Route = createFileRoute("/friends")({
  validateSearch: (s) => ({
    d: s.d !== undefined ? Number(s.d) : undefined,
    join: typeof s.join === "string" ? s.join : undefined,
  }),
  head: () => ({ meta: [{ title: "Play With Friends — SHARD RUSH" }] }),
  component: FriendsPage,
});

function FriendsPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const durationSec = Math.min(7200, Math.max(60, Number(search.d) || 60));
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [code, setCode] = useState((search.join || "").toUpperCase());
  const [joinInput, setJoinInput] = useState("");
  const [gate, setGate] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [onlinePlayers, setOnlinePlayers] = useState(2);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const { state, seat, status, error, send } = useRoom(code, profile, {
    onKicked: () => {
      toast("The host removed you from the room");
      setCode("");
    },
  });

  const players = state?.players || [];
  const me = players.find((p) => p.seat === seat);
  const isHost = state && seat && state.hostSeat === seat;
  const capacity = state?.capacity || 2;
  const allReady = players.length === capacity && players.every((p) => p.ready);

  useEffect(() => {
    if (state?.status === "playing") {
      navigate({
        to: "/game",
        search: { room: code, d: state.durationSec },
      });
    }
  }, [state?.status, state?.durationSec, code, navigate]);

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied`);
    } catch {
      toast("Copy failed — long-press to copy", { description: text });
    }
  };

  const createRoom = () => {
    if (!profile.name?.trim()) {
      setGate(true);
      return;
    }
    setCode(makeRoomCode());
  };

  const joinRoom = () => {
    const clean = joinInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (clean.length !== 6) {
      toast("Room codes are 6 characters");
      return;
    }
    if (!profile.name?.trim()) {
      setGate(true);
      return;
    }
    setCode(clean);
  };

  /* ---------------- entry ---------------- */
  if (!code) {
    return (
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <ThemeBackground theme={profile.settings.theme}>
          <div className="no-scrollbar h-full overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-3 px-3 py-3 sm:px-6 sm:py-6">
              <header className="flex items-center gap-2">
                <button
                  onClick={() => navigate({ to: "/" })}
                  aria-label="Back"
                  className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
                </button>
                <div>
                  <h1 className="font-display text-xl font-extrabold leading-none text-[#3b2a5c]">PLAY WITH FRIENDS</h1>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                    Online or private room · up to 4P
                  </p>
                </div>
              </header>

              <section className="glass rounded-[26px] p-3.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(180deg,#7CC8FF,#3B87E6)] text-white">
                    <Globe className="h-5 w-5" strokeWidth={2.6} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-extrabold leading-none text-[#3b2a5c]">
                      ONLINE MATCH
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#6b5a8a]">
                      Real players, 2P to 4P.
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      onClick={() => setOnlinePlayers(n)}
                      className={`font-display rounded-xl py-2 text-sm font-extrabold transition duration-150 ${
                        onlinePlayers === n
                          ? "bg-[linear-gradient(180deg,#7CC8FF,#3B87E6)] text-white shadow-[0_2px_8px_rgba(47,111,214,0.22)]"
                          : "border border-white bg-white/80 text-[#4b3670] hover:bg-white/95"
                      }`}
                    >
                      {n}P
                    </button>
                  ))}
                </div>
                <GlassButton
                  variant="blue"
                  size="lg"
                  className="mt-2.5 w-full"
                  onClick={() => navigate({ to: "/matchmaking", search: { d: 180, count: onlinePlayers } })}
                >
                  FIND MATCH
                </GlassButton>
              </section>

              <section className="glass rounded-[26px] p-3.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(180deg,#FF8AC8,#F1549F)] text-white">
                    <QrCode className="h-5 w-5" strokeWidth={2.6} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-extrabold leading-none text-[#3b2a5c]">
                      PRIVATE ROOM
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#6b5a8a]">
                      Share a code or QR with friends.
                    </p>
                  </div>
                </div>
                <GlassButton variant="primary" size="lg" icon={Plus} className="mt-2.5 w-full" onClick={createRoom}>
                  CREATE ROOM
                </GlassButton>
                <h3 className="font-display mb-1.5 mt-3 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#6b4a9c]">
                  <LogIn className="h-3.5 w-3.5" strokeWidth={2.8} /> Join a room
                </h3>
                <input
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder="ROOM CODE"
                  className="font-display w-full rounded-2xl border-2 border-white bg-white/80 px-3 py-3 text-center text-xl font-extrabold uppercase tracking-[0.3em] text-[#3b2a5c] outline-none placeholder:text-[#c3b3d9] focus:border-[#c77dff]"
                />
                <GlassButton variant="blue" size="lg" className="mt-2 w-full" onClick={joinRoom}>
                  JOIN ROOM
                </GlassButton>
              </section>
            </div>
          </div>
        </ThemeBackground>

        <NameGate
          open={gate}
          onClose={() => setGate(false)}
          onSaved={(p) => {
            setProfile(p);
            setGate(false);
          }}
        />
      </div>
    );
  }

  /* ---------------- lobby ---------------- */
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <ThemeBackground theme={profile.settings.theme}>
        <div className="no-scrollbar h-full overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-2.5 px-3 py-3 sm:px-6 sm:py-5">
            <header className="flex items-center gap-2">
              <button
                onClick={() => {
                  send({ type: "ready", ready: false });
                  setCode("");
                }}
                aria-label="Leave room"
                className="glass grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-[#4b3670] active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.8} />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-lg font-extrabold leading-none text-[#3b2a5c]">ROOM LOBBY</h1>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#8a6ab5]">
                  {status === "connected" ? `${players.length} of ${capacity} joined` : "Connecting…"}
                </p>
              </div>
              <span
                className={`h-2.5 w-2.5 rounded-full ${status === "connected" ? "bg-emerald-400" : "bg-amber-400"}`}
              />
            </header>

            <div className="glass rounded-[26px] p-3 text-center">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#8a6ab5]">Room code</div>
              <div className="font-display mt-1 text-4xl font-extrabold tracking-[0.3em] text-[#3b2a5c]">{code}</div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                <GlassButton variant="glass" size="sm" icon={Copy} onClick={() => copy(code, "Code")}>
                  CODE
                </GlassButton>
                <GlassButton
                  variant="glass"
                  size="sm"
                  icon={Copy}
                  onClick={() => copy(inviteUrl(code), "Invite link")}
                >
                  LINK
                </GlassButton>
                <GlassButton variant="glass" size="sm" icon={QrCode} onClick={() => setQrOpen(true)}>
                  QR
                </GlassButton>
              </div>
            </div>

            {isHost && (
              <div className="glass flex items-center gap-2 rounded-2xl p-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7b5aa8]">Capacity</span>
                <div className="ml-auto flex gap-1.5">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      onClick={() => send({ type: "capacity", value: n })}
                      className={`font-display h-8 w-8 rounded-xl text-sm font-extrabold transition ${
                        capacity === n ? "bg-[#7440D8] text-white" : "bg-white/85 text-[#4b3670]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              {Array.from({ length: capacity }, (_, i) => {
                const p = players[i];
                if (!p) {
                  return (
                    <div
                      key={`empty-${i}`}
                      className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-white/70 px-2.5 py-2"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/40 text-[#b3a3cd]">
                        <Users className="h-4 w-4" strokeWidth={2.6} />
                      </span>
                      <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#b3a3cd]">
                        Waiting for player
                      </span>
                    </div>
                  );
                }
                return (
                  <div
                    key={p.seat}
                    className={`glass flex items-center gap-2 rounded-2xl px-2 py-1.5 ${
                      p.seat === seat ? "ring-2 ring-[#c77dff]" : ""
                    }`}
                  >
                    <Avatar seed={p.avatarSeed} size={34} className="rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <div className="font-display flex items-center gap-1 truncate text-sm font-extrabold text-[#3b2a5c]">
                        {p.name}
                        {state.hostSeat === p.seat && (
                          <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" strokeWidth={3} />
                        )}
                      </div>
                      <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
                        {p.connected ? "Connected" : "Reconnecting…"}
                      </div>
                    </div>
                    {p.ready ? (
                      <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700">
                        <Check className="h-3 w-3" strokeWidth={4} /> Ready
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/70 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
                        Not ready
                      </span>
                    )}
                    {isHost && p.seat !== seat && (
                      <button
                        onClick={() => send({ type: "kick", seat: p.seat })}
                        aria-label={`Remove ${p.name}`}
                        className="grid h-7 w-7 place-items-center rounded-lg bg-white/70 text-rose-500"
                      >
                        <X className="h-4 w-4" strokeWidth={3} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {error && <p className="text-center text-[11px] font-bold text-rose-500">{error}</p>}

            <div className="mt-auto flex flex-col gap-2 pt-1">
              {me && (
                <GlassButton
                  variant={me.ready ? "teal" : "glass"}
                  size="lg"
                  className="w-full"
                  onClick={() => send({ type: "ready", ready: !me.ready })}
                >
                  {me.ready ? "YOU ARE READY" : "I'M READY"}
                </GlassButton>
              )}
              {isHost ? (
                <GlassButton
                  variant="primary"
                  size="xl"
                  className="sr-shine w-full"
                  disabled={!allReady}
                  onClick={() => send({ type: "start", durationSec })}
                >
                  {players.length < capacity
                    ? `WAITING FOR ${capacity - players.length} PLAYER${capacity - players.length > 1 ? "S" : ""}`
                    : allReady
                      ? "START MATCH"
                      : "WAITING FOR READY"}
                </GlassButton>
              ) : (
                <div className="glass rounded-2xl px-3 py-2.5 text-center text-[11px] font-extrabold uppercase tracking-widest text-[#7b5aa8]">
                  Waiting for the host to start
                </div>
              )}
            </div>
          </div>
        </div>
      </ThemeBackground>

      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#2b1846]/50 backdrop-blur-sm" onClick={() => setQrOpen(false)} />
          <div className="glass sr-pop relative w-full max-w-xs rounded-[28px] p-4 text-center">
            <h3 className="font-display text-lg font-extrabold text-[#3b2a5c]">Scan to join</h3>
            <p className="mb-2 text-[11px] font-semibold text-[#6b5a8a]">Point a phone camera at the code.</p>
            <img
              src={qrUrl(code, 220)}
              alt={`QR code for room ${code}`}
              width={220}
              height={220}
              className="mx-auto rounded-2xl bg-white p-2 shadow"
            />
            <div className="font-display mt-2 text-2xl font-extrabold tracking-[0.3em] text-[#3b2a5c]">{code}</div>
            <GlassButton variant="glass" size="sm" className="mt-2 w-full" onClick={() => setQrOpen(false)}>
              CLOSE
            </GlassButton>
          </div>
        </div>
      )}

      <NameGate
        open={gate}
        onClose={() => setGate(false)}
        onSaved={(p) => {
          setProfile(p);
          setGate(false);
        }}
      />
    </div>
  );
}
