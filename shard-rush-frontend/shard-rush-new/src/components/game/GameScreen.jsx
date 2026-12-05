import { Lightbulb, X } from "lucide-react";
import Avatar from "./Avatar";
import GameTable from "./GameTable";
import OpponentCard from "./OpponentCard";
import Scoreboard from "./Scoreboard";

/**
 * Gameplay shell.
 *  - mobile:  timer bar, live scoreboard (you + every rival), board, one tray
 *  - tablet:  same stack with a wider board
 *  - wide:    board on the left, full rival panel on the right
 */
export default function GameScreen({
  layout,
  timer,
  badge,
  bulbs,
  onHint,
  onExit,
  disabled,
  counting,
  self,
  opponents = [],
  ink,
  pop,
  selectedId,
  onSelect,
  onPlace,
  onRemove,
}) {
  const filled = Object.keys(self.occupied).length;
  const total = self.puzzle.cells.length || 1;
  const pct = Math.round((filled / total) * 100);

  const selfBar = (
    <div className="flex shrink-0 items-center gap-1.5 px-0.5">
      <Avatar seed={self.avatarSeed} size={26} className="rounded-lg" />
      <div className="min-w-0 flex-1">
        <div className="font-display truncate text-[12px] font-extrabold leading-tight text-[#3b2a5c]">
          {self.name}
        </div>
        <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/70">
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg,#FF8FC7,#9A7BF7)" }}
          />
        </div>
      </div>
      <div className="relative shrink-0 pr-1">
        <div className="font-display text-[15px] font-extrabold leading-none text-[#3b2a5c]">
          {self.score}
        </div>
        {pop && (
          <span
            key={pop.id}
            className="sr-score-pop font-display absolute left-1/2 top-0 whitespace-nowrap text-sm font-extrabold text-emerald-600"
          >
            +{pop.amount}
          </span>
        )}
      </div>
    </div>
  );

  const table = (
    <GameTable
      player={self}
      selectedId={selectedId}
      onSelect={onSelect}
      onPlace={onPlace}
      onRemove={onRemove}
      ink={ink}
      disabled={disabled}
      layout={layout}
    />
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-1.5 px-2 pb-1.5 pt-2">
        <div className="font-display rounded-2xl border-[3px] border-white bg-[linear-gradient(180deg,#FFFFFF,#EADDFF)] px-3 py-1 text-lg font-extrabold tabular-nums text-[#3b2a5c] shadow-[0_4px_0_rgba(140,105,200,0.32)]">
          {timer}
        </div>
        {badge ? (
          <div className="font-display min-w-0 truncate rounded-2xl border-[3px] border-white bg-[linear-gradient(180deg,#FFE3F2,#FFB3D8)] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#A82368] shadow-[0_4px_0_rgba(216,53,140,0.32)]">
            {badge}
          </div>
        ) : null}
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {onHint ? (
            <button
              onClick={onHint}
              className={`flex items-center gap-1.5 rounded-2xl border-[3px] border-white bg-[linear-gradient(180deg,#FFF6DC,#FFE3A8)] px-2.5 py-1.5 transition active:translate-y-0.5 ${
                bulbs > 0 && !counting ? "text-amber-600" : "opacity-60"
              } shadow-[0_4px_0_rgba(214,158,60,0.4)]`}
              aria-label="Use a hint bulb"
            >
              <Lightbulb className="h-4 w-4" strokeWidth={2.9} />
              <span className="font-display text-sm font-extrabold text-[#3b2a5c]">{bulbs}</span>
            </button>
          ) : null}
          <button
            onClick={onExit}
            aria-label="Exit match"
            className="grid h-9 w-9 place-items-center rounded-2xl border-[3px] border-white bg-[linear-gradient(180deg,#FFFFFF,#EFE6FF)] text-[#4b3670] shadow-[0_4px_0_rgba(140,105,200,0.3)] transition active:translate-y-0.5"
          >
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>
      </header>

      {layout === "wide" ? (
        <div className="flex min-h-0 flex-1 gap-2 px-2 pb-2">
          <section className="cartoon-panel relative flex min-h-0 flex-1 flex-col p-1.5">
            {selfBar}
            <div className="min-h-0 flex-1">{table}</div>
          </section>

          {opponents.length > 0 && (
            <aside className="no-scrollbar flex w-52 shrink-0 flex-col gap-1.5 overflow-y-auto lg:w-64">
              {opponents.map((o) => (
                <OpponentCard
                  key={o.key}
                  name={o.name}
                  avatarSeed={o.avatarSeed}
                  score={o.score}
                  pct={o.pct}
                  puzzle={o.puzzle}
                  occupied={o.occupied}
                  ink={ink}
                  tierName={o.tierName}
                />
              ))}
            </aside>
          )}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5 px-2 pb-2">
          <Scoreboard
            self={{ name: self.name, avatarSeed: self.avatarSeed, score: self.score, pct }}
            opponents={opponents}
            pop={pop}
          />
          <section className="cartoon-panel relative flex min-h-0 flex-1 flex-col p-1.5">
            <div className="min-h-0 flex-1">{table}</div>
          </section>
        </div>
      )}
    </div>
  );
}
