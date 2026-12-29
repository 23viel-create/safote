import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { type Plugin, runnerImport } from 'vite'

const AUDIO_DIR = 'public/audio'
const CLIP = /\.(mp3|wav)$/

/** Language pairs that have recordings, one folder each. */
export const audioPairIds = (): string[] =>
  readdirSync(AUDIO_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)

async function loadTiers(): Promise<(pairId: string) => ReadonlyMap<string, number>> {
  const load = async <T>(path: string) =>
    (await runnerImport<T>(path, { configFile: false, logLevel: 'error' })).module
  const { getSeedPack } = await load<typeof import('../src/languages/allPacks')>(
    '/src/languages/allPacks.ts',
  )
  const { audioTiers } = await load<typeof import('../src/languages/contentTiers')>(
    '/src/languages/contentTiers.ts',
  )
  return (pairId) => audioTiers(getSeedPack(pairId))
}

/**
 * Adds `audio-packs/<pairId>.json` to the build: for every clip of the pair, a hash of its
 * content, its size in bytes and its tier. With it the app saves the recordings of the active
 * language, and only those, and can tell that each of them is whole.
 */
export const audioIndex = (): Plugin => ({
  name: 'safote-audio-index',
  apply: 'build',
  async generateBundle() {
    const tiersOf = await loadTiers()
    for (const pairId of audioPairIds()) {
      const folder = join(AUDIO_DIR, pairId)
      const tiers = tiersOf(pairId)
      const clips = readdirSync(folder, { recursive: true, encoding: 'utf8' })
        .filter((name) => CLIP.test(name))
        .map((name) => name.replaceAll('\\', '/'))
        .sort()
      const index = Object.fromEntries(
        clips.map((name) => {
          const path = `/audio/${pairId}/${name}`
          const data = readFileSync(join(folder, name))
          const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
          return [path, [hash, data.length, tiers.get(path) ?? 1]]
        }),
      )
      this.emitFile({
        type: 'asset',
        fileName: `audio-packs/${pairId}.json`,
        source: JSON.stringify(index),
      })
    }
  },
})
