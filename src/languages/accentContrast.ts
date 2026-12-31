import type { LanguageInfo } from './manifest'

type Rgb = [number, number, number]

const SELECTORS = { light: ':root', dark: ":root[data-theme='dark']" } as const
export const THEMES = ['light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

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

/**
 * How well the accent of a language stands out from every surface it is used on. For tests and
 * scripts only.
 *
 * @param css The text of `src/index.css`, which holds the colors of both themes.
 */
export function accentContrasts(
  { accentColor }: LanguageInfo,
  theme: Theme,
  css: string,
): { surface: string; ratio: number }[] {
  const start = css.indexOf(`${SELECTORS[theme]} {`)
  const block = css.slice(start, css.indexOf('\n}', start))
  const tokens = new Map(
    [...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((match) => [match[1]!, rgb(match[2]!)]),
  )
  const accent = rgb(accentColor[theme])
  const elevated = tokens.get('surface-elevated')!
  // `--lang-tint` in index.css.
  tokens.set('lang-tint', accent.map((v, i) => v * 0.12 + elevated[i]! * 0.88) as Rgb)
  return ['bg', 'surface', 'surface-elevated', 'tint', 'on-accent', 'lang-tint'].map((surface) => ({
    surface,
    ratio: contrast(accent, tokens.get(surface)!),
  }))
}
