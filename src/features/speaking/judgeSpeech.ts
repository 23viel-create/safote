import {
  type Sound,
  type SpokenWord,
  activeSpeechSec,
  matchBestTranscript,
  matchRhythm,
  spokenTokens,
} from '../../engine/speechMatch'
import { clipDecoder } from '../../platform'
import type { Clip } from '../shared/useClipPlayer'

/** What should be said: its words, and the recording of the speaker. */
export interface SpeakingTarget {
  text: string
  clip: Clip
}

export type SpeechVerdict =
  /** Silence, a tap or a hum. */
  | { kind: 'silent' }
  /** The recognizer of the browser wrote down words. */
  | { kind: 'words'; similarity: number; isAccepted: boolean; words: readonly SpokenWord[] }
  /** On the device: length and beat only. */
  | { kind: 'rhythm'; similarity: number; isAccepted: boolean }
  /** Speech, but the speaker's clip could not be read, so nothing was compared. */
  | { kind: 'heard'; similarity: 0; isAccepted: true }

export const hasSpeech = (sound: Sound) => activeSpeechSec(sound) !== null

/**
 * Compares what was said with the target: by its words if a recognizer understood any, and
 * otherwise by its rhythm.
 *
 * @param hasPrompt The microphone may also have heard a recording just before the answer, so
 *   the last words are compared on their own as well.
 */
export async function judgeSpeech(
  sound: Sound,
  transcripts: Promise<readonly string[] | null>,
  { text, clip }: SpeakingTarget,
  hasPrompt = false,
): Promise<SpeechVerdict> {
  if (!hasSpeech(sound)) return { kind: 'silent' }
  const guesses = (await transcripts) ?? []
  const count = spokenTokens(text).length
  const match = matchBestTranscript(
    text,
    hasPrompt
      ? guesses.flatMap((guess) => [guess, spokenTokens(guess).slice(-count).join(' ')])
      : guesses,
  )
  if (match) return { kind: 'words', ...match }

  const model = await (typeof clip === 'string'
    ? clipDecoder.decode(clip)
    : clipDecoder.decode(clip.url, clip))
  if (!model) return { kind: 'heard', similarity: 0, isAccepted: true }
  const { similarity, isAccepted } = matchRhythm(sound, model)
  return { kind: 'rhythm', similarity, isAccepted }
}
