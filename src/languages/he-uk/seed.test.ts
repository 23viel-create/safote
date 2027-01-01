import { describe, expect, it } from 'vitest'
import { fadeStress, splitWords, stripStress } from '../../engine/stress'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { audioJobs } from './seed/audioJobs'
import { foundationSources } from './seed/foundationSources'
import { lexiconSources } from './seed/lexiconSources'
import { exchangeSources, patternSources } from './seed/patternSources'
import { passageSources } from './seed/passageSources'
import { semanticProbeSources } from './seed/seedProbes'
import { voiceText } from './seed/voiceText'
import { glossOf } from './seed/wordForms'
import { heardAs, soundOf } from './sounds'

const pack = getLanguagePack('he-uk')
const seed = getSeedPack('he-uk')
const { symbols, groups } = pack.scriptSystem

const MARK = '\u0301'
const VOWEL = /[аеєиіїоуюя]/gi
const bare = (text: string) => text.replace(/[[\]]/g, '')

/** Everything a learner reads in practice, as written in the sources. */
const practiceTexts: readonly string[] = [
  ...lexiconSources.flatMap(({ stressed, example }) => [stressed, example]),
  ...exchangeSources.flatMap(({ call, reply }) => [call, reply]),
  ...patternSources.flatMap(({ frame, intro, drills, imitations }) => [
    bare(frame),
    ...intro.chunks,
    ...drills.flatMap(({ tiles }) => tiles),
    ...imitations.map(({ sentence }) => sentence),
  ]),
  ...foundationSources.flatMap(({ explanationBlocks }) =>
    explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => bare(target))),
  ),
  ...symbols.flatMap(({ roles }) =>
    roles.flatMap(({ exampleWord, moreWords = [] }) => [exampleWord, ...moreWords.map(({ word }) => word)].map(bare)),
  ),
  ...passageSources.flatMap(({ title, phrases, speakingCues }) => [title, ...phrases.map(([text]) => text), ...speakingCues]),
  ...semanticProbeSources.map(({ stressed }) => stressed),
]

/** Hebrew, with everything in other letters marked in braces. */
const expectL1 = (textL1: string) => {
  expect(textL1).toMatch(/[א-ת\d]|\{.+\}/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Cyrillic}\p{Script=Latin}{}]/u)
}

describe('spelling', () => {
  it('has only Ukrainian letters, one kind of apostrophe, and one stress in every longer word', () => {
    for (const text of practiceTexts) {
      expect(text, text).not.toMatch(/[ёъыэ'’`\p{Script=Latin}]/iu)
      for (const word of splitWords(text).filter((_, i) => i % 2 === 1)) {
        // The endings taught on their own in a frame are not words.
        if (/^(?:меш|ме|мемо)$/.test(word)) continue
        for (const part of word.split('-')) {
          const marks = part.split(MARK).length - 1
          const isLong = (part.match(VOWEL)?.length ?? 0) > 1
          if (isLong) expect(marks, `${word} in ${text}`).toBe(1)
          else expect(marks, word).toBeLessThanOrEqual(1)
          expect(part, part).not.toMatch(/[^аеєиіїоуюя]\u0301/i)
        }
      }
    }
  })

  it('follows the norm of 2019 when calling a person', () => {
    const all = practiceTexts.map(stripStress).join('\n')
    expect(all).toContain('Ігорю')
    expect(all).not.toContain('Ігоре')
    expect(all).toContain('пане лікарю')
    expect(all).not.toMatch(/пан[е]? (?:Іван|лікар)!/)
  })

  it('has explanations in Hebrew, with every Ukrainian part isolated', () => {
    for (const { meaningL1, tipL1 } of lexiconSources) [meaningL1, tipL1].forEach(expectL1)
    for (const { contrastTipL1, drills } of patternSources) [contrastTipL1, ...drills.map(({ cueL1 }) => cueL1)].forEach(expectL1)
    for (const { noteL1 } of exchangeSources) expectL1(noteL1)
    for (const card of foundationSources) {
      for (const text of [card.titleL1, card.summaryL1, card.hebrewContrastL1, ...card.explanationBlocks.map(({ ruleL1 }) => ruleL1)]) expectL1(text)
    }
    for (const { nameL1, hebrewContrastL1, roles } of symbols) {
      for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap(({ soundLabelL1, whenL1 }) => [soundLabelL1, whenL1])]) expectL1(text)
    }
  })

  it('offers no form from a mix with Russian as an answer', () => {
    const tiles = patternSources.flatMap(({ drills }) => drills.flatMap((item) => item.tiles)).map(stripStress)
    expect(tiles.filter((tile) => /^(?:спасибо|пожалуйста|хорошо|неделя|время|сейчас|понимаю|кушать|да|нет)$/i.test(tile))).toEqual([])
  })
})

