import type { SpeechListener, SpeechToTextService } from './types'

/** The part of the Web Speech API that is used here; the browsers' own types lack it. */
interface Recognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start(track?: MediaStreamTrack): void
  stop(): void
  abort(): void
}
interface RecognitionEvent extends Event {
  readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }> & { readonly isFinal: boolean }>
}

/** After the learner stops, the service gets this long to send its last words. */
const LAST_WORDS_MS = 2500

const constructorOf = () => {
  const scope = globalThis as {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}

/**
 * The recognizer of the browser. It usually works in the cloud of the browser's maker, so it is
 * tried only online. Whatever goes wrong ends in `null` without a sound: the caller then checks
 * the recording on the device.
 */
export function createWebSpeechToText(): SpeechToTextService {
  return {
    isAvailable: () => constructorOf() !== undefined && globalThis.navigator?.onLine === true,

    listen(lang, track): SpeechListener {
      const Recognition = constructorOf()
      const nothing: SpeechListener = { finish: () => Promise.resolve(null), cancel: () => undefined }
      if (!Recognition) return nothing

      let guesses: string[] = []
      let hasFailed = false
      let isOver = false
      let settle: () => void = () => undefined
      const over = new Promise<void>((resolve) => {
        settle = () => {
          isOver = true
          resolve()
        }
      })
      let recognition: Recognition
      try {
        recognition = new Recognition()
        recognition.lang = lang
        // One attempt may hold a pause, which would otherwise end it.
        recognition.continuous = true
        recognition.interimResults = true
        recognition.maxAlternatives = 3
      } catch {
        return nothing
      }
      recognition.addEventListener('result', (event) => {
        const results = Array.from((event as RecognitionEvent).results)
        const count = Math.max(0, ...results.map((result) => result.length))
        // The n-th guess for every part of the attempt, joined in order.
        guesses = Array.from({ length: count }, (_, n) =>
          results.map((result) => (result[n] ?? result[0])?.transcript ?? '').join(' ').trim(),
        ).filter(Boolean)
      })
      recognition.addEventListener('error', () => {
        hasFailed = true
        settle()
      })
      recognition.addEventListener('end', settle)
      try {
        // Newer browsers listen to the track that is being recorded; others ignore it and
        // open the microphone a second time.
        recognition.start(track)
      } catch {
        try {
          recognition.start()
        } catch {
          return nothing
        }
      }

      return {
        async finish() {
          if (!isOver) {
            try {
              recognition.stop()
            } catch {
              settle()
            }
            const timer = setTimeout(settle, LAST_WORDS_MS)
            await over
            clearTimeout(timer)
          }
          // Words that arrived before a failure are still what was said.
          return guesses.length > 0 ? guesses : hasFailed ? null : []
        },
        cancel() {
          try {
            recognition.abort()
          } catch {
            // It was over already.
          }
          settle()
        },
      }
    },
  }
}

export const webSpeechToText = createWebSpeechToText()
