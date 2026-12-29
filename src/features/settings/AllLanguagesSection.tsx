import { useEffect, useSyncExternalStore } from 'react'
import { SecondaryButton } from '../../components/buttons'
import { languages } from '../../languages'
import { type OfflineAudioStatus, offlineAudioService } from '../../platform'
import { toMegabytes } from './OfflineSection'

const PAIR_IDS = languages.map(({ pairId }) => pairId)
const TOTAL_BYTES = languages.reduce((sum, { audioBytes }) => sum + audioBytes, 0)

const BADGES: Record<Exclude<OfflineAudioStatus['state'], 'saving'>, string> = {
  checking: 'בבדיקה…',
  partial: 'לא הושלמה',
  waiting: 'בתור',
  paused: 'נעצרה',
  ready: 'נבדקה, מוכנה',
  unavailable: 'לא זמינה',
}

/** For a long time without a connection: the recordings of every language, one after the other. */
export function AllLanguagesSection() {
  const { subscribe, getStatuses, getStatus, isSavingAll } = offlineAudioService
  const statuses = useSyncExternalStore(subscribe, getStatuses)
  const isSaving = useSyncExternalStore(subscribe, isSavingAll)

  useEffect(() => {
    void offlineAudioService.look(PAIR_IDS)
  }, [])

  const all = languages.map((info) => ({ ...info, status: statuses.get(info.pairId) ?? getStatus(info.pairId) }))
  const isAllReady = all.every(({ status }) => status.state === 'ready')
  const missing = all.reduce(
    (sum, { status, audioBytes }) =>
      sum + (status.total > 0 ? status.totalBytes - status.savedBytes : audioBytes),
    0,
  )
  const paused = all.find(({ status }) => status.state === 'paused')
  if (all.every(({ status }) => status.state === 'unavailable')) return null

  return (
    <section data-offline-all={isAllReady ? 'ready' : isSaving ? 'saving' : 'idle'} className="mt-5 border-t border-line pt-5">
      <h3 className="font-semibold">כל השפות, לתקופה ארוכה בלי קליטה</h3>
      <p className="mt-1 text-sm text-muted">
        התרגילים והטקסטים של כל השפות כבר נמצאים באפליקציה. כאן מוסיפים גם את ההקלטות שלהן: בסך
        הכול <bdi dir="ltr">{toMegabytes(TOTAL_BYTES)} MB</bdi>.
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {all.map(({ pairId, displayNameL1, audioBytes, status }) => {
          const { state, savedBytes, totalBytes } = status
          const share = totalBytes > 0 ? savedBytes / totalBytes : 0
          const isReady = state === 'ready'
          return (
            <li key={pairId} data-offline-language={pairId} data-state={state}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">{displayNameL1}</span>
                <span className={`tabular-nums ${isReady ? 'font-semibold text-success' : 'text-muted'}`}>
                  {state === 'saving' ? (
                    <bdi dir="ltr">{Math.floor(share * 100)}%</bdi>
                  ) : (
                    BADGES[state]
                  )}
                  {' · '}
                  <bdi dir="ltr">{toMegabytes(totalBytes || audioBytes)} MB</bdi>
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`הקלטות שמורות: ${displayNameL1}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.floor(share * 100)}
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-tint"
              >
                <div
                  className={`h-full rounded-full ${isReady ? 'bg-success' : 'bg-accent'}`}
                  style={{ width: `${share * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
      <p role="status" className="mt-3 min-h-10 text-sm text-muted">
        {isAllReady
          ? 'כל ההקלטות של כל השפות נבדקו ונמצאו במכשיר.'
          : isSaving
            ? 'שומרים שפה אחרי שפה. אפשר לסגור את ההגדרות ולהמשיך לתרגל.'
            : paused?.status.failure === 'storage_full'
              ? 'אין די מקום פנוי במכשיר. מה שכבר נשמר נשאר.'
              : paused
                ? 'אין חיבור כרגע. מה שכבר נשמר נשאר, ואפשר להמשיך מאותה נקודה.'
                : 'כדאי להוריד ברשת אלחוטית, ולהשאיר את האפליקציה פתוחה עד הסוף.'}
      </p>
      <SecondaryButton
        className="mt-2 w-full"
        disabled={isAllReady}
        onClick={() =>
          void (isSaving
            ? offlineAudioService.stopAll()
            : offlineAudioService.downloadAll(PAIR_IDS))
        }
      >
        {isSaving ? (
          'לעצור את ההורדה'
        ) : (
          <>
            הורד את כל השפות הזמינות לאופליין
            {!isAllReady && (
              <>
                {' '}
                (<bdi dir="ltr">{toMegabytes(missing)} MB</bdi>)
              </>
            )}
          </>
        )}
      </SecondaryButton>
    </section>
  )
}
