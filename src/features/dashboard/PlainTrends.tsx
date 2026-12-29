import { useActivePack } from '../../components/ActivePackContext'
import { computeNorthStars } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { type AreaId, type Direction, describeTrend } from './describeTrend'

const AREAS: { id: AreaId; label: string; texts: Record<Direction, string> }[] = [
  {
    id: 'reading',
    label: 'קלות הקריאה',
    texts: {
      unmeasured: 'עוד לא נמדדה.',
      first: 'יש נקודת פתיחה. הבדיקה הבאה תראה לאן זה הולך.',
      better: 'טקסט חדש נקרא היום בקלות רבה יותר מבפעם הראשונה.',
      steady: 'דומה לפעם הראשונה.',
      dip: 'הפעם הקריאה הייתה איטית יותר. מדידה אחת יכולה לנוע לכאן או לכאן.',
    },
  },
  {
    id: 'retrieval',
    label: 'חלקות השליפה',
    texts: {
      unmeasured: 'עוד לא נמדדה.',
      first: 'יש נקודת פתיחה. הבדיקה הבאה תראה לאן זה הולך.',
      better: 'מילים מובנות מהר יותר מבפעם הראשונה.',
      steady: 'דומה לפעם הראשונה.',
      dip: 'הפעם השליפה הייתה איטית יותר. עייפות משפיעה עליה מאוד.',
    },
  },
  {
    id: 'speaking',
    label: 'זרימת הדיבור',
    texts: {
      unmeasured: 'תימדד בבדיקה השבועית, כשמקליטים סיכום קצר.',
      first: 'יש נקודת פתיחה. הבדיקה הבאה תראה לאן זה הולך.',
      better: 'אתם מדברים ברצפים ארוכים יותר מבפעם הראשונה.',
      steady: 'דומה לפעם הראשונה.',
      dip: 'הפעם היו יותר עצירות. מדידה אחת יכולה לנוע לכאן או לכאן.',
    },
  },
]

/** The three abilities in words, each compared only with the learner's own first check. */
export function PlainTrends() {
  const { thresholds } = useActivePack()
  const { probes } = useLearner()
  const trends = computeNorthStars(probes, thresholds)
  return (
    <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-4">
      {AREAS.map(({ id, label, texts }) => (
        <div key={id} className="py-3">
          <dt className="font-semibold">{label}</dt>
          <dd className="mt-0.5 text-muted">{texts[describeTrend(trends, id)]}</dd>
        </div>
      ))}
    </dl>
  )
}
