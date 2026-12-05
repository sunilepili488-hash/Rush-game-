import { useEffect, useState } from "react";

export const LAYOUTS = ["mobile", "tablet", "wide"];

/**
 * mobile  -> single column, no opponent UI
 * tablet  -> board first, compact horizontal opponent scoreboard
 * wide    -> board + side opponent panel (desktop / tablet landscape)
 */
export function computeLayout() {
  if (typeof window === "undefined") return "mobile";
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w >= 1024) return "wide";
  if (w >= 768 && h >= 620) return "tablet";
  return "mobile";
}

export default function useGameLayout() {
  const [layout, setLayout] = useState(computeLayout);

  useEffect(() => {
    const update = () => setLayout(computeLayout());
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return layout;
}
