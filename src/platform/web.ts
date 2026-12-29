import type {
  AppVisibilityService,
  AudioPlaybackService, NavigationService, SpeechToTextService } from './types'
import { createWebStorage } from './webDb'

export const webStorage = createWebStorage()

export function createWebAudioPlayback(): AudioPlaybackService {
  let audio: HTMLAudioElement | null = null
  let rate = 1
  let frame = 0
  let cancelPendingLoad: (() => void) | null = null
  let objectUrl: string | null = null
  let segmentEndMs: number | null = null
  const listeners = new Set<(currentTimeMs: number) => void>()
  const endListeners = new Set<() => void>()

  const emit = () => {
    if (!audio) return
    const currentTimeMs = audio.currentTime * 1000
    listeners.forEach((listener) => listener(currentTimeMs))
    if (segmentEndMs === null || currentTimeMs < segmentEndMs) return
    segmentEndMs = null
    audio.pause()
    endListeners.forEach((listener) => listener())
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

  const handleEnded = () => {
    segmentEndMs = null
    stopTicking()
    endListeners.forEach((listener) => listener())
  }

  const releaseObjectUrl = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = null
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
      audio.addEventListener('ended', handleEnded)
      audio.addEventListener('timeupdate', emit)
      audio.addEventListener('seeked', emit)
      applyRate(audio)
    }
    return audio
  }

  return {
    load(url) {
      cancelPendingLoad?.()
      segmentEndMs = null
      const element = getElement()
      element.pause()
      return new Promise<void>((resolve, reject) => {
        const settled = new AbortController()
        const { signal } = settled
        const settle = (finish: () => void) => {
          settled.abort()
          cancelPendingLoad = null
          finish()
        }
        const fail = () => settle(() => reject(new Error(`Could not load audio: ${url}`)))
        cancelPendingLoad = () =>
          settle(() => reject(new DOMException('Audio load was superseded', 'AbortError')))

        // Fetching the whole file, rather than streaming it, lets the service worker serve
        // it offline: iOS requests media in byte ranges, which a precache cannot answer.
        fetch(url, { signal })
          .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return response.blob()
          })
          .then((blob) => {
            if (signal.aborted) return
            releaseObjectUrl()
            objectUrl = URL.createObjectURL(blob)
            // Not `canplay`: iOS may hold it back until the user starts playback.
            element.addEventListener('loadedmetadata', () => settle(resolve), { signal })
            element.addEventListener('error', fail, { signal })
            element.src = objectUrl
            element.load()
          })
          .catch(() => {
            if (!signal.aborted) fail()
          })
      })
    },
    async play() {
      if (!audio) throw new Error('No audio loaded')
      await audio.play()
    },
    async playSegment(startMs, endMs) {
      if (!audio) throw new Error('No audio loaded')
      // Pausing first means no frame of the old position can end the new segment.
      audio.pause()
      audio.currentTime = startMs / 1000
      segmentEndMs = endMs
      await audio.play()
    },
    async pause() {
      audio?.pause()
    },
    async stop() {
      segmentEndMs = null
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
    subscribeToEnd(listener) {
      endListeners.add(listener)
      return () => {
        endListeners.delete(listener)
      }
    },
    async dispose() {
      cancelPendingLoad?.()
      listeners.clear()
      endListeners.clear()
      cancelAnimationFrame(frame)
      if (!audio) return
      const element = audio
      audio = null
      element.removeEventListener('playing', startTicking)
      element.removeEventListener('pause', stopTicking)
      element.removeEventListener('ended', handleEnded)
      element.pause()
      element.removeAttribute('src')
      element.load()
      releaseObjectUrl()
    },
  }
}

export const webAudioPlayback = createWebAudioPlayback()

const unavailable = (feature: string) => async (): Promise<never> => {
  throw new Error(`${feature} is not available yet`)
}

/** Placeholder until guided dialogues (Milestone 4). */
export const webSpeechToText: SpeechToTextService = {
  isAvailable: () => false,
  start: unavailable('Speech-to-text'),
  stop: unavailable('Speech-to-text'),
}

/** The depth lets a reload return to the first screen from any level. */
interface HistoryEntry {
  depth: number
  state: unknown
}

const currentEntry = () => window.history.state as HistoryEntry | null

export const webNavigation: NavigationService = {
  restart: () => {
    const depth = currentEntry()?.depth ?? 0
    if (depth > 0) window.history.go(-depth)
  },
  current: () => currentEntry()?.state ?? null,
  push: (state) => {
    const entry: HistoryEntry = { depth: (currentEntry()?.depth ?? 0) + 1, state }
    window.history.pushState(entry, '')
  },
  replace: (state) => {
    const entry: HistoryEntry = { depth: currentEntry()?.depth ?? 0, state }
    window.history.replaceState(entry, '')
  },
  back: () => window.history.back(),
  reload: () => window.location.reload(),
  subscribe(listener) {
    window.addEventListener('popstate', listener)
    return () => window.removeEventListener('popstate', listener)
  },
}

export const webVisibility: AppVisibilityService = {
  subscribeToHidden(listener) {
    const check = () => {
      if (document.visibilityState === 'hidden') listener()
    }
    document.addEventListener('visibilitychange', check)
    // Older versions of Safari may leave a page without a visibility change.
    window.addEventListener('pagehide', listener)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pagehide', listener)
    }
  },
}

/** Hands a file to the user through the browser's own download. */
export function saveTextFile(name: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers read the file only after the click was handled.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
