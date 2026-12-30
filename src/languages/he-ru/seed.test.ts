import { existsSync, readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { hasScriptChecks } from '../../engine/conductor'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import {
  buildLetterPracticeQueue,
  createLetterProgress,
  markLetterIntroduced,
  parseMarkedWord,
} from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot, fillFrame } from '../../engine/patterns'
import { splitSentences, stripProsody } from '../../engine/prosody'
import { fadeStress, hasStressMark, marksToKeep, splitWords, stripStress } from '../../engine/stress'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { pronunciationNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { patternSources } from './seed/patternSources'
import { markBeats } from './seed/prosody'
import { knownLemmas } from './seed/wordForms'

const pack = getLanguagePack('he-ru')
const seed = getSeedPack('he-ru')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem
const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)

/** L1 wording: Hebrew, with everything in other letters marked in braces. */
const expectL1 = (textL1: string) => {
  expect(textL1).toMatch(/[א-ת]/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Cyrillic}\p{Script=Latin}{}]/u)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-ru\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({ source: 'synthetic_voice', dialect: 'standard' })
}
const VOWELS = /[аеёиоуыэюя]/gi
/** Without a stress of their own: a preposition, and the verb in {не́ было}. */
const UNSTRESSED = new Set(['обо', 'было'])
/** Every word of more than one syllable says where its stress is, once. */
const expectStressed = (marked: string) => {
  const text = marked.replace(/[[\]]/g, '')
  expect(text, text).toMatch(/\p{Script=Cyrillic}/u)
  expect(text, text).not.toMatch(/\p{Script=Latin}/u)
  for (const word of splitWords(text).filter((_, i) => i % 2 === 1)) {
    const vowels = word.match(VOWELS)?.length ?? 0
    const marks = word.split('\u0301').length - 1 + (word.match(/ё/gi)?.length ?? 0)
    if (vowels > 1 && !UNSTRESSED.has(word)) expect(marks, word).toBe(1)
    else expect(marks, word).toBeLessThanOrEqual(1)
    expect(word, word).not.toMatch(/[^аеиоуыэюя]\u0301/i)
  }
}

describe('pack', () => {
  it('is read from the start, with stress marks that fade', () => {
    expect(pack).toMatchObject({
      targetDir: 'ltr',
      l1Dir: 'rtl',
      scriptPolicy: 'native_only',
      stressPolicy: 'progressive_fade',
      displayNameL1: 'רוסית',
    })
    for (const other of ['he-en', 'he-ar']) {
      expect(getLanguagePack(other).stressPolicy ?? 'none').toBe('none')
    }
    expect(hasScriptChecks(pack, 1)).toBe(false)
    expect(hasScriptChecks(pack, 2)).toBe(true)
  })

  it('brings its own upright and italic letters', () => {
    for (const file of ['literata-cyrillic', 'literata-cyrillic-italic']) {
      expect(statSync(`public/fonts/${file}.woff2`).size).toBeGreaterThan(10_000)
    }
  })

  it('finds the dictionary form of a word, and does not guess for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('В го́роде, по-ру́сски! Пёс')).toEqual(['в', 'город', 'по-русски', 'пес'])
    expect(lemmas('рестораном собаками аккуратная')).toEqual(['ресторан', 'собака', 'аккуратный'])
    expect(lemmas('почти водка')).toEqual(['почти', 'водка'])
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

  it('asks for reading speeds that suit Russian', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    expect(speeds.slice(0, 3).every((speed) => speed >= 45 && speed <= 55)).toBe(true)
    expect(speeds[5]).toBeGreaterThanOrEqual(85)
    expect(speeds[5]).toBeLessThanOrEqual(100)
    expect(Math.max(...speeds)).toBeLessThanOrEqual(160)
    expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
  })

  it('reaches stage 12 with everything in the pack done', () => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    const snapshot = computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-ru', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-ru', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(
        seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }]),
      ),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.map(({ id }) => ({
        ...createPatternProgress(id, 'he-ru'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-ru',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 160,
          readingSpeedUnit: 'wpm' as const,
          comprehensionRatio: 1,
          semanticMeanRtMs: 700,
          semanticCvrt: 0.2,
          prunedSpeechRateSpm: 200,
          meanLengthOfRun: 11,
          midClausePausesPerMin: 5,
        },
      ],
      sessions: Array.from({ length: 30 }, (_, i) => ({
        id: `s${i}`,
        pairId: 'he-ru',
        dateIso: iso,
        mode: 'full' as const,
        completedBlocks: ['reading', 'speaking', `passage:${seed.passages[i % 10]!.id}`],
        durationSec: 800,
      })),
      now,
    })
    expect(snapshot).toMatchObject({ currentStage: 12, blockingTracks: [] })
  })
})

