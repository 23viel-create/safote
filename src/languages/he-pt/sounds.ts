/**
 * How Portuguese sounds, in pointed Hebrew letters, in Brazil and in Portugal. The spelling gives
 * nearly everything away; what it does not is listed here: the four sounds of `x`, a `u` that is
 * heard after `q` and `g`, and whether a stressed `e` or `o` is open.
 *
 * `~` follows a vowel that goes through the nose. `(אְ)` stands where Portugal leaves a vowel out.
 */
import { stressedSyllable, syllablesOf } from './syllables'

export type Dialect = 'pt_br' | 'pt_pt'

/** Joins words that are said in one breath: `os‿amigos`. */
export const LINK = '‿'

const X_AS_S = /^(?:próxim|máxim|trou[x]|auxíli|sintax)/
const X_AS_KS = /^(?:táxi|fix[oa]|complex|sex[ou]|tóxic|reflex|box|anex|oxig|tax[ií]|crucifix|maxi)/
const HEARD_U = /^(?:cinqu|frequ|tranqu|sequ[eê]n|consequ[eê]n|aguent|lingu[ií]|pingu)/
/** Words said otherwise than they are spelled. */
const IRREGULAR: Readonly<Record<string, string>> = {
  tchau: 'tiau', whatsapp: 'uatizápi', futebol: 'futibol', menino: 'minino', menina: 'minina', wi: 'uai', fi: 'fai', shopping: 'chópin',
}

/** Stressed `e` and `o` without a mark, where the difference is worth a remark. */
const OPEN = new Set(
  `agora bola borracha cedo_ certo certa copo_ dela dele_ dez embora escola ela esta essa festa fora
  gosta hora leve mora neva nova novas novos nove cobra melhor maior menor moda mostra nosso nossa
  olha olho_ perto pode porta posso quer resposta sede-aberta sete sol velho velha vezes_ vende volta
  zero sobe foge hotel papel anel céu quero farmácia_ série aberto aberta conversa interessa
  inverno_ terra guerra serra pressa promessa colega moça_ ótimo próximo relógio história ovos corpos
  mulher nessa jogos porque_ remédio bilhete_ loja cópia modo roda nota`.split(/\s+/).filter((word) => !word.endsWith('_')),
)
const CLOSED = new Set(
  `cedo copo dele ele este esse mesmo mesa cabelo dinheiro_ moço moça novo ovo corpo jogo olho polvo
  sobrenome_ sede-fechada pôde pescoço almoço gosto_ medo inteiro_ seco cerveja_ inverno sabonete_
  molho doze treze gostoso beleza nesse gorjeta todo toda força bolo rosto troco porto ontem_ socorro acordo vezes`.split(/\s+/).filter((word) => !word.endsWith('_')),
)

const PLAIN: Readonly<Record<string, string>> = {
  á: 'a', à: 'a', â: 'a', ã: 'a', é: 'e', ê: 'e', í: 'i', ó: 'o', ô: 'o', õ: 'o', ú: 'u',
}
const VOWELS = 'aeiouáàâãéêíóôõú'
const isVowelLetter = (letter: string | undefined) => !!letter && VOWELS.includes(letter)

type Phone =
  /** A Hebrew letter; `׳` is added after its vowel sign. */
  | { kind: 'consonant'; letter: string; hasGeresh?: boolean }
  | { kind: 'vowel'; vowel: string; isNasal?: boolean }
  /** The second half of a diphthong. */
  | { kind: 'glide'; vowel: 'i' | 'u'; isNasal?: boolean }
  /** A vowel that Portugal leaves out. */
  | { kind: 'gap' }

const consonant = (letter: string, hasGeresh = false): Phone => ({ kind: 'consonant', letter, hasGeresh })
const SIMPLE: Readonly<Record<string, string>> = {
  b: 'בּ', d: 'ד', f: 'פ', k: 'ק', l: 'ל', m: 'מ', n: 'נ', p: 'פּ', t: 'ט', v: 'ב', z: 'ז',
}
const VOICED = /^[bdgjlmnrvz]/

/** A hissing sound at the end of a syllable follows what comes after it. */
const hiss = (next: string, dialect: Dialect): Phone => {
  if (isVowelLetter(next[0]) || next[0] === 'h') return consonant('ז')
  const isVoiced = VOICED.test(next)
  if (dialect === 'pt_br') return consonant(isVoiced ? 'ז' : 'ס')
  return isVoiced ? consonant('ז', true) : consonant('שׁ')
}

