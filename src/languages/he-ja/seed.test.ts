import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { buildLetterPracticeQueue, createLetterProgress, markLetterIntroduced, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot, fillFrame } from '../../engine/patterns'
import { splitSentences, stripProsody } from '../../engine/prosody'
import { joinTokens, countCharacters, wordGapEm, wordSeparator } from '../../engine/cjkReading'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack, listLanguagePacks } from '../allPacks'
import { soundNote } from './explain'
import { showsRuby } from '../../engine/cjkReading'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { exchangeSources, patternSources } from './seed/patternSources'
import { foundationSources } from './seed/foundationSources'
import { passageSources } from './seed/passageSources'
import { probeSources } from './seed/probeSources'
import { heardIn, print } from './seed/japaneseText'
import { markBeats } from './seed/prosody'
import { SPEAKERS, hvptClips } from './seed/seedHvpt'
import { knownWords, wordTable } from './seed/wordTable'
import { heardWord, moraeOf, rubyPartsOf } from './sounds'

const pack = getLanguagePack('he-ja')
const seed = getSeedPack('he-ja')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem

const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)

/** L1 wording: Hebrew, with everything in other letters marked in braces. */
const expectL1 = (textL1: string) => {
  // An amount or a time in digits is a whole cue here.
  expect(textL1).toMatch(/[א-ת]|^[\d.,:]+$/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Latin}{}]/u)
  expect(textL1, textL1).not.toMatch(/\p{Script=Latin}/u)
}
const JAPANESE = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}]'
const expectJapanese = (text: string) => {
  expect(text, text).toMatch(new RegExp(JAPANESE, 'u'))
  // No Latin letters, whether as a transcription or otherwise.
  expect(text, text).not.toMatch(/\p{Script=Latin}/u)
  expect(text, text).not.toMatch(/[א-ת(){}]/)
  // Words are marked with spaces in the sources only.
  expect(text, text).not.toMatch(new RegExp(`${JAPANESE} | ${JAPANESE}`, 'u'))
}
/** Pointed Hebrew letters, and the signs for length, a held breath, a drop and a whisper. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0590-\u05ff ː·↓()]+$/)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-ja\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({
    source: 'synthetic_voice',
    dialect: 'tokyo',
  })
}

describe('pack', () => {
  it('fades the reading above kanji, adds no spaces, and measures characters', () => {
    expect(pack).toMatchObject({
      l2Code: 'ja',
      targetDir: 'ltr',
      l1Dir: 'rtl',
      targetFontClass: 'target-ja',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'none',
      spacingAid: 'none',
      isUnspaced: true,
      rubyAid: 'fading_ruby',
      readingSpeedUnit: 'cpm',
      displayNameL1: 'יפנית',
    })
    expect(wordSeparator(pack)).toBe('')
    expect([1, 2, 3].map((pass) => wordGapEm(pack.spacingAid, pass as 1 | 2 | 3))).toEqual([0, 0, 0])
  })

  it('leaves spaces between the words of the packs that have them', () => {
    const joined = listLanguagePacks().filter((other) => wordSeparator(other) === '')
    expect(joined.map(({ pairId }) => pairId).sort()).toEqual(['he-ja', 'he-zh'])
  })

  it('finds the words of a text without spaces', () => {
    expect(pack.tokenize('毎日、電車で会社に通っています。')).toEqual(['毎日', '電車', 'で', '会社', 'に', '通って', 'います'])
    expect(pack.tokenize('コーヒーを1,200円で！OK？')).toEqual(['コーヒー', 'を', '1,200', '円', 'で', 'OK'])
    expect(pack.tokenize('先生、生ビールをください')).toEqual(['先生', '生ビール', 'を', 'ください'])
  })

  it('knows every form of a word as that word', () => {
    for (const form of ['食べます', '食べました', '食べて', '食べたくない', '食べられました']) {
      expect(pack.lemmatize(form)).toBe('食べる')
      expect(seed.tokenizeText!(form)[0]!.unitId, form).toBe('taberu')
    }
    expect(seed.tokenizeText!('。蛇').map(({ unitId }) => unitId)).toEqual([undefined, undefined])
  })

  it('puts a text together again exactly, whatever is in it', () => {
    for (const text of ['「はい」と、言った。 ', 'abc (雨) 龘', '……', 'שלום 私']) {
      expect(joinTokens(seed.tokenizeText!(text))).toBe(text)
    }
  })
})

describe('furigana', () => {
  it('stands above kanji only', () => {
    expect(rubyPartsOf('食べる', "たべ'る")).toEqual([{ text: '食', ruby: 'た' }, { text: 'べる' }])
    expect(rubyPartsOf('生ビール', "なまビ'ール")).toEqual([{ text: '生', ruby: 'なま' }, { text: 'ビール' }])
    expect(rubyPartsOf('実は', "じつ'わ")).toEqual([{ text: '実', ruby: 'じつ' }, { text: 'は' }])
    expect(rubyPartsOf('コーヒー', "コーヒ'ー")).toBeNull()
  })

  it('is what the word sounds like in its place', () => {
    const rubyOf = (text: string) => seed.tokenizeText!(text).flatMap(({ ruby }) => ruby ?? [])
    expect(rubyOf('何ですか。')).toEqual(['なん'])
    expect(rubyOf('何を飲みますか。')).toEqual(['なに', 'のみます'])
    expect(rubyOf('先生は生ビールです。')).toEqual(['せんせい', 'なまびーる'])
  })

  it('goes away by pass and by word', () => {
    const words = [{ exposure: 1, recalls: 0 }, { exposure: 3, recalls: 1 }, { exposure: 6, recalls: 3 }]
    const shown = ([1, 2, 3] as const).map((pass) => words.map((word) => showsRuby(pack.rubyAid, pass, word)))
    expect(shown).toEqual([[true, true, false], [true, false, false], [false, false, false]])
  })
})

/** Every text whose words are marked with spaces in the source, with those words. */
const markedTexts = [
  ...passageSources.flatMap(({ text, speakingCues, comprehensionQuestions }) => [
    ...text.trim().split('\n').map((line) => line.split(' | ')[0]!),
    ...speakingCues,
    ...comprehensionQuestions.map(({ modelAnswer }) => modelAnswer),
  ]),
  ...probeSources.flatMap(({ title, paragraphs, comprehensionQuestions }) => [
    title,
    ...paragraphs,
    ...comprehensionQuestions.map(({ modelAnswer }) => modelAnswer),
  ]),
  ...exchangeSources.flatMap(({ call, reply }) => [call, reply]),
  ...patternSources.flatMap(({ intro, imitations }) => [
    intro.chunks.join(' '),
    ...imitations.map(({ sentence }) => sentence),
  ]),
  ...foundationSources.flatMap(({ explanationBlocks }) =>
    explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => target)),
  ),
  ...lexiconSources.flatMap(({ example }) => [example]),
]

