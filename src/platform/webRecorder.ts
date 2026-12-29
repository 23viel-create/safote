import { RecorderError, classifyMicrophoneError, logFailure } from './errors'
import { ANALYSIS_RATE, encodeWav, resample } from './pcm'
import { type PcmCapture, openPcmCapture } from './pcmCapture'
import type { AudioRecorderService, RecordingOptions } from './types'

const CONSTRAINTS: MediaStreamConstraints = {
  // Automatic gain would lift the background during pauses and hide them from analysis.
  audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false },
}

interface ActiveRecording {
  capture: PcmCapture
  release(): void
}

const releaseStream = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

async function openMicrophone(): Promise<MediaStream> {
  // Browsers leave `mediaDevices` out on insecure pages.
  const devices = globalThis.navigator?.mediaDevices as MediaDevices | undefined
  if (!devices) throw new RecorderError('no_microphone')
  try {
    return await devices.getUserMedia(CONSTRAINTS)
  } catch (error) {
    logFailure('recorder', 'microphone', error)
    throw new RecorderError(classifyMicrophoneError(error), error)
  }
}

export function createWebRecorder(): AudioRecorderService {
  let active: ActiveRecording | null = null
  /** Changes whenever an attempt is superseded, so that its late results are dropped. */
  let generation = 0
  const urls = new Set<string>()

  const abandon = () => {
    generation++
    active?.release()
    active = null
  }

  return {
    async start({ onLevel }: RecordingOptions = {}) {
      abandon()
      const attempt = generation
      const stream = await openMicrophone()
      let capture: PcmCapture | null = null
      const release = () => {
        capture?.close()
        releaseStream(stream)
      }
      try {
        if (attempt === generation) capture = await openPcmCapture(stream, onLevel)
        if (attempt !== generation || !capture) throw new RecorderError('cancelled')
        active = { capture, release }
      } catch (error) {
        release()
        throw error
      }
    },

    async stop() {
      if (!active) throw new RecorderError('not_recording')
      const { capture, release } = active
      active = null
      const attempt = generation
      // The microphone and the engine close only after the last samples have arrived.
      const recorded = await capture.finish().finally(release)
      if (attempt !== generation) throw new RecorderError('cancelled')
      if (recorded.samples.length === 0) {
        const error = new RecorderError('empty_recording')
        logFailure('recorder', 'stop', error)
        throw error
      }
      const blob = new Blob([encodeWav(recorded)], { type: 'audio/wav' })
      const url = URL.createObjectURL(blob)
      urls.add(url)
      // Analysis always sees the same rate, so results do not depend on the device.
      const { samples, sampleRate } = resample(recorded, ANALYSIS_RATE)
      return {
        blob,
        url,
        durationMs: (recorded.samples.length / recorded.sampleRate) * 1000,
        pcmSamples: samples,
        sampleRate,
      }
    },

    async dispose() {
      abandon()
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    },
  }
}

export const webAudioRecorder = createWebRecorder()
