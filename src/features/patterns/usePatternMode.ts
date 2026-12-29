import type { ScaffoldMode } from '../../components/ScaffoldedText'
import { useLearner } from '../learner/LearnerContext'

/** The script of a pattern joins its sound once it was answered correctly, as with words. */
export function usePatternMode(patternId: string): ScaffoldMode {
  const pattern = useLearner().patterns.find(({ id }) => id === patternId)
  return pattern?.recentOutcomes.includes(true) ? 'with_script' : 'sound_only'
}
