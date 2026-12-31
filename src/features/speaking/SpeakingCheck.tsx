import { type ReactNode, useState } from 'react'
import { TargetText } from '../../components/TargetText'
import { PlayingBars } from '../../components/PlayingBars'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { SpokenWord } from '../../engine/speechMatch'
import { RawValue } from '../progress/RawValue'
import { usePreferences } from '../settings/PreferencesContext'
import { ItemVerdict } from '../shared/ItemVerdict'
import { LevelWave } from '../shared/LevelWave'
import { MicProblem } from '../shared/MicProblem'
import type { SpeakingTarget } from './judgeSpeech'
import { useSpeakingCheck } from './useSpeakingCheck'

/**
 * `verified`: checked and accepted. `claimed`: the learner says that the recognizer was wrong.
 * `unchecked`: moved on without a check.
 */
export type SpeakingOutcome = 'verified' | 'claimed' | 'unchecked'

interface SpeakingCheckProps {
  target: SpeakingTarget
  maxRecordingMs: number
  /** Offers an attempt along with the speaker, which is practice and is not judged. */
  canJoinModel?: boolean
  /** The recording has been judged, so the sentence need not be hidden any more. */
  onJudged?: () => void
  onDone: (outcome: SpeakingOutcome) => void
  /** The sentence to say. */
  children: ReactNode
}

