import useSquareSize from "@/hooks/useSquareSize";
import Avatar from "./Avatar";
import Board from "./Board";

export default function PlayerPanel({ player, max = 190, highlight = false }) {
  const [ref, size] = useSquareSize(max);
  const filled = Object.keys(player.occupied).length;
  const total = player.puzzle.cells.length || 1;
  const pct = Math.round((filled / total) * 100);

  return (
    <div
      className={`glass flex h-full min-h-0 flex-col gap-1 rounded-[20px] p-1.5 ${
        highlight ? "ring-2 ring-white/90" : ""
      }`}
    >
      <div className="flex shrink-0 items-center gap-1.5 px-0.5">
        <Avatar seed={player.avatarSeed} size={26} className="rounded-lg" />
        <div className="min-w-0 flex-1">
          <div className="font-display truncate text-[11px] font-extrabold leading-tight text-[#3b2a5c]">
            {player.name}
          </div>
          <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/70">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${pct}%`,
                background: "linear-gradient(90deg,#FF8FC7,#9A7BF7)",
              }}
            />
          </div>
        </div>
        <div className="font-display shrink-0 text-right text-[13px] font-extrabold leading-none text-[#3b2a5c]">
          {player.score}
        </div>
      </div>
      <div ref={ref} className="flex min-h-0 flex-1 items-center justify-center">
        {size > 0 && (
          <Board puzzle={player.puzzle} occupied={player.occupied} size={size} interactive={false} />
        )}
      </div>
    </div>
  );
}
