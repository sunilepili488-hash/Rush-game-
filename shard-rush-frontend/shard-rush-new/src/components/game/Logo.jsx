export default function Logo({ className = "", compact = false }) {
  return (
    <div className={`relative select-none ${className}`}>
      {/* floating glass tiles around the wordmark */}
      <div
        className="tile sr-float absolute -left-2 top-1 h-7 w-7 sm:h-10 sm:w-10"
        style={{ animationDelay: "0.2s", "--rot": "-14deg" }}
      />
      <div
        className="tile sr-float absolute -right-1 top-0 h-5 w-5 sm:h-8 sm:w-8"
        style={{ animationDelay: "1.1s", "--rot": "16deg" }}
      />
      <div
        className="tile sr-float absolute -bottom-1 left-3 h-4 w-4 sm:h-6 sm:w-6"
        style={{ animationDelay: "1.8s", "--rot": "8deg" }}
      />
      <div
        className="tile sr-float absolute -right-3 bottom-2 h-6 w-6 sm:h-9 sm:w-9"
        style={{ animationDelay: "0.7s", "--rot": "-20deg" }}
      />

      <div className="sr-drop-in relative px-3">
        <span className="logo-word logo-shard">SHARD</span>
        <span className="logo-word logo-rush -mt-1">RUSH</span>
        {!compact && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            <span className="h-[3px] w-8 rounded-full bg-white/70" />
            <span className="h-[3px] w-3 rounded-full bg-white/50" />
            <span className="h-[3px] w-8 rounded-full bg-white/70" />
          </div>
        )}
      </div>
    </div>
  );
}
