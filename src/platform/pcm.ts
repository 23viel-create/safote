export interface MonoPcm {
  samples: Float32Array
  sampleRate: number
}

/** Plenty for speech, and a third of the memory of a typical 48 kHz recording. */
const ANALYSIS_RATE = 16_000
/** Older Safari versions reject low rates. */
const FALLBACK_RATE = 44_100

function createDecoder(): OfflineAudioContext {
  try {
    return new OfflineAudioContext(1, 1, ANALYSIS_RATE)
  } catch {
    return new OfflineAudioContext(1, 1, FALLBACK_RATE)
  }
}

export async function decodeToMono(blob: Blob): Promise<MonoPcm> {
  // An offline context decodes without a user gesture and never opens an audio device.
  const buffer = await createDecoder().decodeAudioData(await blob.arrayBuffer())
  const samples = new Float32Array(buffer.length)
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < samples.length; i++) samples[i]! += data[i]! / buffer.numberOfChannels
  }
  return { samples, sampleRate: buffer.sampleRate }
}

/** 16-bit mono WAV file. */
export function encodeWav({ samples, sampleRate }: MonoPcm): Uint8Array<ArrayBuffer> {
  const HEADER_BYTES = 44
  const dataBytes = samples.length * 2
  const bytes = new Uint8Array(HEADER_BYTES + dataBytes)
  const view = new DataView(bytes.buffer)
  const ascii = (offset: number, text: string) =>
    [...text].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)))
  ascii(0, 'RIFF')
  view.setUint32(4, HEADER_BYTES - 8 + dataBytes, true)
  ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true) // size of the format chunk
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true) // bytes per second
  view.setUint16(32, 2, true) // bytes per frame
  view.setUint16(34, 16, true) // bits per sample
  ascii(36, 'data')
  view.setUint32(40, dataBytes, true)
  samples.forEach((sample, i) =>
    view.setInt16(HEADER_BYTES + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true),
  )
  return bytes
}

/** Quietest and loudest levels worth telling apart on a meter, in decibels. */
const METER_MIN_DB = -55
const METER_MAX_DB = -12

/** Loudness of a block of samples as 0..1, spaced the way it is heard. */
export function meterLevel(samples: ArrayLike<number>): number {
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i]! ** 2
  const decibels = 10 * Math.log10(sum / samples.length)
  if (!(decibels > METER_MIN_DB)) return 0
  return Math.min(1, (decibels - METER_MIN_DB) / (METER_MAX_DB - METER_MIN_DB))
}
