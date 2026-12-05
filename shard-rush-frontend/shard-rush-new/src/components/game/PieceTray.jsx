import PieceShape from "./PieceShape";

/**
 * One single tray holding every available shard. It scrolls horizontally when
 * the shards do not fit, so nothing is ever cropped or pushed off-screen.
 */
export default function PieceTray({ pieces, used, selectedId, onPick, cell = 22, layout = "wide" }) {
  const open = pieces.filter((p) => !used[p.id]);
  const minTouch = layout === "mobile" ? 46 : 50;

  return (
    <div className="w-full rounded-[20px] border-[3px] border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.66))] px-1.5 py-1.5 shadow-[0_5px_0_rgba(140,105,200,0.22),inset_0_2px_0_#fff]">
      <div
        className="no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain"
        style={{ touchAction: "pan-x" }}
      >
        {open.length === 0 && (
          <span className="w-full py-2 text-center text-[11px] font-extrabold uppercase tracking-widest text-[#8a6ab5]">
            All shards placed
          </span>
        )}
        {open.map((piece) => {
          const active = selectedId === piece.id;
          return (
            <button
              key={piece.id}
              type="button"
              data-piece={piece.id}
              onPointerDown={(e) => onPick?.(e, piece)}
              className={`relative flex shrink-0 touch-none items-center justify-center rounded-2xl border-2 p-1.5 transition ${
                active
                  ? "scale-[1.04] border-[#F45FA8] bg-white shadow-[0_5px_0_rgba(216,53,140,0.35)]"
                  : "border-white bg-white/55 shadow-[0_3px_0_rgba(140,105,200,0.18)]"
              }`}
              style={{ minWidth: minTouch, minHeight: minTouch }}
              aria-label={`Shard with ${piece.size} cells`}
            >
              <PieceShape piece={piece} cell={cell} selected={active} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
