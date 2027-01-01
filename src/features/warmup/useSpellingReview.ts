import { useActivePack } from '../../components/ActivePackContext'
import { recordReadingRecall } from '../../engine/cjkReading'
import { applyActiveReview } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useSessionResults } from '../session/SessionResults'

export interface OrthographicAnswer {
  isCorrect: boolean
  isSlow: boolean
}

/** One review of how a unit is written: the answer updates its schedule. */
export function useSpellingReview(unit: LexicalUnit) {
  const pack = useActivePack()
  const { updateUnit } = useLearner()
  const { noteMiss } = useRefresher()
  const { record } = useSessionResults()

  return ({ isCorrect, isSlow }: OrthographicAnswer) => {
    record(isCorrect)
    // No RT is passed on purpose: typing time would distort the unit's semantic RT.
    updateUnit(unit.id, (current) =>
      recordReadingRecall(
        pack,
        applyActiveReview(current, !isCorrect ? 'again' : isSlow ? 'hard' : 'good', {
          now: new Date(),
          isCorrect,
          thresholds: pack.thresholds,
        }),
        { isCorrect, mode: 'script' },
      ),
    )
    if (!isCorrect) noteMiss({ kind: 'unit', unit })
  }
}
