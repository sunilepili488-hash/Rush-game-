import { useMemo } from "react";
import { idx } from "@/lib/game/puzzles";

/**
 * Renders only the silhouette's bounding box so every target cell gets the
 * largest possible square that fits the available area.
 */
export default function Board({
  puzzle,
  occupied,
  cell,
  size,
  preview,
  onCellTap,
  onEmptyTap,
  interactive = true,
  dim = false,
  ink = "#7B3FD4",
}) {
  const targetSet = useMemo(() => puzzle.set, [puzzle]);
  const colors = useMemo(() => {
    const map = {};
    puzzle.pieces.forEach((p) => {
      map[p.id] = p.color;
    });
    return map;
  }, [puzzle]);

  const bounds = puzzle.box;
  const unit =
    cell ||
    Math.max(1, Math.floor((size || 0) / Math.max(bounds.rows, bounds.cols)));
  const previewMap = preview?.map || {};
  const pad = Math.max(0.6, unit * 0.055);
  const border = Math.max(1.1, Math.min(3.2, unit * 0.045));
  const radius = Math.round(Math.min(20, Math.max(4, unit * 0.24)));

  return (
    <div
      className="relative"
      style={{ width: bounds.cols * unit, height: bounds.rows * unit }}
      aria-label={`Target silhouette ${puzzle.name}`}
    >
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${bounds.cols}, ${unit}px)`,
          gridTemplateRows: `repeat(${bounds.rows}, ${unit}px)`,
        }}
      >
        {Array.from({ length: bounds.rows * bounds.cols }, (_, k) => {
          const r = Math.floor(k / bounds.cols);
          const c = k % bounds.cols;
          const i = idx(bounds.minR + r, bounds.minC + c);
          const isTarget = targetSet.has(i);
          const pieceId = occupied[i];
          const color = pieceId ? colors[pieceId] : null;
          const pv = previewMap[i];

          return (
            <div key={i} className="relative" style={{ width: unit, height: unit, padding: pad }}>
              {isTarget && !pieceId && (
                <div
                  className="h-full w-full"
                  style={{
                    borderRadius: radius,
                    border: `${border}px solid ${ink}C9`,
                    background:
                      "linear-gradient(155deg, rgba(255,255,255,.74), rgba(255,255,255,.36))",
                    boxShadow: `inset 0 1px 2px rgba(255,255,255,.95), inset 0 -2px 5px ${ink}3D, 0 1px 2px ${ink}26`,
                  }}
                />
              )}
              {pieceId && (
                <div
                  className="h-full w-full"
                  style={{
                    borderRadius: radius,
                    background: `linear-gradient(155deg, ${color.light} 0%, ${color.base} 46%, ${color.dark} 100%)`,
                    boxShadow:
                      "inset 0 2px 2px rgba(255,255,255,.75), inset 0 -2px 3px rgba(0,0,0,.22), 0 2px 4px rgba(60,40,110,.25)",
                  }}
                />
              )}
              {pv && (
                <div
                  className="absolute"
                  style={{
                    inset: pad,
                    borderRadius: radius,
                    background: pv === "ok" ? "rgba(52,211,153,.55)" : "rgba(244,63,94,.45)",
                    border: `2px solid ${pv === "ok" ? "rgba(16,185,129,.9)" : "rgba(244,63,94,.9)"}`,
                  }}
                />
              )}
              {interactive && pieceId && (
                <button
                  type="button"
                  aria-label="Remove shard"
                  onClick={() => onCellTap?.(i)}
                  className="absolute inset-0 transition active:scale-90"
                  style={{ borderRadius: radius }}
                />
              )}
              {interactive && !pieceId && isTarget && onEmptyTap && (
                <button
                  type="button"
                  aria-label="Place shard here"
                  onClick={() => onEmptyTap(i)}
                  className="absolute inset-0"
                  style={{ borderRadius: radius }}
                />
              )}
            </div>
          );
        })}
      </div>
      {dim && <div className="pointer-events-none absolute inset-0 rounded-[18px] bg-white/10" />}
    </div>
  );
}

export function boardIndex(r, c) {
  return idx(r, c);
}
