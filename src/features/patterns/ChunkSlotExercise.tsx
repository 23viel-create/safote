import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { AnnotatedText } from '../../components/AnnotatedText'
import { MixedText } from '../../components/MixedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { type ScaffoldMode, ScaffoldedText } from '../../components/ScaffoldedText'
import { packLabels } from '../../components/packLabels'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { wordSeparator } from '../../engine/cjkReading'
import {
  type ChunkSlotResult,
  SLOT,
  countFrameSlots,
  evaluateChunkSlot,
  fillFrame,
} from '../../engine/patterns'
import type { ChunkSlotDrill } from '../../languages'
import { feedbackService } from '../../platform'
import { ResponseLatency } from '../shared/ResponseLatency'
import { ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'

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
  /** How the target text is supported while there is a transliteration. */
  scaffoldMode?: ScaffoldMode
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
  scaffoldMode = 'with_script',
  isTyping = false,
  isCheck = false,
  onToggleTyping,
  onAnswer,
  onDone,
}: ChunkSlotExerciseProps) {
  const { cueL1, frame, tiles, acceptedVariants } = drill
  const pack = useActivePack()
  const { targetDir, scriptSystem } = pack
  const labels = packLabels(pack)
  const { transliterate, canRead } = useScaffold()
  const slotCount = countFrameSlots(frame)
  const [fills, setFills] = useState<readonly string[]>(() => Array(slotCount).fill(''))
  const [result, setResult] = useState<ChunkSlotResult | null>(null)
  const [answeredMs, setAnsweredMs] = useState<number | null>(null)
  const startedAtRef = useRef(0)
  const isComplete = fills.every((fill) => fill.trim() !== '')
  const activeSlot = fills.indexOf('')

  useEffect(() => {
    startedAtRef.current = performance.now()
  }, [])

  const check = (answer: readonly string[]) => {
    const rtMs = performance.now() - startedAtRef.current
    const evaluation = evaluateChunkSlot(answer, acceptedVariants, scriptSystem.optionalMarks)
    const { isCorrect } = evaluation
    const outcome = { isCorrect, rtMs, letterCount: answer.join('').length }
    if (isCheck) return onAnswer(outcome)
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    onAnswer(outcome)
    setResult(evaluation)
    if (isCorrect && !isTyping) setAnsweredMs(rtMs)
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
  const isWithinWord = wordSeparator(pack) !== '' && /\p{L}___|___\p{L}/u.test(frame)
  const texts = frame.split(SLOT)
  const sounds = [...texts, ...tiles].map((text) => (text === '' ? '' : transliterate(text)))
  // A gap inside a word is about how the word is written, so there the script is always shown.
  const mode: ScaffoldMode =
    isWithinWord || sounds.includes(null) ? 'with_script' : scaffoldMode
  const isSoundOnly = mode === 'sound_only'
  // Whoever can read the letters answers from them; the transliteration returns with the answer.
  const isRecall = result === null && [...texts, ...tiles].every(canRead)
  const slotBox =
    `${isWithinWord ? 'mx-0.5 min-w-14' : 'mx-1 min-w-20'} inline-block min-h-11 max-w-full rounded-lg border-2 bg-elevated px-2 py-1 text-center align-middle font-semibold transition-colors duration-140`

  const shownFills = result ? result.expected : fills
  const lineSound = transliterate(
    fillFrame(
      frame,
      shownFills.map((fill) => fill || SLOT),
    ),
  )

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
          {fill === '' ? (
            '\u00a0'
          ) : isSoundOnly ? (
            <ScaffoldedText text={fill} mode="sound_only" />
          ) : (
            <TargetText>
              <AnnotatedText text={fill} moment={2} />
            </TargetText>
          )}
        </span>
      </button>
    )
  }

  // Without the pronunciation, which may be what is asked.
  const cue = <MixedText isPlain>{cueL1}</MixedText>

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        {source !== undefined ? cue : isWithinWord ? labels.slotSpelled : labels.slotSpoken}
      </h2>
      {/* Room for the longest cue and frame, so the tiles stay put from item to item. */}
      <p className="text-xl font-semibold max-[359px]:min-h-14">
        {source !== undefined ? (
          <ScaffoldedText
            text={source}
            mode={mode}
            isRecall={isRecall}
            rubyMoment={2}
            className="font-reading"
          />
        ) : (
          cue
        )}
      </p>

      <div className="grid min-h-44 place-items-center card rounded-2xl p-4 max-[359px]:px-2">
        <div className="w-full text-center">
          <div
            dir={targetDir}
            className="font-reading text-2xl leading-[2.1] max-[359px]:text-xl"
          >
            {texts.map((text, i) => (
              <span key={i}>
                {i > 0 && renderSlot(i - 1)}
                {isSoundOnly ? (
                  <Transliteration>{sounds[i]}</Transliteration>
                ) : (
                  <TargetText>
                    <AnnotatedText text={text} moment={2} />
                  </TargetText>
                )}
              </span>
            ))}
          </div>
          {!isSoundOnly && lineSound !== null && (
            <Transliteration as="p" className={`text-muted ${isRecall ? 'invisible' : ''}`}>
              {lineSound}
            </Transliteration>
          )}
        </div>
      </div>

      {!isCheck && (
        <VerdictSlot>
          {result && (
            <ItemVerdict isCorrect={result.isCorrect}>
              <ResponseLatency rtMs={answeredMs} />
              {!result.isCorrect && (
                <>
                  <p className="truncate text-muted">
                    עניתם:{' '}
                    <span className="text-warn">
                      <ScaffoldedText
                        text={fillFrame(frame, fills)}
                        mode="sound_only"
                        rubyMoment={3}
                      />
                    </span>
                  </p>
                  <p className="text-muted">{labels.slotMissed}, למעלה.</p>
                </>
              )}
            </ItemVerdict>
          )}
        </VerdictSlot>
      )}

      {!isTyping && (
        <div dir={targetDir} className="grid grid-cols-2 gap-2">
          {tiles.map((tile) => (
            <ChoiceButton
              key={tile}
              disabled={result !== null || fills.includes(tile)}
              onChoose={() => place(tile)}
              className="min-h-14! font-reading max-[359px]:px-1! max-[359px]:text-base! transition-opacity duration-140 disabled:opacity-45"
            >
              <ScaffoldedText text={tile} mode={mode} isRecall={isRecall} rubyMoment={2} />
            </ChoiceButton>
          ))}
        </div>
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
