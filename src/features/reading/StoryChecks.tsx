import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { RubyWord } from '../../components/AnnotatedText'
import { MascotMonkey } from '../../components/MascotMonkey'
import { MixedText } from '../../components/MixedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { TargetText } from '../../components/TargetText'
import { ChoiceButton, PrimaryButton } from '../../components/buttons'
import { isBeforeWord, wordGapEm, wordSeparator } from '../../engine/cjkReading'
import { applyImplicitReadingCredit } from '../../engine/fsrs'
import { computeReadingSpeed } from '../../engine/metrics'
import { splitSentences } from '../../engine/prosody'
import {
  type WordHunt,
  gradeStory,
  isMeaningChosen,
  isSentenceLocated,
  isWordFound,
  selectWordHunt,
  splitStoryWords,
} from '../../engine/storyChecks'
import type { LocateSentenceCheck, MeaningChoiceCheck, ReadingPassage } from '../../engine/types'
import { huntMeaning } from '../../languages/storyChecks'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { type StoryCheckKind, useSessionResults } from '../session/SessionResults'
import { AnswerPair, ItemVerdict, VerdictSlot } from '../shared/ItemVerdict'
import { prefersReducedMotion } from '../shared/reducedMotion'
import { speedUnitText } from '../shared/speedUnitText'
import { useScrollToTop } from '../shared/useScrollToTop'
import { StudioControls } from './StudioControls'
import { useStressFade } from './useStressFade'

type Step =
  | { kind: 'find_word'; hunt: WordHunt; meaningL1: string }
  | { kind: 'locate_sentence'; check: LocateSentenceCheck }
  | { kind: 'meaning_choice'; check: MeaningChoiceCheck }

interface StoryChecksProps {
  passage: ReadingPassage
  /** Duration of the silent pass; `null` if it was skipped. */
  silentReadingMs: number | null
  /** Only these checks, asked again after they went wrong. They earn nothing for the story. */
  repeated?: readonly StoryCheckKind[]
  onDone: () => void
}

/**
 * Three checks after a story: a word to find in it, a sentence that proves something, and what
 * it was about. The first two are answered by touching the text itself.
 */
