import type {
  AIService,
  AudioPlaybackService,
  AudioRecorderService,
  SpeechToTextService,
  StorageService,
} from './types'
import {
  webAiService,
  webAudioPlayback,
  webAudioRecorder,
  webSpeechToText,
  webStorage,
} from './web'

/** Reads the global injected by the native shell, so `@capacitor/core` is not needed. */
export function isNativePlatform(): boolean {
  const { Capacitor } = globalThis as {
    Capacitor?: { isNativePlatform?: () => boolean }
  }
  return Capacitor?.isNativePlatform?.() === true
}

// Milestone 5: select adapters from `native.ts` here when `isNativePlatform()` is true.
// Until then the web adapters serve both runtimes (they also work in a WebView).
export const storageService: StorageService = webStorage
export const audioPlaybackService: AudioPlaybackService = webAudioPlayback
export const audioRecorderService: AudioRecorderService = webAudioRecorder
export const speechToTextService: SpeechToTextService = webSpeechToText
export const aiService: AIService | null = webAiService

export type * from './types'