describe('letters', () => {
  const inGroup = (id: string) => symbols.filter(({ groupId }) => groupId === id)

  it('has all 33 letters once, in five groups', () => {
    expect(groups.map(({ id }) => inGroup(id).map(({ glyph }) => glyph).join(''))).toEqual([
      'ВНРСУХ', 'ТПИДГ', 'АОЭЫЯЁЮЕ', 'КМБЗЛФЖШЦЧЩЙ', 'ЬЪ',
    ])
    const alphabet = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'
    expect(symbols.map(({ glyph }) => glyph).sort()).toEqual([...alphabet].sort())
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(33)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('shows capital, small and italic forms, and warns of the five that change', () => {
    for (const { glyph, secondaryGlyph, forms, groupId } of symbols) {
      expect(forms!.map(({ labelL1 }) => labelL1)).toEqual(['דפוס גדול', 'דפוס קטן', 'נטוי'])
      expect(secondaryGlyph).toBe(glyph.toLowerCase())
      const [, , italic] = forms!
      expect(italic).toMatchObject({ glyph: secondaryGlyph, isItalic: true })
      expect(italic!.isTrap === true, glyph).toBe(groupId === 'italic-traps')
      if (italic!.isTrap) expectL1(italic!.noteL1!)
    }
  })

  it('trains print against italics on those five', () => {
    const now = new Date('2026-01-01T08:00:00.000Z')
    const progress = symbols.map(({ id }) =>
      markLetterIntroduced(createLetterProgress(id, 'he-ru', now), now),
    )
    let state = 5
    const random = () => (state = (state * 16807) % 2147483647) / 2147483647
    const drills = symbols.flatMap(({ id: symbolId }) =>
      buildLetterPracticeQueue(pack.scriptSystem, progress, { symbolId, random, limit: 12 }),
    )
    const italic = drills.filter(
      (drill) =>
        drill.kind === 'case_form_match' &&
        (drill.isShownItalic || drill.options.some(({ isItalic }) => isItalic)),
    )
    expect(new Set(italic.map(({ symbolId }) => symbolId))).toEqual(new Set(['t', 'p', 'i', 'd', 'g']))
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { glyph, secondaryGlyph, roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(roles.length).toBeGreaterThan(0)
    expect(confusableWith!.length).toBeGreaterThan(0)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expectL1(text)
    }
    for (const { exampleWord, exampleGlossL1, audioUrl, moreWords } of roles) {
      expectL1(exampleGlossL1)
      expect(moreWords!.length).toBeGreaterThan(0)
      for (const { word, audioUrl: url, alsoFitIds } of [
        { word: exampleWord, audioUrl, alsoFitIds: roles[0]!.alsoFitIds },
        ...moreWords!,
      ]) {
        expect([glyph, secondaryGlyph], word).toContain(stripStress(parseMarkedWord(word).symbol))
        expectStressed(word)
        expectClip(url)
        for (const id of alsoFitIds ?? []) expect(symbols.some((other) => other.id === id), id).toBe(true)
      }
    }
  })
})

describe('lexicon', () => {
  it('has 216 words: 25 known from Hebrew, and all nine false friends', () => {
    expect(units).toHaveLength(216)
    expect(new Set(units.map(({ id }) => id)).size).toBe(216)
    expect(new Set(units.map(({ text }) => text)).size).toBe(216)
    expect(
      units.filter(({ transferTrapTag }) => transferTrapTag === 'false_friend').map(({ text }) => text).sort(),
    ).toEqual(
      ['бабушка', 'бардак', 'фарш', 'жук', 'чемодан', 'магазин', 'фамилия', 'симпатичный', 'аккуратный'].sort(),
    )
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-ru')).toBe(true)
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectStressed(entry.stressed)
    expectStressed(entry.example)
    expect(item.stressedForm).toBe(entry.stressed)
    expect(unit.text).toBe(stripStress(entry.stressed))
    expect(hasStressMark(unit.text)).toBe(false)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    // The blanks stand for whole letters, with the mark if there is one.
    const slots = item.vowelSlots.split('_').length - 1
    expect(slots, item.vowelSlots).toBeGreaterThanOrEqual(1)
    expect(slots).toBeLessThanOrEqual(2)
    expect(stripStress(item.vowelSlots)).toHaveLength(unit.text.length)
  })
})

describe('sound pairs', () => {
  it('has nine pairs in four voicings by two people, and three of numbers in two', () => {
    const { pairs, speakerIds, audioUrl } = seed.hvpt
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      'мат/мать', 'брат/брать', 'вес/весь', 'у́гол/у́голь', 'стал/сталь', 'был/бил', 'мыл/мил',
      'за́мок/замо́к', 'ре́ки/реки́', 'двена́дцать/два́дцать', 'пятна́дцать/пятьдеся́т',
      'шестна́дцать/шестьдеся́т',
    ])
    expect(speakerIds).toHaveLength(4)
    const urls = pairs.flatMap(({ words, speakerIds: own = speakerIds }) =>
      words.flatMap((word) => own.map((speaker) => audioUrl(word, speaker))),
    )
    expect(new Set(urls).size).toBe(72 + 12)
    urls.forEach(expectClip)
  })
})

