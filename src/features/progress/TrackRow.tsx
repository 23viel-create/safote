import { useActivePack } from '../../components/ActivePackContext'
import { Icon } from '../../components/icons'
import type { TrackSnapshot } from '../../engine/levels'
import { usePreferences } from '../settings/PreferencesContext'
import { RawValue } from './RawValue'

interface TrackRowProps {
  track: TrackSnapshot
  /** Stands out as one of the tracks that hold the next stage back. */
  isHighlighted: boolean
  /** Opens the track; without it the row only informs. */
  onOpen?: () => void
}

/** One track between the current stage and the next. The whole track is in its own screen. */
export function TrackRow({ track, isHighlighted, onOpen }: TrackRowProps) {
  const pack = useActivePack()
  const { advancedMetricsMode } = usePreferences()
  const { id, currentLevel, nextStageReq, windowRatio01, surplusLevels, isBlockingNextStage } =
    track
  const { titleL1 } = pack.tracks.find((definition) => definition.id === id)!
  const isActive = nextStageReq > 0

  const content = (
    <>
      <span className="flex min-h-6 items-center justify-between gap-2">
        <span className="font-semibold">{titleL1}</span>
        {!isActive ? (
          <span className="text-sm text-muted">ייכנס לתמונה בהמשך</span>
        ) : isBlockingNextStage ? (
          <span className="shrink-0 text-sm text-muted tabular-nums">
            רמה <span className="font-semibold text-ink">{currentLevel}</span>
            <span aria-hidden="true"> ← </span>
            <span className="sr-only">, </span>
            יעד {nextStageReq}
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1 text-sm text-success tabular-nums">
            <Icon name="check" className="size-4" />
            {surplusLevels > 0 ? (
              <span className="rounded-full bg-tint px-2 py-0.5 text-ink">
                <bdi dir="ltr">+{surplusLevels}</bdi> מעבר לשלב
              </span>
            ) : (
              'מוכן לשלב הבא'
            )}
          </span>
        )}
      </span>
      <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-line">
        <span
          className={`animate-fill block h-full rounded-full ${isBlockingNextStage ? 'bg-accent' : 'bg-success'}`}
          style={{ width: `${(isActive ? windowRatio01 : 0) * 100}%` }}
        />
      </span>
      {advancedMetricsMode && <RawValue>{rawTrackLine(track)}</RawValue>}
    </>
  )
  const look = `block w-full rounded-xl px-3 py-2 text-start ${isHighlighted ? 'bg-tint' : ''}`

  return onOpen ? (
    <button
      type="button"
      onClick={onOpen}
      className={`touch-target pressable focus-ring active:bg-tint ${look}`}
    >
      {content}
    </button>
  ) : (
    <div className={look}>{content}</div>
  )
}

/** Exact score, the stage window it is in, and the cap. */
export function rawTrackLine({
  score,
  assessedFloorLevel,
  prevStageReq,
  nextStageReq,
  unlockableCapLevel,
}: TrackSnapshot): string {
  return `${score.toFixed(2)} · ${prevStageReq} → ${nextStageReq} · cap ${unlockableCapLevel}${assessedFloorLevel === null ? '' : ` · floor ${assessedFloorLevel}`}`
}
