import { useActivePack } from '../../components/ActivePackContext'
import { useScaffold } from '../../components/ScaffoldContext'
import { SilentLetters } from '../../components/SilentLetters'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import type { SilentFade } from '../../engine/orthography'
import { phraseScriptPhase } from '../../engine/transliteration'
import type { PhraseChunk } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

type LineView = 'sound_only' | 'with_sound' | 'script'

/** How a line of a passage is shown, by how familiar the script of its words is. */
export function usePhraseView(): (phrase: PhraseChunk) => LineView {
  const { scriptPolicy } = useActivePack()
  const { isOpen, expectsScript } = useScaffold()
  const { units } = useLearner()
  return ({ transliterationL1, unitIds }) => {
    if (!isOpen || transliterationL1 === undefined) return 'script'
    const phase = phraseScriptPhase(
      scriptPolicy,
      units.filter(({ id }) => unitIds.includes(id)),
    )
    if (phase === 'locked') return 'script'
    return phase === 'transliteration' && !expectsScript ? 'sound_only' : 'with_sound'
  }
}

/** One line of a dialogue. */
export function PhraseLine({
  phrase,
  fade = 'none',
  className = '',
}: {
  phrase: PhraseChunk
  /** Of letters that are not heard. */
  fade?: SilentFade
  className?: string
}) {
  const view = usePhraseView()(phrase)
  return (
    <span className={`flex flex-col ${className}`}>
      {view !== 'sound_only' && (
        <TargetText className="font-reading">
          <SilentLetters text={phrase.text} silentIndices={phrase.silentIndices} fade={fade} />
        </TargetText>
      )}
      {view !== 'script' && (
        <Transliteration className={view === 'with_sound' ? 'text-base text-muted' : ''}>
          {phrase.transliterationL1}
        </Transliteration>
      )}
    </span>
  )
}
