import { decodeToMono, meterLevel } from './pcm'
import type { AudioRecorderService, MicrophonePermission, RecordingOptions } from './types'

/** Opus where available; Safari records AAC in MP4. */
const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm']

const CONSTRAINTS: MediaStreamConstraints = {
  // Automatic gain would lift the background during pauses and hide them from analysis.
  audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false },
}

interface ActiveRecording {
  recorder: MediaRecorder
  release(): void
  /** Settles when the recorder stops, including when the system interrupts it. */
  finished: Promise<Blob>
}

const releaseStream = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

const METER_INTERVAL_MS = 50

/** Reports the loudness of a live stream. Returns a function that stops it. */
function meterStream(stream: MediaStream, onLevel: (level01: number) => void): () => void {
  try {
    const context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 1024
    context.createMediaStreamSource(stream).connect(analyser)
    if (context.state !== 'running') void context.resume().catch(() => undefined)
    const samples = new Float32Array(analyser.fftSize)
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples)
      onLevel(meterLevel(samples))
    }, METER_INTERVAL_MS)
    return () => {
      clearInterval(timer)
      void context.close().catch(() => undefined)
    }
  } catch {
    // The meter is a courtesy; recording works without it.
    return () => undefined
  }
}

export function createWebRecorder(): AudioRecorderService {
  let active: ActiveRecording | null = null
  /** Changes whenever an attempt to start is superseded, so a late permission is dropped. */
  let generation = 0
  const urls = new Set<string>()

  const isAvailable = () =>
    typeof MediaRecorder !== 'undefined' && Boolean(globalThis.navigator?.mediaDevices)

  const abandon = () => {
    generation++
    if (active && active.recorder.state !== 'inactive') active.recorder.stop()
    active?.release()
    active = null
  }

  return {
    isAvailable,

    async requestPermission(): Promise<MicrophonePermission> {
      if (!isAvailable()) return 'unavailable'
      try {
        releaseStream(await navigator.mediaDevices.getUserMedia(CONSTRAINTS))
        return 'granted'
      } catch (error) {
        const isDenied = error instanceof DOMException && error.name === 'NotAllowedError'
        return isDenied ? 'denied' : 'unavailable'
      }
    },

    async start({ onLevel }: RecordingOptions = {}) {
      abandon()
      const attempt = generation
      const stream = await navigator.mediaDevices.getUserMedia(CONSTRAINTS)
      if (attempt !== generation) {
        releaseStream(stream)
        throw new DOMException('Recording was cancelled', 'AbortError')
      }
      try {
        const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
        const chunks: Blob[] = []
        recorder.addEventListener('dataavailable', (event) => chunks.push(event.data))
        const finished = new Promise<Blob>((resolve) => {
          recorder.addEventListener('stop', () =>
            resolve(new Blob(chunks, { type: recorder.mimeType })),
          )
        })
        recorder.start()
        const stopMeter = onLevel && meterStream(stream, onLevel)
        const release = () => {
          stopMeter?.()
          releaseStream(stream)
        }
        active = { recorder, finished, release }
      } catch (error) {
        releaseStream(stream)
        throw error
      }
    },

    async stop() {
      if (!active) throw new Error('No recording in progress')
      const { recorder, finished, release } = active
      active = null
      const attempt = generation
      if (recorder.state !== 'inactive') recorder.stop()
      const blob = await finished
      release()
      const { samples, sampleRate } = await decodeToMono(blob)
      if (attempt !== generation) throw new DOMException('Recorder was disposed', 'AbortError')
      const url = URL.createObjectURL(blob)
      urls.add(url)
      return {
        blob,
        url,
        // The container often has no duration, so it comes from the samples.
        durationMs: (samples.length / sampleRate) * 1000,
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
