import { useActivePack } from '../../components/ActivePackContext'
import type { ProgressionSnapshot } from '../../engine/levels'
import type { AssessmentMiss, TrackId } from '../../engine/types'

interface LevelChangesProps {
  before: ProgressionSnapshot
  after: ProgressionSnapshot
  /** Tracks to show; all of them without it. */
  trackIds?: readonly TrackId[]
  /** What remains in a track after a test. */
  misses?: Partial<Record<TrackId, AssessmentMiss | null>>
}

/** Whole levels of a track, including any that wait for the next stage. */
const levelOf = ({ tracks }: ProgressionSnapshot, id: TrackId) => {
  const { currentLevel, bankedLevels } = tracks.find((track) => track.id === id)!
  return currentLevel + bankedLevels
}

/** Each track before and after a check. */
export function LevelChanges({ before, after, trackIds, misses = {} }: LevelChangesProps) {
  const { tracks, coachCopy } = useActivePack()
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
      {tracks
        .filter(({ id }) => trackIds?.includes(id) ?? true)
        .map(({ id, titleL1 }) => {
          const [from, to] = [levelOf(before, id), levelOf(after, id)]
          const miss = misses[id]
          return (
            <li key={id} data-track={id} className="py-3">
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{titleL1}</span>
                {to > from ? (
                  <span className="shrink-0 font-semibold text-success tabular-nums">
                    רמה {from}
                    <span aria-hidden="true"> ← </span>
                    <span className="sr-only"> ועכשיו </span>
                    {to}
                  </span>
                ) : (
                  <span className="shrink-0 text-muted tabular-nums">רמה {to}</span>
                )}
              </p>
              {miss && (
                <p className="mt-1 text-sm">{coachCopy.assessment.remaining(id, miss)}</p>
              )}
            </li>
          )
        })}
    </ul>
  )
}
