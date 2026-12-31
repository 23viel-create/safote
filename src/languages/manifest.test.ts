import { readFileSync, readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getLanguagePack, getSeedPack } from './allPacks'
import { tierOfStage } from './contentTiers'
import { hasLanguagePack, languageInfo, languages, loadPack } from './index'

const files = (folder: string) =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((name) => `${folder}/${name}`)

describe.each(languages.map((info) => [info.pairId, info] as const))('%s', (pairId, info) => {
  it('is described as it is', () => {
    const { displayNameL1, targetDir, scriptSystem } = getLanguagePack(pairId)
    const seed = getSeedPack(pairId)
    const tiers = [
      ...seed.createUnits(new Date(0)).map(({ tier = 1 }) => tier),
      ...seed.patterns.map(({ tier = 1 }) => tier),
      ...seed.passages.map(({ fromStage = 1 }) => tierOfStage(fromStage)),
    ]
    const audioBytes = files(`public/audio/${pairId}`)
      .filter((path) => /\.(mp3|wav)$/.test(path))
      .reduce((sum, path) => sum + statSync(path).size, 0)
    expect(info.scriptTabLabel).toBe(scriptSystem.copyL1?.tabL1)
    expect(info).toMatchObject({
      pairId,
      displayNameL1,
      targetDir,
      tierCounts: [1, 2, 3].map((tier) => tiers.filter((other) => other === tier).length),
      audioBytes,
    })
  })

  it('is loaded once, with rules and content of the same language', async () => {
    const [first, second] = await Promise.all([loadPack(pairId), loadPack(pairId)])
    expect(second).toBe(first)
    expect(first.pack.pairId).toBe(pairId)
    expect(first.seed.createUnits(new Date(0)).every((unit) => unit.pairId === pairId)).toBe(true)
  })
})

it('knows which languages there are', async () => {
  expect(hasLanguagePack('xx-yy')).toBe(false)
  expect(languageInfo('xx-yy')).toBeUndefined()
  await expect(loadPack('xx-yy')).rejects.toThrow('xx-yy')
})

it('keeps every pack out of what is loaded on start', () => {
  const app = files('src').filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))
  const direct = app
    .filter((path) => !/^src\/languages\/(he-|allPacks)/.test(path))
    .filter((path) => {
      const source = readFileSync(path, 'utf8')
      return /from '[^']*(allPacks|\/he-[a-z]{2})/.test(source)
    })
  expect(direct).toEqual([])
  // Only the short descriptions are found eagerly, and they bring nothing along.
  const eager = app.filter((path) => /import\.meta\.glob[\s\S]*eager: true/.test(readFileSync(path, 'utf8')))
  expect(eager).toEqual(['src/languages/manifest.ts'])
  for (const { pairId } of languages) {
    const imports = readFileSync(`src/languages/${pairId}/meta.ts`, 'utf8').match(/^import.*$/gm)
    expect(imports, pairId).toEqual(["import type { LanguageInfo } from '../manifest'"])
  }
})
