import Avatar from "./Avatar";
import MiniBoard from "./MiniBoard";

export default function OpponentCard({ name, avatarSeed, score, pct, puzzle, occupied, ink, tierName }) {
  return (
    <div className="glass flex flex-col gap-1.5 rounded-[18px] p-2">
      <div className="flex items-center gap-1.5">
        <Avatar seed={avatarSeed} size={30} className="rounded-lg" />
        <div className="min-w-0 flex-1">
          <div className="font-display truncate text-[12px] font-extrabold leading-tight text-[#3b2a5c]">
            {name}
          </div>
          <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8a6ab5]">
            {tierName || "Rival"}
          </div>
        </div>
        <div className="font-display shrink-0 text-[15px] font-extrabold leading-none text-[#3b2a5c]">
          {score}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/70">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#FF8FC7,#9A7BF7)" }}
          />
        </div>
        <span className="font-display shrink-0 text-[10px] font-extrabold text-[#6b5a8a]">{pct}%</span>
      </div>

      {puzzle && (
        <div className="flex justify-center pt-0.5">
          <MiniBoard puzzle={puzzle} occupied={occupied} ink={ink} />
        </div>
      )}
    </div>
  );
}
