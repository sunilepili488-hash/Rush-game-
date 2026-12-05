import { useEffect, useRef, useState } from "react";
import { GRID, canPlaceAt, colOf, idx, rowOf } from "@/lib/game/puzzles";
import useBoxSize from "@/hooks/useBoxSize";
import Board from "./Board";
import PieceShape from "./PieceShape";
import PieceTray from "./PieceTray";

/** Shard size inside the single scrolling tray, per layout. */
const TRAY_CELL = { mobile: 24, tablet: 28, wide: 30 };

export default function GameTable({
  player,
  selectedId,
  onSelect,
  onPlace,
  onRemove,
  disabled = false,
  ink = "#7B3FD4",
  layout = "wide",
}) {
  const [boxRef, measured] = useBoxSize();
  const boardElRef = useRef(null);
  const ghostRef = useRef(null);
  const previewRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const [preview, setPreview] = useState(null);

  const bounds = player.puzzle.box;
  const trayCell = TRAY_CELL[layout] || 28;

  const ready = measured.w > 0 && measured.h > 0;
  // the phone board keeps a little breathing room so the scoreboard above it always fits
  const fit = layout === "mobile" ? 0.93 : 1;
  const cell = ready
    ? Math.max(
        6,
        Math.floor(
          Math.min(
            Math.floor(measured.w / bounds.cols),
            Math.floor(measured.h / bounds.rows),
            96
          ) * fit
        )
      )
    : 0;

  const piece = drag ? player.puzzle.pieces.find((p) => p.id === drag.pieceId) : null;

  const computeSpot = (x, y) => {
    const el = boardElRef.current;
    if (!el || !cell || !drag) return null;
    const rect = el.getBoundingClientRect();
    if (x < rect.left - cell || x > rect.right + cell || y < rect.top - cell || y > rect.bottom + cell) {
      return null;
    }
    const col = Math.floor((x - rect.left) / cell) + bounds.minC;
    const row = Math.floor((y - rect.top) / cell) + bounds.minR;
    const active = player.puzzle.pieces.find((p) => p.id === drag.pieceId);
    if (!active) return null;
    const c = col - drag.grabC;
    const r = row - drag.grabR;
    const ok = canPlaceAt(active, r, c, player.puzzle, player.occupied);
    return { r, c, ok, piece: active };
  };

  useEffect(() => {
    if (!drag) return;

    const onMove = (e) => {
      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      const spot = computeSpot(e.clientX, e.clientY);
      const key = spot ? `${spot.r}:${spot.c}:${spot.ok}` : "none";
      if (previewRef.current !== key) {
        previewRef.current = key;
        if (!spot) {
          setPreview(null);
        } else {
          const map = {};
          spot.piece.cells.forEach((pc) => {
            const rr = spot.r + pc.r;
            const cc = spot.c + pc.c;
            if (rr >= 0 && rr < GRID && cc >= 0 && cc < GRID) map[idx(rr, cc)] = spot.ok ? "ok" : "bad";
          });
          setPreview({ map });
        }
      }
    };

    const finish = (e) => {
      const spot = computeSpot(e.clientX, e.clientY);
      if (spot && spot.ok) onPlace(spot.piece.id, spot.r, spot.c);
      setDrag(null);
      setPreview(null);
      previewRef.current = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [drag, cell, player.occupied, player.puzzle]);

  const pick = (e, pieceToPick) => {
    if (disabled) return;
    if (e.button !== undefined && e.button > 0) return;
    onSelect?.(pieceToPick.id);
    const rect = e.currentTarget.getBoundingClientRect();
    const grabC = Math.max(
      0,
      Math.min(pieceToPick.w - 1, Math.floor((e.clientX - rect.left - 6) / trayCell))
    );
    const grabR = Math.max(
      0,
      Math.min(pieceToPick.h - 1, Math.floor((e.clientY - rect.top - 6) / trayCell))
    );
    setDrag({ pieceId: pieceToPick.id, grabR, grabC, x: e.clientX, y: e.clientY });
  };

  const tapCell = (i) => {
    if (disabled) return;
    if (player.occupied[i]) {
      onRemove(i);
      return;
    }
    const active = player.puzzle.pieces.find((p) => p.id === selectedId);
    if (!active) return;
    for (const pc of active.cells) {
      const r = rowOf(i) - pc.r;
      const c = colOf(i) - pc.c;
      if (canPlaceAt(active, r, c, player.puzzle, player.occupied)) {
        onPlace(active.id, r, c);
        return;
      }
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-1">
      <div ref={boxRef} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        {cell > 0 && (
          <div ref={boardElRef}>
            <Board
              puzzle={player.puzzle}
              occupied={player.occupied}
              cell={cell}
              preview={preview}
              onCellTap={tapCell}
              onEmptyTap={tapCell}
              ink={ink}
            />
          </div>
        )}
      </div>

      <div className={`shrink-0 transition-opacity ${disabled ? "pointer-events-none opacity-55" : ""}`}>
        <PieceTray
          pieces={player.puzzle.pieces}
          used={player.placements}
          selectedId={selectedId}
          onPick={pick}
          cell={trayCell}
          layout={layout}
        />
      </div>

      {drag && piece && cell > 0 && (
        <div
          ref={ghostRef}
          className="pointer-events-none fixed left-0 top-0 z-40"
          style={{ transform: `translate3d(${drag.x}px, ${drag.y}px, 0)` }}
        >
          <div
            style={{
              transform: `translate(${-drag.grabC * cell - cell / 2}px, ${-drag.grabR * cell - cell / 2}px)`,
            }}
          >
            <PieceShape piece={piece} cell={cell} ghost />
          </div>
        </div>
      )}
    </div>
  );
}
