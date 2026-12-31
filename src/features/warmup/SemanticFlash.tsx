import { useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ChoiceButton, PrimaryButton, SecondaryButton } from '../../components/buttons'
import { AnnotatedText } from '../../components/AnnotatedText'
import { packLabels } from '../../components/packLabels'
import { TierBadge } from '../../components/TierBadge'
import { AidedLetters } from '../../components/AidedLetters'
import { heardRtMs, rateResponse } from '../../engine/drills'
import { applyActiveReview } from '../../engine/fsrs'
import { recordReadingRecall } from '../../engine/cjkReading'
import { recallModeOf, scriptPhaseOf } from '../../engine/transliteration'
import { aidedIndices } from '../../engine/orthography'
import type { LexicalUnit } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { UnitText } from '../scaffold/UnitText'
import { useSessionResults } from '../session/SessionResults'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useSilentFade } from '../shared/useSilentFade'
import { useSpokenWord } from '../shared/useSpokenWord'
import { useWordFlash } from '../shared/useWordFlash'
import { ResponseLatency } from '../shared/ResponseLatency'
import { WordStage } from './WordStage'
import type { SwipeSide } from './swipe'

/** Responses slower than this multiple of the automaticity threshold rate as "hard". */
const SLOW_FACTOR = 2
/** After a right answer the drill moves on by itself; a miss waits for the learner. */
const AUTO_ADVANCE_MS = 1100

/** A quick decision about a word, read in a flash or, until its script is familiar, heard. */
export function SemanticFlash({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const pack = useActivePack()
  const { seed, letters, updateUnit } = useLearner()
  const { record } = useSessionResults()
  const fade = useSilentFade(unit)
  const { semanticCategories, semanticAnswer, meaningL1, audioUrl, enforcementTier } = seed.catalog[unit.id]!
  // Fixed for the item: the answer itself may move the word on to its next phase.
  const [mode] = useState(() =>
    recallModeOf(pack.scriptPolicy, unit, pack.scriptSystem, letters),
  )
  const isHeard = mode === 'audio'
  const [showings, setShowings] = useState(1)
  const { phase, shownAtRef } = useWordFlash(showings, undefined, isHeard)
  const { playWord, spokenAtRef, hasHeard, hasFailed, isPlaying } = useSpokenWord(
    isHeard ? audioUrl : null,
  )
  const [choice, setChoice] = useState<number | null>(null)
  const [answeredMs, setAnsweredMs] = useState<number | null>(null)
  /** Something on the card is worth reading, so it waits. */
  const [isHeld, setIsHeld] = useState(false)

  const choose = (index: number) => {
    const pressedAtMs = performance.now()
    const rtMs = isHeard
      ? heardRtMs(pressedAtMs, spokenAtRef.current)
      : pressedAtMs - shownAtRef.current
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
    const review = (current: LexicalUnit) =>
      recordReadingRecall(
        pack,
        applyActiveReview(current, rating, {
          now: new Date(),
          // After a repeat the word was already primed, so the time is not comparable.
          rtMs: neededRepeat ? undefined : rtMs,
          isCorrect,
          thresholds: pack.thresholds,
        }),
        { isCorrect, mode },
      )
    // The transliteration has just gone for good, and the card says why.
    if (
      scriptPhaseOf(pack.scriptPolicy, unit) !==
        scriptPhaseOf(pack.scriptPolicy, review(unit)) &&
      !isHeard
    ) {
      setIsHeld(true)
    }
    updateUnit(unit.id, review)
    record(isCorrect)
    setChoice(index)
    if (isCorrect && !neededRepeat) setAnsweredMs(rtMs)
  }

  const isAnswered = choice !== null
  const isCorrect = choice === semanticAnswer
  const canAnswer = (isHeard ? hasHeard : phase !== 'ready') && !isAnswered

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })
  useEffect(() => {
    if (!isCorrect || isHeld) return
    const timer = setTimeout(() => onDoneRef.current(), AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [isCorrect, isHeld])

  /** The first answer stands where the interface starts reading: on the right in RTL. */
  const firstSide: SwipeSide = pack.l1Dir === 'rtl' ? 1 : -1
  const sideOf = (index: number): SwipeSide => (index === 0 ? firstSide : firstSide === 1 ? -1 : 1)

  const repeat = () => {
    // Without sound there is nothing to repeat yet.
    if (!isHeard || hasHeard) setShowings((count) => count + 1)
    if (isHeard) playWord()
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        {isHeard
          ? 'הקשיבו. לאיזה רעיון המילה שייכת?'
          : packLabels(pack).decide}
      </h2>

      <div className="flex flex-1 flex-col justify-center">
        <WordStage
          word={
            (pack.rubyAid ?? 'none') === 'none' ? (
              <AidedLetters text={unit.text} indices={aidedIndices(seed.catalog[unit.id]!)} fade={fade} />
            ) : (
              <AnnotatedText text={unit.text} moment={isAnswered ? 'always' : 2} />
            )
          }
          isVisible={phase === 'flash'}
          isPlaying={isHeard ? isPlaying : undefined}
          exitSide={isAnswered ? sideOf(choice) : null}
          onSwipe={canAnswer ? (side) => choose(side === firstSide ? 0 : 1) : undefined}
        >
          <UnitText
            unit={unit}
            moment="reveal"
            className="text-3xl font-bold"
            onOpenSound={() => setIsHeld(true)}
          />
          <p className="mt-2 text-lg">{meaningL1}</p>
          <TierBadge tier={enforcementTier} className="mt-1" />
        </WordStage>
      </div>

      <VerdictSlot>
        {isAnswered && (
          <ItemVerdict isCorrect={isCorrect}>
            {isCorrect ? (
              <ResponseLatency rtMs={answeredMs} />
            ) : (
              <AnswerPair
                given={semanticCategories[choice]}
                expected={semanticCategories[semanticAnswer]}
              />
            )}
          </ItemVerdict>
        )}
      </VerdictSlot>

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

      {isAnswered || (hasFailed && !hasHeard) ? (
        <div className="grid grid-cols-1 gap-3">
          <PrimaryButton key="continue" onClick={onDone} autoFocus>
            {isAnswered ? 'להמשיך' : 'לדלג'}
          </PrimaryButton>
          {!isAnswered && <SecondaryButton onClick={playWord}>להשמיע</SecondaryButton>}
        </div>
      ) : (
        <SecondaryButton
          key="repeat"
          disabled={isHeard ? isPlaying || !hasHeard : phase !== 'masked'}
          onClick={repeat}
        >
          {isHeard ? 'פספסתי, להשמיע שוב' : 'פספסתי, להציג שוב'}
        </SecondaryButton>
      )}
    </section>
  )
}
