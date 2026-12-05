import Avatar from "./Avatar";

/** Compact horizontal scoreboard used on tablet portrait. */
export default function OpponentStrip({ opponents }) {
  if (!opponents?.length) return null;
  return (
    <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto">
      {opponents.map((o) => (
        <div
          key={o.key}
          className="glass flex min-w-0 flex-1 items-center gap-1.5 rounded-2xl px-2 py-1"
        >
          <Avatar seed={o.avatarSeed} size={26} className="shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1">
            <div className="font-display truncate text-[11px] font-extrabold leading-tight text-[#3b2a5c]">
              {o.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${o.pct}%`, background: "linear-gradient(90deg,#FF8FC7,#9A7BF7)" }}
                />
              </div>
              <span className="font-display text-[9px] font-extrabold text-[#6b5a8a]">{o.pct}%</span>
            </div>
          </div>
          <span className="font-display shrink-0 text-[13px] font-extrabold text-[#3b2a5c]">
            {o.score}
          </span>
        </div>
      ))}
    </div>
  );
}