describe('words', () => {
  it('are found in every text exactly where the source marks them', () => {
    expect(markedTexts.length).toBeGreaterThan(600)
    const wrong = markedTexts.flatMap((source) => {
      const expected = source.split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')
      const found = pack.tokenize(print(source)).join(' ')
      // Brackets may stand inside a word, as in `き[っ]て`.
      return expected === found || source.includes('[') ? [] : [`${expected} / ${found}`]
    })
    expect(wrong).toEqual([])
  })

  it('all have a sound and a meaning', () => {
    for (const [word, { reading, glossL1, unitText }] of wordTable) {
      expectSound(heardWord(reading).soundL1)
      expect(glossL1, word).toMatch(/[א-ת]|^[\d,]+$/)
      expect(moraeOf(reading).filter(({ isDrop }) => isDrop).length, word).toBeLessThanOrEqual(1)
      // Throws if the reading does not fit the kana of the word.
      rubyPartsOf(word, reading)
      if (unitText) expect(units.some(({ text }) => text === unitText), word).toBe(true)
    }
    for (const source of markedTexts) {
      if (source.includes('[')) continue
      for (const word of pack.tokenize(print(source))) expect(wordTable.has(word), `${word} in ${source}`).toBe(true)
    }
  })
})

describe('sounds', () => {
  it.each([
    ['雨', 'あ↓め', 'אָ↓מֶה', '2 מורות · HL'],
    ['飴', 'あめ', 'אָמֶה', '2 מורות · LH'],
    ['箸', 'は↓し', 'הָ↓שִׁי', '2 מורות · HL'],
    ['橋', 'はし↓', 'הָשִׁי↓', '2 מורות · LH-L'],
    ['好き', 'すき↓', 'ס(וּ)קִי↓', '2 מורות · LH-L'],
    ['切手', 'きって', 'קִי·טֶה', '3 מורות · LHH'],
    ['おばさん', 'おばさん', 'אוֹבָּסָן', '4 מורות · LHHH'],
    ['おばあさん', 'おば↓あさん', 'אוֹבָּ↓ːסָן', '5 מורות · LHLLL'],
    ['ビール', 'ビ↓ール', 'בִּי↓ːרוּ', '3 מורות · HLL'],
    ['食べる', 'たべ↓る', 'טָבֶּ↓רוּ', '3 מורות · LHL'],
    ['食べて', 'た↓べて', 'טָ↓בֶּטֶה', '3 מורות · HLL'],
  ])('%s is said %s', (text, spoken, soundL1, noteL1) => {
    const heard = heardIn(text)!
    expect({ ...heard, soundL1: heard.soundL1.normalize() }).toEqual({ spoken, soundL1: soundL1.normalize(), noteL1 })
  })

  it('tells the bridge from the edge only on the particle', () => {
    expect(heardIn('橋がある')!.spoken).toBe('はし↓が あ↓る')
    expect(heardIn('端がある')!.spoken).toBe('はしが あ↓る')
    expect(heardIn('箸がある')!.spoken).toBe('は↓しが あ↓る')
  })

  it('says particles as they sound, and drops once in a word with its particles', () => {
    expect(heardIn('私は駅から行きます。')!.spoken).toBe('わたしわ え↓きから いきま↓す')
  })

  it('counts beats, not letters', () => {
    const count = (reading: string) => moraeOf(reading).length
    expect(['きゃ', 'きって', 'ほん', 'とうきょう', 'コンピューター'].map(count)).toEqual([1, 3, 2, 4, 6])
  })

  it('explains what an ear for Hebrew would miss', () => {
    expect(soundNote('きって')).toContain('{っ}')
    expect(soundNote("ビ'ール")).toContain('ארוכה')
    expect(soundNote("すき'")).toContain('בלחש')
    expect(soundNote('みず')).toBeNull()
  })
})

