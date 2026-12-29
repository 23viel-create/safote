/** Where a recording failed. Shown as is in Advanced Mode. */
export type RecorderErrorCode =
  | 'permission_denied'
  | 'no_microphone'
  /** The microphone exists but could not be opened, e.g. another program holds it. */
  | 'microphone_failed'
  /** The browser could not process live audio at all. */
  | 'audio_engine_failed'
  /** Everything opened, but no sound data ever arrived. */
  | 'no_audio_data'
  | 'empty_recording'
  | 'not_recording'
  /** Superseded or closed by the app itself. */
  | 'cancelled'

export class RecorderError extends Error {
  readonly code: RecorderErrorCode

  constructor(code: RecorderErrorCode, cause?: unknown) {
    super(code, { cause })
    this.name = 'RecorderError'
    this.code = code
  }
}

/** Why the browser refused to open the microphone. */
export function classifyMicrophoneError(error: unknown): RecorderErrorCode {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'permission_denied'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'no_microphone'
  return 'microphone_failed'
}

export type AIFailureReason =
  | 'invalid_key'
  /** The key is real, but may not be used here: restricted, leaked, or no billing. */
  | 'blocked'
  | 'region'
  | 'quota'
  | 'model_unavailable'
  | 'overloaded'
  | 'timeout'
  | 'network'
  | 'bad_request'
  | 'bad_response'

export class AIServiceError extends Error {
  readonly reason: AIFailureReason
  /** Short technical form, such as `quota (HTTP 429, quota_exceeded)`. */
  readonly code: string

  constructor(reason: AIFailureReason, detail = '', cause?: unknown) {
    const code = detail ? `${reason} (${detail})` : reason
    super(code, { cause })
    this.name = 'AIServiceError'
    this.reason = reason
    this.code = code
  }
}

/** Never pass anything that may contain a key or a recording. */
export function logFailure(area: string, stage: string, error: unknown): void {
  const { name, message } = error instanceof Error ? error : new Error(String(error))
  console.warn(`[safote] ${area} failed at ${stage}: ${name}: ${message}`)
}
