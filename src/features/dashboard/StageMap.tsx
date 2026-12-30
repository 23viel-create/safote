import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import type { ProgressionSnapshot } from '../../engine/levels'

/** All stages at a glance, and what each one is about on request. */
export function StageMap({ snapshot: { currentStage } }: { snapshot: ProgressionSnapshot }) {
  const { stages } = useActivePack()
  const look = (stage: number) =>
    stage <= currentStage ? 'bg-lang text-on-accent' : 'bg-lang-tint text-ink'
  return (
    <section aria-labelledby="map-heading">
      <h2 id="map-heading" className="text-lg font-bold">
        מפת השלבים
      </h2>
      <div
        role="img"
        aria-label={`שלב ${currentStage} מתוך ${stages.length}`}
        className="mt-3 grid grid-cols-6 justify-items-center gap-y-3"
      >
        {stages.map(({ stage }) => (
          <span
            key={stage}
            className={`grid size-9 place-items-center rounded-full text-sm font-semibold tabular-nums ${look(stage)} ${stage === currentStage ? 'outline-2 outline-offset-2 outline-lang' : ''}`}
          >
            {stage}
          </span>
        ))}
      </div>
      <details className="mt-2">
        <summary className="touch-target focus-ring flex cursor-pointer items-center text-sm text-accent">
          מה יש בכל שלב
        </summary>
        <ol className="divide-y divide-line">
          {stages.map(({ stage, titleL1, summaryL1 }) => (
            <li
              key={stage}
              aria-current={stage === currentStage ? 'step' : undefined}
              className="flex gap-3 py-3"
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${look(stage)}`}
              >
                {stage}
              </span>
              <span>
                <span className="font-semibold">
                  <MixedText isPlain>{titleL1}</MixedText>
                </span>
                <span className="block text-sm text-muted">
                  <MixedText>{summaryL1}</MixedText>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  )
}
