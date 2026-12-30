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
import { joinTokens, countCharacters } from '../../engine/cjkReading'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack, listLanguagePacks } from '../allPacks'
import { soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { exchangeSources, patternSources } from './seed/patternSources'
import { foundationSources } from './seed/foundationSources'
import { passageSources } from './seed/passageSources'
import { probeSources } from './seed/probeSources'
import { heardIn, print } from './seed/chineseText'
import { markBeats } from './seed/prosody'
import { SPEAKERS, hvptClips } from './seed/seedHvpt'
import { knownWords, wordTable } from './seed/wordTable'
import { hebrewSyllable, pinyinOf, syllablesOf } from './sounds'

const pack = getLanguagePack('he-zh')
const seed = getSeedPack('he-zh')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem

const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)

/** L1 wording: Hebrew, with everything in other letters marked in braces. */
const expectL1 = (textL1: string) => {
  // An amount or a time in digits is a whole cue here.
  expect(textL1).toMatch(/[א-ת]|^[\d.,:]+$/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Latin}{}]/u)
}
const expectChinese = (text: string) => {
  expect(text, text).toMatch(/\p{Script=Han}/u)
  expect(text, text).not.toMatch(/[א-ת(){}]/)
  // Words are marked with spaces in the sources only.
  expect(text, text).not.toMatch(/\p{Script=Han} | \p{Script=Han}/u)
}
/** Pointed Hebrew letters, with nothing left of the pinyin. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0590-\u05ff ,.:!?-]+$/)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-zh\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({
    source: 'synthetic_voice',
    dialect: 'mandarin',
  })
}

describe('pack', () => {
  it('fades spaces and pinyin, and measures characters', () => {
    expect(pack).toMatchObject({
      l2Code: 'zh-CN',
      targetDir: 'ltr',
      l1Dir: 'rtl',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'none',
      spacingAid: 'fading_word_spaces',
      rubyAid: 'fading_ruby',
      readingSpeedUnit: 'cpm',
      displayNameL1: 'סינית מנדרינית',
    })
  })

  it('leaves the packs in alphabets without either support, but for the gloss of Yiddish', () => {
    for (const { pairId, spacingAid = 'none', rubyAid = 'none' } of listLanguagePacks()) {
      if (!['he-zh', 'he-ja', 'he-yi'].includes(pairId)) expect([spacingAid, rubyAid], pairId).toEqual(['none', 'none'])
    }
  })

  it('finds the words of a text without spaces', () => {
    expect(pack.tokenize('我昨天买的书，1,200块！OK吗？')).toEqual(['我', '昨天', '买', '的', '书', '1,200', '块', 'OK', '吗'])
    expect(pack.tokenize('十一点我很累')).toEqual(['十一', '点', '我', '很', '累'])
  })

  it('knows which words of any text the learner has a record of', () => {
    const [i, , , coffee] = seed.tokenizeText!('我想喝咖啡')
    expect([i!.unitId, coffee!.unitId]).toEqual(['wo3', 'ka1fei1'])
    expect(seed.tokenizeText!('。蛋糕').map(({ unitId }) => unitId)).toEqual([undefined, undefined])
  })

  it('puts a text together again exactly, whatever is in it', () => {
    for (const text of ['他说：“好！” ', 'nǐ hǎo · 你好 (abc) 龘', '……', 'שלום 你']) {
      expect(joinTokens(seed.tokenizeText!(text))).toBe(text)
    }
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
  ...lexiconSources.flatMap(({ example, counted = [] }) => [example].concat(counted)),
]

describe('words', () => {
  it('are found in every text exactly where the source marks them', () => {
    expect(markedTexts.length).toBeGreaterThan(700)
    const wrong = markedTexts.flatMap((source) => {
      const expected = source.split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')
      const found = pack.tokenize(print(source)).join(' ')
      // Brackets may stand inside a word, as in `[电]脑`.
      return expected === found || source.includes('[') ? [] : [`${expected} / ${found}`]
    })
    expect(wrong).toEqual([])
  })

  it('all have a pronunciation and, unless they are bare characters, a meaning', () => {
    for (const [word, { numbered, glossL1 }] of wordTable) {
      expect(numbered, word).toMatch(/^([a-z]+[1-5]_?)+$/)
      expect(pinyinOf(numbered), word).not.toMatch(/\d/)
      if (glossL1) expect(glossL1, word).toMatch(/[א-ת]/)
      for (const { letters } of syllablesOf(numbered)) expectSound(hebrewSyllable(letters))
    }
    for (const source of markedTexts) {
      for (const word of pack.tokenize(print(source))) expect(wordTable.has(word), `${word} in ${source}`).toBe(true)
    }
  })
})

describe('sounds', () => {
  it.each([
    ['你好', 'nǐ hǎo', 'ní hǎo'],
    ['不是', 'bù shì', 'bú shì'],
    ['一个', 'yī gè', 'yí gè'],
    ['一天', 'yī tiān', 'yì tiān'],
    ['水果', 'shuǐguǒ', 'shuíguǒ'],
    ['可以', 'kěyǐ', 'kéyǐ'],
    ['忙不忙', 'máng bù máng', 'máng bu máng'],
    ['一共', 'yīgòng', 'yígòng'],
  ])('%s is written %s and said %s', (text, standard, spoken) => {
    expect(heardIn(text)).toMatchObject({ standard, spoken })
  })

  it.each(['今天', '听不懂', '星期一', '第一次', '三月一号', '不忙', '去过'])(
    '%s is said as it is written',
    (text) => expect(heardIn(text)).not.toHaveProperty('standard'),
  )

  it('sounds like this in Hebrew letters', () => {
    const inHebrew = (text: string) => heardIn(text)!.soundL1.normalize()
    expect(inHebrew('你好')).toBe('נִי חַאוֹ'.normalize())
    // The hidden vowels are written out.
    expect(inHebrew('六')).toBe('לְיוֹאוּ'.normalize())
    expect(inHebrew('水')).toBe('שׁוּאֵיי'.normalize())
    // `u` after `q` is not the `u` after `zh`.
    expect(inHebrew('去')).toBe('צ׳ִיוּ'.normalize())
    expect(inHebrew('住')).toBe('ג׳וּ'.normalize())
  })

  it('does not change a tone across punctuation', () => {
    expect(heardIn('很好，你呢？')!.spoken).toBe('hén hǎo nǐ ne')
  })

  it('explains what the pinyin hides', () => {
    expect(soundNote('liu4')).toContain('{iou}')
    expect(soundNote('shui3')).toContain('{uei}')
    expect(soundNote('qu4')).toContain('{ü}')
    for (const numbered of ['hao3', 'shu1', 'ma1ma5']) expect(soundNote(numbered)).toBeNull()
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
    // HSK 1-2, 3, 4 and 5-6.
    for (const stage of [1, 2, 3, 4, 5]) isWithin(stage, 25, 60)
    for (const stage of [6, 7]) isWithin(stage, 60, 85)
    for (const stage of [8, 9]) isWithin(stage, 80, 110)
    isWithin(10, 125, 140)
    expect(speeds[11]).toBe(150)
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
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-zh', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-zh', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-zh'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-zh',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: changes.speed ?? 155,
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
        pairId: 'he-zh',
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
    // The last stage is reading unspaced text at 150 characters a minute or more.
    expect(snapshotWith({ speed: 140 }).currentStage).toBeLessThan(12)
  })
})

describe('letters', () => {
  const inGroup = (id: string) => symbols.filter(({ groupId }) => groupId === id)

  it('has 40 entries in four groups', () => {
    expect(groups.map(({ id }) => inGroup(id).length)).toEqual([13, 8, 12, 7])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(40)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('teaches what the milestone asks for', () => {
    expect(inGroup('radicals').map(({ glyph }) => glyph).sort()).toEqual([...'氵忄讠口亻扌女日木辶钅饣'].sort())
    const taught = inGroup('families').flatMap(({ glyph, forms = [] }) => [glyph, ...forms.map((form) => form.glyph)])
    for (const character of '青清情晴请猜马妈吗骂码包抱饱跑人入未末买卖大太') expect(taught, character).toContain(character)
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(confusableWith!.length).toBeGreaterThanOrEqual(3)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expect(text.replace(/\{[^}]*\}/g, ''), text).not.toMatch(/[\p{Script=Latin}{}]/u)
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
        expectChinese(script!)
        expectL1(glossL1!)
        expectClip(url)
      }
    }
  })

  it('offers the look-alikes of each word, with one right answer', () => {
    const now = new Date('2026-01-01T08:00:00.000Z')
    for (const symbol of symbols) {
      const progress = [markLetterIntroduced(createLetterProgress(symbol.id, 'he-zh', now), now)]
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

  it('has 241 different words in three tiers', () => {
    expect(units).toHaveLength(241)
    expect(new Set(units.map(({ id }) => id)).size).toBe(241)
    expect(new Set(texts).size).toBe(241)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([120, 73, 48])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-zh')).toBe(true)
  })

  it('has an example of all 20 pairs of tones', () => {
    const examples = [
      '今天', '中国', '开始', '工作', '桌子', '明天', '学习', '牛奶', '学校', '孩子',
      '老师', '美国', '水果', '好看', '喜欢', '上班', '问题', '电影', '再见', '谢谢',
    ]
    const pairs = examples.map((text) => {
      const { numbered } = lexiconSources.find((entry) => entry.text === text)!
      return syllablesOf(numbered).map(({ tone }) => tone).join('')
    })
    expect([...pairs].sort()).toEqual([1, 2, 3, 4].flatMap((a) => [1, 2, 3, 4, 5].map((b) => `${a}${b}`)))
  })

  it('covers numbers, counting, prices, time, compounds, address and the glue of a talk', () => {
    const needed =
      '零 一 二 三 四 五 六 七 八 九 十 两 百 千 万 个 本 只 张 条 杯 块 毛 点 半 刻 差 年 月 号 星期一 星期天 ' +
      '电脑 手机 火山 冰箱 火车 电话 东西 您 老师 师傅 老板 阿姨 叔叔 美女 帅哥 不好意思 对不起 不太方便 ' +
      '考虑一下 哪里哪里 别客气 我来吧 那个 就是 其实 反正 然后 挺'
    for (const text of needed.split(' ')) expect(texts, text).toContain(text)
  })

  it('counts a noun with the word that goes with it, and shows what a compound is made of', () => {
    const tipOf = (text: string) => seed.catalog[units.find((unit) => unit.text === text)!.id]!
    expect(tipOf('书').tipL1).toContain('{一本书}')
    expect(tipOf('猫').tipL1).toContain('{一只猫}')
    expect(tipOf('路').tipL1).toContain('{一条路}')
    expect(tipOf('电脑').partsL1).toBe('{电} חשמל + {脑} מוח')
    expect(tipOf('火车').partsL1).toBe('{火} אש + {车} רכב')
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectChinese(unit.text)
    expectChinese(item.exampleSentence)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    expect(pack.trapTags).toContain(entry.trap)
    if (item.partsL1) expect(item.partsL1).toMatch(/^(\{|[א-ת]).* /)
    // One character is missing, and there is something to mix it up with.
    expect(item.vowelSlots.split('_')).toHaveLength(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
    const missing = unit.text[item.vowelSlots.indexOf('_')]!
    expect(item.slotRivals!.length).toBeGreaterThanOrEqual(2)
    expect(item.slotRivals).not.toContain(missing)
  })
})

describe('sound pairs', () => {
  const { pairs, audioUrl } = seed.hvpt

  it('has 21 pairs of tones, sounds, questions and numbers, each by four people', () => {
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      '妈/骂', '麻/马', '妈/麻', '买/卖', '汤/糖', '睡觉/水饺', '老师/美国', '水果/牛奶', '牛奶/老师', '工作/学校',
      '爸/怕', '在/菜', '去/住', '是/四', '六/路', '水/书', '他忙。/他忙吗？', '今天热。/今天热吗？',
      '四/十', '十四/四十', '二/两',
    ])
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
  it('has 36 topics: 25 sentence patterns and eleven exchanges, with the most useful first', () => {
    expect(frames).toHaveLength(25)
    expect(exchanges).toHaveLength(11)
    expect(seed.patterns.slice(0, 4).map(({ id }) => id)).toEqual([
      'call-eaten-yet', 'sandhi-chunks', 'numbers-prices', 'call-how-much',
    ])
    expect(frames.map(({ id }) => id).sort()).toEqual(patternSources.map(({ id }) => id).sort())
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl, replyHeard } = item.exchange!
    for (const text of [call, reply]) expectChinese(text)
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
    intro.chunks.forEach(expectChinese)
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
      // Some ask what happens to a tone, or how it is written. Those have no sentence to fill in.
      if (/\p{Script=Han}/u.test(model![0]!)) expectChinese(fillFrame(sentence, model!))
      else expect(model![0]).toMatch(/^([א-ת ]+|[\p{Script=Latin} ]+)$/u)
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectChinese(sentence)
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
    expect(passage.unitCount).toBeGreaterThanOrEqual(140)
    expect(passage.unitCount).toBeLessThanOrEqual(210)
    expectChinese(passage.title)
    for (const cue of passage.speakingCues) {
      expectChinese(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownWords.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard, tokens } = phrase
      expectChinese(phraseText)
      expect(joinTokens(tokens!)).toBe(phraseText)
      for (const { surface, ruby, unitId } of tokens!) {
        if (!/\p{L}/u.test(surface)) continue
        expect(ruby, surface).toMatch(/\p{Script=Latin}/u)
        if (unitId) expect(units.find(({ id }) => id === unitId)!.text).toBe(surface)
      }
      expectL1(glossL1)
      expectSound(heard!.soundL1)
      expect(stripProsody(prosodyMarkup!)).toBe(phraseText)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    // Somewhere the voice does not say what the pinyin says.
    expect(passage.phrases.some(({ heard }) => heard?.standard)).toBe(true)
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
    for (const { prompt, modelAnswer } of passage.comprehensionQuestions) {
      expectL1(prompt)
      expectChinese(modelAnswer)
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
        expectChinese(modelAnswer)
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

describe('beats', () => {
  it.each([
    ['我明天在公司开会。', '我明天在公司开*会*。'],
    ['你吃了吗？', '你*吃*了吗？'],
    ['我喜欢喝茶，也喜欢孩子。', '我喜欢喝*茶*，也喜欢*孩*子。'],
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
      expectChinese(target)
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
      expect(existsSync(`public/audio/he-zh/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^zh-[mf][123]$/)
    }
    const files = readdirSync('public/audio/he-zh', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices ordinary text, without brackets or spaces', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[|()]|\p{Script=Han} \p{Script=Han}/u)
    expect(new Set(clips.map(([, { speakerId }]) => speakerId)).size).toBe(5)
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