/** @param after What is said right after the word, or an empty text before a pause. */
function phonesOf(spelled: string, after: string, dialect: Dialect): Phone[] {
  const word = (dialect === 'pt_br' && IRREGULAR[spelled]) || spelled
  const isBrazil = dialect === 'pt_br'
  const syllables = syllablesOf(word)
  // A short word without a mark leans on its neighbour: `de`, `o`, `que`.
  const stressed = syllables.length === 1 && /^[^aeiou]*[aeo]s?$/.test(word) ? -1 : stressedSyllable(word)
  const syllableAt = syllables.flatMap((syllable, i) => [...syllable].map(() => i))
  const phones: Phone[] = []
  const add = (...items: Phone[]) => phones.push(...items)

  for (let i = 0; i < word.length; i++) {
    const letter = word[i]!
    const rest = word.slice(i + 1)
    const next = rest[0]
    const previous = word[i - 1]
    const isStressed = syllableAt[i] === stressed

    if (isVowelLetter(letter)) {
      const vowel = PLAIN[letter] ?? letter
      const isGlide =
        isVowelLetter(previous) && syllableAt[i - 1] === syllableAt[i] &&
        (vowel === 'i' || vowel === 'u' || 'ãõ'.includes(previous!) || /^aos?$/.test(word)) &&
        phones.at(-1)?.kind === 'vowel'
      if (isGlide) {
        const last = phones.at(-1) as Extract<Phone, { kind: 'vowel' }>
        // `muito` goes through the nose without showing it.
        const isNasal = last.isNasal || /^muit/.test(word)
        last.isNasal = false
        // `ou` is one long `o`.
        if (last.vowel === 'o' && vowel === 'u') continue
        add({ kind: 'glide', vowel: vowel === 'i' || vowel === 'e' ? 'i' : 'u', isNasal })
        continue
      }
      // `m` and `n` that close a syllable are not said: they send the vowel through the nose.
      if (/^[mn](?![aeiouáàâãéêíóôõúhmn])/.test(rest)) {
        i++
        const isEnd = /^s?$/.test(word.slice(i + 1))
        if (isEnd && vowel === 'e') {
          add({ kind: 'vowel', vowel: isBrazil ? 'e' : 'a' }, { kind: 'glide', vowel: 'i', isNasal: true })
        } else if (isEnd && vowel === 'a' && rest[0] === 'm') {
          add({ kind: 'vowel', vowel }, { kind: 'glide', vowel: 'u', isNasal: true })
        } else add({ kind: 'vowel', vowel, isNasal: true })
        continue
      }
      const isNasal = letter === 'ã' || letter === 'õ'
      const opensDiphthong = !!next && 'iu'.includes(next) && syllableAt[i + 1] === syllableAt[i]
      if (isStressed || isNasal || letter !== vowel || opensDiphthong) {
        // Lisbon says `ei` as `ai`.
        const isLisbonEi = !isBrazil && letter === 'e' && next === 'i' && opensDiphthong
        add({ kind: 'vowel', vowel: isLisbonEi ? 'a' : vowel, isNasal })
        continue
      }
      const isEnd = /^s?$/.test(rest)
      if (vowel === 'e') {
        const isBeforeS = i === 0 && /^[sx](?!s|c[eiéêí])[^aeiouáéíóúâêôãõ]/.test(rest)
        if (word === 'e' || word === 'es') add({ kind: 'vowel', vowel: 'i' })
        else if (isBrazil) add({ kind: 'vowel', vowel: isEnd || isBeforeS ? 'i' : 'e' })
        // `telemóvel`: before a final `l` or `r` Portugal keeps it too.
        else if (/^[lr]$/.test(rest)) add({ kind: 'vowel', vowel })
        else if (isBeforeS || i > 0) add({ kind: 'gap' })
        else add({ kind: 'vowel', vowel: 'i' })
      } else if (vowel === 'o') {
        const isClosed = /^[lr](?![aeiouáéíóúâêôãõh])/.test(rest)
        add({ kind: 'vowel', vowel: isEnd || (!isBrazil && !isClosed) ? 'u' : 'o' })
      } else add({ kind: 'vowel', vowel })
      continue
    }

    const isFront = !!next && 'eiéêí'.includes(next)
    const beyond = rest || after
    if (letter === 'c') {
      if (next === 'h') add(consonant('שׁ')), i++
      else add(consonant(isFront ? 'ס' : 'ק'))
    } else if (letter === 'ç') add(consonant('ס'))
    else if (letter === 'l' && next === 'h') add(consonant('ל'), consonant('י')), i++
    else if (letter === 'n' && next === 'h') add(consonant('נ'), consonant('י')), i++
    else if (letter === 'l' && isBrazil && !isVowelLetter(next)) {
      const last = phones.at(-1)
      if (!(last?.kind === 'vowel' && last.vowel === 'u')) add({ kind: 'glide', vowel: 'u' })
    } else if (letter === 'q' || letter === 'g') {
      const base = consonant(letter === 'q' ? 'ק' : 'ג')
      if (next === 'u' && isVowelLetter(rest[1])) {
        i++
        add(base)
        if (!'eiéêí'.includes(rest[1]!) || HEARD_U.test(word)) add({ kind: 'vowel', vowel: 'u' })
      } else add(letter === 'g' && isFront ? consonant('ז', true) : base)
    } else if (letter === 'j') add(consonant('ז', true))
    else if (letter === 'r') {
      if (next === 'r') add(consonant('ח')), i++
      else add(consonant(i === 0 || 'nls'.includes(previous!) ? 'ח' : 'ר'))
    } else if (letter === 's') {
      if (next === 's') add(consonant('ס')), i++
      else if (next === 'ç' || (next === 'c' && 'eiéêí'.includes(rest[1] ?? ' '))) {
        if (!isBrazil) add(consonant('שׁ'))
      } else if (isVowelLetter(next)) {
        add(consonant(isVowelLetter(previous) || /^tr[aâ]n$/.test(word.slice(0, i)) ? 'ז' : 'ס'))
      } else add(hiss(beyond, dialect))
    } else if (letter === 'z' && !next) add(hiss(after, dialect))
    else if (letter === 'x') {
      if (X_AS_KS.test(word)) add(consonant('ק'), consonant('ס'))
      else if (X_AS_S.test(word)) add(consonant('ס'))
      else if (/^h?e$/.test(word.slice(0, i))) {
        if (isVowelLetter(next)) add(consonant('ז'))
        // `excelente` has one `s`, not two.
        else if (!/^c[eiêí]/.test(rest)) add(consonant(isBrazil ? 'ס' : 'שׁ'))
        else if (!isBrazil) add(consonant('שׁ'))
      } else if (isVowelLetter(next)) add(consonant('שׁ'))
      else add(consonant(isBrazil ? 'ס' : 'שׁ'))
    } else if (letter !== 'h') add(consonant(SIMPLE[letter] ?? ''))
  }

  if (!isBrazil) return phones
  // Brazil softens `t` and `d` before `i`, also where the letter is `e`: `noite`, `de`.
  return phones.map((phone, i) => {
    const next = phones[i + 1]
    if (phone.kind !== 'consonant' || next?.kind !== 'vowel' || next.vowel !== 'i') return phone
    return phone.letter === 'ט' ? consonant('צ', true) : phone.letter === 'ד' ? consonant('דְז', true) : phone
  })
}

