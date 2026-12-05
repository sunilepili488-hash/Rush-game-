import { useCallback, useEffect, useRef, useState } from "react";
import PartySocket from "partysocket";

// ============================================================
// IMPORTANT: Yahan apna Cloudflare Worker URL daalna
// Deploy karne ke baad milega — abhi placeholder hai
// ============================================================
const WORKER_HOST = import.meta.env.VITE_WORKER_HOST || "shard-rush-server.YOUR_USERNAME.workers.dev";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRoomCode() {
  let out = "";
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  for (let i = 0; i < 6; i++) out += CODE_CHARS[(bytes[i] || Math.floor(Math.random() * 255)) % CODE_CHARS.length];
  return out;
}

export function inviteUrl(code) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/friends?join=${code}`;
}

export function qrUrl(code, size = 200) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&data=${encodeURIComponent(inviteUrl(code))}`;
}

function connIdFor(scope) {
  const key = `shardrush.conn.${scope}`;
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `c${Date.now()}${Math.random()}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

/** Live connection to ShardRoom via Cloudflare Worker */
export function useRoom(code, profile, { onKicked, autoStart, capacity, durationSec } = {}) {
  const [state, setState] = useState(null);
  const [seat, setSeat] = useState(0);
  const [status, setStatus] = useState(code ? "connecting" : "idle");
  const [error, setError] = useState("");
  const socketRef = useRef(null);
  const kickedRef = useRef(onKicked);
  kickedRef.current = onKicked;
  const configRef = useRef({ autoStart, capacity, durationSec });
  configRef.current = { autoStart, capacity, durationSec };

  useEffect(() => {
    if (!code) return;
    let closed = false;
    setStatus("connecting");
    setError("");

    const socket = new PartySocket({
      host: WORKER_HOST,
      room: `room-${code}`,
      id: connIdFor(code),
      path: "room",
    });
    socketRef.current = socket;

    socket.addEventListener("open", () => {
      if (closed) return;
      setStatus("connected");
      const cfg = configRef.current;
      socket.send(JSON.stringify({
        type: "hello",
        name: profile?.name?.trim() || "Player",
        avatarSeed: profile?.avatarSeed,
        ...(cfg.autoStart ? { autoStart: true, capacity: cfg.capacity, durationSec: cfg.durationSec } : {}),
      }));
    });

    socket.addEventListener("message", (evt) => {
      if (closed) return;
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "state") {
          setState(msg);
        } else if (msg.type === "you") {
          setSeat(msg.seat);
        } else if (msg.type === "scores") {
          setState((prev) =>
            prev
              ? { ...prev, players: prev.players.map((p) => ({ ...p, ...(msg.players.find((x) => x.seat === p.seat) || {}) })) }
              : prev
          );
        } else if (msg.type === "kicked") {
          kickedRef.current?.();
        } else if (msg.type === "error") {
          setError(msg.message || "Something went wrong.");
        }
      } catch {}
    });

    socket.addEventListener("error", () => {
      if (!closed) setStatus("error");
    });

    socket.addEventListener("close", () => {
      if (!closed) setStatus("idle");
    });

    return () => {
      closed = true;
      socket.close();
      socketRef.current = null;
    };
  }, [code]);

  useEffect(() => {
    if (!state || !seat || !socketRef.current || !profile) return;
    socketRef.current.send(JSON.stringify({
      type: "hello",
      name: profile.name?.trim() || "Player",
      avatarSeed: profile.avatarSeed,
    }));
  }, [seat, state?.status, profile?.name, profile?.avatarSeed]);

  const send = useCallback((msg) => {
    try {
      socketRef.current?.send(JSON.stringify(msg));
    } catch {}
  }, []);

  return { state, seat, status, error, send };
}

/** Live connection to matchmaking queue via Cloudflare Worker */
export function useQueue(scope, profile, capacity, durationSec, onMatched) {
  const [queue, setQueue] = useState({ count: 0, capacity, players: [] });
  const [status, setStatus] = useState("idle");
  const socketRef = useRef(null);
  const matchedRef = useRef(onMatched);
  matchedRef.current = onMatched;
  const myIdRef = useRef("");

  const stop = useCallback(() => {
    try { socketRef.current?.close(); } catch {}
    socketRef.current = null;
    myIdRef.current = "";
    setStatus("idle");
  }, []);

  const start = useCallback(() => {
    if (socketRef.current) return;
    setStatus("searching");

    const socket = new PartySocket({
      host: WORKER_HOST,
      room: `queue-${capacity}`,
      id: connIdFor(`q${capacity}`),
      path: "queue",
    });
    socketRef.current = socket;

    socket.addEventListener("open", () => {
      socket.send(JSON.stringify({
        type: "hello",
        name: profile?.name?.trim() || "Player",
        avatarSeed: profile?.avatarSeed || 1,
        capacity,
        durationSec,
      }));
    });

    socket.addEventListener("message", (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "you") {
          myIdRef.current = msg.id;
        } else if (msg.type === "queue") {
          setQueue({ count: msg.count, capacity: msg.capacity, players: msg.players || [] });
        } else if (msg.type === "matched") {
          if (msg.ids && myIdRef.current && !msg.ids.includes(myIdRef.current)) return;
          setStatus("matched");
          matchedRef.current?.(msg);
        }
      } catch {}
    });
  }, [capacity, durationSec, profile]);

  useEffect(() => () => stop(), [stop]);

  return { queue, status, start, stop };
}
