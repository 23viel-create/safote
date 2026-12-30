import { type Dialect, type Phone, phonesOf } from './sounds'

/**
 * No voice speaks Yiddish. Austrian voices come closest, so they get the words in German
 * spelling. Only `audioJobs.ts` uses this, when clips are made; it never reaches the screen.
 */

const CONSONANT: Readonly<Record<string, string>> = {
  b: 'b', v: 'w', g: 'g', d: 'd', h: 'h', z: 's', zh: 'sch', dzh: 'dsch', kh: 'ch', t: 't',
  tsh: 'tsch', y: 'j', k: 'k', l: 'l', m: 'm', n: 'n', s: 'ss', p: 'p', f: 'f', ts: 'z', r: 'r',
  sh: 'sch',
}
/** `äj` is measured: German has no `ey`, and reads `ei` as the Hasidic vowel. */
const VOWEL: Readonly<Record<string, string>> = {
  a: 'a', aa: 'ah', e: 'e', i: 'i', o: 'o', u: 'u', ey: 'äj', ay: 'ai', oy: 'oi', ou: 'au',
}
/** Written twice after a short vowel, or a German voice would draw the vowel out. */
const DOUBLED = new Set(['b', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 't'])
const SHORT = new Set(['a', 'e', 'i', 'o', 'u'])

function spell(phones: readonly Phone[], dialect: Dialect): string {
  return phones
    .map(({ sound, isVowel }, i) => {
      const [previous, next] = [phones[i - 1], phones[i + 1]]
      if (isVowel) {
        // `aie` and `ie` have a long `i` in German, so the glide is written.
        if (next?.isVowel && sound === 'ay') return 'aj'
        return next?.isVowel && sound === 'i' ? 'ij' : VOWEL[sound]!
      }
      const letter = CONSONANT[sound]!
      if (sound === 's') return !previous ? 'ß' : previous.isVowel || !next ? 'ss' : 's'
      // `l` and `n` can be a syllable of their own: `שלאָפֿן`.
      const isSyllable =
        (sound === 'n' || sound === 'l') &&
        previous !== undefined && !previous.isVowel && !['r', 'l', 'n', 'm'].includes(previous.sound) &&
        !next?.isVowel
      if (isSyllable) return `e${letter}`
      const isAfterShort =
        previous?.isStressed && SHORT.has(previous.sound) && (!next || next.isVowel)
      // The Hasidic `u` that comes from `o` is long, and so it stays single.
      const isLong = dialect === 'hasidic' && previous?.sound === 'u'
      if (isAfterShort && !isLong && sound === 'k') return 'ck'
      return isAfterShort && !isLong && DOUBLED.has(sound) ? letter + letter : letter
    })
    .join('')
}

/** @param marked One word in phonetic Yiddish, with the marks of `sounds.ts`. */
export const yiddishToTtsPhonetic = (marked: string, dialect: Dialect): string =>
  spell(phonesOf(marked, dialect), dialect)