describe('stages', () => {
  const tracks = ['letters_sounds', 'vocabulary', 'patterns', 'reading', 'speaking'] as const

  it('has the 12 agreed stages', () => {
    const levels = pack.stages.map(({ requiredTrackLevels }) =>
      tracks.map((id) => requiredTrackLevels[id]).join('/'),
    )
    expect(levels).toEqual([
      '0/0/0/0/0', '3/2/1/1/1', '5/4/3/3/3', '6/7/6/5/5', '7/10/9/8/7', '8/13/12/11/10',
      '9/16/15/14/13', '10/19/18/17/16', '10/22/21/20/19', '10/25/24/24/23', '10/28/27/27/27',
      '10/30/30/30/30',
    ])
    for (const { titleL1, summaryL1 } of pack.stages) {
      expectL1(titleL1)
      expectL1(summaryL1)
    }
  })

  it('asks for speeds from the research, in characters a minute', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    const isWithin = (stage: number, min: number, max: number) => {
      expect(speeds[stage - 1]).toBeGreaterThanOrEqual(min)
      expect(speeds[stage - 1]).toBeLessThanOrEqual(max)
    }
    // N5-N4, N2 and N1.
    for (const stage of [4, 5, 6]) isWithin(stage, 150, 200)
    for (const stage of [9, 10, 11]) isWithin(stage, 250, 350)
    expect(speeds[11]).toBe(350)
    expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
  })

  /** Everything in the pack done in practice, with no check, no jump and no AI. */
  const snapshotWith = (changes: { patterns?: number; sessions?: number; speed?: number } = {}) => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    return computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-ja', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-ja', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-ja'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-ja',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: changes.speed ?? 350,
          readingSpeedUnit: 'cpm' as const,
          comprehensionRatio: 1,
          semanticMeanRtMs: 700,
          semanticCvrt: 0.2,
          prunedSpeechRateSpm: 220,
          meanLengthOfRun: 11,
          midClausePausesPerMin: 5,
        },
      ],
      sessions: Array.from({ length: changes.sessions ?? 30 }, (_, i) => ({
        id: `s${i}`,
        pairId: 'he-ja',
        dateIso: iso,
        mode: 'full' as const,
        completedBlocks: ['reading', 'speaking', `passage:${seed.passages[i % 10]!.id}`],
        durationSec: 800,
      })),
      now,
    })
  }

  it('reaches stage 12 with everything in the pack done, and not without the work', () => {
    expect(snapshotWith()).toMatchObject({ currentStage: 12, blockingTracks: [] })
    expect(snapshotWith({ patterns: 20 }).currentStage).toBeLessThan(12)
    expect(snapshotWith({ sessions: 4 }).currentStage).toBeLessThan(12)
    // The last stage is reading unspaced text at 350 characters a minute or more.
    expect(snapshotWith({ speed: 330 }).currentStage).toBeLessThan(12)
  })
})

