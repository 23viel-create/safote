import workletUrl from './captureWorklet.js?url&no-inline'
import { RecorderError, logFailure } from './errors'
import { type MonoPcm, joinBlocks, meterLevel } from './pcm'

const METER_INTERVAL_MS = 50
/** Bluetooth headsets may take a second or two to switch their microphone on. */
const FIRST_BLOCK_TIMEOUT_MS = 4000
const FLUSH_TIMEOUT_MS = 500
const SCRIPT_BLOCK_SAMPLES = 2048

export interface PcmCapture {
  /** Collects what is still on its way, and returns everything at the device's own rate. */
  finish(): Promise<MonoPcm>
  /** Closes the audio engine. The caller owns the stream. */
  close(): void
}

/** A node that delivers samples through `onBlock`. */
interface Tap {
  node: AudioNode
  /** Settles when every sample received so far has been delivered. */
  flush(): Promise<void>
}

const MONO = { channelCount: 1, channelCountMode: 'explicit', channelInterpretation: 'speakers' } as const

async function createWorkletTap(context: AudioContext, onBlock: (block: Float32Array) => void): Promise<Tap> {
  await context.audioWorklet.addModule(workletUrl)
  const node = new AudioWorkletNode(context, 'pcm-capture', { numberOfInputs: 1, ...MONO })
  let onFlushed: () => void = () => undefined
  node.port.onmessage = ({ data }: MessageEvent<Float32Array | 'flushed'>) =>
    data === 'flushed' ? onFlushed() : onBlock(data)
  return {
    node,
    flush: () =>
      new Promise((resolve) => {
        onFlushed = resolve
        node.port.postMessage('flush')
      }),
  }
}

/** For browsers where the audio thread is missing or cannot load its module. */
function createScriptTap(context: AudioContext, onBlock: (block: Float32Array) => void): Tap {
  const node = context.createScriptProcessor(SCRIPT_BLOCK_SAMPLES, 1, 1)
  let onNextBlock: () => void = () => undefined
  node.onaudioprocess = ({ inputBuffer }) => {
    // The browser reuses the buffer, so its content has to be copied.
    onBlock(inputBuffer.getChannelData(0).slice())
    onNextBlock()
  }
  return {
    node,
    // The last sounds arrive with the block that is being filled now.
    flush: () => new Promise((resolve) => (onNextBlock = resolve)),
  }
}

const within = (ms: number, promise: Promise<void>): Promise<boolean> =>
  new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), ms)
    void promise.then(() => {
      clearTimeout(timer)
      resolve(true)
    })
  })

/**
 * Reads the samples of a live stream straight from the audio engine, so there is no recorded
 * file that would have to be decoded again. Resolves when the first samples have arrived.
 */
export async function openPcmCapture(
  stream: MediaStream,
  onLevel?: (level01: number) => void,
): Promise<PcmCapture> {
  let context: AudioContext
  let source: MediaStreamAudioSourceNode
  try {
    context = new AudioContext()
  } catch (error) {
    logFailure('recorder', 'audio_context', error)
    throw new RecorderError('audio_engine_failed', error)
  }
  let meter: ReturnType<typeof setInterval> | undefined
  const close = () => {
    clearInterval(meter)
    context.onstatechange = null
    void context.close().catch(() => undefined)
  }

  let blocks: Float32Array[] = []
  const connect = async (createTap: typeof createWorkletTap | typeof createScriptTap): Promise<Tap | null> => {
    blocks = []
    let onFirstBlock: () => void = () => undefined
    const firstBlock = new Promise<void>((resolve) => (onFirstBlock = resolve))
    const received = blocks
    const tap = await createTap(context, (block) => {
      received.push(block)
      onFirstBlock()
    })
    source.connect(tap.node)
    // Its output is silent, but some browsers run only nodes that lead somewhere.
    tap.node.connect(context.destination)
    if (await within(FIRST_BLOCK_TIMEOUT_MS, firstBlock)) return tap
    source.disconnect(tap.node)
    tap.node.disconnect()
    return null
  }

  try {
    source = context.createMediaStreamSource(stream)
    // A phone call or a change of headset can pause the engine midway.
    const resume = () => {
      if (context.state !== 'running' && context.state !== 'closed') {
        void context.resume().catch(() => undefined)
      }
    }
    context.onstatechange = resume
    resume()

    const tap =
      (await connect(createWorkletTap).catch((error: unknown) => {
        logFailure('recorder', 'audio_worklet', error)
        return null
      })) ?? (await connect(createScriptTap))
    if (!tap) {
      const error = new RecorderError('no_audio_data')
      logFailure('recorder', `first_block (engine ${context.state}, ${context.sampleRate} Hz)`, error)
      throw error
    }

    if (onLevel) {
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      source.connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      meter = setInterval(() => {
        analyser.getFloatTimeDomainData(samples)
        onLevel(meterLevel(samples))
      }, METER_INTERVAL_MS)
    }

    return {
      async finish() {
        await within(FLUSH_TIMEOUT_MS, tap.flush())
        return { samples: joinBlocks(blocks), sampleRate: context.sampleRate }
      },
      close,
    }
  } catch (error) {
    close()
    if (error instanceof RecorderError) throw error
    logFailure('recorder', 'audio_graph', error)
    throw new RecorderError('audio_engine_failed', error)
  }
}
