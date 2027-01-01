import { useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ListenButton } from '../../components/ListenButton'
import { packLabels } from '../../components/packLabels'
import { TargetText } from '../../components/TargetText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { heardRtMs } from '../../engine/drills'
import { joinParts } from '../../engine/joining'
import type { LetterDrill, MarkedWord } from '../../engine/letters'
import type { ScriptGroup, ScriptSymbol } from '../../engine/types'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { ResponseLatency } from '../shared/ResponseLatency'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { useClipPlayer } from '../shared/useClipPlayer'

/** After a right answer the drill moves on by itself; a miss waits for the learner. */
const AUTO_ADVANCE_MS = 1100

export type LetterChoiceDrill = Exclude<LetterDrill, { kind: 'letter_intro' }>

interface LetterTaskProps {
  drill: LetterChoiceDrill
  symbol: ScriptSymbol
  group: ScriptGroup
  /** A check gives no feedback and moves on at once. */
  isCheck?: boolean
  onAnswer?: (isCorrect: boolean) => void
  /** `isAnswered` is false when the recording did not play and the item was skipped. */
  onDone: (isAnswered: boolean, isCorrect: boolean) => void
}

/** One choice about one symbol: which one is missing, which one matches, or what it does. */
export function LetterTask({ drill, symbol, group, isCheck, onAnswer, onDone }: LetterTaskProps) {
  const audioUrl = drill.kind === 'case_form_match' ? null : drill.audioUrl
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const [hasHeard, setHasHeard] = useState(audioUrl === null)
  const [choice, setChoice] = useState<number | null>(null)
  const { answer } = drill
  const [answeredMs, setAnsweredMs] = useState<number | null>(null)
  const { seed } = useLearner()
  /** The word has been said, or the symbol is in view. */
  const dueAtRef = useRef(0)
  const isAnswered = choice !== null
  const isCorrect = choice === answer

  const playWord = useCallback(() => {
    if (!audioUrl) return
    const speechMs = seed.clipInfo?.(audioUrl)?.speechEndMs ?? 0
    void play([audioUrl], () => {
      dueAtRef.current ||= performance.now() + speechMs
      setHasHeard(true)
    })
  }, [play, audioUrl, seed])
  useEffect(() => {
    if (!audioUrl) dueAtRef.current = performance.now()
  }, [audioUrl])
  useEffect(() => {
    playWord()
  }, [playWord])

  const choose = (index: number) => {
    if (isAnswered) return
    const rtMs = heardRtMs(performance.now(), dueAtRef.current)
    setChoice(index)
    if (index === answer) setAnsweredMs(rtMs)
    onAnswer?.(index === answer)
    if (isCheck) {
      feedbackService.tap()
      onDone(true, index === answer)
    } else if (index === answer) feedbackService.success()
    else feedbackService.miss()
  }

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })
  useEffect(() => {
    if (!isCorrect || isCheck) return
    const timer = setTimeout(() => onDoneRef.current(true, true), AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [isCorrect, isCheck])

  const pack = useActivePack()
  const { rubyAid = 'none', scriptSystem } = pack
  const labels = packLabels(pack)
  const example = drill.kind === 'case_form_match' ? null : exampleOf(drill, symbol)
  const isWordKnown = isAnswered && !isCheck

  const stateOf = (index: number) =>
    isCheck || !isAnswered || (index !== answer && index !== choice)
      ? 'idle'
      : index === answer
        ? 'correct'
        : 'incorrect'
  const isWhole = scriptSystem.answersWithWholeWords === true && drill.kind === 'sound_to_letter'
  const wholeText = (glyph: string) =>
    drill.kind === 'sound_to_letter' && isWhole ? `${drill.word.before}${glyph}${drill.word.after}` : glyph
  const optionText = (index: number) =>
    drill.kind === 'letter_role_spot' ? (
      <MixedText isPlain>{symbol.roles[drill.roleOptions[index]!]!.soundLabelL1}</MixedText>
    ) : (
      <TargetText className={drill.options[index]!.isItalic ? 'italic' : ''}>
        {wholeText(drill.options[index]!.glyph)}
      </TargetText>
    )
  /** Whole phrases need a line each. */
  const isLong = isWhole && drill.options.some(({ glyph }) => wholeText(glyph).length > 14)
  // Without a recording there is nothing to judge, so the item may be skipped.
  const canGoOn = hasFailed || (isAnswered && !isCheck)
  const isDisabled = !hasHeard || isAnswered

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="min-h-12 text-muted">
        {drill.kind === 'sound_to_letter'
          ? group.isNumerals
            ? 'הקשיבו למספר. איזו ספרה חסרה בו?'
            : labels.letterMissing
          : drill.kind === 'letter_role_spot'
            ? labels.letterRole
            : group.formPromptL1}
      </h2>
      <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-4">
        {drill.kind === 'case_form_match' ? (
          <TargetText
            className={`grid h-24 place-items-center font-reading text-7xl leading-none font-semibold ${drill.isShownItalic ? 'italic' : ''}`}
          >
            {drill.shown}
          </TargetText>
        ) : (
          <>
            <ListenButton
              isPlaying={playingUrl !== null}
              hasFailed={hasFailed}
              onListen={playWord}
              size="medium"
            />
            <Word
              isInvisible={isWhole && (isCheck || !isAnswered)}
              word={drill.word}
              isNumber={group.isNumerals}
              isHidden={drill.kind === 'sound_to_letter' && (isCheck || !isAnswered)}
              isRight={drill.kind === 'sound_to_letter' && isAnswered ? isCorrect : null}
            />
            {/* The script would give the answer away, so it keeps its room until then. */}
            {rubyAid !== 'none' && example && (
              <p className="text-center text-muted">
                {example.glossL1}{' '}
                {example.script && (
                  <TargetText className={`text-2xl text-ink ${isWordKnown ? '' : 'invisible'}`}>
                    {example.script}
                  </TargetText>
                )}
              </p>
            )}
          </>
        )}
      </div>
      {!isCheck && (
        <VerdictSlot>
          {isAnswered && (
            <ItemVerdict isCorrect={isCorrect}>
              {!isCorrect && <AnswerPair given={optionText(choice)} expected={optionText(answer)} />}
              <ResponseLatency rtMs={answeredMs} />
              <p className="line-clamp-1 text-muted">
                <Explanation drill={drill} symbol={symbol} />
              </p>
            </ItemVerdict>
          )}
        </VerdictSlot>
      )}
      {drill.kind === 'letter_role_spot' ? (
        <div className="flex flex-col gap-2">
          {drill.roleOptions.map((roleIndex, i) => (
            <ChoiceButton
              key={roleIndex}
              disabled={isDisabled}
              onChoose={() => choose(i)}
              state={stateOf(i)}
              className="min-h-14! py-2! text-base!"
            >
              <MixedText>{symbol.roles[roleIndex]!.soundLabelL1}</MixedText>
            </ChoiceButton>
          ))}
        </div>
      ) : (
        <TargetText as="div" className={`grid gap-3 ${isLong ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {drill.options.map(({ glyph, isItalic }, i) => (
            <ChoiceButton
              key={glyph}
              disabled={isDisabled}
              onChoose={() => choose(i)}
              state={stateOf(i)}
              className={`font-reading ${isLong ? 'min-h-12! py-1! text-lg!' : isWhole ? 'min-h-16! text-xl!' : 'min-h-20! text-3xl!'} ${isItalic ? 'italic' : ''}`}
            >
              {wholeText(glyph)}
            </ChoiceButton>
          ))}
        </TargetText>
      )}
      <PrimaryButton
        disabled={!canGoOn}
        className={isCheck && !canGoOn ? 'invisible' : ''}
        onClick={() => onDone(isAnswered, isCorrect)}
      >
        {hasFailed && !isAnswered ? 'לדלג' : 'להמשיך'}
      </PrimaryButton>
    </section>
  )
}

/** The word around the symbol. The gap keeps its width when the symbol appears in it. */
function Word({
  word: { before, symbol, after },
  isInvisible = false,
  isNumber,
  isHidden,
  isRight,
}: {
  word: MarkedWord
  /** Keeps its room, and shows nothing of what is asked. */
  isInvisible?: boolean
  isNumber?: boolean
  isHidden: boolean
  isRight: boolean | null
}) {
  const { scriptSystem, targetDir } = useActivePack()
  // Each part keeps the shape it has inside the word.
  const shapes = joinParts([before, symbol, after], scriptSystem)
  const look =
    isRight === null
      ? isHidden
        ? 'border-accent'
        : 'border-transparent bg-highlight'
      : isRight
        ? 'border-success text-success'
        : 'border-warn text-warn'
  return (
    <TargetText
      // The digits of a number go from left to right in every script.
      className={`flex items-center font-reading text-4xl font-semibold ${isInvisible ? 'invisible' : ''} ${isNumber && targetDir === 'rtl' ? 'flex-row-reverse' : ''}`}
    >
      {shapes[0]}
      <span className={`mx-0.5 grid h-12 min-w-11 place-items-center rounded-lg border-2 px-1 ${look}`}>
        {isHidden ? <span aria-label="___">{'\u00a0'}</span> : shapes[1]}
      </span>
      {shapes[2]}
    </TargetText>
  )
}

/** The role that the word of a drill belongs to, and what is known about the word. */
function exampleOf(
  { word: { before, symbol: marked, after } }: Exclude<LetterChoiceDrill, { kind: 'case_form_match' }>,
  { roles }: ScriptSymbol,
) {
  const heard = `${before}[${marked}]${after}`
  for (const role of roles) {
    const { exampleWord, exampleGlossL1, exampleScript, moreWords = [] } = role
    if (exampleWord === heard) return { role, glossL1: exampleGlossL1, script: exampleScript }
    const other = moreWords.find(({ word }) => word === heard)
    if (other) return { role, glossL1: other.glossL1, script: other.script }
  }
  return { role: roles[0]! }
}

/** Why, in the words of the symbol's own sheet. */
function Explanation({ drill, symbol }: { drill: LetterChoiceDrill; symbol: ScriptSymbol }) {
  if (drill.kind === 'case_form_match') return <MixedText>{symbol.nameL1}</MixedText>
  const { role } = exampleOf(drill, symbol)
  return <MixedText>{`${role.soundLabelL1}. ${role.whenL1}`}</MixedText>
}