export function StoryChecks({ passage, silentReadingMs, repeated, onDone }: StoryChecksProps) {
  const pack = useActivePack()
  const { units, seed, updateUnit } = useLearner()
  const { record, verify } = useSessionResults()
  // Fixed at the start, because the credit for the story changes the words.
  const [steps] = useState(() => {
    const meaningOf = huntMeaning(seed)
    const hunt = selectWordHunt(passage.phrases, units, pack, meaningOf)
    const all: Step[] = [
      ...(hunt
        ? [{ kind: 'find_word' as const, hunt, meaningL1: meaningOf(hunt.unitId)! }]
        : []),
      ...passage.comprehensionQuestions.map(
        (check): Step =>
          check.type === 'locate_sentence'
            ? { kind: 'locate_sentence', check }
            : { kind: 'meaning_choice', check },
      ),
    ]
    return repeated ? all.filter(({ kind }) => repeated.includes(kind)) : all
  })
  const [results, setResults] = useState<readonly boolean[]>([])
  const [index, setIndex] = useState(0)
  /** The word, sentence or option that was touched. */
  const [answer, setAnswer] = useState<number | null>(null)
  const step = steps[index]

  useScrollToTop(index)

  if (!step) {
    return (
      <StoryResult
        passage={passage}
        results={results}
        silentReadingMs={repeated ? null : silentReadingMs}
        onDone={onDone}
      />
    )
  }

  const isRight = (given: number) =>
    step.kind === 'find_word'
      ? isWordFound(step.hunt, given)
      : step.kind === 'locate_sentence'
        ? isSentenceLocated(step.check, given)
        : isMeaningChosen(step.check, given)

  const choose = (given: number) => {
    if (answer !== null) return
    const isCorrect = isRight(given)
    if (isCorrect) feedbackService.success()
    else feedbackService.miss()
    setAnswer(given)
    setResults([...results, isCorrect])
    record(isCorrect, { kind: 'story', passageId: passage.id, check: step.kind })
  }

  const goOn = () => {
    setAnswer(null)
    setIndex(index + 1)
    if (index + 1 < steps.length || repeated) return
    const { passed } = gradeStory(results, pack)
    if (passed) verify()
    const now = new Date()
    for (const id of new Set(passage.phrases.flatMap(({ unitIds }) => unitIds))) {
      updateUnit(id, (unit) =>
        applyImplicitReadingCredit(unit, { now, comprehensionPassed: passed }),
      )
    }
  }

  const isAnswered = answer !== null
  const isCorrect = isAnswered && isRight(answer)

  return (
    <section data-story-check={step.kind} className="flex flex-1 flex-col gap-4">
      <div className="sticky top-0 z-10 -mx-5 border-b border-line bg-canvas px-5 pt-1 pb-3">
        <p className="text-sm text-muted tabular-nums">
          בדיקה {index + 1} מתוך {steps.length}
        </p>
        <h2 className="mt-1 text-lg leading-snug font-bold">
          {step.kind === 'find_word' ? (
            <>
              {pack.isNativeUpgrade
                ? 'איזו מילה בסיפור מתאימה להגדרה '
                : 'איזו מילה בסיפור משמעותה '}
              ״{step.meaningL1}״? לחץ עליה בתוך הטקסט.
            </>
          ) : (
            <MixedText isPlain>{step.check.prompt}</MixedText>
          )}
        </h2>
      </div>

      {step.kind === 'meaning_choice' ? (
        // The text is gone here: the question is what stayed.
        <div className="flex flex-1 flex-col justify-center gap-3">
          {step.check.options.map((option, i) => (
            <ChoiceButton
              key={option}
              disabled={isAnswered}
              onChoose={() => choose(i)}
              className="min-h-16! text-start"
              state={
                !isAnswered || (i !== step.check.correctIndex && i !== answer)
                  ? 'idle'
                  : i === step.check.correctIndex
                    ? 'correct'
                    : 'incorrect'
              }
            >
              {option}
            </ChoiceButton>
          ))}
          <p data-explanation className="min-h-12 text-sm text-muted">
            {isAnswered && (
              <span className="animate-enter block">
                <MixedText isPlain>{step.check.explanationL1}</MixedText>
              </span>
            )}
          </p>
        </div>
      ) : (
        <CheckedText
          passage={passage}
          isBySentence={step.kind === 'locate_sentence'}
          right={
            step.kind === 'find_word' ? step.hunt.words : [step.check.correctSentenceIndex]
          }
          answer={answer}
          onChoose={choose}
        />
      )}

      <StudioControls>
        <VerdictSlot>
          {isAnswered && (
            <ItemVerdict isCorrect={isCorrect}>
              <CheckAnswer step={step} passage={passage} answer={answer} isCorrect={isCorrect} />
            </ItemVerdict>
          )}
        </VerdictSlot>
        <PrimaryButton disabled={!isAnswered} onClick={goOn}>
          להמשיך
        </PrimaryButton>
      </StudioControls>
    </section>
  )
}

/** What was answered and what was right, for each kind of check. */
function CheckAnswer({
  step,
  passage,
  answer,
  isCorrect,
}: {
  step: Step
  passage: ReadingPassage
  answer: number
  isCorrect: boolean
}) {
  const pack = useActivePack()
  if (isCorrect) return null
  if (step.kind === 'meaning_choice') {
    const { options, correctIndex } = step.check
    return <AnswerPair given={options[answer]} expected={options[correctIndex]} />
  }
  if (step.kind === 'locate_sentence') {
    return <p className="text-muted">המשפט הנכון מסומן בטקסט בקו רצוף.</p>
  }
  const words = splitStoryWords(passage.phrases, pack)
    .parts.flat()
    .filter(({ word }) => word !== null)
  const textOf = (word: number) => <TargetText>{words[word]?.text}</TargetText>
  // The first place in the story is enough, also when the word comes back.
  const [first = 0] = step.hunt.words
  return <AnswerPair given={textOf(answer)} expected={textOf(first)} />
}

