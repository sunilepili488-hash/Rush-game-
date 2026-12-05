import { useEffect, useRef, useState } from "react";

/** Returns the largest square (px) that fits inside the observed box. */
export default function useSquareSize(max = 620) {
  const ref = useRef(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      const next = Math.max(0, Math.min(Math.floor(box.width), Math.floor(box.height), max));
      setSize((prev) => (prev === next ? prev : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [max]);

  return [ref, size];
}
