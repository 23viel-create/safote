import { webFeedback } from './feedback'
import { createGeminiService } from './geminiAi'
import { webTheme } from './theme'
import type {
  AIService,
  AppVisibilityService,
  AudioPlaybackService,
  AudioRecorderService,
  FeedbackService,
  NavigationService,
  SpeechToTextService,
  StorageService,
  ThemeService,
} from './types'
import { webAudioPlayback, webNavigation, webSpeechToText, webStorage, webVisibility } from './web'
import { webAudioRecorder } from './webRecorder'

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
export const navigationService: NavigationService = webNavigation
export const visibilityService: AppVisibilityService = webVisibility
export const themeService: ThemeService = webTheme
/** On a native build this can map to the Capacitor Haptics plugin. */
export const feedbackService: FeedbackService = webFeedback

/** AI exists only once the user has entered a key; without one it is `null`. */
export const createAIService = (apiKey: string | null): AIService | null =>
  apiKey ? createGeminiService(apiKey) : null

export { type Preferences, loadPreferences, savePreferences } from './preferences'
export { MAX_TRANSFER_CORRECTIONS } from './types'
export type * from './types'
