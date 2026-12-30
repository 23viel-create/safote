import { useActivePack } from '../../components/ActivePackContext'
import { automatedWordsGoal } from '../../engine/levels'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'

/** Words that come at once, next to the number that goes with the next stage. */
export function WordsGoal() {
  const pack = useActivePack()
  const { units } = useLearner()
  const { snapshot } = useCoach()
  const goal = automatedWordsGoal(pack, snapshot)
  const words = units.filter(({ firstAutomatedIso }) => firstAutomatedIso !== null).length
  return (
    <section
      aria-labelledby="words-heading"
      className="rounded-2xl border border-line bg-surface p-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="words-heading" className="font-semibold">
          מילים שנשלפות מיד
        </h2>
        <p className="shrink-0 text-sm text-muted tabular-nums">
          {words < goal ? `${words} מתוך ${goal}` : `${words}, היעד הושג`}
        </p>
      </div>
      <div
        role="progressbar"
        aria-labelledby="words-heading"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(words, goal)}
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
      >
        <div
          className="animate-fill h-full rounded-full bg-accent"
          style={{ width: `${Math.min(1, words / goal) * 100}%` }}
        />
      </div>
    </section>
  )
}
