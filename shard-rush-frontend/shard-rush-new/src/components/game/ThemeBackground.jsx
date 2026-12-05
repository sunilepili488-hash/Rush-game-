const IMG = {
  pink: "https://media.base44.com/images/public/user_6a9a608ded72b5f55ab062a8/d4e2bde6a40b6ae51978eae1ca577378_43ada09c-affd-4b4e-93e9-c37c5877d091.png",
  peach:
    "https://media.base44.com/images/public/user_6a9a608ded72b5f55ab062a8/9d8b6fd0c0e19124156bd76453a46928_d51be6e1-4990-423c-a63e-d2bd69c84d62.png",
  mint: "https://media.base44.com/images/public/user_6a9a608ded72b5f55ab062a8/546166db3d252450905dde2848001405_00575791-463f-4dd7-955c-6f88c3ae16b4.png",
  lavender:
    "https://media.base44.com/images/public/user_6a9a608ded72b5f55ab062a8/ce64ae00a24e3288f721cc479bf3867c_5c065b67-1a57-4bd0-864e-4c77a18d7a87.png",
  sky: "https://media.base44.com/images/public/user_6a9a608ded72b5f55ab062a8/87a83318a4d8946b2a6930d6b6cfa01d_18ff5a22-aece-475b-b0f7-e954626cd237.png",
};

export const THEMES = [
  { id: "lavender", name: "Lavender", accent: "#C77DFF", glow: "#E0C3FC" },
  { id: "mint", name: "Mint", accent: "#65C993", glow: "#C8F7DC" },
  { id: "peach", name: "Peach", accent: "#FDB97C", glow: "#FFDFB3" },
  { id: "sky", name: "Sky", accent: "#50D0FF", glow: "#B3F0FF" },
  { id: "pink", name: "Pink", accent: "#F79AC5", glow: "#FFD1E3" },
  { id: "aqua", name: "Aqua", accent: "#57D9D0", glow: "#CFF7F5" },
  { id: "lemon", name: "Lemon", accent: "#F7D45C", glow: "#FFF6CF" },
  { id: "coral", name: "Coral", accent: "#FF9A85", glow: "#FFE0DA" },
];

const CSS_THEMES = {
  aqua: ["#CFF7F5", "#8FE3DC"],
  lemon: ["#FFF6CF", "#FFE28A"],
  coral: ["#FFE0DA", "#FFB3A7"],
};

const DECOR = [
  { l: "4%", t: "8%", s: 54, r: -12, d: 0 },
  { l: "88%", t: "16%", s: 34, r: 18, d: 1.2 },
  { l: "78%", t: "72%", s: 62, r: -8, d: 0.6 },
  { l: "10%", t: "78%", s: 40, r: 22, d: 1.8 },
  { l: "46%", t: "4%", s: 26, r: 12, d: 2.4 },
];

export const BORDER_INK = {
  lavender: "#7B3FD4",
  mint: "#12855C",
  peach: "#A85A1E",
  sky: "#1668B8",
  pink: "#A82E68",
  aqua: "#0B7A72",
  lemon: "#9A6C0C",
  coral: "#B23F27",
};

export function inkFor(theme) {
  return BORDER_INK[theme] || BORDER_INK.lavender;
}

export default function ThemeBackground({ theme = "lavender", children, className = "" }) {
  const t = THEMES.find((x) => x.id === theme) || THEMES[0];
  const css = CSS_THEMES[t.id];
  const style = IMG[t.id]
    ? {
        backgroundImage: `url(${IMG[t.id]})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        backgroundImage: `radial-gradient(120% 90% at 50% 42%, ${css[0]} 0%, ${css[1]} 100%)`,
      };

  return (
    <div className={`relative isolate h-full w-full ${className}`}>
      <div key={theme} className="sr-fade pointer-events-none absolute inset-0 -z-10" style={style} />
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {DECOR.map((d, i) => (
          <div
            key={i}
            className="tile sr-float absolute opacity-70"
            style={{
              left: d.l,
              top: d.t,
              width: d.s,
              height: d.s,
              transform: `rotate(${d.r}deg)`,
              animationDelay: `${d.d}s`,
              "--rot": `${d.r}deg`,
            }}
          />
        ))}
        <div
          className="absolute -left-10 top-1/4 h-40 w-72 rotate-[-28deg] rounded-[28px] bg-white/25"
          style={{ filter: "blur(1px)" }}
        />
        <div
          className="absolute -right-10 bottom-1/4 h-40 w-72 rotate-[-28deg] rounded-[28px] bg-white/20"
          style={{ filter: "blur(1px)" }}
        />
      </div>
      {children}
    </div>
  );
}