describe('letters', () => {
  const inGroup = (id: string) => symbols.filter(({ groupId }) => groupId === id)

  it('has 44 entries in four groups', () => {
    expect(groups.map(({ id }) => inGroup(id).length)).toEqual([14, 10, 8, 12])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(44)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('teaches what the milestone asks for', () => {
    const ids = symbols.map(({ id }) => id)
    for (const id of [
      'vowels', 'hira-t', 'hira-r', 'dakuten', 'yoon', 'hira-long', 'geminate', 'moraic-n', 'devoicing',
      'kata-shi-tsu', 'kata-so-n', 'kata-long', 'kata-epenthesis-u', 'kata-epenthesis-o', 'kata-epenthesis-i',
      'pitch-flat', 'pitch-first', 'pitch-middle', 'pitch-last', 'pitch-verb-shift', 'kanji-sei',
    ]) {
      expect(ids).toContain(id)
    }
    // Kanji are taught in words, never as a list of readings.
    for (const { roles } of inGroup('kanji')) {
      expect(roles.flatMap(({ exampleScript, moreWords = [] }) => [exampleScript, ...moreWords]).length).toBeGreaterThan(1)
    }
  })

  it('writes the melody that the word has', () => {
    for (const { roles } of inGroup('pitch')) {
      for (const { exampleWord, exampleScript, moreWords = [] } of roles) {
        for (const { word, script } of [{ word: exampleWord, script: exampleScript }, ...moreWords]) {
          const melody = /\[(.+)\]/.exec(word)![1]!
          const [spoken] = heardIn(script!)!.spoken.split(' ')
          const beats = moraeOf(spoken!.replace('↓', "'"))
          const drop = beats.findIndex(({ isDrop }) => isDrop)
          const expected = beats.map((_, i) => (drop === 0 ? (i === 0 ? 'H' : 'L') : i === 0 || (drop !== -1 && i > drop) ? 'L' : 'H'))
          expect(melody.replace('-', ''), word).toBe(expected.join(''))
        }
      }
    }
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(confusableWith!.length).toBeGreaterThanOrEqual(3)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expect(text, text).not.toMatch(/\p{Script=Latin}/u)
    }
    for (const { exampleWord, exampleScript, exampleGlossL1, rivals, audioUrl, moreWords } of roles) {
      const words = [
        { word: exampleWord, script: exampleScript, glossL1: exampleGlossL1, rivals, audioUrl },
        ...moreWords!,
      ]
      for (const { word, script, glossL1, rivals: others, audioUrl: url } of words) {
        const { symbol: written } = parseMarkedWord(word)
        expect(others, word).toHaveLength(3)
        expect(new Set([...others!, written]).size, word).toBe(4)
        expectJapanese(script ?? word.replace(/[[\]]/g, ''))
        expectL1(glossL1!)
        expectClip(url)
      }
    }
  })

  it('offers the look-alikes of each word, with one right answer', () => {
    const now = new Date('2026-01-01T08:00:00.000Z')
    for (const symbol of symbols) {
      const progress = [markLetterIntroduced(createLetterProgress(symbol.id, 'he-ja', now), now)]
      const drills = buildLetterPracticeQueue({ ...pack.scriptSystem, symbols: [symbol] }, progress, { random: () => 0.4 })
      const choices = drills.flatMap((drill) => (drill.kind === 'sound_to_letter' ? [drill] : []))
      expect(choices.length, symbol.id).toBeGreaterThan(0)
      for (const { word, options, answer } of choices) {
        expect(options).toHaveLength(4)
        expect(options[answer]!.glyph).toBe(word.symbol)
      }
    }
  })
})

describe('lexicon', () => {
  const texts = units.map(({ text }) => text)

  it('has 242 different words in three tiers', () => {
    expect(units).toHaveLength(242)
    expect(new Set(units.map(({ id }) => id)).size).toBe(242)
    expect(new Set(texts).size).toBe(242)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([135, 70, 37])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-ja')).toBe(true)
  })

  it('covers numbers, counting, prices, time, dates, loanwords, compounds and the glue of a talk', () => {
    const needed =
      '一 二 三 四 五 六 七 八 九 十 百 千 一万 三百 六百 八百 三千 八千 一つ 二つ 三つ 四つ 五つ 六つ 七つ 八つ 九つ とお ' +
      '一人 二人 三人 一本 二枚 一杯 一匹 円 四時 七時 九時 一分 三分 半 一日 二日 三日 四日 五日 六日 七日 八日 九日 十日 ' +
      'コーヒー コンピューター ヒント ベッド マッチ クロス レストラン ホテル 食べる 飲む 行く 来る 見る 聞く 分かる 住む 通う 脱ぐ ' +
      'はい ええ うん そうですね なるほど へえ すみません よろしくお願いします お疲れ様です さすがですね 火山 電話 生ビール'
    for (const text of needed.split(' ')) expect(texts, text).toContain(text)
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectJapanese(unit.text)
    expectJapanese(item.exampleSentence)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    // The example has the word, perhaps in another form.
    expect(seed.tokenizeText!(item.exampleSentence).some(({ unitId }) => unitId === id)).toBe(true)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    expect(pack.trapTags).toContain(entry.trap)
    if (item.partsL1) expect(item.partsL1).toMatch(/^(\{|[א-ת]).* /)
    // One sign is missing, and there is something to mix it up with.
    expect(item.vowelSlots.split('_')).toHaveLength(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
    const missing = unit.text[item.vowelSlots.indexOf('_')]!
    expect(item.slotRivals!.length).toBeGreaterThanOrEqual(2)
    expect(item.slotRivals).not.toContain(missing)
  })
})

describe('sound pairs', () => {
  const { pairs, audioUrl } = seed.hvpt

  it('has 18 pairs of length, held breath, melody and numbers, each in four voices', () => {
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      'おばさん/おばあさん', 'おじさん/おじいさん', 'ビル/ビール', 'ここ/こうこう', 'くろ/くうろ', 'きて/きって', 'いか/いっか',
      'さか/さっか', 'おと/おっと', 'きねん/きんえん', '雨は好き/飴は好き', '箸がある/橋がある', '橋がある/端がある',
      '牡蠣がある/柿がある', 'よっか/ようか', 'いち/しち', 'さんびゃく/ろっぴゃく', 'みっつ/むっつ',
    ])
    for (const { words, meaningsL1 } of pairs) {
      // Two words may have the same letters above them, so the meaning has to tell them apart.
      expect(new Set(meaningsL1).size, words[0]).toBe(2)
      meaningsL1!.forEach(expectL1)
      const [first, second] = words.map((word) => heardIn(word)!.spoken)
      expect(first).not.toBe(second)
    }
    expect(SPEAKERS).toHaveLength(4)
    const urls = hvptClips.map(({ word, speakerId }) => audioUrl(word, speakerId))
    expect(new Set(urls).size).toBe(urls.length)
    urls.forEach(expectClip)
    for (const { word, speakerId } of hvptClips) {
      expect(seed.clipInfo!(audioUrl(word, speakerId))!.speakerId).toBe(speakerId)
    }
  })
})

describe('patterns', () => {
  it('has 33 topics: 20 sentence patterns and 13 exchanges, with the most useful first', () => {
    expect(frames).toHaveLength(20)
    expect(exchanges).toHaveLength(13)
    expect(seed.patterns.slice(0, 4).map(({ id }) => id)).toEqual([
      'call-coffee', 'call-nice-to-meet', 'prices', 'call-how-much',
    ])
    expect(frames.map(({ id }) => id).sort()).toEqual(patternSources.map(({ id }) => id).sort())
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl, replyHeard } = item.exchange!
    for (const text of [call, reply]) expectJapanese(text)
    for (const textL1 of [callL1, replyL1, item.contrastTipL1]) expectL1(textL1)
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url)
    expectSound(callHeard!.soundL1)
    expectSound(replyHeard!.soundL1)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { frame, contrastTipL1, intro, drills, imitations } = item
    expect(frame).toMatch(/\[[^\]]+\]/)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl)
    intro.chunks.forEach(expectJapanese)
    expectSound(intro.heard!.soundL1)
    for (const slot of intro.slotIndices) expect(intro.chunks[slot]).toBeDefined()
    expect(drills).toHaveLength(5)
    for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
      const [model] = acceptedVariants
      expectL1(cueL1)
      expect(model).toHaveLength(countFrameSlots(sentence))
      expect(model!.every((chunk) => tiles.includes(chunk)), sentence).toBe(true)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(tiles[0], sentence).not.toBe(model![0])
      expectJapanese(fillFrame(sentence, model!))
      tiles.forEach(expectJapanese)
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectJapanese(sentence)
      expectL1(questionL1)
      options.forEach(expectL1)
      expect(options[0]).not.toBe(options[1])
      expectClip(audioUrl)
      expectSound(heard!.soundL1)
    }
  })
})

