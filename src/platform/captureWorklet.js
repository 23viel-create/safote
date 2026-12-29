/* Runs on the audio thread: hands the microphone's samples to `pcmCapture.ts` in blocks. */

const BLOCK_SAMPLES = 2048

class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.block = new Float32Array(BLOCK_SAMPLES)
    this.length = 0
    this.hasBegun = false
    this.isDone = false
    this.port.onmessage = () => {
      this.send()
      this.isDone = true
      this.port.postMessage('flushed')
    }
  }

  send() {
    if (this.length === 0) return
    const samples = this.block.slice(0, this.length)
    this.length = 0
    this.port.postMessage(samples, [samples.buffer])
  }

  process([input]) {
    if (this.isDone) return false
    // The node asks for one channel, so the browser has already mixed stereo down.
    const samples = input[0]
    if (samples) {
      if (this.length + samples.length > BLOCK_SAMPLES) this.send()
      this.block.set(samples, this.length)
      this.length += samples.length
      // The first samples go out at once: they tell the app that recording has begun.
      if (!this.hasBegun) this.send()
      this.hasBegun = true
    }
    return true
  }
}

registerProcessor('pcm-capture', PcmCaptureProcessor)
