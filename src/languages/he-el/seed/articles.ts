/** Expressions that only look as if they began with an article. */
const ARTICLE = /^(?:ο|η|το|οι|τα) (?!'χω$)/u

/** `ο καφές` → `καφές`. */
export const withoutArticle = (text: string) => text.replace(ARTICLE, '')
