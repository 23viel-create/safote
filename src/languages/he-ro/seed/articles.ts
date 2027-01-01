/** Expressions that begin with `o` and are nothing without it. */
const FIXED = 'să |aștept$'
const ARTICLE = new RegExp(`^(?:un|o) (?!${FIXED})`)

/** `un scaun` → `scaun`. */
export const withoutArticle = (text: string) => text.replace(ARTICLE, '')