/** Vowel after a consonant, and with a carrier where there is none. */
const SIGNS: Readonly<Record<string, readonly [string, string]>> = {
  a: ['ַא', 'אַ'], e: ['ֶ', 'אֶ'], i: ['ִי', 'אִי'], o: ['וֹ', 'אוֹ'], u: ['וּ', 'אוּ'],
}
const FINAL_FORMS: Readonly<Record<string, string>> = { מ: 'ם', נ: 'ן', פ: 'ף' }
const SHVA = 'ְ'
const NASAL = '~'

function writePhones(phones: readonly Phone[]): string {
  let text = ''
  for (const [i, phone] of phones.entries()) {
    const previous = phones[i - 1]
    const next = phones[i + 1]
    if (phone.kind === 'consonant') {
      const { letter, hasGeresh } = phone
      let sign = ''
      // The sign belongs under the letter, before its geresh.
      if (next?.kind === 'consonant') sign = SHVA
      else if (next?.kind === 'vowel') sign = signOf(next, phones[i + 2])[0].match(/^[\u05b0-\u05bb]/)?.[0] ?? ''
      text += (next === undefined ? (FINAL_FORMS[letter] ?? letter) : letter) + sign + (hasGeresh ? '׳' : '')
    } else if (phone.kind === 'gap') text += '(אְ)'
    else if (phone.kind === 'glide') {
      text += (phone.vowel === 'i' ? 'י' : 'אוּ') + (phone.isNasal ? NASAL : '')
    } else {
      const [joined, alone] = signOf(phone, next)
      const isJoined = previous?.kind === 'consonant'
      let sign = isJoined ? joined.replace(/^[\u05b0-\u05bb]/, '') : alone
      if (next === undefined && !phone.isNasal) {
        if (phone.vowel === 'a') sign = isJoined ? 'ה' : 'אָה'
        if (phone.vowel === 'e') sign += 'ה'
      }
      text += sign + (phone.isNasal ? NASAL : '')
    }
  }
  // `pão`: the Alef that ends one vowel can carry the next.
  return text.replace(/ַאא/g, 'ַא')
}

