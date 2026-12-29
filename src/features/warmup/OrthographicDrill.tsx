import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { TargetText } from '../../components/TargetText'
import { applyActiveReview } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { LetterTiles } from './LetterTiles'
import { buildTiles, countSlots, fillSlots } from './tileModel'

/** Allowance for hearing the word and typing it on a phone keyboard. */
const SLOW_BASE_MS = 5000
const SLOW_PER_LETTER_MS = 1000

/** One review: the answer updates the unit's schedule. */
export function OrthographicDrill({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { updateUnit } = useLearner()
  const { noteMiss } = useRefresher()

  const review = ({ isCorrect, isSlow }: OrthographicAnswer) => {
    // No RT is passed on purpose: typing time would distort the unit's semantic RT.
    updateUnit(unit.id, (current) =>
      applyActiveReview(current, !isCorrect ? 'again' : isSlow ? 'hard' : 'good', {
        now: new Date(),
        isCorrect,
        thresholds: pack.thresholds,
      }),
    )
    if (!isCorrect) noteMiss({ kind: 'unit', unit })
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

  const blankCount = countSlots(vowelSlots)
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

  const type = (value: string) => {
    // The field stays editable after the answer, or the phone would close its keyboard.
    if (answer) return
    const next = value.replace(/[^\p{L}]/gu, '').slice(0, blankCount)
    if (next.length > typed.length) feedbackService.tap()
    setTyped(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (answer) return onDone?.()
    if (!isComplete) return
    const text = fillSlots(vowelSlots, typed.toLowerCase())
    const isCorrect = text === unit.text
    const elapsedMs = performance.now() - startedAtRef.current
    onAnswer({ isCorrect, isSlow: elapsedMs >= SLOW_BASE_MS + SLOW_PER_LETTER_MS * blankCount })
    if (!onDone) return
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    setAnswer({ text, isCorrect })
  }

  // Once checked, the tiles show the right spelling and mark where the answer differed.
  const letters = [...unit.text]
  const correctLetters = letters.filter((_, i) => vowelSlots[i] === '_').join('')
  const marks = answer
    ? letters.flatMap((letter, i) => (letter === ' ' ? [] : letter === answer.text[i]))
    : undefined

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">הקשיבו והשלימו את האותיות החסרות</h2>
      <p className="text-xl font-semibold">{meaningL1}</p>

      <div className="group relative flex h-44 shrink-0 items-center">
        <LetterTiles
          words={buildTiles(vowelSlots, answer ? correctLetters : typed.toLowerCase())}
          emphasis={answer ? undefined : 'next'}
          marks={marks}
        />
        {/* The real field lies invisibly over the tiles, so a tap on any of them opens the keyboard. */}
        <TargetText as="div" className="absolute inset-0">
          <input
            value={typed}
            onChange={(event) => type(event.target.value)}
            onSelect={({ currentTarget }) => {
              // Letters are only added or removed at the end, as the tiles suggest.
              const end = currentTarget.value.length
              if (currentTarget.selectionStart !== end) currentTarget.setSelectionRange(end, end)
            }}
            aria-label={`האותיות החסרות, ${blankCount} אותיות`}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint={answer ? 'next' : 'done'}
            className="size-full cursor-text opacity-0"
          />
        </TargetText>
      </div>

      {onDone && (
        <div role="status" className="h-14 text-center">
          {answer && (
            <div className="animate-enter">
              <p className={`font-semibold ${answer.isCorrect ? 'text-success' : 'text-warn'}`}>
                {answer.isCorrect ? 'נכון' : 'כך כותבים את המילה'}
              </p>
              {!answer.isCorrect && (
                <p className="text-sm text-muted">
                  כתבתם:{' '}
                  <TargetText>
                    {[...answer.text].map((letter, i) =>
                      letter === unit.text[i] ? (
                        letter
                      ) : (
                        <s key={i} className="text-warn">
                          {letter}
                        </s>
                      ),
                    )}
                  </TargetText>
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Right under the tiles rather than at the bottom, where the keyboard would cover them. */}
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
