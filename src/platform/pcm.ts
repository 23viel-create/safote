export interface MonoPcm {
  samples: Float32Array
  sampleRate: number
}

/** Plenty for speech, and a third of the memory of a typical 48 kHz recording. */
export const ANALYSIS_RATE = 16_000

export function joinBlocks(blocks: readonly Float32Array[]): Float32Array {
  const joined = new Float32Array(blocks.reduce((sum, { length }) => sum + length, 0))
  let offset = 0
  for (const block of blocks) {
    joined.set(block, offset)
    offset += block.length
  }
  return joined
}

const greatestCommonDivisor = (a: number, b: number): number =>
  b === 0 ? a : greatestCommonDivisor(b, a % b)

/** Zero crossings of the filter on each side. More is sharper and slower. */
const FILTER_LOBES = 8

/**
 * Lowers the sample rate with a windowed-sinc filter, which removes what the new rate cannot
 * hold instead of folding it back as noise. Never raises the rate: a headset that records at
 * 8 kHz has nothing to gain.
 */
export function resample(pcm: MonoPcm, targetRate: number): MonoPcm {
  const { samples, sampleRate } = pcm
  if (sampleRate <= targetRate) return pcm
  const divisor = greatestCommonDivisor(sampleRate, targetRate)
  /** Output sample `i` sits at `i * step / phases` in the input, so few filters are needed. */
  const step = sampleRate / divisor
  const phases = targetRate / divisor
  const cutoff = targetRate / sampleRate
  const reach = Math.ceil(FILTER_LOBES / cutoff)
  const filters = Array.from({ length: phases }, (_, phase) => {
    const taps = Float32Array.from({ length: 2 * reach }, (_, tap) => {
      const distance = tap - reach + 1 - phase / phases
      const x = Math.PI * distance * cutoff
      const window = 0.5 + 0.5 * Math.cos((Math.PI * distance) / (reach + 1))
      return (x === 0 ? 1 : Math.sin(x) / x) * window
    })
    const sum = taps.reduce((total, tap) => total + tap, 0)
    return taps.map((tap) => tap / sum)
  })

  const output = new Float32Array(Math.floor((samples.length * phases) / step))
  for (let i = 0; i < output.length; i++) {
    const position = i * step
    const first = Math.floor(position / phases) - reach + 1
    const filter = filters[position % phases]!
    let value = 0
    for (let tap = 0; tap < filter.length; tap++) {
      value += filter[tap]! * (samples[first + tap] ?? 0)
    }
    output[i] = value
  }
  return { samples: output, sampleRate: targetRate }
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
