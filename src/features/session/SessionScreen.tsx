import { useCallback, useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../../components/ScreenHeader'
import { useActivePack } from '../../components/ActivePackContext'
import { foundationBlock, planPatterns, trackBlock } from '../../engine/conductor'
import { stagePosition } from '../../engine/levels'
import type { PlanStepKind, SessionMode, TrackId } from '../../engine/types'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { FoundationLesson } from '../foundations/FoundationLesson'
import { RefresherProvider } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { PatternBuilder } from '../patterns/PatternBuilder'
import { patternCostsOf } from '../patterns/patternCosts'
import { BRIDGE_LOAD, FULL_LOAD, SHORT_LOAD } from '../patterns/buildPatternSteps'
import { ReadingStudio } from '../reading/ReadingStudio'
import { isDialogue, openPassages, passageBlock } from '../../engine/passageOrder'
import { SoundToggle } from '../settings/toggles'
import { MicroShadowing } from '../shadowing/MicroShadowing'
import { useScrollToTop } from '../shared/useScrollToTop'
import { Mini432 } from '../speaking/Mini432'
import { DrillRunner } from '../warmup/DrillRunner'
import { type DrillKind, buildDrillSteps, buildFocusedSteps } from '../warmup/buildDrillSteps'
import { PassagePicker } from './PassagePicker'
import { SessionProgressContext } from './SessionProgress'
import { StoryChecks } from '../reading/StoryChecks'
import { FoundationDrill } from '../foundations/FoundationDrill'
import { type MissedItem, ResultsProvider, useResultsCollector } from './SessionResults'
import { SessionComplete } from '../summary/SessionComplete'

/** Exercises built on a passage. */
type PassageBlock = 'reading' | 'shadowing' | 'speaking'
type Focus = DrillKind | PassageBlock | 'patterns'

export type Launch =
  | { mode: SessionMode; focus?: undefined; track?: undefined }
  /** One exercise on its own. */
  | { mode: SessionMode; focus: Focus; track?: undefined }
  /** A short session for one track. */
  | { mode: 'micro'; focus?: undefined; track: TrackId }
  /** Only what went wrong in the session `origin`. */
  | {
      mode: 'micro'
      focus?: undefined
      track?: undefined
      retry: readonly MissedItem[]
      origin: Launch
    }

type Block = PlanStepKind | 'focus' | 'done'

const TITLES: Record<Block, string> = {
  foundation: 'יסודות ומבנה',
  words: 'מילים וצלילים',
  patterns: 'בניית משפטים',
  reading: 'קריאה חוזרת',
  shadowing: 'חזרה בקול',
  speaking: 'דיבור בסבבים',
  focus: 'תרגול ממוקד',
  done: 'סיכום התרגול',
}

/** The block that asks a missed item again. */
const RETRY_BLOCK: Record<MissedItem['kind'], Block> = {
  foundation: 'foundation',
  drill: 'words',
  pattern: 'patterns',
  story: 'reading',
}

const isDrill = (focus: Focus): focus is DrillKind =>
  focus === 'intro' || focus === 'orthographic' || focus === 'semantic' || focus === 'hvpt'

interface SessionScreenProps {
  launch: Launch
  onExit: () => void
  /** Starts another session in place of this one. */
  onNext: (launch: Launch) => void
  /** Shows a foundation card over the session. */
  onOpenCard: (cardId: string) => void
}

export function SessionScreen({ launch, onExit, onNext, onOpenCard }: SessionScreenProps) {
  const pack = useActivePack()
  const { units, letters, patterns, passages, seed, hvptAccuracy, logSession } = useLearner()
  const { snapshot, plan, planTrack } = useCoach()
  /** Fixed at the start: practice changes the plan, but must not reshuffle a running session. */
  const [start] = useState(() => ({
    at: new Date(),
    snapshot,
    units,
    patterns,
    // A track session is offered only when there is one.
    plan: (launch.track && planTrack(launch.track)) || plan.sessions[launch.mode],
  }))
  const retry = 'retry' in launch ? launch.retry : null
  const missedOf = <K extends MissedItem['kind']>(kind: K) =>
    (retry ?? []).filter((item): item is Extract<MissedItem, { kind: K }> => item.kind === kind)
  const { results, recorder } = useResultsCollector()
  const [blocks] = useState<Block[]>(() =>
    retry
      ? [...new Set(retry.map(({ kind }) => RETRY_BLOCK[kind]))]
      : launch.focus === undefined
      ? start.plan.steps.map(({ kind }) => kind)
      : [isDrill(launch.focus) ? 'focus' : launch.focus],
  )
  const [blockIndex, setBlockIndex] = useState(0)
  /** The story read in this session, or chosen for a single exercise. */
  const [passageId, setPassageId] = useState<string | null>(() =>
    // Without reading, the plan names the story to speak about.
    launch.focus || blocks.includes('reading') ? null : (start.plan.passage?.passageId ?? null),
  )
  const completedRef = useRef<string[]>([])
  /** Whether anything was completed, as opposed to skipped. */
  const [isEarned, setIsEarned] = useState(false)
  const block = blocks[blockIndex] ?? 'done'
  const passage = passages.find(({ id }) => id === passageId)
  const { mode } = start.plan
  const [cardId, setCardId] = useState(
    retry ? missedOf('foundation')[0]?.cardId : start.plan.foundation?.cardId,
  )
  const card = seed.foundations.find(({ id }) => id === cardId)

  const missedPassage = passages.find(({ id }) => id === missedOf('story')[0]?.passageId)

  const isTalkFirst = openPassages(passages, start.snapshot.currentStage, 'reading').every(isDialogue)
  const readingTitle = (isTalkFirst && pack.coachCopy.stepLabels.dialogue) || TITLES.reading

  const [blockProgress, setBlockProgress] = useState(0)
  // Each block is an equal share of the line, however long it takes.
  const progress = Math.min(1, (blockIndex + (block === 'done' ? 0 : blockProgress)) / blocks.length)

  useScrollToTop(block)

  /** Saves whatever was completed, once; an abandoned session still counts for what it was. */
  const saveLog = useCallback(() => {
    if (completedRef.current.length > 0) {
      logSession(
        mode,
        [...completedRef.current, ...(launch.track ? [trackBlock(launch.track)] : [])],
        start.at,
        stagePosition(start.snapshot),
      )
    }
    completedRef.current = []
  }, [logSession, mode, start, launch.track])

  // Covers every way out, including the system's Back action.
  useEffect(() => saveLog, [saveLog])

  const drillSource = { pack, units, hvpt: seed.hvpt, accuracy: hvptAccuracy, letters }

  const advance = (...completed: string[]) => {
    completedRef.current = [...completedRef.current, ...completed]
    if (completed.length > 0) setIsEarned(true)
    if (blockIndex + 1 >= blocks.length) saveLog()
    setBlockProgress(0)
    setBlockIndex(blockIndex + 1)
  }

  /** Done, but nothing for the log: a repeated check proves less than the first one. */
  const advanceRepeated = () => {
    setIsEarned(true)
    advance()
  }

  /** After a long or a calm session there is nothing more to ask for today. */
  const nextLaunch: Launch | null = retry
    ? { mode: 'micro' }
    : launch.track
    ? planTrack(launch.track) && launch
    : launch.focus || launch.mode === 'micro'
      ? { mode: 'micro' }
      : null
  const origin = 'origin' in launch ? launch.origin : launch
  const exitLabel = origin.track ? 'חזרה למסלול' : 'חזרה למסך ראשי'

  return (
    <SessionProgressContext value={setBlockProgress}>
      <ResultsProvider value={recorder}>
      <RefresherProvider onOpenCard={onOpenCard}>
      <ScreenHeader
        title={block === 'reading' ? readingTitle : TITLES[block]}
        closeLabel="יציאה"
        onClose={block === 'done' ? undefined : onExit}
        progress={progress}
        action={<SoundToggle />}
      />

      <main className="flex flex-1 flex-col pb-5">
        {block === 'foundation' && card && retry && (
          <FoundationDrill
            key={card.id}
            card={card}
            itemIds={missedOf('foundation').flatMap((item) =>
              item.cardId === card.id ? [item.itemId] : [],
            )}
            onFinish={() => {
              const cardIds = [...new Set(missedOf('foundation').map((item) => item.cardId))]
              const nextCard = cardIds[cardIds.indexOf(card.id) + 1]
              if (nextCard) setCardId(nextCard)
              else advanceRepeated()
            }}
          />
        )}
        {block === 'foundation' && card && !retry && (
          <FoundationLesson
            key={card.id}
            card={card}
            isInSession
            onNext={(next) => (next ? setCardId(next) : advance())}
            onExit={onExit}
            onDrilled={(id) => {
              completedRef.current = [...completedRef.current, foundationBlock(id)]
              setIsEarned(true)
            }}
            renderActions={() => <PrimaryButton onClick={() => advance()}>להמשיך</PrimaryButton>}
          />
        )}
        {block === 'words' && (
          <DrillRunner
            createSteps={() =>
              retry
                ? missedOf('drill').map(({ step }) => step)
                : buildDrillSteps(start.plan, drillSource)
            }
            onFinish={() => advance(block)}
          />
        )}
        {block === 'focus' && launch.focus && isDrill(launch.focus) && (
          <DrillRunner
            createSteps={() =>
              buildFocusedSteps(launch.focus as DrillKind, drillSource, new Date())
            }
            onFinish={() => advance(`focus:${launch.focus}`)}
          />
        )}
        {block === 'patterns' && (
          <PatternBuilder
            planned={
              launch.focus
                ? planPatterns(
                    {
                      pack,
                      patterns,
                      patternCosts: patternCostsOf(seed.patterns),
                      now: start.at,
                      progression: start.snapshot,
                    },
                    1,
                  )
                : start.plan.patterns
            }
            load={launch.focus || launch.track ? FULL_LOAD : mode === 'micro' ? SHORT_LOAD : BRIDGE_LOAD}
            repeated={retry ? missedOf('pattern').map(({ step }) => step) : undefined}
            onFinish={() => advance('patterns')}
            onSkip={() => advance()}
          />
        )}
        {block === 'reading' && retry && missedPassage && (
          <StoryChecks
            passage={missedPassage}
            silentReadingMs={null}
            repeated={missedOf('story').map(({ check }) => check)}
            onDone={advanceRepeated}
          />
        )}
        {block === 'reading' && !retry && (
          <ReadingStudio
            isCalm={mode === 'receptive_only'}
            planned={start.plan.passage}
            onFinish={(read) => {
              setPassageId(read.id)
              advance(isDialogue(read) ? 'listening' : 'reading', passageBlock(read.id))
            }}
          />
        )}
        {(block === 'shadowing' || block === 'speaking') && !passage && (
          <PassagePicker onPick={setPassageId} />
        )}
        {block === 'shadowing' && passage && (
          <MicroShadowing
            passage={passage}
            onFinish={() => advance('shadowing')}
            onSkip={() => advance()}
          />
        )}
        {block === 'speaking' && passage && (
          <Mini432
            passage={passage}
            onFinish={() => advance('speaking')}
            onSkip={() => advance()}
          />
        )}
        {block === 'done' && (
          <SessionComplete
            start={start}
            isEarned={isEarned}
            results={results}
            onRetry={() =>
              onNext(
                results.missed.length > 0
                  ? { mode: 'micro', retry: results.missed, origin }
                  : origin,
              )
            }
            actions={(isRetryFirst) =>
              isRetryFirst ? (
                <SecondaryButton onClick={onExit}>{exitLabel}</SecondaryButton>
              ) : nextLaunch ? (
                <>
                  <PrimaryButton onClick={() => onNext(nextLaunch)}>המשך לתרגול הבא</PrimaryButton>
                  <SecondaryButton onClick={onExit}>{exitLabel}</SecondaryButton>
                </>
              ) : (
                <PrimaryButton onClick={onExit}>{exitLabel}</PrimaryButton>
              )
            }
          />
        )}
      </main>
      </RefresherProvider>
      </ResultsProvider>
    </SessionProgressContext>
  )
}
