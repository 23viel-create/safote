import { logFailure } from './errors'
import { ANALYSIS_RATE } from './pcm'
import type { ClipDecoder, DecodedClip } from './types'

/**
 * Reads the samples of a clip that ships with the app, to compare a recording with it. Only for
 * these: recordings are captured as samples and are never decoded.
 */
export function createClipDecoder(): ClipDecoder {
  /** The last file, since the sentences of one story lie in one file. */
  let last: { url: string; samples: Promise<Float32Array> } | null = null

  const decode = async (url: string): Promise<Float32Array> => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    // Decoding converts to the rate of the context, and this kind makes no sound.
    const context = new OfflineAudioContext(1, 1, ANALYSIS_RATE)
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    return buffer.getChannelData(0)
  }

  return {
    async decode(url, range): Promise<DecodedClip | null> {
      try {
        if (last?.url !== url) last = { url, samples: decode(url) }
        const samples = await last.samples
        const at = (ms: number) => Math.round((ms / 1000) * ANALYSIS_RATE)
        return {
          samples: range ? samples.subarray(at(range.startMs), at(range.endMs)) : samples,
          sampleRate: ANALYSIS_RATE,
        }
      } catch (error) {
        last = null
        logFailure('recorder', 'model clip', error)
        return null
      }
    },
  }
}

export const webClipDecoder = createClipDecoder()
