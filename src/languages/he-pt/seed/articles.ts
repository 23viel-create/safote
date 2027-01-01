/** Expressions that begin with an article and are nothing without it: `a gente` is "we". */
const FIXED = 'gente$|pé$|sério$'
const ARTICLE = new RegExp(`^(?:o|a|os|as|um|uma) (?!${FIXED})`)

/** `o café` → `café`. */
export const withoutArticle = (text: string) => text.replace(ARTICLE, '')
