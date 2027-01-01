/** Expressions that begin with an article and are nothing without it. */
const FIXED = 'Nächste, bitte$'
const ARTICLE = new RegExp(`^(?:der|die|das) (?!${FIXED})`)

/** `der Kaffee` → `Kaffee`. */
export const withoutArticle = (text: string) => text.replace(ARTICLE, '')