describe('passages', () => {
  it('has ten, for stages 1 to 10', () => {
    expect(seed.passages.map(({ fromStage }) => fromStage)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))('%s is complete', (_, passage) => {
    const text = passage.phrases.map((phrase) => phrase.text).join('')
    const report = verifyLexicalCoverage(text, knownWords, pack, 'fluency')
    expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
    expect(passage.verifiedCoverage).toBe(report.coverageRatio)
    expect(passage.unitCount).toBe(countCharacters(text))
    expect(passage.unitCount).toBeGreaterThanOrEqual(160)
    expect(passage.unitCount).toBeLessThanOrEqual(240)
    expectJapanese(passage.title)
    for (const cue of passage.speakingCues) {
      expectJapanese(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownWords.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard, tokens } = phrase
      expectJapanese(phraseText)
      expect(joinTokens(tokens!)).toBe(phraseText)
      for (const { surface, ruby, unitId } of tokens!) {
        if (!/\p{L}/u.test(surface)) continue
        // Furigana for every word with kanji, and only for those.
        if (/\p{Script=Han}/u.test(surface)) expect(ruby, surface).toMatch(/^[\p{Script=Hiragana}ー]+$/u)
        else expect(ruby, surface).toBeUndefined()
        if (unitId) expect(units.find(({ id }) => id === unitId)!.text).toBe(pack.lemmatize(surface))
      }
      expectL1(glossL1)
      expectSound(heard!.soundL1)
      expect(stripProsody(prosodyMarkup!)).toBe(phraseText)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
    for (const { prompt, modelAnswer } of passage.comprehensionQuestions) {
      expectL1(prompt)
      expectJapanese(modelAnswer)
    }
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s explains every word, part by part as it can be tapped',
    (_, { phrases }) => {
      const text = phrases.map((phrase) => phrase.text).join('')
      for (const word of pack.tokenize(text)) {
        const explanation = seed.explainWord!(word)
        expect(explanation, word).not.toBeNull()
        expectL1(explanation!.glossL1)
        if (explanation!.noteL1) expectL1(explanation!.noteL1)
      }
    },
  )

  it('keeps eight probe passages in plain print, and 30 probe words, out of practice', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    expect(seed.probePassages.every((probe) => !('phrases' in probe))).toBe(true)
    const practiced = new Set(seed.passages.map(({ title }) => title))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join('')
      expect(practiced.has(title)).toBe(false)
      expect(text + title).not.toMatch(/[()|\s\p{Script=Latin}]/u)
      const report = verifyLexicalCoverage(text, knownWords, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
      for (const { prompt, modelAnswer } of comprehensionQuestions) {
        expectL1(prompt)
        expectJapanese(modelAnswer)
      }
    }
    const { probe: _, passages, ...rest } = audioJobs
    const practicedText = [
      ...Object.values(rest).flat().map(({ text }) => text),
      ...passages.flatMap(({ phrases }) => phrases),
      ...units.map(({ id }) => seed.catalog[id]!.exampleSentence),
    ]
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expect(practicedText.some((practiced) => practiced.includes(text)), text).toBe(false)
      expectClip(audioUrl)
    }
    for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds]) {
      expect(units.some((unit) => unit.id === id), id).toBe(true)
    }
  })
})

