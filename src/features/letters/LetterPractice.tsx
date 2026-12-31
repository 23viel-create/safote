import { useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import {
  buildLetterPracticeQueue,
  type LetterDrill,
  isLetterDone,
  letterMasteryRatio,
  markLetterIntroduced,
  recordLetterAttempt,
} from '../../engine/letters'
import { stagePosition } from '../../engine/levels'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { SoundToggle } from '../settings/toggles'
import { useScrollToTop } from '../shared/useScrollToTop'
import { SessionComplete, type StartingPoint } from '../summary/SessionComplete'
import { GlyphPair } from './GlyphPair'
import { LetterIntro } from './LetterIntro'
import { LetterTask } from './LetterTask'
import { statusText } from './symbolText'

export interface LetterPracticeTarget {
  groupId?: string
  symbolId?: string
}

/** One symbol on its own needs fewer steps than a round of several. */
const SINGLE_LIMIT = 6

/** A round about one symbol, one group, or whatever is weakest. */
export function LetterPractice({
  target,
  onClose,
}: {
  target: LetterPracticeTarget
  onClose: () => void
}) {
  const { groups, symbols, copyL1 } = useActivePack().scriptSystem
  const { letters, units, patterns, updateLetter, logSession } = useLearner()
  const { snapshot } = useCoach()
  const [round, setRound] = useState(0)
  /** Fixed at the start of a round, which must not reshuffle as answers come in. */
  const createRound = () => ({
    at: new Date(),
    snapshot,
    units,
    patterns,
    queue: buildLetterPracticeQueue({ groups, symbols }, letters, {
      ...target,
      ...(target.symbolId && { limit: SINGLE_LIMIT }),
    }),
  })
  const [start, setStart] = useState(createRound)
  const [index, setIndex] = useState(0)
  const answeredRef = useRef(false)
  const [results, setResults] = useState<LetterResults>(NO_LETTER_RESULTS)
  const drill = start.queue[index]

  useScrollToTop(`${round}-${index}`)

  /** Once per round, also when it is left early. */
  const saveLog = useCallback(() => {
    if (answeredRef.current) logSession('micro', ['letters'], start.at, stagePosition(start.snapshot))
    answeredRef.current = false
  }, [logSession, start])
  useEffect(() => saveLog, [saveLog])

  const advance = () => {
    if (index + 1 >= start.queue.length) saveLog()
    setIndex(index + 1)
  }

  const symbol = symbols.find(({ id }) => id === drill?.symbolId)

  return (
    <>
      <ScreenHeader
        title={drill ? (copyL1?.titleL1 ?? 'תרגול אותיות') : 'סיכום התרגול'}
        closeLabel="יציאה"
        onClose={drill ? onClose : undefined}
        progress={index / start.queue.length}
        action={<SoundToggle />}
      />
      <main className="flex flex-1 flex-col pb-5">
        {drill && symbol ? (
          drill.kind === 'letter_intro' ? (
            <LetterIntro
              key={`${round}-${index}`}
              symbol={symbol}
              onDone={() => {
                updateLetter(symbol.id, (current) => markLetterIntroduced(current, new Date()))
                answeredRef.current = true
                advance()
              }}
            />
          ) : (
            <LetterTask
              key={`${round}-${index}`}
              drill={drill}
              symbol={symbol}
              group={groups.find(({ id }) => id === symbol.groupId)!}
              onAnswer={(isCorrect) => {
                setResults(({ answered, correct, missed }) => ({
                  answered: answered + 1,
                  correct: correct + (isCorrect ? 1 : 0),
                  missed: isCorrect ? missed : [...missed, drill],
                }))
                updateLetter(symbol.id, (current) =>
                  recordLetterAttempt(current, isCorrect, new Date()),
                )
                answeredRef.current = true
              }}
              onDone={advance}
            />
          )
        ) : (
          <PracticeSummary
            start={start}
            isSingle={target.symbolId !== undefined}
            results={results}
            onRepeat={(missed) => {
              const next = createRound()
              setStart(missed ? { ...next, queue: [...missed] } : next)
              setResults(NO_LETTER_RESULTS)
              setIndex(0)
              setRound(round + 1)
            }}
            onClose={onClose}
          />
        )}
      </main>
    </>
  )
}

interface LetterResults {
  answered: number
  correct: number
  missed: readonly LetterDrill[]
}

const NO_LETTER_RESULTS: LetterResults = { answered: 0, correct: 0, missed: [] }

interface PracticeSummaryProps {
  start: StartingPoint & { queue: readonly { symbolId: string }[] }
  /** One symbol was practiced on its own. */
  isSingle: boolean
  results: LetterResults
  /** A new round, or exactly these once more. */
  onRepeat: (missed?: readonly LetterDrill[]) => void
  onClose: () => void
}

/** What the round moved, and each symbol in it. */
function PracticeSummary({ start, isSingle, results, onRepeat, onClose }: PracticeSummaryProps) {
  const { symbols, copyL1 } = useActivePack().scriptSystem
  const { letters } = useLearner()
  const practiced = symbols.filter(({ id }) => start.queue.some(({ symbolId }) => symbolId === id))
  const doneCount = symbols.filter(({ id }) =>
    isLetterDone(letters.find((entry) => entry.id === id)),
  ).length

  return (
    <SessionComplete
      start={start}
      practicedL1={`${doneCount} מתוך ${symbols.length} כבר אצלכם`}
      results={{
        answered: results.answered,
        correct: results.correct,
        isVerified: false,
        missed: results.missed,
      }}
      onRetry={() => onRepeat(results.missed.length > 0 ? results.missed : undefined)}
      actions={(isRetryFirst) => (
        <>
          {!isRetryFirst && (
            <PrimaryButton onClick={() => onRepeat()}>
              {isSingle ? 'עוד סיבוב' : 'המשך לתרגול הבא'}
            </PrimaryButton>
          )}
          <SecondaryButton onClick={onClose}>{copyL1?.backL1 ?? 'חזרה לאותיות'}</SecondaryButton>
        </>
      )}
    >
      <ul className="divide-y divide-line card rounded-2xl px-5">
        {practiced.map((symbol) => {
          const progress = letters.find(({ id }) => id === symbol.id)
          return (
            <li key={symbol.id} className="flex items-center gap-3 py-3">
              <TargetText className="w-16 shrink-0 font-reading text-xl font-semibold">
                <GlyphPair symbol={symbol} />
              </TargetText>
              <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <span
                  className={`animate-fill block h-full rounded-full ${isLetterDone(progress) ? 'bg-success' : 'bg-lang'}`}
                  style={{ width: `${letterMasteryRatio(progress) * 100}%` }}
                />
              </span>
              <span className="w-24 shrink-0 text-end text-sm text-muted">{statusText(progress)}</span>
            </li>
          )
        })}
      </ul>
    </SessionComplete>
  )
}
