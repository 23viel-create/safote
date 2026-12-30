import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { languages } from '../languages'
import { FLAGS, LanguageFlag } from './LanguageFlag'

const css = readFileSync('src/index.css', 'utf8')
/** The tokens of a theme, from the block that starts with its selector. */
const tokens = (selector: string) => {
  const start = css.indexOf(`${selector} {`)
  const block = css.slice(start, css.indexOf('\n}', start))
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]!]))
}
type Rgb = [number, number, number]
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: Rgb, b: Rgb) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

describe.each(languages.map((info) => [info.pairId, info] as const))('%s', (_, info) => {
  it('has a drawn flag, with no text that a device could show in its own way', () => {
    const markup = renderToStaticMarkup(<LanguageFlag flagId={info.flagId} />)
    expect(markup).toContain(`data-flag="${info.flagId}"`)
    expect(markup).not.toMatch(/<text|\p{Regional_Indicator}|\p{Emoji_Presentation}/u)
    expect(markup.match(/<(rect|path|circle|polygon)/g)!.length).toBeGreaterThan(1)
  })

  it('has one letter for its tab', () => {
    expect([...info.scriptGlyph]).toHaveLength(1)
  })

  it.each([
    ['light', ':root'],
    ['dark', ":root[data-theme='dark']"],
  ] as const)('has an accent that can be read in the %s theme', (theme, selector) => {
    const accent = rgb(info.accentColor[theme])
    const theirs = tokens(selector)
    const elevated = rgb(theirs['surface-elevated']!)
    // `--lang-tint` in index.css.
    const tint = accent.map((v, i) => v * 0.12 + elevated[i]! * 0.88) as Rgb
    for (const token of ['bg', 'surface', 'surface-elevated', 'tint', 'on-accent']) {
      expect(contrast(accent, rgb(theirs[token]!)), token).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(accent, tint), 'lang-tint').toBeGreaterThanOrEqual(4.5)
  })
})

it('gives every language a face of its own', () => {
  const distinct = (values: unknown[]) => expect(new Set(values).size).toBe(languages.length)
  distinct(languages.map(({ flagId }) => flagId))
  distinct(languages.map(({ scriptGlyph }) => scriptGlyph))
  distinct(languages.map(({ accentColor }) => accentColor.light))
  distinct(languages.map(({ accentColor }) => accentColor.dark))
})

it('has a flag ready for Hebrew itself', () => {
  expect(FLAGS.il).toBeDefined()
})
