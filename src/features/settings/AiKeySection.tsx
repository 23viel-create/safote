import { type FormEvent, useRef, useState } from 'react'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { AIServiceError, createAIService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { FailureCode } from '../shared/FailureCode'
import { AI_FAILURE_TEXT } from '../shared/aiFailureText'

type Check = 'idle' | 'checking' | 'ok' | AIServiceError

/** The learner's own key: enter, check, delete. */
export function AiKeySection() {
  const { ai, setAiKey } = useLearner()
  const [draft, setDraft] = useState('')
  const [check, setCheck] = useState<Check>('idle')
  /** Changes with the key, so that a late answer about another key is dropped. */
  const checkIdRef = useRef(0)

  const reset = () => {
    checkIdRef.current++
    setCheck('idle')
  }
  const save = (event: FormEvent) => {
    event.preventDefault()
    setAiKey(draft.trim())
    setDraft('')
    // A result, or a check under way, is about this same key and stays.
  }
  const runCheck = async () => {
    const service = ai ?? createAIService(draft.trim())
    if (!service) return
    const id = ++checkIdRef.current
    setCheck('checking')
    const result = await service.checkConnection().then(
      () => 'ok' as const,
      (error: unknown) =>
        error instanceof AIServiceError ? error : new AIServiceError('network', '', error),
    )
    if (id === checkIdRef.current) setCheck(result)
  }

  const checkButton = (
    <SecondaryButton
      className="flex-1"
      disabled={check === 'checking' || (!ai && draft.trim() === '')}
      onClick={() => void runCheck()}
    >
      בדוק חיבור ומפתח
    </SecondaryButton>
  )

  return (
    <div className="mt-4 flex flex-col gap-3">
      {ai ? (
        <>
          <p>מפתח שמור במכשיר</p>
          <div className="flex gap-3">
            {checkButton}
            <SecondaryButton
              className="flex-1"
              onClick={() => {
                reset()
                setAiKey(null)
              }}
            >
              למחוק את המפתח
            </SecondaryButton>
          </div>
        </>
      ) : (
        <form onSubmit={save} className="flex flex-col gap-3">
          <label className="text-sm">
            מפתח אישי
            <input
              type="password"
              dir="ltr"
              value={draft}
              onChange={(event) => {
                reset()
                setDraft(event.target.value)
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="mt-1 w-full rounded-xl border-2 border-edge bg-elevated px-4 py-3 focus:border-accent focus:outline-none"
            />
          </label>
          <div className="flex gap-3">
            {checkButton}
            <PrimaryButton className="flex-1" type="submit" disabled={draft.trim() === ''}>
              לשמור במכשיר
            </PrimaryButton>
          </div>
        </form>
      )}
      {/* Room for the longest answer, so nothing moves when it arrives. */}
      <div role="status" data-ai-check className="min-h-16 text-sm">
        {check === 'checking' && <p className="text-muted">בודקים…</p>}
        {check === 'ok' && <p className="font-semibold text-success">החיבור תקין</p>}
        {check instanceof AIServiceError && (
          <>
            <p className="text-warn">{AI_FAILURE_TEXT[check.reason]}</p>
            <FailureCode code={check.code} />
          </>
        )}
      </div>
    </div>
  )
}
