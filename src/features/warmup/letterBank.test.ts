import { expect, it } from 'vitest'
import { getLanguagePack } from '../../languages/allPacks'
import { buildLetterBank } from './letterBank'

const { scriptSystem } = getLanguagePack('he-ar')
const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

it('offers every missing letter once, among letters it is mixed up with', () => {
  const bank = buildLetterBank(['ب', 'ب', 'أ'], scriptSystem, seeded())
  expect(bank).toHaveLength(8)
  expect(new Set(bank).size).toBe(8)
  expect(bank).toEqual(expect.arrayContaining(['ب', 'أ']))
  expect(bank.some((letter) => ['ت', 'ث', 'ن', 'ي'].includes(letter))).toBe(true)
})

it('does not give the answer away by its place', () => {
  const first = Array.from({ length: 20 }, (_, i) =>
    buildLetterBank(['ب'], scriptSystem, seeded(i + 1)).indexOf('ب'),
  )
  expect(new Set(first).size).toBeGreaterThan(3)
})