/** `ei` is written with a tsere, the way Hebrew writes it: `בֵּיתָר`. */
function signOf(phone: Extract<Phone, { kind: 'vowel' }>, next?: Phone): readonly [string, string] {
  if (phone.vowel === 'e' && next?.kind === 'glide' && next.vowel === 'i') return ['ֵ', 'אֵ']
  if (phone.vowel === 'a' && next === undefined && !phone.isNasal) return ['ָ', 'אָ']
  return SIGNS[phone.vowel]!
}

/** Two vowels that meet: the same one is said once, and a vowel left out leaves no gap. */
function joinPhones(first: Phone[], second: Phone[]): Phone[] {
  const [end, start] = [first.at(-1), second[0]]
  const isSame = end?.kind === 'vowel' && start?.kind === 'vowel' && end.vowel === start.vowel && !end.isNasal
  const isDropped = isSame || (end?.kind === 'gap' && start?.kind !== 'consonant')
  return [...(isDropped ? first.slice(0, -1) : first), ...second]
}

/** @param text May join words with `‿`. */
export function soundOf(text: string, dialect: Dialect = 'pt_br'): string {
  const plain = text.toLowerCase().replace(/[«»"“”()[\]]/g, '')
  const word = /[\p{L}]+/gu
  let result = ''
  let end = 0
  let phones: Phone[] = []
  const flush = () => {
    result += writePhones(phones)
    phones = []
  }
  for (const match of plain.matchAll(word)) {
    const between = plain.slice(end, match.index)
    end = match.index + match[0].length
    if (between !== LINK) {
      flush()
      result += between
    }
    const after = plain.slice(end).match(/^[ ‿-](\p{L}+)/u)?.[1] ?? ''
    const own = phonesOf(match[0], after, dialect)
    phones = phones.length ? joinPhones(phones, own) : own
  }
  flush()
  return (result + plain.slice(end))
    .replace(/[^\u0590-\u05ff ,.:!?~()-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Whether the stressed `e` or `o` of a word is open or closed, where that is known. */
export function vowelQuality(word: string): { vowel: 'e' | 'o'; isOpen: boolean } | null {
  const lower = word.toLowerCase()
  const marked = lower.match(/[éóêô]/)?.[0]
  if (marked) {
    // Before `m` and `n` the mark says only where the stress is.
    if (/[éóêô](?:[mn](?![aeiou])|$)/.test(lower) && /[éóêô][mn]/.test(lower)) return null
    return { vowel: 'éê'.includes(marked) ? 'e' : 'o', isOpen: 'éó'.includes(marked) }
  }
  if (!OPEN.has(lower) && !CLOSED.has(lower)) return null
  const vowel = syllablesOf(lower)[stressedSyllable(lower)]?.match(/[eo]/)?.[0]
  return vowel ? { vowel: vowel as 'e' | 'o', isOpen: OPEN.has(lower) } : null
}

/** `[פתוחה]` or `[סגורה]` for the listening layer, or nothing. */
export function qualityNote(word: string): string | undefined {
  const quality = vowelQuality(word)
  if (!quality) return undefined
  return `${quality.vowel === 'e' ? 'אֶ' : 'אוֹ'} מוטעמת [${quality.isOpen ? 'פתוחה' : 'סגורה'}]`
}
