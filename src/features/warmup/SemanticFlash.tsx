import { useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { rateResponse } from '../../engine/drills'
import { applyActiveReview } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

const READY_MS = 800
const FLASH_MS = 300
/** Responses slower than this multiple of the automaticity threshold rate as "hard". */
const SLOW_FACTOR = 2

type Phase = 'ready' | 'flash' | 'masked'

export function SemanticFlash({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { seed, updateUnit } = useLearner()
  const { semanticCategories, semanticAnswer, meaningL1 } = seed.catalog[unit.id]!
  const [showings, setShowings] = useState(1)
  const [phase, setPhase] = useState<Phase>('ready')
  const [choice, setChoice] = useState<number | null>(null)
  const shownAtRef = useRef(0)

  useEffect(() => {
    setPhase('ready')
    const timer = setTimeout(() => setPhase('flash'), READY_MS)
    return () => clearTimeout(timer)
  }, [showings])

  useEffect(() => {
    if (phase !== 'flash') return
    // Runs right before the paint that makes the word visible.
    const frame = requestAnimationFrame((time) => {
      shownAtRef.current = time
    })
    const timer = setTimeout(() => setPhase('masked'), FLASH_MS)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [phase])

  const choose = (index: number) => {
    const rtMs = performance.now() - shownAtRef.current
    const isCorrect = index === semanticAnswer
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
  const isWordVisible = phase === 'flash' || isAnswered

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h2 className="text-muted">המילה תופיע לרגע. לאיזה רעיון היא שייכת?</h2>

      <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center">
        {isWordVisible ? (
          <TargetText as="p" className="text-4xl font-bold">
            {unit.text}
          </TargetText>
        ) : (
          <span aria-hidden="true" className="h-0.5 w-12 rounded bg-line" />
        )}
        {isAnswered && <p>{meaningL1}</p>}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3">
        {semanticCategories.map((category, i) => (
          <ChoiceButton
            key={category}
            disabled={phase === 'ready' || isAnswered}
            onClick={() => choose(i)}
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
        <PrimaryButton onClick={onDone} autoFocus>
          להמשיך
        </PrimaryButton>
      ) : (
        <SecondaryButton
          disabled={phase !== 'masked'}
          onClick={() => setShowings((count) => count + 1)}
        >
          פספסתי, להציג שוב
        </SecondaryButton>
      )}
    </section>
  )
}
