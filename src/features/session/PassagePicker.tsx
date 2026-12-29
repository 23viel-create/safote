import { useActivePack } from '../../components/ActivePackContext'
import { useScaffold } from '../../components/ScaffoldContext'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { openPassages, orderPassages } from '../../engine/passageOrder'

/** Chooses the story for a speaking exercise started on its own; the best known come first. */
export function PassagePicker({ onPick }: { onPick: (passageId: string) => void }) {
  const { thresholds } = useActivePack()
  const { expectsScript } = useScaffold()
  const { passages, sessionLogs } = useLearner()
  const { currentStage } = useCoach().snapshot
  const ordered = orderPassages(
    openPassages(passages, currentStage, 'speaking'),
    sessionLogs,
    thresholds.fluencyCoverageMin,
  ).reverse()

  return (
    <section>
      <h2 className="text-xl font-bold">על איזה סיפור?</h2>
      <p className="mt-1 text-muted">הכי נוח לבחור סיפור שכבר קראתם.</p>
      <ul className="mt-4 divide-y divide-line">
        {ordered.map(({ id, title }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onPick(id)}
              className="touch-target w-full py-4 text-start text-lg font-semibold"
            >
              <ScaffoldedText text={title} mode={expectsScript ? 'with_script' : 'sound_only'} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
