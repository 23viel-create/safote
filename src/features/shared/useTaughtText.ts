import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

/** A unit's text as it is taught: with its stress mark, in languages that teach one. */
export function useTaughtText() {
  const { seed } = useLearner()
  return ({ id, text }: Pick<LexicalUnit, 'id' | 'text'>) => seed.catalog[id]?.stressedForm ?? text
}
