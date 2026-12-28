import { useCallback, useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton } from '../../components/buttons'
import type { SessionMode } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { ReadingStudio } from '../reading/ReadingStudio'
import { passageBlock } from '../reading/pickNextPassage'
import { SoundToggle } from '../settings/toggles'
import { MicroShadowing } from '../shadowing/MicroShadowing'
import { useScrollToTop } from '../shared/useScrollToTop'
import { Mini432 } from '../speaking/Mini432'
import { DrillRunner } from '../warmup/DrillRunner'
import {
  type DrillKind,
  MICRO_PLAN,
  WARMUP_PLAN,
  buildDrillSteps,
  buildFocusedSteps,
} from '../warmup/buildDrillSteps'
import { PassagePicker } from './PassagePicker'
import { SessionProgressContext } from './SessionProgress'

/** Exercises built on a passage. */
type PassageBlock = 'reading' | 'shadowing' | 'speaking'

export type Launch =
  | { mode: SessionMode; focus?: undefined }
  /** One exercise on its own. */
  | { mode: SessionMode; focus: DrillKind | PassageBlock }

type Block = 'micro' | 'warmup' | PassageBlock | 'focus' | 'done'

const BLOCKS: Record<SessionMode, Block[]> = {
  micro: ['micro'],
  receptive_only: ['reading'],
  full: ['warmup', 'reading', 'shadowing', 'speaking'],
}

const TITLES: Record<Block, string> = {
  micro: 'יש לי רגע',
  warmup: 'חימום',
  reading: 'קריאה חוזרת',
  shadowing: 'חזרה בקול',
  speaking: 'דיבור בסבבים',
  focus: 'תרגול ממוקד',
  done: 'סיימנו',
}

const isPassageBlock = (focus: DrillKind | PassageBlock): focus is PassageBlock =>
  focus === 'reading' || focus === 'shadowing' || focus === 'speaking'

function blocksFor({ mode, focus }: Launch): Block[] {
  if (focus === undefined) return BLOCKS[mode]
  return isPassageBlock(focus) ? [focus] : ['focus']
}

export function SessionScreen({ launch, onExit }: { launch: Launch; onExit: () => void }) {
  const { units, passages, seed, hvptAccuracy, logSession } = useLearner()
  const [blocks] = useState(() => blocksFor(launch))
  const [blockIndex, setBlockIndex] = useState(0)
  /** The story read in this session, or chosen for a single exercise. */
  const [passageId, setPassageId] = useState<string | null>(null)
  const [startedAt] = useState(() => new Date())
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
    if (completedRef.current.length > 0) logSession(mode, completedRef.current, startedAt)
    completedRef.current = []
  }, [logSession, mode, startedAt])

  // Covers every way out, including the system's Back action.
  useEffect(() => saveLog, [saveLog])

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
        {(block === 'micro' || block === 'warmup') && (
          <DrillRunner
            createSteps={() =>
              buildDrillSteps(
                units,
                seed.hvpt,
                hvptAccuracy,
                block === 'micro' ? MICRO_PLAN : WARMUP_PLAN,
                new Date(),
              )
            }
            onFinish={() => advance(block)}
          />
        )}
        {block === 'focus' && launch.focus && !isPassageBlock(launch.focus) && (
          <DrillRunner
            createSteps={() =>
              buildFocusedSteps(launch.focus as DrillKind, units, seed.hvpt, hvptAccuracy, new Date())
            }
            onFinish={() => advance(`focus:${launch.focus}`)}
          />
        )}
        {block === 'reading' && (
          <ReadingStudio
            isCalm={launch.mode === 'receptive_only'}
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
        {block === 'done' && (
          <section className="flex flex-1 flex-col justify-center gap-6 text-center">
            <p className="text-xl">זה הכול להפעם. מה שתרגלתם נשמר במכשיר.</p>
            <PrimaryButton onClick={onExit}>למסך הבית</PrimaryButton>
          </section>
        )}
      </main>
    </SessionProgressContext>
  )
}
