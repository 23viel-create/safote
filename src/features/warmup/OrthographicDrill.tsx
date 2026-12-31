import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { IconButton, PrimaryButton, ReplayButton, SecondaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { applyActiveReview } from '../../engine/fsrs'
import { aidedIndices, matchLetter } from '../../engine/orthography'
import { recordReadingRecall } from '../../engine/cjkReading'
import type { LexicalUnit } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useSessionResults } from '../session/SessionResults'
import { ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useClipPlayer } from '../shared/useClipPlayer'
import { useSilentFade } from '../shared/useSilentFade'
import { useTaughtText } from '../shared/useTaughtText'
import { LetterTiles } from './LetterTiles'
import { buildLetterBank } from './letterBank'
import { baseLetter, buildTiles, hiddenLetters, splitLetters } from './tileModel'

/** Allowance for hearing the word and typing it on a phone keyboard. */
const SLOW_BASE_MS = 5000
const SLOW_PER_LETTER_MS = 1000

/** One review: the answer updates the unit's schedule. */
export function OrthographicDrill({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { updateUnit } = useLearner()
  const { noteMiss } = useRefresher()
  const { record } = useSessionResults()

  const review = ({ isCorrect, isSlow }: OrthographicAnswer) => {
    record(isCorrect)
    // No RT is passed on purpose: typing time would distort the unit's semantic RT.
    updateUnit(unit.id, (current) =>
      recordReadingRecall(
        pack,
        applyActiveReview(current, !isCorrect ? 'again' : isSlow ? 'hard' : 'good', {
          now: new Date(),
          isCorrect,
          thresholds: pack.thresholds,
        }),
        { isCorrect, mode: 'script' },
      ),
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

/**
 * Hearing a word and completing its spelling: with the phone's own keyboard, or from a few
 * letters on the screen in a script that the phone may have no keyboard for.
 */
export function OrthographicTask({ unit, onAnswer, onDone }: OrthographicTaskProps) {
  const { scriptPolicy, scriptSystem, usesLetterBank = false } = useActivePack()
  const { seed } = useLearner()
  const { play, hasFailed } = useClipPlayer()
  const { meaningL1, vowelSlots, audioUrl, slotRivals } = seed.catalog[unit.id]!
  const fade = useSilentFade(unit)
  const hidden = hiddenLetters(vowelSlots, useTaughtText()(unit))
  const [bank] = useState(() =>
    scriptPolicy === 'native_only' && !usesLetterBank
      ? null
      : buildLetterBank(hidden.map(baseLetter), scriptSystem, Math.random, slotRivals),
  )
  const [typed, setTyped] = useState<readonly string[]>([])
  const [answer, setAnswer] = useState<{ isCorrect: boolean } | null>(null)
  const startedAtRef = useRef(0)

  const blankCount = hidden.length
  const isComplete = typed.length === blankCount
  const matchOf = (slot: number) =>
    matchLetter(typed[slot], baseLetter(hidden[slot]!), scriptSystem.equivalentLetters)
  const isSlotRight = (slot: number) => matchOf(slot) !== 'different'
  /** Another letter with the same sound: right, with a word on how it is usually spelled. */
  const variants = hidden.flatMap((letter, slot) =>
    matchOf(slot) === 'variant' ? [`{${typed[slot]}} נשמעת אותו דבר. בכתיב המקובל: {${baseLetter(letter)}}`] : [],
  )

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
    const next = [...value.toLowerCase().replace(/[^\p{L}]/gu, '')].slice(0, blankCount)
    if (next.length > typed.length) feedbackService.tap()
    setTyped(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (answer) return onDone?.()
    if (!isComplete) return
    const isCorrect = hidden.every((_, slot) => isSlotRight(slot))
    const elapsedMs = performance.now() - startedAtRef.current
    onAnswer({ isCorrect, isSlow: elapsedMs >= SLOW_BASE_MS + SLOW_PER_LETTER_MS * blankCount })
    if (!onDone) return
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    setAnswer({ isCorrect })
  }

  // Once checked, the tiles show the right spelling and mark where the answer differed.
  let slotIndex = 0
  const letters = splitLetters(vowelSlots).flatMap((letter) => {
    if (letter === ' ') return []
    if (letter !== '_') return { text: letter, isRight: true }
    const slot = slotIndex++
    return { text: typed[slot] ?? '', isRight: isSlotRight(slot) }
  })
  const tiles = (
    <LetterTiles
      words={buildTiles(vowelSlots, answer ? hidden : typed)}
      aided={{ indices: aidedIndices(seed.catalog[unit.id]!), fade }}
      emphasis={answer ? undefined : 'next'}
      marks={answer ? letters.map(({ isRight }) => isRight) : undefined}
    />
  )

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">{scriptSystem.copyL1?.spellingL1 ?? 'הקשיבו והשלימו את האותיות החסרות'}</h2>
      <p className="text-xl font-semibold">{meaningL1}</p>

      {bank ? (
        <div className={`flex shrink-0 items-center ${onDone ? 'h-28' : 'h-36'}`}>{tiles}</div>
      ) : (
        <div className="group relative flex h-44 shrink-0 items-center">
          {tiles}
          {/* The real field lies invisibly over the tiles, so a tap on any of them opens the keyboard. */}
          <TargetText as="div" className="absolute inset-0">
            <input
              value={typed.join('')}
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
      )}

      {onDone && (
        <VerdictSlot>
          {answer && (
            <ItemVerdict isCorrect={answer.isCorrect}>
              {answer.isCorrect ? (
                variants.length > 0 && (
                  <p data-spelling-hint className="text-muted">
                    <MixedText isPlain>{variants.join('. ')}</MixedText>
                  </p>
                )
              ) : (
                <p className="text-muted">
                  כתבתם:{' '}
                  <TargetText>
                    {letters.map(({ text, isRight }, i) =>
                      isRight ? (
                        text
                      ) : (
                        <s key={i} className="text-warn">
                          {text}
                        </s>
                      ),
                    )}
                  </TargetText>
                  . הכתיב הנכון למעלה.
                </p>
              )}
            </ItemVerdict>
          )}
        </VerdictSlot>
      )}

      {bank && (
        <div className="flex gap-2">
          <TargetText as="div" className="grid flex-1 grid-cols-4 gap-2">
            {bank.map((letter) => (
              <SecondaryButton
                key={letter}
                data-letter={letter}
                disabled={answer !== null || isComplete}
                onClick={() => setTyped([...typed, letter])}
                className="px-2! font-reading text-2xl leading-none"
              >
                {letter}
              </SecondaryButton>
            ))}
          </TargetText>
          <IconButton
            aria-label="למחוק את האחרונה"
            disabled={answer !== null || typed.length === 0}
            onClick={() => setTyped(typed.slice(0, -1))}
            className="border border-line disabled:opacity-45"
          >
            <Icon name="erase" />
          </IconButton>
        </div>
      )}

      {/* Right under the tiles rather than at the bottom, where the keyboard would cover them. */}
      <div className="flex gap-3">
        <ReplayButton
          label={hasFailed ? 'להשמיע' : 'להשמיע שוב'}
          onClick={() => void playWord()}
        />
        <PrimaryButton type="submit" className="flex-1" disabled={!answer && !isComplete}>
          {answer || !onDone ? 'להמשיך' : 'לבדוק'}
        </PrimaryButton>
      </div>
    </form>
  )
}
