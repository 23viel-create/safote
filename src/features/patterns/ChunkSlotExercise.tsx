import { type FormEvent, useEffect, useRef, useState } from 'react'
import { TargetText } from '../../components/TargetText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import {
  type ChunkSlotResult,
  SLOT,
  countFrameSlots,
  evaluateChunkSlot,
  fillFrame,
} from '../../engine/patterns'
import type { ChunkSlotDrill } from '../../languages'
import { feedbackService } from '../../platform'

/** After a right answer the drill moves on by itself; a miss waits for the learner. */
const AUTO_ADVANCE_MS = 1200

export interface ChunkSlotAnswer {
  isCorrect: boolean
  /** From the cue to the last chunk, or to submitting what was typed. */
  rtMs: number
  letterCount: number
}

interface ChunkSlotExerciseProps {
  drill: ChunkSlotDrill
  /** Sentence or word that the answer transforms. */
  source?: string
  /** Typing instead of tiles. */
  isTyping?: boolean
  /** A check: the answer is handed in with the button, without feedback. */
  isCheck?: boolean
  /** Offers to switch between the two. */
  onToggleTyping?: () => void
  onAnswer: (answer: ChunkSlotAnswer) => void
  /** Called after the feedback, so never in a check. */
  onDone?: () => void
}

/** Completing a fixed frame with ready-made chunks. What an answer counts for is up to the caller. */
export function ChunkSlotExercise({
  drill,
  source,
  isTyping = false,
  isCheck = false,
  onToggleTyping,
  onAnswer,
  onDone,
}: ChunkSlotExerciseProps) {
  const { cueL1, frame, tiles, acceptedVariants } = drill
  const slotCount = countFrameSlots(frame)
  const [fills, setFills] = useState<readonly string[]>(() => Array(slotCount).fill(''))
  const [result, setResult] = useState<ChunkSlotResult | null>(null)
  const startedAtRef = useRef(0)
  const isComplete = fills.every((fill) => fill.trim() !== '')
  const activeSlot = fills.indexOf('')

  useEffect(() => {
    startedAtRef.current = performance.now()
  }, [])

  const check = (answer: readonly string[]) => {
    const rtMs = performance.now() - startedAtRef.current
    const evaluation = evaluateChunkSlot(answer, acceptedVariants)
    const { isCorrect } = evaluation
    const outcome = { isCorrect, rtMs, letterCount: answer.join('').length }
    if (isCheck) return onAnswer(outcome)
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    onAnswer(outcome)
    setResult(evaluation)
  }

  const setFill = (index: number, text: string) =>
    setFills(fills.map((fill, i) => (i === index ? text : fill)))

  const place = (tile: string) => {
    if (result || activeSlot < 0) return
    const next = fills.map((fill, i) => (i === activeSlot ? tile : fill))
    setFills(next)
    if (isCheck || next.includes('')) feedbackService.tap()
    else check(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (result) onDone?.()
    else if (isComplete) check(fills)
  }

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })
  const isCorrect = result?.isCorrect
  useEffect(() => {
    if (!isCorrect) return
    const timer = setTimeout(() => onDoneRef.current?.(), AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [isCorrect])

  const slotLook = (index: number) =>
    result
      ? result.slotResults[index]
        ? 'border-success text-success'
        : 'border-warn text-warn'
      : index === activeSlot && !isTyping
        ? 'border-accent'
        : 'border-edge'
  // A gap inside a word takes no more room than its letters need.
  const isWithinWord = /\p{L}___|___\p{L}/u.test(frame)
  const slotBox =
    `${isWithinWord ? 'mx-0.5 min-w-14' : 'mx-1 min-w-20'} inline-block min-h-11 max-w-full rounded-lg border-2 bg-elevated px-2 py-1 text-center align-middle font-semibold transition-colors duration-140`

  const renderSlot = (index: number) => {
    const fill = result ? result.expected[index]! : fills[index]!
    if (isTyping) {
      return (
        <input
          value={fill}
          onChange={(event) => !result && setFill(index, event.target.value)}
          aria-label={`מקום ${index + 1} במשפט`}
          autoFocus={index === 0}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint={result ? 'next' : 'done'}
          className={`${slotBox} w-40 focus:border-accent focus:outline-none ${slotLook(index)}`}
        />
      )
    }
    return (
      <button
        type="button"
        disabled={result !== null || fill === ''}
        aria-label={fill === '' ? `מקום ${index + 1}, ריק` : `${fill}, הקישו כדי להוציא`}
        onClick={() => setFill(index, '')}
        className={`focus-ring ${slotBox} ${slotLook(index)}`}
      >
        {/* Remounting on a new chunk restarts the pop. */}
        <span key={fill} className={fill ? 'animate-pop inline-block' : ''}>
          {fill || '\u00a0'}
        </span>
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        {source !== undefined ? cueL1 : isWithinWord ? 'איך כותבים את זה?' : 'איך אומרים את זה?'}
      </h2>
      {/* Room for the longest cue and frame, so the tiles stay put from item to item. */}
      <p className="text-xl font-semibold max-[359px]:min-h-14">
        {source !== undefined ? (
          <TargetText className="font-reading">{source}</TargetText>
        ) : (
          cueL1
        )}
      </p>

      <div className="grid min-h-44 place-items-center rounded-2xl border border-line bg-surface p-4 max-[359px]:px-2">
        <TargetText as="div" className="w-full text-center font-reading text-2xl max-[359px]:text-xl leading-[2.1]">
          {frame.split(SLOT).map((text, i) => (
            <span key={i}>
              {i > 0 && renderSlot(i - 1)}
              {text}
            </span>
          ))}
        </TargetText>
      </div>

      <div role="status" className="h-14 text-center">
        {result && (
          <div className="animate-enter">
            <p className={`font-semibold ${result.isCorrect ? 'text-success' : 'text-warn'}`}>
              {result.isCorrect ? 'נכון' : 'כך אומרים את זה'}
            </p>
            {!result.isCorrect && (
              <p className="truncate text-sm text-muted">
                עניתם: <TargetText>{fillFrame(frame, fills)}</TargetText>
              </p>
            )}
          </div>
        )}
      </div>

      {!isTyping && (
        <TargetText as="div" className="grid grid-cols-2 gap-2">
          {tiles.map((tile) => (
            <ChoiceButton
              key={tile}
              disabled={result !== null || fills.includes(tile)}
              onChoose={() => place(tile)}
              className="min-h-14! font-reading max-[359px]:px-1! max-[359px]:text-base! transition-opacity duration-140 disabled:opacity-45"
            >
              {tile}
            </ChoiceButton>
          ))}
        </TargetText>
      )}

      <div className={`flex flex-col gap-2 ${isTyping ? '' : 'mt-auto'}`}>
        <PrimaryButton type="submit" disabled={!result && !((isTyping || isCheck) && isComplete)}>
          {isTyping && !result ? 'לבדוק' : 'להמשיך'}
        </PrimaryButton>
        {onToggleTyping && (
          <button
            type="button"
            disabled={result !== null}
            onClick={onToggleTyping}
            className="touch-target focus-ring text-sm text-accent disabled:opacity-45"
          >
            {isTyping ? 'לבחור מתוך צירופים' : 'להקליד במקום לבחור'}
          </button>
        )}
      </div>
    </form>
  )
}
