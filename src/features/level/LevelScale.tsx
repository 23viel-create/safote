import { type LevelSnapshot, levelPosition } from '../../engine/levels'

/** Five steps from level 0 to level 5. The one being climbed is partly filled. */
export function LevelScale({ snapshot }: { snapshot: LevelSnapshot }) {
  const { currentLevel, nextLevel, progressInLevel } = snapshot
  const top = 5
  const text =
    nextLevel === null
      ? `רמה ${currentLevel} מתוך ${top}`
      : `רמה ${currentLevel} מתוך ${top}, ${Math.floor(progressInLevel * 100)}% לרמה ${nextLevel}`
  return (
    <div
      role="progressbar"
      aria-label="סולם הרמות"
      aria-valuemin={0}
      aria-valuemax={top}
      aria-valuenow={Number(levelPosition(snapshot).toFixed(2))}
      aria-valuetext={text}
      className="grid grid-cols-5 gap-1.5"
    >
      {Array.from({ length: top }, (_, i) => {
        const share = i < currentLevel ? 1 : i === currentLevel ? progressInLevel : 0
        return (
          <div key={i}>
            <div className="h-2.5 overflow-hidden rounded-full bg-line">
              <div
                className="animate-fill h-full rounded-full bg-accent"
                style={{ width: `${share * 100}%` }}
              />
            </div>
            <p
              className={`mt-1 text-end text-xs tabular-nums ${i + 1 === nextLevel ? 'font-semibold text-ink' : 'text-muted'}`}
            >
              {i + 1}
            </p>
          </div>
        )
      })}
    </div>
  )
}
