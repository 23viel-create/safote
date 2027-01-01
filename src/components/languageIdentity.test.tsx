import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FLAG_IDS, languages } from '../languages'
import { THEMES, accentContrasts } from '../languages/accentContrast'
import { FLAGS, LanguageFlag } from './LanguageFlag'

const css = readFileSync('src/index.css', 'utf8')
it('draws the flags of all 21 languages, with no text that a device could show in its own way', () => {
  expect(FLAG_IDS).toHaveLength(21)
  expect(Object.keys(FLAGS).sort()).toEqual([...FLAG_IDS].sort())
  const drawings = FLAG_IDS.map((flagId) => {
    const markup = renderToStaticMarkup(<LanguageFlag flagId={flagId} />)
    expect(markup).toContain(`data-flag="${flagId}"`)
    expect(markup).toContain('viewBox="0 0 24 24"')
    expect(markup).toContain('stroke-edge')
    expect(markup, flagId).not.toMatch(/<text|\p{Regional_Indicator}|\p{Emoji_Presentation}|NaN|undefined/u)
    // At least two shapes besides the border.
    expect(markup.match(/<(rect|path|circle|polygon)/g)!.length, flagId).toBeGreaterThan(2)
    return markup.replace(/data-flag="\w+"/, '')
  })
  expect(new Set(drawings).size).toBe(21)
})

describe.each(languages.map((info) => [info.pairId, info] as const))('%s', (_, info) => {
  it('has one or two letters for its tab', () => {
    expect([...new Intl.Segmenter().segment(info.scriptGlyph)].length).toBeOneOf([1, 2])
  })

  it.each(THEMES)('has an accent that can be read in the %s theme', (theme) => {
    for (const { surface, ratio } of accentContrasts(info, theme, css)) {
      expect(ratio, surface).toBeGreaterThanOrEqual(4.5)
    }
  })
})

it('gives every language a face of its own', () => {
  const distinct = (values: unknown[]) => expect(new Set(values).size).toBe(languages.length)
  distinct(languages.map(({ flagId }) => flagId))
  distinct(languages.map(({ scriptGlyph }) => scriptGlyph))
  distinct(languages.map(({ accentColor }) => accentColor.light))
  distinct(languages.map(({ accentColor }) => accentColor.dark))
})
