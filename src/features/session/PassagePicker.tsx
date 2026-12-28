import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { useLearner } from '../learner/LearnerContext'
import { orderPassages } from '../reading/pickNextPassage'

/** Chooses the story for a speaking exercise started on its own; the best known come first. */
export function PassagePicker({ onPick }: { onPick: (passageId: string) => void }) {
  const { thresholds } = useActivePack()
  const { passages, sessionLogs } = useLearner()
  const ordered = orderPassages(passages, sessionLogs, thresholds.fluencyCoverageMin).reverse()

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
              <TargetText>{title}</TargetText>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