describe('patterns', () => {
  it('has 28 topics: 21 sentence patterns and the social exchanges', () => {
    expect(frames).toHaveLength(21)
    expect(exchanges).toHaveLength(7)
    // In the order in which learners come to control them.
    expect(frames.map(({ id }) => id)).toEqual(patternSources.map(({ id }) => id))
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectStressed(text)
    for (const textL1 of [callL1, replyL1, item.contrastTipL1]) expectL1(textL1)
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { frame, contrastTipL1, intro, drills, imitations } = item
    expect(frame).toMatch(/\[[^\]]+\]/)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl)
    for (const chunk of intro.chunks) expectStressed(chunk)
    for (const slot of intro.slotIndices) expect(intro.chunks[slot]).toBeDefined()
    expect(drills).toHaveLength(5)
    for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
      const [model] = acceptedVariants
      expectL1(cueL1)
      expect(model).toHaveLength(countFrameSlots(sentence))
      expect(model!.every((chunk) => tiles.includes(chunk)), sentence).toBe(true)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(tiles[0], sentence).not.toBe(model![0])
      for (const tile of tiles) expectStressed(tile)
      expectStressed(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl } of imitations) {
      expectStressed(sentence)
      expectL1(questionL1)
      options.forEach(expectL1)
      expect(options[0]).not.toBe(options[1])
      expectClip(audioUrl)
    }
  })
})

describe('passages', () => {
  it('has ten, for stages 1 to 10', () => {
    expect(seed.passages.map(({ fromStage }) => fromStage)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))('%s is complete', (_, passage) => {
    const text = passage.phrases.map((phrase) => phrase.text).join(' ')
    const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
    expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
    expect(passage.verifiedCoverage).toBe(report.coverageRatio)
    expect(passage.unitCount).toBeGreaterThanOrEqual(120)
    expect(passage.unitCount).toBeLessThanOrEqual(170)
    expectStressed(passage.title)
    for (const cue of passage.speakingCues) {
      expectStressed(cue)
      expect(knownLemmas.has(pack.lemmatize(cue)), cue).toBe(true)
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const { text: phrase, prosodyMarkup, glossL1, startMs, endMs } of passage.phrases) {
      expectStressed(phrase)
      expectL1(glossL1)
      expect(stripProsody(prosodyMarkup!)).toBe(phrase)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
    for (const { prompt, modelAnswer } of passage.comprehensionQuestions) {
      expectL1(prompt)
      expectStressed(modelAnswer)
    }
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s explains every word, and loses its marks step by step',
    (_, { phrases }) => {
      const text = phrases.map((phrase) => phrase.text).join(' ')
      for (const word of splitWords(text).filter((_, i) => i % 2 === 1)) {
        const explanation = seed.explainWord!(word)
        expect(explanation, word).not.toBeNull()
        expectL1(explanation!.glossL1)
        if (explanation!.noteL1) expectL1(explanation!.noteL1)
      }
      const targets = new Set(
        units
          .filter(({ id }) => phrases.some(({ unitIds }) => unitIds.includes(id)))
          .map((unit) => pack.lemmatize(unit.text)),
      )
      const marks = ([1, 2, 3] as const).map(
        (pass) => fadeStress(text, pass, pack.stressPolicy, marksToKeep(pack, targets)).split('\u0301').length - 1,
      )
      expect(marks[0]).toBeGreaterThan(50)
      expect(marks[1]! / marks[0]!).toBeGreaterThan(0.15)
      expect(marks[1]! / marks[0]!).toBeLessThan(0.65)
      expect(marks[2]).toBe(0)
    },
  )

  it('meets a unit about an ending only in that form', () => {
    const met = (text: string) =>
      seed.passages.flatMap(({ phrases }) => phrases).find((phrase) => phrase.text === text)!.unitIds
    expect(met('хо́дит со мной на рабо́ту.')).toContain('na-rabotu')
    expect(met('хо́дит со мной на рабо́ту.')).not.toContain('na-rabote')
    expect(met('Брат ещё на рабо́те,')).toContain('na-rabote')
  })

  it('keeps eight probe passages, without marks, and 30 probe words out of practice', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    const practiced = new Set(seed.passages.map(({ title }) => stripStress(title)))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join(' ')
      expect(practiced.has(title)).toBe(false)
      expect(hasStressMark(text + title)).toBe(false)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
    }
    const { probe: _, passages, ...rest } = audioJobs
    const practicedText = [...Object.values(rest).flat().map(({ text }) => text), ...passages.flatMap(({ phrases }) => phrases)]
    const words = new Set(practicedText.flatMap((text) => pack.tokenize(stripStress(text).toLowerCase())))
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expect(words.has(text), text).toBe(false)
      expect(hasStressMark(text)).toBe(false)
      expectClip(audioUrl)
    }
    for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds]) {
      expect(units.some((unit) => unit.id === id), id).toBe(true)
    }
  })
})

