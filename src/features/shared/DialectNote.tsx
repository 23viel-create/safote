import { useActivePack } from '../../components/ActivePackContext'
import { useLearner } from '../learner/LearnerContext'

/** Where the voice of a clip is from, whenever that is not how the learner is taught to speak. */
export function DialectNote({ audioUrl }: { audioUrl: string }) {
  const { seed } = useLearner()
  const { uiCopy } = useActivePack()
  const dialect = seed.clipInfo?.(audioUrl)?.dialect
  const nameL1 = dialect === undefined ? undefined : uiCopy.dialectNamesL1?.[dialect]
  if (!nameL1) return null
  return (
    <span
      data-dialect={dialect}
      className="inline-block w-fit rounded-full bg-tint px-2.5 py-0.5 text-xs text-muted"
    >
      {nameL1}
    </span>
  )
}
