import { type ReactNode, useMemo } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { type RubyMoment, ScaffoldContext } from '../../components/ScaffoldContext'
import { familiarityOf, showsRuby } from '../../engine/cjkReading'
import { hasScriptChecks } from '../../engine/conductor'
import { toLemmas } from '../../engine/lemmas'
import { isReadable, scriptPhaseOf } from '../../engine/transliteration'
import type { TextToken } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'

/** Decides where a transliteration is still offered, for everything below. */
export function ScaffoldProvider({ children }: { children: ReactNode }) {
  const pack = useActivePack()
  const { seed, units, letters } = useLearner()
  const { currentStage } = useCoach().snapshot
  const { scriptPolicy, transliterationUntilStage = 0, rubyAid = 'none' } = pack
  const isOpen = scriptPolicy !== 'native_only' && currentStage < transliterationUntilStage

  const expectsScript = hasScriptChecks(pack, currentStage)
  const showsVariants = currentStage >= (pack.variantsFromStage ?? 1)

  const scaffold = useMemo(() => {
    const locked = new Set(
      isOpen
        ? units
            .filter((unit) => scriptPhaseOf(scriptPolicy, unit) === 'locked')
            .flatMap(({ text }) => toLemmas(text, pack))
        : [],
    )
    const hasRuby = rubyAid !== 'none'
    const familiarity = new Map(hasRuby ? units.map((unit) => [unit.id, familiarityOf(unit)]) : [])
    const rubyOf = ({ ruby, unitId }: TextToken, moment: RubyMoment) => {
      const isShown =
        moment === 'always' ||
        showsRuby(rubyAid, moment, unitId === undefined ? undefined : familiarity.get(unitId))
      return (isShown && ruby) || null
    }
    return {
      isOpen,
      expectsScript,
      showsVariants,
      // With the pronunciation above new words, nobody has to know every character.
      canRead: (text: string) => hasRuby || isReadable(text, pack.scriptSystem, letters),
      rubyOf,
      annotate: (text: string, moment: RubyMoment) =>
        (hasRuby &&
          seed
            .tokenizeText?.(text)
            .map((token) => ({
              surface: token.surface,
              ruby: rubyOf(token, moment),
              parts: token.rubyParts,
            }))) ||
        null,
      transliterate: (text: string) => {
        if (!isOpen || !seed.transliterate) return null
        const lemmas = toLemmas(text.replace(/[[\]]/g, ''), pack)
        // Words whose transliteration has gone do not get it back inside a sentence of their own.
        const isAllLocked = lemmas.length > 0 && lemmas.every((lemma) => locked.has(lemma))
        return isAllLocked ? null : seed.transliterate(text)
      },
    }
  }, [pack, seed, units, letters, isOpen, expectsScript, showsVariants, scriptPolicy, rubyAid])

  return <ScaffoldContext value={scaffold}>{children}</ScaffoldContext>
}