describe('what a word sounds like', () => {
  it.each([
    ['молоко́', '״אַ״'], ['река́', '״אִי״'], ['го́род', 'ט׳'], ['авто́бус', 'פ׳ רפה'],
    ['сего́дня', 'ו׳'], ['день', 'רך'],
  ])('%s', (word, expected) => {
    expect(pronunciationNote(word)).toContain(expected)
  })

  it('has nothing to say about a word that sounds as it is written', () => {
    for (const word of ['му́зыка', 'дом', 'я', 'и']) expect(pronunciationNote(word)).toBeNull()
  })
})

describe('beats', () => {
  it.each([
    ['Я живу́ в го́роде.', 'Я жи*ву́* в *го́*роде.'],
    ['ру́сский конце́рт', '*ру́*сский кон*це́рт*'],
    ['ёлка, а ско́лько', '*ёл*ка, а *ско́ль*ко'],
  ])('%s', (text, markup) => {
    expect(markBeats(text)).toBe(markup)
    expect(stripProsody(markBeats(text))).toBe(text)
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order, linked from every sound pair and trap', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...units.filter((unit) => unit.transferTrapTag).map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    expect(missing).toEqual([])
    const linkedPatterns = cards.flatMap(({ relatedTags }) => relatedTags).filter((tag) => tag.startsWith('pattern:'))
    expect(new Set(linkedPatterns)).toEqual(new Set(frames.map(({ id }) => `pattern:${id}`)))
  })

  it('shows the italic traps in italics', () => {
    const { explanationBlocks, drills } = cards.find(({ id }) => id === 'italic-shapes')!
    expect(explanationBlocks.flatMap(({ examples }) => examples).every(({ isItalic }) => isItalic)).toBe(true)
    expect(drills.every((drill) => drill.type === 'sound_pick' && drill.isItalic)).toBe(true)
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills } = card
    for (const text of [titleL1, summaryL1, hebrewContrastL1, ...explanationBlocks.map((b) => b.ruleL1)]) {
      expectL1(text)
    }
    for (const { target, glossL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectStressed(target)
      expectL1(glossL1)
      expectClip(audioUrl)
    }
    expect(drills.length).toBeGreaterThanOrEqual(5)
    expect(drills.length).toBeLessThanOrEqual(6)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(new Set(drill.options).size).toBe(drill.options.length)
        expect(drill.options[drill.answer]).toBe(drill.word)
        for (const option of drill.options) expectStressed(option)
        expectClip(drill.audioUrl)
        continue
      }
      const [model] = drill.acceptedVariants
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
      expect(existsSync(`public/audio/he-ru/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^ru-[fm]1(-low|-high)?$/)
    }
    const files = readdirSync('public/audio/he-ru', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices no stress marks, because they break words at a mark', () => {
    expect(hasStressMark(JSON.stringify(audioJobs))).toBe(false)
    const spoken = (path: string) => audioJobs.hvpt.find((job) => job.path === path)?.text
    expect(spoken('hvpt/za1mok_ru-f1')).toBe('замок')
    expect(spoken('hvpt/zamo1k_ru-f1')).toBe('за мок')
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
