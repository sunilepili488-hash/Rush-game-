/**
 * Procedural cartoon human avatar (head, face, shoulders only).
 * Deterministic from a numeric seed so the same player always looks the same.
 */

function hash(n) {
  let x = Math.imul((Number(n) || 1) ^ 0x9e3779b9, 2654435761);
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return Math.abs(x);
}

const SKINS = [
  ["#F8DDC4", "#E8C2A4"],
  ["#F1C9A5", "#DFB088"],
  ["#E5B183", "#CE9668"],
  ["#CF9463", "#B57A4B"],
  ["#AE7046", "#95602F"],
  ["#8B5533", "#74421F"],
  ["#6B3E22", "#553017"],
  ["#FADFC8", "#EAC6AB"],
];

const HAIRS = [
  "#241611",
  "#3B2417",
  "#5A3418",
  "#8A4B1E",
  "#C08A3E",
  "#141018",
  "#7C3A3A",
  "#5B3A8E",
  "#B9BCC6",
  "#D96B2E",
];

const SHIRTS = [
  "#5B8DEF",
  "#F45FA8",
  "#37C2B4",
  "#F2A63B",
  "#8B6CF0",
  "#EF5D5D",
  "#2FBF71",
  "#3B4A6B",
  "#E86A9B",
  "#4C9FE8",
];

const BACKDROPS = ["#FFE7F3", "#E7F1FF", "#E4FBF1", "#FFF3DE", "#F0E9FF", "#E4FAFB"];

