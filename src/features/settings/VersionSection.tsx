import { useState } from 'react'
import { SecondaryButton } from '../../components/buttons'
import { languages } from '../../languages'
import { type UpdateCheckResult, appUpdateService, buildInfo } from '../../platform'
import { formatDate } from './formatDate'

const RESULTS: Record<UpdateCheckResult, string> = {
  found: 'נמצאה גרסה חדשה. מעדכנים…',
  current: 'האפליקציה מעודכנת. זו הגרסה האחרונה.',
  offline: 'אין חיבור לרשת, ולכן אי אפשר לבדוק עכשיו. האפליקציה ממשיכה לעבוד כרגיל.',
  failed: 'הבדיקה לא הצליחה. נסו שוב מאוחר יותר.',
  unavailable: 'כאן אין עדכון מתוך האפליקציה. סגרו אותה ופתחו מחדש כדי לקבל את הגרסה האחרונה.',
}

export function VersionSection() {
  const [result, setResult] = useState<UpdateCheckResult | 'checking' | null>(null)

  const check = async () => {
    setResult('checking')
    const next = await appUpdateService.check()
    setResult(next)
    if (next === 'found') appUpdateService.apply()
  }

  return (
    <section className="mt-5 border-t border-line pt-5">
      <SecondaryButton
        className="w-full"
        disabled={result === 'checking'}
        onClick={() => void check()}
      >
        בדוק עדכון גרסה
      </SecondaryButton>
      {/* Room for two lines, so that nothing moves when the answer arrives. */}
      <p
        role="status"
        data-update-result={result ?? undefined}
        className="mt-2 min-h-10 text-center text-sm text-muted"
      >
        {result === 'checking' ? 'בודקים אם יש גרסה חדשה…' : result && RESULTS[result]}
      </p>
      <p data-app-version className="mt-2 text-center text-xs text-muted">
        גרסה: <bdi dir="ltr">{buildInfo.version}</bdi> ·{' '}
        <bdi dir="ltr">{formatDate(new Date(buildInfo.builtAtIso))}</bdi> · {languages.length} שפות
      </p>
    </section>
  )
}
