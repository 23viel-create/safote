import { useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { toLemmas } from '../../engine/lemmas'
import { fadeStress, marksToKeep } from '../../engine/stress'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import type { PassNumber } from './PassageText'

/**
 * The stress marks that a pass still shows. In the second one they stay on the words that the
 * passage practices and that are not automatic yet, and where another stress is another word.
 */
export function useStressFade(passage: ReadingPassage | undefined, pass: PassNumber) {
  const pack = useActivePack()
  const { units } = useLearner()
  return useMemo(() => {
    const practiced = new Set(passage?.phrases.flatMap(({ unitIds }) => unitIds))
    const targets = units.filter(({ id, stage }) => practiced.has(id) && stage !== 'automated')
    const keepsMark = marksToKeep(
      pack,
      new Set(targets.flatMap(({ text }) => toLemmas(text, pack))),
    )
    return (text: string) => fadeStress(text, pass, pack.stressPolicy, keepsMark)
  }, [pack, passage, pass, units])
}
