import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const AUDIO_DIR = 'public/audio'
const CLIP = /\.(mp3|wav)$/

/** Language pairs that have recordings, one folder each. */
export const audioPairIds = (): string[] =>
  readdirSync(AUDIO_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)

/**
 * Adds `audio-index/<pairId>.json` to the build: every clip of the pair with a hash of its
 * content. With it the app saves the recordings of the active language, and only those.
 */
export const audioIndex = (): Plugin => ({
  name: 'safote-audio-index',
  apply: 'build',
  generateBundle() {
    for (const pairId of audioPairIds()) {
      const folder = join(AUDIO_DIR, pairId)
      const clips = readdirSync(folder, { recursive: true, encoding: 'utf8' })
        .filter((name) => CLIP.test(name))
        .map((name) => name.replaceAll('\\', '/'))
        .sort()
      const index = Object.fromEntries(
        clips.map((name) => [
          `/audio/${pairId}/${name}`,
          createHash('sha256').update(readFileSync(join(folder, name))).digest('hex').slice(0, 12),
        ]),
      )
      this.emitFile({
        type: 'asset',
        fileName: `audio-index/${pairId}.json`,
        source: JSON.stringify(index),
      })
    }
  },
})
