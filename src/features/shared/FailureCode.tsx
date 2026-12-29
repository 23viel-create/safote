import { usePreferences } from '../settings/PreferencesContext'

/** What went wrong in technical terms. Appears only in Advanced Mode. */
export function FailureCode({ code }: { code: string }) {
  const { advancedMetricsMode } = usePreferences()
  if (!advancedMetricsMode) return null
  return (
    <p className="mt-1 text-xs text-muted">
      קוד תקלה:{' '}
      <bdi dir="ltr" lang="en">
        {code}
      </bdi>
    </p>
  )
}
