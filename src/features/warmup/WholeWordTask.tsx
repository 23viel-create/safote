import { useEffect, useRef, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { TierBadge } from '../../components/TierBadge'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { packLabels } from '../../components/packLabels'
import { type WholeWordChoice, mixOptions } from '../../engine/precision'
import type { LexicalUnit } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useClipPlayer } from '../shared/useClipPlayer'
import { type OrthographicAnswer, useSpellingReview } from './useSpellingReview'

/** Time to read the sentence and the options before an answer counts as slow. */
const SLOW_MS = 9000

/** A question with whole words or sentences to choose from. */
export function WholeWordQuestion({
  choice: { promptL1, sentence, options },
  chosen,
  /** Shown once it was answered; a check never tells. */
  answer,
  onChoose,
}: {
  choice: WholeWordChoice
  chosen: number | null
  answer?: number
  onChoose: (index: number) => void
}) {
  const isAnswered = chosen !== null
  return (
    <>
      <div className="flex min-h-40 flex-1 flex-col justify-center gap-4">
        <h2 className="text-lg leading-snug font-semibold">
          <MixedText isPlain>{promptL1}</MixedText>
        </h2>
        {sentence && (
          <TargetText as="p" className="border-s-2 border-accent ps-4 font-reading text-xl leading-relaxed">
            {isAnswered && answer !== undefined ? sentence.replace('___', options[answer]!) : sentence}
          </TargetText>
        )}
      </div>
      <TargetText as="div" className="grid grid-cols-1 gap-3">
        {options.map((option, i) => (
          <ChoiceButton
            key={option}
            data-option={i}
            disabled={isAnswered}
            onChoose={() => onChoose(i)}
            state={
              answer === undefined || !isAnswered || (i !== answer && i !== chosen)
                ? 'idle'
                : i === answer
                  ? 'correct'
                  : 'incorrect'
            }
            className="min-h-14! py-2! font-reading text-lg!"
          >
            {option}
          </ChoiceButton>
        ))}
      </TargetText>
    </>
  )
}

/** One review of a unit by choosing its whole form inside a sentence. */
export function WholeWordDrill({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const { seed } = useLearner()
  const review = useSpellingReview(unit)
  const labels = packLabels(useActivePack())
  const { play } = useClipPlayer()
  const { wholeWord, tipL1, audioUrl, enforcementTier } = seed.catalog[unit.id]!
  const [choice] = useState(() => mixOptions(wholeWord!, Math.random))
  const [chosen, setChosen] = useState<number | null>(null)
  const startedAtRef = useRef(0)
  useEffect(() => {
    startedAtRef.current = performance.now()
  }, [])

  const choose = (index: number) => {
    if (chosen !== null) return
    const isSlow = performance.now() - startedAtRef.current >= SLOW_MS
    const isCorrect = index === choice.answer
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    setChosen(index)
    review({ isCorrect, isSlow })
    void play([audioUrl])
  }

  const isCorrect = chosen === choice.answer
  return (
    <section data-whole-word className="flex flex-1 flex-col gap-4">
      <p className="text-muted">{labels.wholeWord}</p>
      <WholeWordQuestion choice={choice} chosen={chosen} answer={choice.answer} onChoose={choose} />
      <div className="min-h-18 text-sm leading-relaxed text-muted">
        {chosen !== null && (
          <div className="animate-enter">
            <TierBadge tier={enforcementTier} className="-ms-2.5" />
            <p>
              <MixedText>{tipL1}</MixedText>
            </p>
          </div>
        )}
      </div>
      <VerdictSlot>
        {chosen !== null && (
          <ItemVerdict isCorrect={isCorrect}>
            {!isCorrect && (
              <AnswerPair
                given={<TargetText>{choice.options[chosen]}</TargetText>}
                expected={<TargetText>{choice.options[choice.answer]}</TargetText>}
              />
            )}
          </ItemVerdict>
        )}
      </VerdictSlot>
      <PrimaryButton disabled={chosen === null} onClick={onDone}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}

/** The same without a word about the answer, as in a check. */
export function WholeWordCheck({
  choice,
  onAnswer,
}: {
  choice: WholeWordChoice
  onAnswer: (answer: OrthographicAnswer) => void
}) {
  const startedAtRef = useRef(0)
  useEffect(() => {
    startedAtRef.current = performance.now()
  }, [])
  return (
    <section data-precision-check className="flex flex-1 flex-col gap-4">
      <WholeWordQuestion
        choice={choice}
        chosen={null}
        onChoose={(index) => {
          const isSlow = performance.now() - startedAtRef.current >= 2 * SLOW_MS
          feedbackService.tap()
          onAnswer({ isCorrect: index === choice.answer, isSlow })
        }}
      />
    </section>
  )
}
