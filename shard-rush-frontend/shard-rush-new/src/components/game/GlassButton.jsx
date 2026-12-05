import { Link } from "@tanstack/react-router";

const VARIANTS = {
  primary:
    "text-white bg-[linear-gradient(180deg,#FF8AC8_0%,#F1549F_100%)] shadow-[0_2px_10px_rgba(216,53,140,0.26)]",
  blue: "text-white bg-[linear-gradient(180deg,#7CC8FF_0%,#3B87E6_100%)] shadow-[0_2px_10px_rgba(47,111,214,0.24)]",
  violet:
    "text-white bg-[linear-gradient(180deg,#BC9BFF_0%,#8A55EE_100%)] shadow-[0_2px_10px_rgba(116,64,216,0.24)]",
  teal: "text-white bg-[linear-gradient(180deg,#7BECD8_0%,#2FB5A1_100%)] shadow-[0_2px_10px_rgba(34,160,143,0.22)]",
  glass: "text-[#3b2a5c] bg-white/85 border border-white shadow-[0_2px_10px_rgba(90,60,150,0.12)]",
  ghost: "text-[#3b2a5c] bg-white/25 border border-white/70",
};

const SIZES = {
  xl: "min-h-[62px] px-6 text-[1.3rem] rounded-[22px] gap-3",
  lg: "min-h-[54px] px-5 text-lg rounded-[20px] gap-2.5",
  md: "min-h-[44px] px-4 text-base rounded-[16px] gap-2",
  sm: "min-h-[36px] px-3.5 text-sm rounded-[12px] gap-1.5",
};

const BASE =
  "font-display inline-flex select-none items-center justify-center font-extrabold tracking-wide outline-none transition duration-150 hover:brightness-[1.05] active:translate-y-px active:brightness-95 focus-visible:ring-4 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-45 disabled:saturate-50 disabled:translate-y-0 disabled:brightness-100";

export function GlassButton({
  children,
  variant = "primary",
  size = "lg",
  className = "",
  icon: Icon,
  iconRight: IconRight,
  ...rest
}) {
  return (
    <button {...rest} className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}>
      {Icon ? <Icon className="shrink-0" strokeWidth={2.6} /> : null}
      <span className="truncate">{children}</span>
      {IconRight ? <IconRight className="shrink-0" strokeWidth={2.6} /> : null}
    </button>
  );
}

export function GlassLink({ children, to, variant = "glass", size = "md", className = "", icon: Icon, ...rest }) {
  return (
    <Link to={to} {...rest} className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}>
      {Icon ? <Icon className="shrink-0" strokeWidth={2.6} /> : null}
      <span className="truncate">{children}</span>
    </Link>
  );
}

export default GlassButton;
