import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { WeeklyTransferProbe } from '../../engine/types'
import { useCoach } from '../learner/useCoach'
import { StageCard } from '../progress/StageCard'
import { ProbeNumbers } from '../probe/ProbeResult'
import { usePreferences } from '../settings/PreferencesContext'

interface StartingProfileProps {
  probe: WeeklyTransferProbe
  /** Starts the first session. */
  onStart: () => void
  onClose: () => void
}

/** What the diagnostic found: where the learner starts, what is strong, and what comes first. */
export function StartingProfile({ probe, onStart, onClose }: StartingProfileProps) {
  const { tracks } = useActivePack()
  const { snapshot, plan } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const strongest = tracks.find(({ id }) => id === snapshot.strongestTrack)

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold">הפרופיל שלכם מוכן</h2>
        <p className="mt-1 text-muted">מכאן משווים רק אתכם לעצמכם.</p>
      </div>
      <StageCard snapshot={snapshot} />
      <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-4">
        <div className="py-3">
          <dt className="text-sm text-muted">הצד החזק שלכם</dt>
          <dd className="font-semibold">
            {strongest?.titleL1 ?? 'נגלה אותו בתרגול'}
          </dd>
        </div>
        <div className="py-3">
          <dt className="text-sm text-muted">מה יפתח את הדרך</dt>
          <dd>
            <span className="font-semibold">
              <MixedText>{plan.headlineL1}</MixedText>
            </span>
            <span className="mt-0.5 block text-muted">{plan.rationaleL1}</span>
          </dd>
        </div>
      </dl>
      {advancedMetricsMode && (
        <ProbeNumbers
          probe={probe}
          metricIds={['unseenReadingSpeed', 'semanticMeanRtMs', 'semanticCvrt']}
        />
      )}
      <div className="mt-auto flex flex-col gap-3">
        <PrimaryButton onClick={onStart}>לסשן הראשון שלי (1-2 דק׳)</PrimaryButton>
        <SecondaryButton onClick={onClose}>למסך הבית</SecondaryButton>
      </div>
    </section>
  )
}
