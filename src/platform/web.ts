import type {
  AIService,
  AudioPlaybackService,
  AudioRecorderService,
  SpeechToTextService,
} from './types'
import { createWebStorage } from './webDb'

export const webStorage = createWebStorage()

export function createWebAudioPlayback(): AudioPlaybackService {
  let audio: HTMLAudioElement | null = null
  let rate = 1
  let frame = 0
  let cancelPendingLoad: (() => void) | null = null
  const listeners = new Set<(currentTimeMs: number) => void>()

  const emit = () => {
    if (!audio) return
    const currentTimeMs = audio.currentTime * 1000
    listeners.forEach((listener) => listener(currentTimeMs))
  }

  // `timeupdate` fires only ~4x/sec, too coarse for phrase cues, so poll per frame
  // while playing. `timeupdate` still covers background tabs, where frames stop.
  const tick = () => {
    emit()
    frame = requestAnimationFrame(tick)
  }
  const startTicking = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(tick)
  }
  const stopTicking = () => {
    cancelAnimationFrame(frame)
    emit()
  }

  const applyRate = (element: HTMLAudioElement) => {
    element.preservesPitch = true
    // Loading a source resets playbackRate to defaultPlaybackRate, so set both.
    element.defaultPlaybackRate = rate
    element.playbackRate = rate
  }

  const getElement = () => {
    if (!audio) {
      audio = new Audio()
      audio.preload = 'auto'
      audio.addEventListener('playing', startTicking)
      audio.addEventListener('pause', stopTicking)
      audio.addEventListener('ended', stopTicking)
      audio.addEventListener('timeupdate', emit)
      audio.addEventListener('seeked', emit)
      applyRate(audio)
    }
    return audio
  }

  return {
    load(url) {
      cancelPendingLoad?.()
      const element = getElement()
      return new Promise<void>((resolve, reject) => {
        const settled = new AbortController()
        const settle = (finish: () => void) => {
          settled.abort()
          cancelPendingLoad = null
          finish()
        }
        const { signal } = settled
        // Not `canplay`: iOS may hold it back until the user starts playback.
        element.addEventListener('loadedmetadata', () => settle(resolve), { signal })
        element.addEventListener(
          'error',
          () => settle(() => reject(new Error(`Could not load audio: ${url}`))),
          { signal },
        )
        cancelPendingLoad = () =>
          settle(() => reject(new DOMException('Audio load was superseded', 'AbortError')))
        element.src = url
        element.load()
      })
    },
    async play() {
      if (!audio) throw new Error('No audio loaded')
      await audio.play()
    },
    async pause() {
      audio?.pause()
    },
    async stop() {
      if (!audio) return
      audio.pause()
      audio.currentTime = 0
    },
    async setPlaybackRate(nextRate) {
      rate = nextRate
      if (audio) applyRate(audio)
    },
    subscribeToCurrentTime(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    async dispose() {
      cancelPendingLoad?.()
      listeners.clear()
      cancelAnimationFrame(frame)
      if (!audio) return
      const element = audio
      audio = null
      element.removeEventListener('playing', startTicking)
      element.removeEventListener('pause', stopTicking)
      element.removeEventListener('ended', stopTicking)
      element.pause()
      element.removeAttribute('src')
      element.load()
    },
  }
}

export const webAudioPlayback = createWebAudioPlayback()

const unavailable = (feature: string) => async (): Promise<never> => {
  throw new Error(`${feature} is not available yet`)
}

/** Placeholder until Milestone 3. */
export const webAudioRecorder: AudioRecorderService = {
  isAvailable: () => false,
  start: unavailable('Audio recording'),
  stop: unavailable('Audio recording'),
}

/** Placeholder until guided dialogues (Milestone 4). */
export const webSpeechToText: SpeechToTextService = {
  isAvailable: () => false,
  start: unavailable('Speech-to-text'),
  stop: unavailable('Speech-to-text'),
}

/** Offline mode: no AI provider. */
export const webAiService: AIService | null = null
