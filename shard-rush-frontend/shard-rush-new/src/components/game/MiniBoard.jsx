import { useMemo } from "react";
import { GRID } from "@/lib/game/puzzles";

/** Tiny, non-interactive silhouette preview used in the opponent panel. */
export default function MiniBoard({ puzzle, occupied = {}, ink = "#7B3FD4", cell }) {
  const colors = useMemo(() => {
    const map = {};
    (puzzle?.pieces || []).forEach((p) => {
      map[p.id] = p.color.base;
    });
    return map;
  }, [puzzle]);

  if (!puzzle) return null;

  const bounds = puzzle.box;
  const unit = cell || Math.max(2, Math.floor(64 / Math.max(bounds.rows, bounds.cols)));

  return (
    <div
      className="grid shrink-0"
      style={{
        gridTemplateColumns: `repeat(${bounds.cols}, ${unit}px)`,
        gridTemplateRows: `repeat(${bounds.rows}, ${unit}px)`,
        width: bounds.cols * unit,
        height: bounds.rows * unit,
      }}
      aria-hidden="true"
    >
      {Array.from({ length: bounds.rows * bounds.cols }, (_, k) => {
        const r = Math.floor(k / bounds.cols);
        const c = k % bounds.cols;
        const i = (bounds.minR + r) * GRID + (bounds.minC + c);
        const isTarget = puzzle.set.has(i);
        const pieceId = occupied[i];
        return (
          <div key={k} style={{ width: unit, height: unit, padding: unit > 5 ? 0.5 : 0 }}>
            <div
              className="h-full w-full rounded-[2px]"
              style={{
                background: pieceId ? colors[pieceId] : isTarget ? `${ink}3D` : "transparent",
                border: isTarget && !pieceId ? `1px solid ${ink}66` : "none",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