describe('sound', () => {
  it('keeps o, final voice, the breath of г, and two kinds of i apart', () => {
    expect(soundOf('молоко́')).toBe('מוֹלוֹקוֹ')
    expect(soundOf('сад')).toBe('סַד')
    expect(soundOf('гра́ти')).not.toBe(soundOf('ґра́ти'))
    expect(soundOf('кіт')).not.toBe(soundOf('кит'))
    expect(soundOf('щі').normalize('NFC')).toBe('שְׁצִ׳י'.normalize('NFC'))
  })

  it('shows the stress and the sound of a word only in the folded layer', () => {
    for (const { id, stressed } of lexiconSources) {
      expect(seed.catalog[id]!.heard).toEqual(heardAs(stressed))
      expect(seed.catalog[id]!.heard!.soundL1, stressed).toMatch(/[א-ת]/)
    }
  })

  it('gives the voices no mark before a soft sign, and a closed ґ', () => {
    expect(voiceText('лежа́ть')).toBe('лежать')
    expect(voiceText('ґра́ти')).toBe("ґ'рати")
    expect(voiceText('доро́га')).not.toBe(voiceText('дорога́'))
    const words = seed.hvpt.pairs.flatMap((pair) => pair.words)
    expect(new Set(words.map(voiceText)).size).toBe(words.length)
    expect(audioJobs.hvpt).toHaveLength(18 * 8 + 3 * 4)
  })
})

describe('content', () => {
  it('has the 36 entries of the lab in four groups, and the plain letters beside them', () => {
    expect(groups.map(({ id }) => symbols.filter(({ groupId }) => groupId === id).length)).toEqual([11, 12, 11, 4, 9])
    const alphabet = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'
    expect(symbols.filter(({ forms }) => forms).map(({ glyph }) => glyph).sort()).toEqual([...alphabet].sort())
  })

  it('has a card for every trap, every pattern and every sound pair', () => {
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const { transferTrapTag } of seed.createUnits(new Date(0))) if (transferTrapTag) expect(tags).toContain(`trap:${transferTrapTag}`)
    for (const { id } of seed.patterns) expect(tags).toContain(`pattern:${id}`)
    for (const { id } of seed.hvpt.pairs) expect(tags).toContain(`sound:${id}`)
    expect(seed.foundations).toHaveLength(13)
  })

  it('explains every word of every story, and fades its marks to nothing', () => {
    for (const { phrases } of passageSources) {
      const text = phrases.map(([phrase]) => phrase).join(' ')
      for (const word of splitWords(text).filter((_, i) => i % 2 === 1)) {
        expect(glossOf(word), word).toBeDefined()
        const { noteL1, partsL1 } = seed.explainWord!(word)!
        for (const note of [noteL1, partsL1]) if (note) expectL1(note)
      }
      expect(fadeStress(text, 3, pack.stressPolicy, () => false)).not.toContain(MARK)
    }
  })

  it('asks for the reading speeds of the research: 70, then 140, then 180', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    expect(speeds[0]).toBe(70)
    expect(speeds.at(-1)).toBe(180)
    expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
  })
})
