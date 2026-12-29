import { type ReactNode, useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScaffoldContext } from '../../components/ScaffoldContext'
import { hasScriptChecks } from '../../engine/conductor'
import { toLemmas } from '../../engine/lemmas'
import { isReadable, scriptPhaseOf } from '../../engine/transliteration'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'

/** Decides where a transliteration is still offered, for everything below. */
export function ScaffoldProvider({ children }: { children: ReactNode }) {
  const pack = useActivePack()
  const { seed, units, letters } = useLearner()
  const { currentStage } = useCoach().snapshot
  const { scriptPolicy, transliterationUntilStage = 0 } = pack
  const isOpen = scriptPolicy !== 'native_only' && currentStage < transliterationUntilStage

  const expectsScript = hasScriptChecks(pack, currentStage)

  const scaffold = useMemo(() => {
    const locked = new Set(
      isOpen
        ? units
            .filter((unit) => scriptPhaseOf(scriptPolicy, unit) === 'locked')
            .flatMap(({ text }) => toLemmas(text, pack))
        : [],
    )
    return {
      isOpen,
      expectsScript,
      canRead: (text: string) => isReadable(text, pack.scriptSystem, letters),
      transliterate: (text: string) => {
        if (!isOpen || !seed.transliterate) return null
        const lemmas = toLemmas(text.replace(/[[\]]/g, ''), pack)
        // Words whose transliteration has gone do not get it back inside a sentence of their own.
        const isAllLocked = lemmas.length > 0 && lemmas.every((lemma) => locked.has(lemma))
        return isAllLocked ? null : seed.transliterate(text)
      },
    }
  }, [pack, seed, units, letters, isOpen, expectsScript, scriptPolicy])

  return <ScaffoldContext value={scaffold}>{children}</ScaffoldContext>
}