describe('drops', () => {
  it.each([
    ['今日は忙しいです。', '*今日*は忙しいです。'],
    ['コーヒーを飲みます。', 'コー*ヒ*ーを飲みます。'],
    ['友達と話します。', '友達と話し*ま*す。'],
    ['電車で行きます、はい。', '電車で行き*ま*す、*は*い。'],
  ])('%s', (text, markup) => {
    expect(markBeats(text)).toBe(markup)
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order, linked from every sound pair, trap and pattern', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    expect(cards.filter(({ trackId }) => trackId === 'patterns')).toHaveLength(7)
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...units.filter((unit) => unit.transferTrapTag).map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    expect(missing).toEqual([])
    const linkedPatterns = cards.flatMap(({ relatedTags }) => relatedTags).filter((tag) => tag.startsWith('pattern:'))
    expect(new Set(linkedPatterns)).toEqual(new Set(frames.map(({ id }) => `pattern:${id}`)))
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills } = card
    for (const text of [titleL1, summaryL1, hebrewContrastL1, ...explanationBlocks.map((b) => b.ruleL1)]) {
      expectL1(text)
    }
    for (const { target, glossL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectJapanese(target)
      expectL1(glossL1)
      expectClip(audioUrl)
    }
    expect(drills).toHaveLength(5)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(new Set(drill.options).size).toBe(drill.options.length)
        expect(drill.options[drill.answer]).toBe(drill.word)
        expectClip(drill.audioUrl)
        continue
      }
      const [model] = drill.acceptedVariants
      expectL1(drill.cueL1)
      expect(model).toHaveLength(countFrameSlots(drill.frame))
      expect(model!.every((chunk) => drill.tiles.includes(chunk)), drill.frame).toBe(true)
      expect(drill.tiles.length).toBeGreaterThan(model!.length)
      expect(drill.tiles[0], drill.frame).not.toBe(model![0])
    }
  })
})

describe('audio manifest', () => {
  const clips = Object.entries(audioManifest.clips)

  it('describes exactly the clips that the content asks for', () => {
    const { passages, ...single } = audioJobs
    const asked = [...Object.values(single).flat(), ...passages].map(({ path }) => path)
    expect(new Set(asked).size).toBe(asked.length)
    expect(clips.map(([id]) => id).sort()).toEqual(asked.sort())
  })

  it('names a file, a source and a voice for each, and accounts for every file', () => {
    for (const [id, { path, speakerId }] of clips) {
      expect(existsSync(`public/audio/he-ja/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^ja-(f1|m1|f1-slow|m1-fast)$/)
    }
    const files = readdirSync('public/audio/he-ja', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices ordinary text, without brackets or spaces', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[|()]|\p{Script=Han} \p{Script=Han}|[ぁ-ん] [ぁ-ん]/u)
    expect(new Set(clips.map(([, { speakerId }]) => speakerId)).size).toBe(4)
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
