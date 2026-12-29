import { splitSilent } from '../../engine/orthography'
import type { WordExplanation } from '../types'
import { markedText } from './seed/silent'
import { wordForm } from './seed/wordForms'

/** A related word in which the silent letter is heard: the reason why it is still written. */
const ANCHORS: Readonly<Record<string, string>> = {
  grand: 'grande', grands: 'grande', petit: 'petite', chat: 'chatte', chaud: 'chaude',
  froid: 'froide', gentil: 'gentille', français: 'française', chinois: 'chinoise', assis: 'assise',
  prêt: 'prête', excellent: 'excellente', important: 'importante', parfait: 'parfaite',
  tout: 'toute', dit: 'dite', écrit: 'écrite', mis: 'mise', pris: 'prise', compris: 'comprise',
  client: 'cliente', croissant: 'croissante', gratuit: 'gratuite', mauvais: 'mauvaise',
  accord: 'accorder', coup: 'couper', salut: 'saluer', retard: 'retarder',
  dos: 'dossier', temps: 'temporaire', corps: 'corporel', doigt: 'digital', vingt: 'vingtaine',
  dernier: 'dernière', premier: 'première', soixante: 'soixantaine', deux: 'deuxième',
  trois: 'troisième', enfant: 'enfantin', regard: 'regarder', bras: 'brassard',
  bas: 'basse', bruit: 'bruiter',
}

/** The last letter that is heard again in the related word. */
function returning(silent: string, anchor: string) {
  return [...silent].reverse().find((letter) => anchor.slice(-6).includes(letter)) ?? silent[0]!
}

/** Small words that give their last letter to a vowel after them, and what is heard then. */
const LINKING: Readonly<Record<string, string>> = {
  les: 'ז׳', des: 'ז׳', mes: 'ז׳', tes: 'ז׳', ses: 'ז׳', nos: 'ז׳', vos: 'ז׳', nous: 'ז׳',
  vous: 'ז׳', ils: 'ז׳', elles: 'ז׳', très: 'ז׳', dans: 'ז׳', sans: 'ז׳', chez: 'ז׳', deux: 'ז׳',
  trois: 'ז׳', aux: 'ז׳', plus: 'ז׳', est: 'ט׳', quand: 'ט׳', petit: 'ט׳', grand: 'ט׳',
}

const MAX_NOTES = 2

/** Which letters of a word are not heard, and why they are there. At most two notes. */
export function silentNote(word: string): string | null {
  const lower = word.toLowerCase()
  const { text, silentIndices } = markedText(wordForm(lower)?.marked ?? lower)
  if (silentIndices.length === 0) return null
  const groups = splitSilent(text, silentIndices).filter(({ isSilent }) => isSilent)
  const notes: string[] = []
  const end = groups.at(-1)!.text
  const endsSilent = silentIndices.includes(text.length - 1)
  const anchor = ANCHORS[lower]
  if (endsSilent && /ent$/.test(end)) {
    notes.push(`הסיומת {${end}} של ״הם״ לא נשמעת, ולכן זה נשמע כמו ביחיד.`)
  } else if (endsSilent && LINKING[lower]) {
    notes.push(`ה-{${end}} שותקת. לפני תנועה היא מתעוררת, ונשמעת ${LINKING[lower]}.`)
  } else if (endsSilent && !anchor) {
    notes.push(end.length > 1 ? `האותיות {${end}} לא נשמעות.` : `ה-{${end}} לא נשמעת.`)
  }
  if (anchor) {
    const letter = returning(end, anchor)
    notes.push(
      notes.length > 0
        ? `היא נשמעת גם ב-{${anchor}}.`
        : `ה-{${letter}} שותקת כאן, וחוזרת להישמע ב-{${anchor}}.`,
    )
  }
  if (groups.some((group) => /^h./.test(group.text) || group.text === 'h') && !/^[aeu]+h$/.test(lower)) notes.push('{h} לא נשמעת אף פעם.')
  if (notes.length === 0) {
    notes.push(...groups.map((group) => `{${group.text}} באמצע המילה לא נשמעת.`))
  }
  return notes.slice(0, MAX_NOTES).join(' ')
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  return form ? { glossL1: form.glossL1, noteL1: silentNote(word) } : null
}
