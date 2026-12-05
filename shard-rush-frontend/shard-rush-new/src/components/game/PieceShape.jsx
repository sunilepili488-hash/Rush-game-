export default function PieceShape({ piece, cell = 14, ghost = false, selected = false }) {
  return (
    <div
      className="relative"
      style={{ width: piece.w * cell, height: piece.h * cell }}
    >
      {piece.cells.map((c, i) => (
        <div
          key={i}
          className="absolute rounded-[22%]"
          style={{
            left: c.c * cell,
            top: c.r * cell,
            width: cell,
            height: cell,
            padding: 1,
          }}
        >
          <div
            className="h-full w-full rounded-[22%]"
            style={{
              background: `linear-gradient(155deg, ${piece.color.light} 0%, ${piece.color.base} 46%, ${piece.color.dark} 100%)`,
              boxShadow: ghost
                ? "inset 0 2px 2px rgba(255,255,255,.7), 0 8px 16px rgba(60,40,110,.35)"
                : selected
                  ? "inset 0 2px 2px rgba(255,255,255,.8), 0 4px 10px rgba(60,40,110,.3)"
                  : "inset 0 1px 2px rgba(255,255,255,.7), 0 2px 4px rgba(60,40,110,.22)",
            }}
          />
        </div>
      ))}
    </div>
  );
}