export default function Avatar({ seed = 1, size = 64, className = "", ring = false }) {
  const h = hash(seed);
  const skinPair = SKINS[h % SKINS.length];
  const skin = skinPair[0];
  const skinShade = skinPair[1];
  const hair = HAIRS[(h >> 3) % HAIRS.length];
  const shirt = SHIRTS[(h >> 6) % SHIRTS.length];
  const backdrop = BACKDROPS[(h >> 9) % BACKDROPS.length];
  const style = (h >> 12) % 8;
  const eyeStyle = (h >> 15) % 3;
  const mouthStyle = (h >> 17) % 4;
  const glasses = (h >> 19) % 5 === 0;
  const beard = (h >> 21) % 6 === 0 ? 1 : (h >> 21) % 11 === 0 ? 2 : 0;
  const uid = `av${h % 99991}`;

  const browY = 36.5;
  const eyeY = 43;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Player portrait"
    >
      <defs>
        <clipPath id={`${uid}-body`}>
          <rect x="0" y="0" width="100" height="100" rx="22" />
        </clipPath>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={backdrop} />
        </linearGradient>
        <linearGradient id={`${uid}-shirt`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shirt} />
          <stop offset="100%" stopColor="#2a1d44" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-body)`}>
        <rect width="100" height="100" fill={`url(#${uid}-bg)`} />
        <circle cx="50" cy="96" r="42" fill="#ffffff" opacity="0.35" />

        {/* long hair behind the head */}
        {(style === 2 || style === 6) && (
          <path
            d="M26 34 C26 16 74 16 74 34 L78 82 C70 78 66 66 66 56 L34 56 C34 66 30 78 22 82 Z"
            fill={hair}
          />
        )}

        {/* shoulders */}
        <path d="M8 100 C10 78 26 69 50 69 C74 69 90 78 92 100 Z" fill={`url(#${uid}-shirt)`} />
        <path d="M42 69 L50 82 L58 69 C55 67 45 67 42 69 Z" fill="#ffffff" opacity="0.55" />

        {/* neck */}
        <rect x="43" y="56" width="14" height="16" rx="6.5" fill={skinShade} />

        {/* ears */}
        <ellipse cx="28" cy="45" rx="4.4" ry="5.2" fill={skin} />
        <ellipse cx="72" cy="45" rx="4.4" ry="5.2" fill={skin} />

        {/* head */}
        <ellipse cx="50" cy="42" rx="21.5" ry="23" fill={skin} />
        <ellipse cx="50" cy="46" rx="21.5" ry="19" fill="#ffffff" opacity="0.07" />

        {/* hair */}
        {style === 7 && <circle cx="50" cy="32" r="25" fill={hair} />}
        {style === 0 && (
          <path d="M29 40 C29 17 71 17 71 40 C71 29 63 23 50 23 C37 23 29 29 29 40 Z" fill={hair} />
        )}
        {style === 1 && (
          <>
            <path d="M29 39 C29 17 71 17 71 39 C71 30 64 23 50 23 C37 23 29 29 29 39 Z" fill={hair} />
            <path d="M50 22 C62 22 70 28 71 36 C64 30 55 28 46 29 Z" fill={hair} opacity="0.9" />
          </>
        )}
        {style === 2 && (
          <path d="M29 38 C29 17 71 17 71 38 C71 28 63 22 50 22 C37 22 29 28 29 38 Z" fill={hair} />
        )}
        {style === 3 && (
          <>
            <path d="M30 39 C30 18 70 18 70 39 C70 29 63 23 50 23 C37 23 30 29 30 39 Z" fill={hair} />
            <circle cx="50" cy="15" r="8.5" fill={hair} />
          </>
        )}
        {style === 4 && (
          <>
            <path d="M29 40 C29 18 71 18 71 40 C71 29 63 23 50 23 C37 23 29 29 29 40 Z" fill={hair} />
            <circle cx="34" cy="28" r="7" fill={hair} />
            <circle cx="44" cy="21" r="8" fill={hair} />
            <circle cx="56" cy="21" r="8" fill={hair} />
            <circle cx="66" cy="28" r="7" fill={hair} />
          </>
        )}
        {style === 5 && (
          <path d="M30 36 C32 21 68 21 70 36 C70 27 62 22 50 22 C38 22 30 27 30 36 Z" fill={hair} />
        )}
        {style === 6 && (
          <>
            <path d="M29 38 C29 17 71 17 71 38 C71 28 63 22 50 22 C37 22 29 28 29 38 Z" fill={hair} />
            <circle cx="76" cy="47" r="9" fill={hair} />
          </>
        )}

        {/* brows */}
        <rect x="37.5" y={browY} width="10" height="2.6" rx="1.3" fill={hair} opacity="0.9" />
        <rect x="52.5" y={browY} width="10" height="2.6" rx="1.3" fill={hair} opacity="0.9" />

        {/* eyes */}
        {eyeStyle === 0 && (
          <>
            <ellipse cx="42.5" cy={eyeY} rx="2.8" ry="3.4" fill="#2a2230" />
            <ellipse cx="57.5" cy={eyeY} rx="2.8" ry="3.4" fill="#2a2230" />
            <circle cx="43.5" cy={eyeY - 1.2} r="0.9" fill="#fff" />
            <circle cx="58.5" cy={eyeY - 1.2} r="0.9" fill="#fff" />
          </>
        )}
        {eyeStyle === 1 && (
          <>
            <path
              d="M39 44 C40.5 40.5 45 40.5 46 44"
              stroke="#2a2230"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M54 44 C55.5 40.5 60 40.5 61 44"
              stroke="#2a2230"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {eyeStyle === 2 && (
          <>
            <ellipse cx="42.5" cy={eyeY} rx="3.1" ry="2.4" fill="#2a2230" />
            <ellipse cx="57.5" cy={eyeY} rx="3.1" ry="2.4" fill="#2a2230" />
            <circle cx="43.6" cy={eyeY - 0.8} r="0.8" fill="#fff" />
            <circle cx="58.6" cy={eyeY - 0.8} r="0.8" fill="#fff" />
          </>
        )}

        {/* nose + cheeks */}
        <path
          d="M50 45 L50 50 C50 51 49 51.6 48 51.6"
          stroke={skinShade}
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="35" cy="50" rx="4" ry="2.4" fill="#ff8fae" opacity="0.28" />
        <ellipse cx="65" cy="50" rx="4" ry="2.4" fill="#ff8fae" opacity="0.28" />

        {/* mouth */}
        {mouthStyle === 0 && (
          <path
            d="M44 54.5 C47 58.5 53 58.5 56 54.5"
            stroke="#8d3b4f"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        )}
        {mouthStyle === 1 && (
          <path d="M44 54 C47 60 53 60 56 54 Z" fill="#8d3b4f" stroke="#8d3b4f" strokeWidth="1.4" />
        )}
        {mouthStyle === 2 && (
          <rect x="45.5" y="55" width="9" height="2.2" rx="1.1" fill="#8d3b4f" opacity="0.85" />
        )}
        {mouthStyle === 3 && (
          <path
            d="M45 55.5 C48 58 52 58 55 55.5"
            stroke="#8d3b4f"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* beard */}
        {beard === 1 && (
          <path
            d="M31 44 C31 62 40 68 50 68 C60 68 69 62 69 44 C69 58 61 63 50 63 C39 63 31 58 31 44 Z"
            fill={hair}
            opacity="0.92"
          />
        )}
        {beard === 2 && (
          <path
            d="M41 57 C43 62 57 62 59 57 C57 63 43 63 41 57 Z"
            fill={hair}
            opacity="0.9"
          />
        )}

        {/* glasses */}
        {glasses && (
          <g stroke="#2b2438" strokeWidth="1.8" fill="none">
            <rect x="36" y="38" width="13" height="11" rx="4" />
            <rect x="51" y="38" width="13" height="11" rx="4" />
            <path d="M49 43 L51 43" />
            <path d="M36 42 L30 41" />
            <path d="M64 42 L70 41" />
          </g>
        )}
      </g>
    </svg>
  );
}
