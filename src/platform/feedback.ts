import type { FeedbackService } from './types'

interface Tone {
  type: OscillatorType
  fromHz: number
  toHz: number
  delaySec?: number
  durationSec: number
  /** Peak level, 0..1. Kept far below the level of lesson audio. */
  gain: number
}

/** A short pitch drop reads as a knock on wood rather than a beep. */
const TAP: Tone[] = [
  { type: 'triangle', fromHz: 920, toHz: 420, durationSec: 0.04, gain: 0.07 },
  { type: 'sine', fromHz: 210, toHz: 140, durationSec: 0.05, gain: 0.05 },
]

/** Two soft sines a fourth apart. */
const SUCCESS: Tone[] = [
  { type: 'sine', fromHz: 587, toHz: 587, durationSec: 0.24, gain: 0.05 },
  { type: 'sine', fromHz: 784, toHz: 784, delaySec: 0.07, durationSec: 0.34, gain: 0.045 },
]

const MISS: Tone[] = [
  { type: 'sine', fromHz: 208, toHz: 165, durationSec: 0.2, gain: 0.07 },
]

/** A soft rising chord, a little longer than an answer. */
const CELEBRATION: Tone[] = [
  { type: 'sine', fromHz: 523, toHz: 523, durationSec: 0.4, gain: 0.04 },
  { type: 'sine', fromHz: 659, toHz: 659, delaySec: 0.1, durationSec: 0.45, gain: 0.04 },
  { type: 'sine', fromHz: 784, toHz: 784, delaySec: 0.2, durationSec: 0.5, gain: 0.04 },
  { type: 'sine', fromHz: 1047, toHz: 1047, delaySec: 0.32, durationSec: 0.7, gain: 0.03 },
]

const HAPTIC_MS = 10
const ATTACK_SEC = 0.004
const SILENCE = 0.0001

/** Interface sounds are synthesized, so there is nothing to download or cache. */
export function createWebFeedback(): FeedbackService {
  let context: AudioContext | null = null
  let isSoundEnabled = true
  let isPaused = false

  const playTone = (audio: AudioContext, tone: Tone) => {
    const start = audio.currentTime + (tone.delaySec ?? 0)
    const end = start + tone.durationSec
    const oscillator = audio.createOscillator()
    const envelope = audio.createGain()
    oscillator.type = tone.type
    oscillator.frequency.setValueAtTime(tone.fromHz, start)
    oscillator.frequency.exponentialRampToValueAtTime(tone.toHz, end)
    envelope.gain.setValueAtTime(SILENCE, start)
    envelope.gain.exponentialRampToValueAtTime(tone.gain, start + ATTACK_SEC)
    envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
    oscillator.connect(envelope).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  const play = (tones: readonly Tone[]) => {
    if (!isSoundEnabled || isPaused || typeof AudioContext === 'undefined') return
    try {
      context ??= new AudioContext({ latencyHint: 'interactive' })
      // Suspended before the first gesture, and by iOS after a call.
      if (context.state !== 'running') void context.resume().catch(() => undefined)
      for (const tone of tones) playTone(context, tone)
    } catch {
      // A missing sound must never get in the way of an answer.
    }
  }

  const vibrate = () => {
    if (!isPaused) globalThis.navigator?.vibrate?.(HAPTIC_MS)
  }

  return {
    tap() {
      play(TAP)
      vibrate()
    },
    success() {
      play(SUCCESS)
      vibrate()
    },
    miss() {
      play(MISS)
      vibrate()
    },
    celebrate() {
      play(CELEBRATION)
      vibrate()
    },
    setSoundEnabled(isEnabled) {
      isSoundEnabled = isEnabled
    },
    setPaused(paused) {
      isPaused = paused
    },
  }
}

export const webFeedback = createWebFeedback()
