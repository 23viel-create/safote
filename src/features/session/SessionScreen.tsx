import { useRef, useState } from 'react'
import { PrimaryButton } from '../../components/buttons'
import type { SessionMode } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { ReadingStudio } from '../reading/ReadingStudio'
import { passageBlock } from '../reading/pickNextPassage'
import { useScrollToTop } from '../shared/useScrollToTop'
import { DrillRunner } from '../warmup/DrillRunner'
import {
  type DrillKind,
  MICRO_PLAN,
  WARMUP_PLAN,
  buildDrillSteps,
  buildFocusedSteps,
} from '../warmup/buildDrillSteps'

export type Launch =
  | { mode: SessionMode; focus?: undefined }
  /** One exercise on its own. */
  | { mode: SessionMode; focus: DrillKind | 'reading' }

type Block = 'micro' | 'warmup' | 'reading' | 'upcoming' | 'focus' | 'done'

const BLOCKS: Record<SessionMode, Block[]> = {
  micro: ['micro'],
  receptive_only: ['reading'],
  full: ['warmup', 'reading', 'upcoming'],
}

const TITLES: Record<Block, string> = {
  micro: 'יש לי רגע',
  warmup: 'חימום',
  reading: 'קריאה חוזרת',
  upcoming: 'דיבור',
  focus: 'תרגול ממוקד',
  done: 'סיימנו',
}

function blocksFor({ mode, focus }: Launch): Block[] {
  if (focus === undefined) return BLOCKS[mode]
  return focus === 'reading' ? ['reading'] : ['focus']
}

export function SessionScreen({ launch, onExit }: { launch: Launch; onExit: () => void }) {
  const { units, seed, logSession } = useLearner()
  const [blocks] = useState(() => blocksFor(launch))
  const [blockIndex, setBlockIndex] = useState(0)
  const [startedAt] = useState(() => new Date())
  const completedRef = useRef<string[]>([])
  const block = blocks[blockIndex] ?? 'done'

  useScrollToTop(block)

  /** Saves whatever was completed, once; an abandoned session still counts for what it was. */
  const saveLog = () => {
    if (completedRef.current.length > 0) logSession(launch.mode, completedRef.current, startedAt)
    completedRef.current = []
  }

  const advance = (...completed: string[]) => {
    completedRef.current = [...completedRef.current, ...completed]
    if (blockIndex + 1 >= blocks.length) saveLog()
    setBlockIndex(blockIndex + 1)
  }

  const exit = () => {
    saveLog()
    onExit()
  }

  return (
    <>
      <header className="flex items-center justify-between gap-3 py-3">
        <h1 className="font-bold">{TITLES[block]}</h1>
        {block !== 'done' && (
          <button type="button" onClick={exit} className="touch-target text-sm text-accent">
            יציאה
          </button>
        )}
      </header>

      <main className="flex flex-1 flex-col pb-5">
        {(block === 'micro' || block === 'warmup') && (
          <DrillRunner
            createSteps={() =>
              buildDrillSteps(
                units,
                seed.hvpt,
                block === 'micro' ? MICRO_PLAN : WARMUP_PLAN,
                new Date(),
              )
            }
            onFinish={() => advance(block)}
          />
        )}
        {block === 'focus' && launch.focus && launch.focus !== 'reading' && (
          <DrillRunner
            createSteps={() =>
              buildFocusedSteps(launch.focus as DrillKind, units, seed.hvpt, new Date())
            }
            onFinish={() => advance(`focus:${launch.focus}`)}
          />
        )}
        {block === 'reading' && (
          <ReadingStudio
            isCalm={launch.mode === 'receptive_only'}
            onFinish={(passageId) => advance('reading', passageBlock(passageId))}
          />
        )}
        {block === 'upcoming' && <UpcomingBlocks onContinue={() => advance()} />}
        {block === 'done' && (
          <section className="flex flex-1 flex-col justify-center gap-6 text-center">
            <p className="text-xl">זה הכול להפעם. מה שתרגלתם נשמר במכשיר.</p>
            <PrimaryButton onClick={onExit}>למסך הבית</PrimaryButton>
          </section>
        )}
      </main>
    </>
  )
}

function UpcomingBlocks({ onContinue }: { onContinue: () => void }) {
  return (
    <section className="flex flex-1 flex-col gap-6">
      <ul className="divide-y divide-line">
        {[
          { title: 'חזרה בקול', detail: 'משפטים קצרים בעקבות הקלטה · 2 דק׳' },
          { title: 'דיבור בסבבים', detail: 'אותו סיפור, בכל פעם בפחות זמן · 3 דק׳' },
        ].map(({ title, detail }) => (
          <li key={title} className="py-4">
            <p className="font-semibold">{title}</p>
            <p className="text-sm text-muted">{detail}</p>
            <p className="mt-1 text-sm text-accent">מגיע בשלב הבא</p>
          </li>
        ))}
      </ul>
      <PrimaryButton className="mt-auto" onClick={onContinue}>
        לסיים
      </PrimaryButton>
    </section>
  )
}
