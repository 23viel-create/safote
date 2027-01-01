/** Expressions that begin with an article and are nothing without it. */
const FIXED = "po'$|ringrazio$"
const ARTICLE = new RegExp(`^(?:il|lo|la|i|gli|le|un|uno|una) (?!${FIXED})|^l'`)

/** `il caffè` → `caffè`. */
export const withoutArticle = (text: string) => text.replace(ARTICLE, '')