/** The story, where every word or every sentence can be touched. */
function CheckedText({
  passage,
  isBySentence,
  right,
  answer,
  onChoose,
}: {
  passage: ReadingPassage
  isBySentence: boolean
  /** Words or sentences that are right. */
  right: readonly number[]
  answer: number | null
  onChoose: (target: number) => void
}) {
  const pack = useActivePack()
  const { rubyAid = 'none', spacingAid } = pack
  const { rubyOf } = useScaffold()
  const fade = useStressFade(passage, 2)
  const separator = wordSeparator(pack)
  const story = useMemo(() => splitStoryWords(passage.phrases, pack), [passage, pack])
  const sentenceOf = useMemo(
    () => splitSentences(passage.phrases).flatMap(({ phrases }, i) => phrases.map(() => i)),
    [passage],
  )
  const textRef = useRef<HTMLDivElement>(null)
  const isAnswered = answer !== null

  useEffect(() => {
    if (!isAnswered) return
    textRef.current?.querySelector('[data-right]')?.scrollIntoView({
      block: 'center',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [isAnswered])

  /** Everything that a part of the text needs to be touched, or reached with the keyboard. */
  const touch = (target: number) => {
    const isRight = isAnswered && right.includes(target)
    const isWrong = isAnswered && !isRight && target === answer
    return {
      role: 'button',
      tabIndex: isAnswered ? -1 : 0,
      'aria-disabled': isAnswered,
      'data-target': target,
      'data-right': isRight || undefined,
      'data-own-feedback': true,
      onClick: () => onChoose(target),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onChoose(target)
      },
      className: `rounded-md transition-colors duration-140 focus-visible:outline-2 focus-visible:outline-accent ${
        isRight
          ? 'bg-tint font-semibold text-success underline decoration-2 underline-offset-4'
          : isWrong
            ? 'text-warn underline decoration-dashed decoration-2 underline-offset-4'
            : isAnswered
              ? ''
              : 'cursor-pointer active:bg-highlight'
      }`,
    }
  }

  const renderPhrase = (index: number) => {
    const { tokens } = passage.phrases[index]!
    // Empty pieces were left out, so a token is found by counting those that have a text.
    const shown = tokens?.filter(({ surface }) => surface !== '')
    return story.parts[index]!.map(({ text, word }, at) => {
      const token = shown?.[at]
      const content = token ? (
        <RubyWord surface={token.surface} ruby={rubyOf(token, 2)} parts={token.rubyParts} />
      ) : (
        fade(text)
      )
      if (word === null) return <span key={at}>{content}</span>
      const isLast = at === story.parts[index]!.length - 1
      const hasGap =
        shown !== undefined &&
        (isLast ? index < passage.phrases.length - 1 : isBeforeWord(shown, at))
      const { className, ...handlers } = isBySentence ? { className: '' } : touch(word)
      return (
        <span
          key={at}
          {...handlers}
          className={isBySentence ? undefined : `py-1 ${className}`}
          style={{ marginInlineEnd: hasGap ? `${wordGapEm(spacingAid, 2)}em` : undefined }}
        >
          {content}
        </span>
      )
    })
  }

  const sentences = [...new Set(sentenceOf)]
  return (
    <div ref={textRef}>
      <TargetText
        as={isBySentence ? 'div' : 'p'}
        className={`font-reading ${
          rubyAid !== 'none' || separator === ''
            ? 'text-2xl leading-[2.1]'
            : 'text-[1.3125rem] leading-[2]'
        } ${isBySentence ? 'flex flex-col gap-1.5' : '[word-spacing:0.12em]'}`}
      >
        {sentences.map((sentence) => {
          const phrases = passage.phrases.flatMap((_, i) => (sentenceOf[i] === sentence ? [i] : []))
          const content = phrases.map((index) => (
            <span key={index}>
              {renderPhrase(index)}
              {separator}
            </span>
          ))
          if (!isBySentence) return <span key={sentence}>{content}</span>
          const { className, ...handlers } = touch(sentence)
          return (
            <span key={sentence} {...handlers} className={`block border border-line px-3 py-1.5 ${className}`}>
              {content}
            </span>
          )
        })}
      </TargetText>
    </div>
  )
}

function StoryResult({
  passage,
  results,
  silentReadingMs,
  onDone,
}: {
  passage: ReadingPassage
  results: readonly boolean[]
  silentReadingMs: number | null
  onDone: () => void
}) {
  const pack = useActivePack()
  const { ratio, passed } = gradeStory(results, pack)
  const speed =
    silentReadingMs === null
      ? null
      : computeReadingSpeed(
          passage.unitCount,
          silentReadingMs,
          ratio,
          pack.thresholds.comprehensionGateMin,
        )
  return (
    <section
      data-story-result
      className="flex flex-1 flex-col items-center justify-center gap-4 text-center"
    >
      <MascotMonkey mood={passed ? 'happy' : 'miss_encourage'} className="size-28" />
      <h2 className="text-2xl font-bold">
        {passed ? 'הבנתם את הסיפור' : 'כדאי לחזור לסיפור הזה בפעם אחרת'}
      </h2>
      <p className="text-lg tabular-nums">
        {results.filter(Boolean).length} מתוך {results.length} בדיקות נכונות
      </p>
      {speed?.isValid && (
        <p className="text-muted">
          קצב הקריאה השקטה: כ-{Math.round(speed.speedPerMin)} {speedUnitText(pack.readingSpeedUnit)}
        </p>
      )}
      <PrimaryButton className="mt-auto w-full" onClick={onDone}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}
