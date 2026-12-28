import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { applyActiveReview } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'

/** Allowance for hearing the word and typing it on a phone keyboard. */
const SLOW_BASE_MS = 5000
const SLOW_PER_LETTER_MS = 1000

/** Puts the typed letters into the blanks, in order. */
function fillSlots(slots: string, typed: string): string {
  let next = 0
  return slots.replace(/_/g, (blank) => typed[next++] ?? blank)
}

/** One review: the answer updates the unit's schedule. */
export function OrthographicDrill({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { updateUnit } = useLearner()

  const review = ({ isCorrect, isSlow }: OrthographicAnswer) => {
    // No RT is passed on purpose: typing time would distort the unit's semantic RT.
    updateUnit(unit.id, (current) =>
      applyActiveReview(current, !isCorrect ? 'again' : isSlow ? 'hard' : 'good', {
        now: new Date(),
        isCorrect,
        thresholds: pack.thresholds,
      }),
    )
  }

  return <OrthographicTask unit={unit} onAnswer={review} onDone={onDone} />
}

export interface OrthographicAnswer {
  isCorrect: boolean
  isSlow: boolean
}

interface OrthographicTaskProps {
  unit: LexicalUnit
  onAnswer: (answer: OrthographicAnswer) => void
  /** Called after the feedback. Without it no feedback is shown, as in a diagnostic. */
  onDone?: () => void
}

/** Hearing a word and completing its spelling. */
export function OrthographicTask({ unit, onAnswer, onDone }: OrthographicTaskProps) {
  const { seed } = useLearner()
  const { play, hasFailed } = useClipPlayer()
  const { meaningL1, vowelSlots, audioUrl } = seed.catalog[unit.id]!
  const [typed, setTyped] = useState('')
  const [answer, setAnswer] = useState<{ text: string; isCorrect: boolean } | null>(null)
  const startedAtRef = useRef(0)

  const blankCount = vowelSlots.split('_').length - 1
  const isComplete = typed.length === blankCount

  // Timed from the moment the word is audible, or from display if audio is blocked.
  const playWord = useCallback(
    () => play([audioUrl], () => (startedAtRef.current = performance.now())),
    [play, audioUrl],
  )
  useEffect(() => {
    startedAtRef.current = performance.now()
    void playWord()
  }, [playWord])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (answer) return onDone?.()
    if (!isComplete) return
    const text = fillSlots(vowelSlots, typed.toLowerCase())
    const isCorrect = text === unit.text
    const elapsedMs = performance.now() - startedAtRef.current
    onAnswer({ isCorrect, isSlow: elapsedMs >= SLOW_BASE_MS + SLOW_PER_LETTER_MS * blankCount })
    if (onDone) setAnswer({ text, isCorrect })
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-6">
      <h2 className="text-muted">הקשיבו והשלימו את האותיות החסרות</h2>
      <p className="text-xl">{meaningL1}</p>

      <TargetText
        as="p"
        className="flex flex-wrap justify-center gap-x-5 gap-y-3 font-mono text-3xl font-bold"
      >
        {fillSlots(vowelSlots, typed.toLowerCase())
          .split(' ')
          .map((word, i) => (
            <span key={i} className="tracking-[0.2em]">
              {word}
            </span>
          ))}
      </TargetText>

      {answer ? (
        <div role="status" className="text-center">
          <p className={`font-semibold ${answer.isCorrect ? 'text-accent' : 'text-alert'}`}>
            {answer.isCorrect ? 'נכון' : 'הכתיב הנכון:'}
          </p>
          {!answer.isCorrect && (
            <TargetText as="p" className="mt-2 text-3xl font-bold">
              {[...unit.text].map((letter, i) => (
                <span key={i} className={letter === answer.text[i] ? '' : 'text-alert underline'}>
                  {letter}
                </span>
              ))}
            </TargetText>
          )}
        </div>
      ) : (
        <TargetText as="div">
          <input
            value={typed}
            onChange={(event) =>
              setTyped(event.target.value.replace(/[^\p{L}]/gu, '').slice(0, blankCount))
            }
            aria-label={`האותיות החסרות, ${blankCount} אותיות`}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
            className="touch-target w-full rounded-xl border-2 border-line bg-surface px-4 py-3 text-center text-2xl focus:border-accent focus:outline-none"
          />
        </TargetText>
      )}

      <div className="flex gap-3">
        <SecondaryButton className="flex-1" onClick={() => void playWord()}>
          {hasFailed ? 'להשמיע' : 'להשמיע שוב'}
        </SecondaryButton>
        <PrimaryButton type="submit" className="flex-1" disabled={!answer && !isComplete}>
          {answer || !onDone ? 'להמשיך' : 'לבדוק'}
        </PrimaryButton>
      </div>
    </form>
  )
}
