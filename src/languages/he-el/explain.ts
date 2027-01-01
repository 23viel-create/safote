import type { WordExplanation } from '../types'
import { soundOf } from './sounds'
import { wordForm } from './seed/wordForms'

const VOICELESS = '[θκξπσςτφχψ]'

/** Where the letters could mislead someone who reads them as in English or Hebrew. In this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/['’]/u, 'הגרש מראה שתנועה נבלעה.'],
  [/[άέήίόύώ].*[άέήίόύώ]/u, 'הסימן השני נוסף בגלל המילה הקטנה שאחריה.'],
  [/[ϊΐϋΰ]/u, 'שתי הנקודות מפרידות: כל תנועה נשמעת לבד.'],
  [/γγν/u, '{γγ} לפני {ν} נשמעת כאן כמו {γ} אחת.'],
  [/^μπ/u, '{μπ} היא בּ׳.'],
  [/(?<!^)μπ(?!τ)/u, '{μπ} באמצע מילה: בּ׳, ולפניה אולי מ׳ קלה.'],
  [/^ντ/u, '{ντ} היא ד׳.'],
  [/ντ/u, '{ντ} באמצע מילה: נד.'],
  [/γ(?:κ|γ(?!ν))/u, '{γκ} ו-{γγ} הן ג׳.'],
  [new RegExp(`[αε][υύ](?:${VOICELESS}|$)`, 'u'), '{υ} אחרי {α} או {ε} היא כאן פ׳, כמו ב״אַבְטָחָה״ כשאומרים אותה מהר.'],
  [new RegExp(`[αε][υύ](?!${VOICELESS}|$)`, 'u'), '{υ} אחרי {α} או {ε} היא כאן ו׳.'],
  [/τσ/u, '{τσ} היא צ.'],
  [/τζ/u, '{τζ} היא דז.'],
  [/γ(?=[ιίεέηήυύ]|αι|αί|οι|οί)/u, 'כאן {γ} היא י׳.'],
  [/χ(?=[ιίεέηήυύ]|αι|αί|οι|οί)/u, 'כאן {χ} רכה, כמעט חיוך.'],
  [/(?<!γ)γ(?![γκιίεέηήυύ]|αι|αί|οι|οί)/u, '{γ} היא כמו ר׳ גרונית עברית.'],
  [/ν(?!τ)/u, '{ν} היא נ׳, לא {v}.'],
  [/ρ/u, '{ρ} היא ר׳ בקצה הלשון, לא {p}.'],
  [/β/u, '{β} היא ו׳, לא בּ׳.'],
  [/η/u, '{η} היא אי.'],
]
const MAX_NOTES = 2

/** What the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.normalize('NFC').toLowerCase()
  const notes = NOTES.filter(([pattern]) => pattern.test(lower)).map(([, noteL1]) => noteL1)
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const soundL1 = soundOf(word)
  return {
    glossL1: form.glossL1,
    noteL1: soundNote(word),
    ...(soundL1 && { heard: { spoken: word.toLowerCase(), soundL1 } }),
  }
}
