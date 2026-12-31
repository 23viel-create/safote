import { useMemo, useState } from 'react'
import { PrimaryButton } from '../../components/buttons'
import type { PlannedPattern } from '../../engine/conductor'
import { ItemNote, useRefresher } from '../foundations/RefresherContext'
import { useLearner } from '../learner/LearnerContext'
import { useReportProgress } from '../session/SessionProgress'
import { ItemScope } from '../session/SessionResults'
import { useScrollToTop } from '../shared/useScrollToTop'
import { ChunkSlotTask } from './ChunkSlotTask'
import { CallResponseTask, type ReplyInput } from './CallResponseTask'
import { ImitationTask } from './ImitationTask'
import { PatternIntro } from './PatternIntro'
import { usePatternMode } from './usePatternMode'
import { type PatternLoad, type PatternStep, buildPatternSteps } from './buildPatternSteps'

interface PatternBuilderProps {
  /** Read once: progress made during the block must not reshuffle it. */
  planned: readonly PlannedPattern[]
  load: PatternLoad
  /** Asks exactly these instead, after they went wrong. */
  repeated?: readonly PatternStep[]
  onFinish: () => void
  /** Nothing was there to practice, so nothing is recorded. */
  onSkip: () => void
}

/** From words to sentences: fixed frames with open slots, then whole sentences said aloud. */
export function PatternBuilder({ planned, load, repeated, onFinish, onSkip }: PatternBuilderProps) {
  const { seed, patterns } = useLearner()
  const { clear } = useRefresher()
  const [steps] = useState(
    () => repeated ?? buildPatternSteps(planned, seed.patterns, patterns, load),
  )
  const [index, setIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [replyInput, setReplyInput] = useState<ReplyInput>('unset')
  const step = steps[index]
  const mode = usePatternMode(step?.patternId ?? '')
  const item = seed.patterns.find(({ id }) => id === step?.patternId)

  const scope = useMemo(() => ({ kind: 'pattern', step: step! }) as const, [step])

  useReportProgress(steps.length > 0 ? index / steps.length : 0)
  useScrollToTop(index)

  if (!step || !item) {
    return (
      <section className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p className="text-lg">כל התבניות טריות בזיכרון. הן ישובו כשיגיע הזמן לרענן אותן.</p>
        <PrimaryButton onClick={onSkip}>להמשיך</PrimaryButton>
      </section>
    )
  }

  const next = () => {
    clear()
    if (index + 1 < steps.length) setIndex(index + 1)
    else onFinish()
  }
  const drill = item.drills[step.itemIndex]
  const imitation = item.imitations[step.itemIndex]

  return (
    <ItemScope item={scope}>
    <div key={index} className="animate-enter flex flex-1 flex-col gap-3">
      <ItemNote reasonL1={step.reasonL1} />
      {step.kind === 'intro' && <PatternIntro item={item} onDone={next} />}
      {step.kind === 'chunk_slot' && drill && (
        <ChunkSlotTask
          // Switching between tiles and typing starts the item afresh.
          key={String(isTyping)}
          patternId={item.id}
          drill={drill}
          isTyping={isTyping}
          onToggleTyping={() => setIsTyping(!isTyping)}
          onDone={next}
        />
      )}
      {step.kind === 'elicited_imitation' && imitation && (
        <ImitationTask item={imitation} mode={mode} onDone={next} />
      )}
      {step.kind === 'call_and_response' && item.exchange && (
        <CallResponseTask
          patternId={item.id}
          exchange={item.exchange}
          mode={mode}
          input={replyInput}
          onChooseInput={setReplyInput}
          onDone={next}
        />
      )}
    </div>
    </ItemScope>
  )
}
