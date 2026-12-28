import 'fake-indexeddb/auto'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { loadPreferences, savePreferences } from './preferences'
import { THEME_COLORS, THEME_MIRROR_KEY, resolveTheme } from './theme'
import { createWebStorage } from './webDb'

it('defaults to the system theme with sound on', async () => {
  const { settings } = createWebStorage('preferences-defaults')
  expect(await loadPreferences(settings)).toEqual({ theme: 'system', isSoundOn: true })
})

it('keeps each preference across a reload, independently', async () => {
  await savePreferences(createWebStorage('preferences').settings, { theme: 'dark' })
  await savePreferences(createWebStorage('preferences').settings, { isSoundOn: false })
  const { settings } = createWebStorage('preferences')
  expect(await loadPreferences(settings)).toEqual({ theme: 'dark', isSoundOn: false })
})

it('ignores stored values it does not know', async () => {
  const { settings } = createWebStorage('preferences-invalid')
  await settings.set('theme', 'sepia')
  await settings.set('isSoundOn', 'no')
  expect(await loadPreferences(settings)).toEqual({ theme: 'system', isSoundOn: true })
})

it('follows the system only when asked to', () => {
  expect(resolveTheme('system', true)).toBe('dark')
  expect(resolveTheme('system', false)).toBe('light')
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme('dark', false)).toBe('dark')
})

it('uses the same colors and key in the script that runs before the first paint', () => {
  const html = readFileSync('index.html', 'utf8')
  const css = readFileSync('src/index.css', 'utf8')
  expect(html).toContain(THEME_MIRROR_KEY)
  for (const color of Object.values(THEME_COLORS)) {
    expect(html).toContain(color)
    expect(css).toContain(`--bg: ${color}`)
  }
})
