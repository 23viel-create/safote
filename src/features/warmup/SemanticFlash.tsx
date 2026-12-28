import { useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { rateResponse } from '../../engine/drills'
import { applyActiveReview } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useWordFlash } from '../shared/useWordFlash'
import { WordStage } from './WordStage'
import type { SwipeSide } from './swipe'

/** Responses slower than this multiple of the automaticity threshold rate as "hard". */
const SLOW_FACTOR = 2
/** After a right answer the drill moves on by itself; a miss waits for the learner. */
const AUTO_ADVANCE_MS = 1100

export function SemanticFlash({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { seed, updateUnit } = useLearner()
  const { semanticCategories, semanticAnswer, meaningL1 } = seed.catalog[unit.id]!
  const [showings, setShowings] = useState(1)
  const { phase, shownAtRef } = useWordFlash(showings)
  const [choice, setChoice] = useState<number | null>(null)

  const choose = (index: number) => {
    const rtMs = performance.now() - shownAtRef.current
    const isCorrect = index === semanticAnswer
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    const neededRepeat = showings > 1
    const rating = rateResponse({
      isCorrect,
      rtMs,
      slowFromMs: SLOW_FACTOR * pack.thresholds.automatedRtMaxMs,
      neededRepeat,
    })
    updateUnit(unit.id, (current) =>
      applyActiveReview(current, rating, {
        now: new Date(),
        // After a repeat the word was already primed, so the time is not comparable.
        rtMs: neededRepeat ? undefined : rtMs,
        isCorrect,
        thresholds: pack.thresholds,
      }),
    )
    setChoice(index)
  }

  const isAnswered = choice !== null
  const isCorrect = choice === semanticAnswer
  const canAnswer = phase !== 'ready' && !isAnswered

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })
  useEffect(() => {
    if (!isCorrect) return
    const timer = setTimeout(() => onDoneRef.current(), AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [isCorrect])

  /** The first answer stands where the interface starts reading: on the right in RTL. */
  const firstSide: SwipeSide = pack.l1Dir === 'rtl' ? 1 : -1
  const sideOf = (index: number): SwipeSide => (index === 0 ? firstSide : firstSide === 1 ? -1 : 1)

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">לאיזה רעיון היא שייכת? הקישו או החליקו.</h2>

      <div className="flex flex-1 flex-col justify-center">
        <WordStage
          word={unit.text}
          isVisible={phase === 'flash'}
          exitSide={isAnswered ? sideOf(choice) : null}
          onSwipe={canAnswer ? (side) => choose(side === firstSide ? 0 : 1) : undefined}
        >
          <TargetText as="p" className="text-3xl font-bold">
            {unit.text}
          </TargetText>
          <p className="mt-2 text-lg">{meaningL1}</p>
        </WordStage>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {semanticCategories.map((category, i) => (
          <ChoiceButton
            key={category}
            disabled={!canAnswer}
            onChoose={() => choose(i)}
            state={
              !isAnswered || (i !== semanticAnswer && i !== choice)
                ? 'idle'
                : i === semanticAnswer
                  ? 'correct'
                  : 'incorrect'
            }
          >
            {category}
          </ChoiceButton>
        ))}
      </div>

      {isAnswered ? (
        <PrimaryButton key="continue" onClick={onDone} autoFocus>
          להמשיך
        </PrimaryButton>
      ) : (
        <SecondaryButton
          key="repeat"
          disabled={phase !== 'masked'}
          onClick={() => setShowings((count) => count + 1)}
        >
          פספסתי, להציג שוב
        </SecondaryButton>
      )}
    </section>
  )
}
