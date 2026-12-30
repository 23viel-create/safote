import { useState, useSyncExternalStore } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { type OfflineAudioStatus, offlineAudioService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'

export const toMegabytes = (bytes: number) => (bytes / 1_000_000).toFixed(1)

const TIER_STAGES: Record<number, string> = { 1: '1–4', 2: '5–8', 3: '9–12' }

function explain({ state, failure, saved }: OfflineAudioStatus): string {
  switch (state) {
    case 'checking':
      return 'בודקים מה כבר שמור במכשיר…'
    case 'unavailable':
      return 'הדפדפן הזה לא מאפשר לשמור הקלטות מראש. בלי רשת אפשר לתרגל רק מה שכבר נטען.'
    case 'waiting':
      return 'השפה הזאת בתור. ההורדה שלה תתחיל אחרי השפה שלפניה.'
    case 'saving':
      return 'שומרים הקלטות במכשיר. אפשר לסגור את ההגדרות ולהמשיך לתרגל.'
    case 'paused':
      return failure === 'storage_full'
        ? 'אין די מקום פנוי במכשיר. מה שכבר נשמר נשאר. פנו מקום ונסו שוב.'
        : 'ההורדה נעצרה כי אין חיבור. מה שכבר נשמר נשאר, ואפשר להמשיך מאותה נקודה.'
    case 'ready':
      return 'כל ההקלטות נבדקו ונמצאו במכשיר. אפשר לתרגל גם במצב טיסה.'
    case 'partial':
      return saved > 0
        ? 'חלק מההקלטות שמורות במכשיר. השאר יישמרו כשתשמיעו אותן, או בהורדה אחת.'
        : 'ההקלטות יישמרו כשתשמיעו אותן, או בהורדה אחת.'
  }
}

/** The recordings of the active language: how much is on the device, to save it all or to clear it. */
export function OfflineSection() {
  const { displayNameL1, pairId, uiCopy } = useActivePack()
  const { seed } = useLearner()
  const status = useSyncExternalStore(offlineAudioService.subscribe, () =>
    offlineAudioService.getStatus(pairId),
  )
  const [isClearing, setIsClearing] = useState(false)
  const { state, saved, total, savedBytes, totalBytes, tiers } = status
  const hasDrafts = Object.values(seed.catalog).some(
    ({ audioUrl }) => seed.clipInfo?.(audioUrl)?.source === 'synthetic_placeholder',
  )
  const isReady = state === 'ready'
  const isBusy = state === 'saving' || state === 'waiting'
  const share = totalBytes > 0 ? savedBytes / totalBytes : 0

  return (
    <section data-offline={state} className="mt-5 border-t border-line pt-5">
      <h3 className="font-semibold">הקלטות: {displayNameL1}</h3>
      {/* Always one line, so that nothing moves when the state changes. */}
      <p className="mt-2 text-sm">
        {isReady ? (
          <span
            data-offline-ready
            className="inline-flex items-center gap-1.5 rounded-full border border-success px-3 py-1 font-semibold text-success"
          >
            <Icon name="verified" className="size-4" />
            מוכן לעבודה ללא קליטה
          </span>
        ) : (
          <span className="inline-block rounded-full border border-line px-3 py-1 text-muted">
            עוד לא מוכן לעבודה ללא קליטה
          </span>
        )}
      </p>
      {hasDrafts && uiCopy.draftAudioNoticeL1 && (
        <p data-draft-audio className="mt-2 rounded-2xl bg-tint p-4 text-sm leading-relaxed">
          {uiCopy.draftAudioNoticeL1}
        </p>
      )}
      {state !== 'unavailable' && (
        <>
          <div
            role="progressbar"
            aria-label="הקלטות ששמורות במכשיר"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.floor(share * 100)}
            className="mt-3 h-2 overflow-hidden rounded-full bg-tint"
          >
            <div
              className={`h-full rounded-full ${isReady ? 'bg-success' : 'bg-accent'}`}
              style={{ width: `${share * 100}%` }}
            />
          </div>
          <p data-offline-count className="mt-2 min-h-6 text-sm tabular-nums">
            {total > 0 && (
              <>
                <bdi dir="ltr">
                  {saved} / {total}
                </bdi>{' '}
                קבצים ·{' '}
                <bdi dir="ltr">
                  {isReady
                    ? toMegabytes(totalBytes)
                    : `${toMegabytes(savedBytes)} / ${toMegabytes(totalBytes)}`}{' '}
                  MB
                </bdi>
              </>
            )}
          </p>
          <ul className="mt-2 grid min-h-10 grid-cols-3 text-sm text-muted tabular-nums">
            {tiers.map(({ tier, saved: here, total: all }) => (
              <li key={tier}>
                <span className="block">
                  שלבים <bdi dir="ltr">{TIER_STAGES[tier]}</bdi>
                </span>
                {here === all ? (
                  <span className="text-success">שמור</span>
                ) : (
                  <bdi dir="ltr">
                    {here} / {all}
                  </bdi>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p role="status" className="mt-3 min-h-16 text-sm text-muted">
        {explain(status)}
      </p>
      {state !== 'unavailable' && (
        <div className="mt-3 flex flex-col gap-2">
          <PrimaryButton
            className="flex items-center justify-center gap-2"
            disabled={isReady || isBusy || state === 'checking' || isClearing}
            onClick={() => void offlineAudioService.download(pairId)}
          >
            <Icon name={isReady ? 'verified' : 'download'} className="size-5" />
            {state === 'paused' ? 'המשך הורדה' : 'הורד שפה זו ל-100% אופליין'}
          </PrimaryButton>
          <SecondaryButton
            disabled={saved === 0 || state === 'checking' || state === 'waiting' || isClearing}
            onClick={() => {
              setIsClearing(true)
              void offlineAudioService.clear(pairId).finally(() => setIsClearing(false))
            }}
          >
            נקה מטמון אודיו לשפה זו
          </SecondaryButton>
          <p className="text-center text-sm text-muted">
            הניקוי מפנה מקום בטלפון. ההתקדמות שלכם לא נמחקת.
          </p>
        </div>
      )}
    </section>
  )
}
