export default function Countdown({ startsAt, now }) {
  const remain = Math.max(0, startsAt - now);
  const index = Math.min(3, Math.max(0, Math.floor((remain - 600) / 1000)));
  const labels = ["GO!", "1", "2", "3"];
  const label = labels[index];
  const isGo = index === 0;

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-[#2b1846]/38 backdrop-blur-[2px]">
      <div key={label} className="sr-count text-center">
        <div className={`countdown-num ${isGo ? "countdown-go" : ""}`}>{label}</div>
        <div className="font-display mt-2 text-[11px] font-extrabold uppercase tracking-[0.35em] text-white/90">
          {isGo ? "Place smart · Race fast" : "Get ready"}
        </div>
      </div>
    </div>
  );
}