/** Say it, hear it after the speaker, and see whether it came through. Key it by sentence. */
export function SpeakingCheck({
  target,
  maxRecordingMs,
  canJoinModel = false,
  onJudged,
  onDone,
  children,
}: SpeakingCheckProps) {
  const check = useSpeakingCheck(target, maxRecordingMs)
  const { recorder, phase, isRecording, isBusy, playing, hasFailed, hasOwn } = check
  const { advancedMetricsMode } = usePreferences()
  const [isTogether, setIsTogether] = useState(false)
  const [hasTried, setHasTried] = useState(false)
  const verdict = phase.name === 'verdict' ? phase.verdict : undefined
  const isComparing = phase.name === 'comparing'
  const isLocked = isRecording || isBusy || isComparing
  const isAccepted = verdict != null && verdict.kind !== 'silent' && verdict.isAccepted

  const record = () => void check.record(isTogether)
  const finish = async () => {
    await check.finish()
    setHasTried(true)
    onJudged?.()
  }
  const leave = (outcome: SpeakingOutcome) => {
    check.stopClips()
    onDone(outcome)
  }

  return (
    <>
      {children}

      {/* The wave, what is being played and the verdict take turns in one place. */}
      <div role="status" data-speaking-status className="grid min-h-32 content-center gap-2">
        {isComparing ? (
          <div className="grid grid-cols-2 gap-2">
            <NowPlaying isOn={playing === 'model'} label="הדובר" />
            <NowPlaying isOn={playing === 'own'} label="ההקלטה שלך" />
          </div>
        ) : verdict === undefined ? (
          <>
            <LevelWave recorder={recorder} />
            <p className="min-h-5 text-center text-sm text-muted">
              {isRecording ? 'מקליט. דברו עכשיו.' : recorder.status === 'processing' ? 'בודק…' : ''}
            </p>
          </>
        ) : verdict === null ? (
          <p className="text-center">זו הייתה חזרה יחד עם הדובר. עכשיו נסו לבד, כדי לבדוק.</p>
        ) : verdict.kind === 'silent' ? (
          <ItemVerdict key="silent" isCorrect={false} isBrief title="לא נשמע דיבור ברור — נסה שוב" />
        ) : verdict.kind === 'words' ? (
          <>
            <ItemVerdict
              isCorrect={verdict.isAccepted}
              title={verdict.isAccepted ? 'התקבל' : 'לא ברור מספיק — נסה שוב'}
            />
            <SpokenWords words={verdict.words} />
          </>
        ) : verdict.kind === 'heard' ? (
          <ItemVerdict key="heard" isCorrect title="נשמע דיבור">
            <p className="text-muted">ההקלטה של הדובר לא נטענה, ולכן אין הפעם השוואה.</p>
          </ItemVerdict>
        ) : (
          <>
            <ItemVerdict
              isCorrect={verdict.isAccepted}
              title={verdict.isAccepted ? 'הקצב והאורך תואמים' : 'לא ברור מספיק — נסה שוב'}
            >
              <p className="text-muted">
                {verdict.isAccepted
                  ? 'את המילים עצמן בודקים באוזן: זה נשמע כמו הדובר?'
                  : 'האורך או הקצב רחוקים מהדובר. נסו משפט שלם, ברצף.'}
              </p>
            </ItemVerdict>
            <p
              data-local-check
              className="mx-auto w-fit rounded-full bg-tint px-2.5 py-0.5 text-xs text-muted"
            >
              בדיקה מקומית (אופליין)
            </p>
          </>
        )}
        {advancedMetricsMode && verdict != null && verdict.kind !== 'silent' && (
          <RawValue>{`${verdict.kind} ${Math.round(verdict.similarity * 100)}% / 50%`}</RawValue>
        )}
      </div>

      <MicProblem problem={recorder.problem} />
      {hasFailed && (
        <p role="status" className="text-sm text-warn">
          ההשמעה לא הצליחה. נסו שוב.
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <div role="group" aria-label="להשמיע שוב" className="grid grid-cols-2 gap-3">
          <SecondaryButton
            className="px-2!"
            aria-pressed={playing === 'model'}
            disabled={isLocked}
            onClick={check.playModel}
          >
            הדובר
          </SecondaryButton>
          <SecondaryButton
            className="px-2!"
            aria-pressed={playing === 'own'}
            disabled={isLocked || !hasOwn}
            onClick={check.playOwn}
          >
            ההקלטה שלך
          </SecondaryButton>
        </div>
        {canJoinModel && !hasTried && (
          <label className="touch-target flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={isTogether}
              disabled={isLocked}
              onChange={(event) => setIsTogether(event.target.checked)}
              className="size-5 accent-(--accent)"
            />
            קודם יחד עם הדובר, בלי בדיקה (עדיף עם אוזניות)
          </label>
        )}
        {isRecording ? (
          <PrimaryButton
            onClick={() => {
              setIsTogether(false)
              void finish()
            }}
          >
            לעצור את ההקלטה
          </PrimaryButton>
        ) : isAccepted ? (
          <>
            <PrimaryButton onClick={() => leave(verdict.kind === 'heard' ? 'unchecked' : 'verified')}>
              {verdict.kind === 'rhythm' ? 'הגייה תואמת' : 'להמשיך'}
            </PrimaryButton>
            <SecondaryButton onClick={record}>מקליט שוב</SecondaryButton>
          </>
        ) : (
          <PrimaryButton disabled={isLocked} onClick={record}>
            {verdict === undefined ? 'להקליט את עצמי' : 'מקליט שוב'}
          </PrimaryButton>
        )}
        {verdict?.kind === 'words' && !verdict.isAccepted && (
          <button
            type="button"
            onClick={() => leave('claimed')}
            className="touch-target focus-ring text-sm text-accent"
          >
            הזיהוי שגה — אמרתי נכון
          </button>
        )}
        {!isAccepted && (
          <button
            type="button"
            disabled={isLocked}
            onClick={() => leave('unchecked')}
            className="touch-target focus-ring text-sm text-muted disabled:opacity-45"
          >
            {hasTried ? 'להמשיך בלי בדיקה' : 'אין לי מיקרופון כרגע'}
          </button>
        )}
        {check.isOnlineCheck && !hasTried && (
          <p data-online-check className="text-center text-xs text-muted">
            את המילים מזהה שירות של הדפדפן, שעשוי לשלוח את ההקלטה לאינטרנט. אפשר לכבות בהגדרות.
          </p>
        )}
      </div>
    </>
  )
}

function NowPlaying({ isOn, label }: { isOn: boolean; label: string }) {
  return (
    <div
      data-now-playing={isOn}
      className={`grid min-h-24 place-items-center content-center gap-2 rounded-2xl border-2 px-2 text-center text-sm transition-colors duration-160 ${
        isOn ? 'border-lang bg-lang-tint font-semibold' : 'border-line text-muted'
      }`}
    >
      <PlayingBars isPlaying={isOn} className="h-6" />
      <span>{isOn ? `מושמע: ${label}` : label}</span>
    </div>
  )
}

/** The sentence once more, with what came through and what did not. */
export function SpokenWords({ words }: { words: readonly SpokenWord[] }) {
  return (
    <p data-spoken-words className="text-center text-lg leading-relaxed">
      <TargetText className="font-reading">
        {words.map(({ text, isMatched }, i) => (
          <span
            key={i}
            data-matched={isMatched}
            className={
              isMatched
                ? 'text-success'
                : 'font-semibold text-warn underline decoration-2 underline-offset-4'
            }
          >
            {text}
          </span>
        ))}
      </TargetText>
    </p>
  )
}
