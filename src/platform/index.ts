import { createWebAppUpdate } from './appUpdate'
import { createBackup } from './backup'
import { webFeedback } from './feedback'
import { createGeminiService } from './geminiAi'
import { webClipDecoder } from './clipDecoder'
import { webOfflineAudio } from './offlineAudio'
import { webSpeechToText } from './speechRecognition'
import { webTheme } from './theme'
import type {
  AIService,
  AppUpdateService,
  AppVisibilityService,
  AudioPlaybackService,
  AudioRecorderService,
  BackupService,
  ClipDecoder,
  FeedbackService,
  NavigationService,
  OfflineAudioService,
  SpeechToTextService,
  StorageService,
  ThemeService,
} from './types'
import {
  saveTextFile,
  webAudioPlayback,
  webNavigation,
  webStorage,
  webVisibility,
} from './web'
import { AI_KEY_SETTING } from './webDb'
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
export const backupService: BackupService = createBackup(webStorage, saveTextFile)
export const audioPlaybackService: AudioPlaybackService = webAudioPlayback
export const audioRecorderService: AudioRecorderService = webAudioRecorder
export const speechToTextService: SpeechToTextService = webSpeechToText
export const clipDecoder: ClipDecoder = webClipDecoder
export const navigationService: NavigationService = webNavigation
export const visibilityService: AppVisibilityService = webVisibility
export const themeService: ThemeService = webTheme
/** A native build ships its recordings, so there it will have nothing to do. */
export const offlineAudioService: OfflineAudioService = webOfflineAudio
/** A native build is updated by its store, and a development server has no service worker. */
export const appUpdateService: AppUpdateService = createWebAppUpdate(
  import.meta.env.PROD && !isNativePlatform(),
)
/** On a native build this can map to the Capacitor Haptics plugin. */
export const feedbackService: FeedbackService = webFeedback

/** AI exists only once the user has entered a key; without one it is `null`. */
export const createAIService = (apiKey: string | null): AIService | null =>
  apiKey ? createGeminiService(apiKey) : null

export { buildInfo } from './buildInfo'
export { type Preferences, loadPreferences, savePreferences } from './preferences'
export { type AIFailureReason, AIServiceError, RecorderError, type RecorderErrorCode } from './errors'
export { BackupError, type BackupProblem } from './backupFormat'
export { AI_KEY_SETTING }
export { MAX_TRANSFER_CORRECTIONS } from './types'
export type * from './types'
export { isAutomatedBrowser } from './automation'
