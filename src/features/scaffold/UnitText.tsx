import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { AnnotatedText } from '../../components/AnnotatedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { AidedLetters } from '../../components/AidedLetters'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import { type ScriptMoment, scriptPhaseOf, scriptView } from '../../engine/transliteration'
import { aidedIndices } from '../../engine/orthography'
import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useSilentFade } from '../shared/useSilentFade'
import { useTaughtText } from '../shared/useTaughtText'
import { RootText } from './RootText'

/** What of a unit is in view outside of recall, in the current phase of its fade. */
export function useUnitScript(unit: LexicalUnit, moment: Exclude<ScriptMoment, 'recall'>) {
  const { scriptPolicy } = useActivePack()
  const { isOpen } = useScaffold()
  const { seed } = useLearner()
  const ownPhase = scriptPhaseOf(scriptPolicy, unit)
  // Late in the way the script is there from the first meeting.
  const phase = ownPhase === 'transliteration' && !isOpen ? 'native_script' : ownPhase
  const view = scriptView(scriptPolicy, phase, moment)
  const sound = seed.transliterate?.(unit.text) ?? null
  return {
    showsScript: view.showsScript || sound === null,
    highlightsRoot: view.highlightsRoot,
    transliteration: sound === null ? ('none' as const) : view.transliteration,
    sound,
  }
}

interface UnitTextProps {
  unit: LexicalUnit
  moment: Exclude<ScriptMoment, 'recall'>
  className?: string
  /** The learner asked for the transliteration, so they may need a moment. */
  onOpenSound?: () => void
}

/** A unit with the support its phase allows: transliteration, script with a toggle, or script. */
export function UnitText({ unit, moment, className = '', onOpenSound }: UnitTextProps) {
  const { uiCopy, orthographyAid = 'none', rubyAid = 'none' } = useActivePack()
  const fade = useSilentFade(unit)
  const { seed } = useLearner()
  const taughtText = useTaughtText()
  const { showsScript, highlightsRoot, transliteration, sound } = useUnitScript(unit, moment)
  // In an introduction everything is in view from the start.
  const [isSoundOpen, setIsSoundOpen] = useState(moment === 'intro')

  if (!showsScript) {
    return (
      <Transliteration as="p" className={className}>
        {sound}
      </Transliteration>
    )
  }
  return (
    <div>
      <p>
        {rubyAid !== 'none' ? (
          // Outside of recall the pronunciation is part of the answer.
          <TargetText className={className}>
            <AnnotatedText text={unit.text} moment="always" />
          </TargetText>
        ) : orthographyAid === 'none' ? (
          <RootText
            text={taughtText(unit)}
            rootLetters={highlightsRoot ? seed.catalog[unit.id]?.rootLetters : undefined}
            className={className}
          />
        ) : (
          <TargetText className={className}>
            <AidedLetters
              text={unit.text}
              indices={aidedIndices(seed.catalog[unit.id] ?? {})}
              fade={fade}
            />
          </TargetText>
        )}
      </p>
      {transliteration === 'locked' && uiCopy.cutoffNoteL1 && (
        <p data-cutoff className="mt-1 text-sm leading-snug text-muted">
          {uiCopy.cutoffNoteL1}
        </p>
      )}
      {(transliteration === 'offered' || transliteration === 'shown') &&
        (isSoundOpen || transliteration === 'shown' ? (
          <p className="grid min-h-12 place-items-center text-muted">
            <Transliteration>{sound}</Transliteration>
          </p>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              setIsSoundOpen(true)
              onOpenSound?.()
            }}
            className="touch-target focus-ring px-3 text-sm text-accent"
          >
            תעתיק
          </button>
        ))}
    </div>
  )
}
