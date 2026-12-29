import { PrimaryButton } from '../../components/buttons'
import { MixedText } from '../../components/MixedText'
import { useCoach } from '../learner/useCoach'
import { ProbeNumbers } from '../probe/ProbeResult'
import { usePreferences } from '../settings/PreferencesContext'
import { LevelChanges } from './LevelChanges'
import type { DiagnosticOutcome } from './useApplyDiagnostic'

/** What a repeated diagnostic moved. */
export function DiagnosticResult({
  outcome: { probe, before, after },
  onClose,
}: {
  outcome: DiagnosticOutcome
  onClose: () => void
}) {
  const { plan } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const { currentStage, officialStageDef } = after
  const hasNewStage = currentStage > before.currentStage
  const hasMoved = after.tracks.some(({ earnedScore, score }, i) => {
    const old = before.tracks[i]!
    return Math.floor(score) > Math.floor(old.score) || earnedScore > old.earnedScore
  })

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold">
          {hasNewStage ? `הגעתם לשלב ${currentStage}` : hasMoved ? 'התמונה התעדכנה' : 'הכול נשאר במקומו'}
        </h2>
        <p className="mt-1 text-muted">
          {hasNewStage ? (
            <MixedText isPlain>{officialStageDef.titleL1}</MixedText>
          ) : hasMoved ? (
            'מה שהראיתם עכשיו נוסף למה שכבר השגתם.'
          ) : (
            'הרמות שלכם נשמרו כמו שהן, והתרגול ממשיך מאותה נקודה.'
          )}
        </p>
      </div>
      <LevelChanges before={before} after={after} />
      <div className="rounded-2xl bg-tint p-4">
        <h3 className="text-sm text-muted">הצעד הבא</h3>
        <p className="mt-0.5 font-semibold">
          <MixedText>{plan.headlineL1}</MixedText>
        </p>
        <p className="mt-0.5 text-sm">{plan.rationaleL1}</p>
      </div>
      {advancedMetricsMode && (
        <ProbeNumbers
          probe={probe}
          metricIds={['unseenReadingSpeed', 'semanticMeanRtMs', 'semanticCvrt']}
        />
      )}
      <PrimaryButton className="mt-auto" onClick={onClose}>
        סיום
      </PrimaryButton>
    </section>
  )
}
