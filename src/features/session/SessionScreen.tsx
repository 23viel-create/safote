import { useCallback, useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../../components/ScreenHeader'
import { useActivePack } from '../../components/ActivePackContext'
import { planPatterns } from '../../engine/conductor'
import { levelPosition } from '../../engine/levels'
import type { PlanStepKind, SessionMode } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { PatternBuilder } from '../patterns/PatternBuilder'
import { BRIDGE_LOAD, FULL_LOAD, SHORT_LOAD } from '../patterns/buildPatternSteps'
import { ReadingStudio } from '../reading/ReadingStudio'
import { passageBlock } from '../../engine/passageOrder'
import { SoundToggle } from '../settings/toggles'
import { MicroShadowing } from '../shadowing/MicroShadowing'
import { useScrollToTop } from '../shared/useScrollToTop'
import { Mini432 } from '../speaking/Mini432'
import { DrillRunner } from '../warmup/DrillRunner'
import { type DrillKind, buildDrillSteps, buildFocusedSteps } from '../warmup/buildDrillSteps'
import { PassagePicker } from './PassagePicker'
import { SessionProgressContext } from './SessionProgress'
import { SessionSummary } from './SessionSummary'

/** Exercises built on a passage. */
type PassageBlock = 'reading' | 'shadowing' | 'speaking'
type Focus = DrillKind | PassageBlock | 'patterns'

export type Launch =
  | { mode: SessionMode; focus?: undefined }
  /** One exercise on its own. */
  | { mode: SessionMode; focus: Focus }

type Block = PlanStepKind | 'focus' | 'done'

const TITLES: Record<Block, string> = {
  words: 'מילים וצלילים',
  patterns: 'בניית משפטים',
  reading: 'קריאה חוזרת',
  shadowing: 'חזרה בקול',
  speaking: 'דיבור בסבבים',
  focus: 'תרגול ממוקד',
  done: 'מה זז היום',
}

const isDrill = (focus: Focus): focus is DrillKind =>
  focus === 'intro' || focus === 'orthographic' || focus === 'semantic' || focus === 'hvpt'

export function SessionScreen({ launch, onExit }: { launch: Launch; onExit: () => void }) {
  const pack = useActivePack()
  const { units, patterns, passages, seed, hvptAccuracy, logSession } = useLearner()
  const { snapshot, plan } = useCoach()
  /** Fixed at the start: practice changes the plan, but must not reshuffle a running session. */
  const [start] = useState(() => ({
    at: new Date(),
    snapshot,
    units,
    patterns,
    plan: plan.sessions[launch.mode],
  }))
  const [blocks] = useState<Block[]>(() =>
    launch.focus === undefined
      ? start.plan.steps.map(({ kind }) => kind)
      : [isDrill(launch.focus) ? 'focus' : launch.focus],
  )
  const [blockIndex, setBlockIndex] = useState(0)
  /** The story read in this session, or chosen for a single exercise. */
  const [passageId, setPassageId] = useState<string | null>(null)
  const completedRef = useRef<string[]>([])
  const block = blocks[blockIndex] ?? 'done'
  const passage = passages.find(({ id }) => id === passageId)
  const { mode } = launch

  const [blockProgress, setBlockProgress] = useState(0)
  // Each block is an equal share of the line, however long it takes.
  const progress = Math.min(1, (blockIndex + (block === 'done' ? 0 : blockProgress)) / blocks.length)

  useScrollToTop(block)

  /** Saves whatever was completed, once; an abandoned session still counts for what it was. */
  const saveLog = useCallback(() => {
    if (completedRef.current.length > 0) {
      logSession(mode, completedRef.current, start.at, levelPosition(start.snapshot))
    }
    completedRef.current = []
  }, [logSession, mode, start])

  // Covers every way out, including the system's Back action.
  useEffect(() => saveLog, [saveLog])

  const drillSource = { pack, units, hvpt: seed.hvpt, accuracy: hvptAccuracy }

  const advance = (...completed: string[]) => {
    completedRef.current = [...completedRef.current, ...completed]
    if (blockIndex + 1 >= blocks.length) saveLog()
    setBlockProgress(0)
    setBlockIndex(blockIndex + 1)
  }

  return (
    <SessionProgressContext value={setBlockProgress}>
      <ScreenHeader
        title={TITLES[block]}
        closeLabel="יציאה"
        onClose={block === 'done' ? undefined : onExit}
        progress={progress}
        action={<SoundToggle />}
      />

      <main className="flex flex-1 flex-col pb-5">
        {block === 'words' && (
          <DrillRunner
            createSteps={() => buildDrillSteps(start.plan, drillSource)}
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
                ? planPatterns({ pack, patterns, now: start.at, levelSnapshot: start.snapshot }, 1)
                : start.plan.patterns
            }
            load={launch.focus ? FULL_LOAD : mode === 'micro' ? SHORT_LOAD : BRIDGE_LOAD}
            onFinish={() => advance('patterns')}
            onSkip={() => advance()}
          />
        )}
        {block === 'reading' && (
          <ReadingStudio
            isCalm={launch.mode === 'receptive_only'}
            planned={start.plan.passage}
            onFinish={(id) => {
              setPassageId(id)
              advance('reading', passageBlock(id))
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
        {block === 'done' && <SessionSummary start={start} onClose={onExit} />}
      </main>
    </SessionProgressContext>
  )
}
