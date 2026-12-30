import { useCallback, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import {
  buildLetterPracticeQueue,
  isLetterDone,
  letterMasteryRatio,
  markLetterIntroduced,
  recordLetterAttempt,
} from '../../engine/letters'
import { type ProgressionSnapshot, stagePosition } from '../../engine/levels'
import type { LetterProgress } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { SoundToggle } from '../settings/toggles'
import { useScrollToTop } from '../shared/useScrollToTop'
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
  const { letters, updateLetter, logSession } = useLearner()
  const { snapshot } = useCoach()
  const [round, setRound] = useState(0)
  /** Fixed at the start of a round, which must not reshuffle as answers come in. */
  const createRound = () => ({
    at: new Date(),
    snapshot,
    letters,
    queue: buildLetterPracticeQueue({ groups, symbols }, letters, {
      ...target,
      ...(target.symbolId && { limit: SINGLE_LIMIT }),
    }),
  })
  const [start, setStart] = useState(createRound)
  const [index, setIndex] = useState(0)
  const answeredRef = useRef(false)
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
        title={drill ? (copyL1?.titleL1 ?? 'תרגול אותיות') : 'מה זז עכשיו'}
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
            onRepeat={() => {
              setStart(createRound())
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

interface PracticeSummaryProps {
  start: {
    snapshot: ProgressionSnapshot
    letters: readonly LetterProgress[]
    queue: readonly { symbolId: string }[]
  }
  onRepeat: () => void
  onClose: () => void
}

/** Each symbol of the round, and what the round did to the track. */
function PracticeSummary({ start, onRepeat, onClose }: PracticeSummaryProps) {
  const { tracks, scriptSystem } = useActivePack()
  const { letters } = useLearner()
  const { snapshot } = useCoach()
  const { symbols } = scriptSystem
  const practiced = symbols.filter(({ id }) => start.queue.some(({ symbolId }) => symbolId === id))
  const doneCount = symbols.filter(({ id }) =>
    isLetterDone(letters.find((entry) => entry.id === id)),
  ).length
  const track = tracks.find(({ levelSources }) => levelSources.some(({ kind }) => kind === 'letters'))
  const levelIn = ({ tracks: list }: ProgressionSnapshot) =>
    list.find(({ id }) => id === track?.id)?.currentLevel ?? 0
  const [from, to] = [levelIn(start.snapshot), levelIn(snapshot)]

  return (
    <section className="flex flex-1 flex-col gap-4 pt-4">
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xl font-bold tabular-nums">
          {doneCount} מתוך {symbols.length} כבר אצלכם
        </h2>
        {track && (
          <p className="mt-2 tabular-nums">
            {track.titleL1}
            {': '}
            {to > from ? (
              <span className="font-semibold text-success">
                רמה {from}
                <span aria-hidden="true"> ← </span>
                <span className="sr-only"> ועכשיו </span>
                {to}
              </span>
            ) : (
              <span>רמה {to}</span>
            )}
          </p>
        )}
        <p className="mt-1 text-sm text-muted">כל סימן שמתייצב מקדם את המסלול עוד קצת.</p>
      </div>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
        {practiced.map((symbol) => {
          const progress = letters.find(({ id }) => id === symbol.id)
          return (
            <li key={symbol.id} className="flex items-center gap-3 py-3">
              <TargetText className="w-16 shrink-0 font-reading text-xl font-semibold">
                <GlyphPair symbol={symbol} />
              </TargetText>
              <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <span
                  className={`animate-fill block h-full rounded-full ${isLetterDone(progress) ? 'bg-success' : 'bg-accent'}`}
                  style={{ width: `${letterMasteryRatio(progress) * 100}%` }}
                />
              </span>
              <span className="w-24 shrink-0 text-end text-sm text-muted">{statusText(progress)}</span>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto flex flex-col gap-3">
        <PrimaryButton onClick={onRepeat}>עוד סיבוב</PrimaryButton>
        <SecondaryButton onClick={onClose}>{scriptSystem.copyL1?.backL1 ?? 'חזרה לאותיות'}</SecondaryButton>
      </div>
    </section>
  )
}
