import { describe, expect, it } from 'vitest'
import {
  SPEECH_PASS_RATIO,
  activeSpeechSec,
  matchBestTranscript,
  matchRhythm,
  matchTranscript,
  spokenTokens,
} from './speechMatch'

const missed = (target: string, said: string) =>
  matchTranscript(target, said).words.filter(({ isMatched }) => !isMatched).map(({ text }) => text.trim())

describe('spokenTokens', () => {
  it('drops case, punctuation, accents, points and stress marks, in every script', () => {
    expect(spokenTokens("Don't  STOP, café!")).toEqual(['dont', 'stop', 'cafe'])
    expect(spokenTokens('Я иду́ домо́й. Ёлка')).toEqual(['я', 'иду', 'домои', 'елка'])
    expect(spokenTokens('שָׁלוֹם, מַה־נִּשְׁמָע?')).toEqual(['שלום', 'מה', 'נשמע'])
    expect(spokenTokens('صَباح الخير')).toEqual(['صباح', 'الخير'])
    expect(spokenTokens('ሰላም፣ እንዴት ነህ?')).toEqual(['ሰላም', 'እንዴት', 'ነህ'])
  })
  it('compares unspaced scripts character by character, and keeps voiced kana apart', () => {
    expect(spokenTokens('我是学生。')).toEqual(['我', '是', '学', '生'])
    expect(spokenTokens('がっこう')).toEqual(['が', 'っ', 'こ', 'う'])
    expect(spokenTokens('か')).not.toEqual(spokenTokens('が'))
  })
})

describe('matchTranscript', () => {
  it.each([
    ['she will never forget this', 'She will never forget this!'],
    ['Я иду́ домо́й', 'я иду домой'],
    ['אֲנִי אֶכְתּוֹב מָחָר', 'אני אכתוב מחר'],
    ['今天天气很好。', '今天天气很好'],
    ['学校へ行きます。', '学校へ行きます'],
    ['ሰላም እንዴት ነህ', 'ሰላም እንዴት ነህ'],
  ])('is 100%% for the same words: %s', (target, said) => {
    const match = matchTranscript(target, said)
    expect(match.similarity).toBe(1)
    expect(match.isAccepted).toBe(true)
    expect(match.words.map(({ text }) => text).join('')).toBe(target)
    expect(match.words.every(({ isMatched }) => isMatched)).toBe(true)
  })

  it.each([
    ['one two three four', 'one', false],
    ['one two three four', 'one two three', true],
    ['Она живёт в Москве', 'она живёт в Туле', true],
    ['Она живёт в Москве', 'собака спит', false],
    ['אני אכתוב מחר מכתב', 'אני אכתוב מחר', true],
    ['אני אכתוב מחר מכתב', 'איפה הכלב', false],
    ['今天天气很好', '今天天气', true],
    ['今天天气很好', '你叫什么', false],
    ['学校へ行きます', '学校へ行く', true],
    ['学校へ行きます', '猫がいる', false],
    ['ሰላም እንዴት ነህ', 'ሰላም እንዴት', true],
    ['ሰላም እንዴት ነህ', 'ቡና እፈልጋለሁ', false],
  ])('"%s" said as "%s": accepted is %s', (target, said, isAccepted) => {
    const match = matchTranscript(target, said)
    expect(match.isAccepted).toBe(isAccepted)
    expect(match.isAccepted).toBe(match.similarity >= SPEECH_PASS_RATIO)
  })

  it('accepts exactly half', () => {
    // One word of two (2·1/4), and the same share of letters.
    expect(matchTranscript('abc xyz', 'abc qqq').similarity).toBeCloseTo(0.5)
    expect(matchTranscript('abc xyz', 'abc qqq').isAccepted).toBe(true)
    expect(matchTranscript('abc wxyz', 'abc qqqq').isAccepted).toBe(false)
  })

  it('marks what was missed, and forgives another ending of the same word', () => {
    expect(missed('I walked home yesterday', 'I walk home')).toEqual(['yesterday'])
    expect(missed('他喜欢喝茶。', '他喜欢茶')).toEqual(['喝'])
    expect(missed('Hello there', '')).toEqual(['Hello', 'there'])
  })

  it('does not reward saying much more than was asked', () => {
    expect(matchTranscript('yes please', 'yes please and a lot of other words that nobody asked for').isAccepted).toBe(false)
  })

  it('takes the best guess, and nothing when there was none', () => {
    expect(matchBestTranscript('good morning', ['god mourning', 'good morning'])?.similarity).toBe(1)
    expect(matchBestTranscript('good morning', ['', ' … '])).toBeNull()
    expect(matchBestTranscript('good morning', [])).toBeNull()
  })
})

const RATE = 16_000
/** Syllables as bursts of a tone: [length, loudness] in seconds and amplitude; 0 is a gap. */
function speech(beats: readonly (readonly [number, number])[], leadSec = 0.3, noise = 0.0005) {
  const all = [[leadSec, 0] as const, ...beats, [0.4, 0] as const]
  const samples: number[] = []
  let seed = 1
  for (const [sec, level] of all) {
    const count = Math.round(sec * RATE)
    for (let i = 0; i < count; i++) {
      seed = (seed * 16807) % 2147483647
      const shape = Math.sin((Math.PI * i) / count)
      samples.push(level * shape * Math.sin((2 * Math.PI * 180 * i) / RATE) + noise * (seed / 1073741824 - 1))
    }
  }
  return { samples, sampleRate: RATE }
}
const SENTENCE = [[0.2, 0.3], [0.05, 0], [0.15, 0.15], [0.3, 0.4], [0.2, 0], [0.12, 0.2], [0.12, 0.35], [0.35, 0.25]] as const

describe('activeSpeechSec', () => {
  it('finds speech after silence at the edges is cut', () => {
    expect(activeSpeechSec(speech(SENTENCE, 1.5))).toBeGreaterThan(1)
  })
  it('rejects silence, a tap, and a steady hum', () => {
    expect(activeSpeechSec(speech([]))).toBeNull()
    expect(activeSpeechSec(speech([[0.05, 0.5]]))).toBeNull()
    const hum = Array.from({ length: 2 * RATE }, (_, i) => 0.02 * Math.sin((2 * Math.PI * 100 * i) / RATE))
    expect(activeSpeechSec({ samples: hum, sampleRate: RATE })).toBeNull()
  })
})

describe('matchRhythm', () => {
  const model = speech(SENTENCE)
  it('accepts the same beat, also quieter, slower and after a pause', () => {
    const slower = SENTENCE.map(([sec, level]) => [sec * 1.4, level * 0.3] as const)
    const { similarity, isAccepted, durationRatio } = matchRhythm(speech(slower, 1), model)
    expect(isAccepted).toBe(true)
    expect(similarity).toBeGreaterThan(0.7)
    expect(durationRatio).toBeCloseTo(1 / 1.4, 1)
  })
  it('rejects silence, one syllable, and a drone much longer than the sentence', () => {
    expect(matchRhythm(speech([]), model)).toMatchObject({ hasSpeech: false, isAccepted: false, similarity: 0 })
    expect(matchRhythm(speech([[0.3, 0.3]]), model)).toMatchObject({ hasSpeech: true, isAccepted: false })
    expect(matchRhythm(speech([[4.5, 0.3]]), model).isAccepted).toBe(false)
  })
})
