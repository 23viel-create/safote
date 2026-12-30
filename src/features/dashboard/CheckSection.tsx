import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'

interface CheckSectionProps {
  onMeasure: () => void
  onRediagnose: () => void
}

/** Whether the weekly check is due, and the diagnostic that can be repeated. */
export function CheckSection({ onMeasure, onRediagnose }: CheckSectionProps) {
  const { l1Code } = useActivePack()
  const { probes } = useLearner()
  const { kind, isDue } = getProbeStatus(probes, new Date())
  const isBaseline = kind === 'baseline'
  const lastIso = probes.map(({ dateIso }) => dateIso).sort().at(-1)
  const lastDate =
    lastIso && new Date(lastIso).toLocaleDateString(l1Code, { day: 'numeric', month: 'long' })
  const Measure = isDue ? PrimaryButton : SecondaryButton

  return (
    <section aria-labelledby="check-heading">
      <h2 id="check-heading" className="text-lg font-bold">
        {isBaseline ? 'בדיקת פתיחה' : 'בדיקה שבועית'}
      </h2>
      <p className="mt-1 text-muted">
        {isBaseline
          ? 'עוד לא נעשתה. חמש דקות, ומשם רואים כל שינוי.'
          : `הבדיקה האחרונה: ${lastDate}. ${isDue ? 'אפשר לבדוק שוב.' : 'הבאה כשיעבור שבוע, אבל אפשר גם עכשיו.'}`}
      </p>
      <Measure className="mt-3 w-full" onClick={onMeasure}>
        {isBaseline ? 'לבדיקת הפתיחה' : 'לבדיקה שבועית עכשיו'}
      </Measure>
      {!isBaseline && (
        <>
          <SecondaryButton className="mt-2 w-full" onClick={onRediagnose}>
            אבחון מחדש (מקדם בלבד)
          </SecondaryButton>
          <p className="mt-1.5 text-center text-sm text-muted">רמות שכבר השגתם לעולם לא יורדות.</p>
        </>
      )}
    </section>
  )
}
