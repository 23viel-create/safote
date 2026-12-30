import { existsSync, readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { hasScriptChecks } from '../../engine/conductor'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import {
  basicSymbolIds,
  buildLetterCheck,
  buildLetterPracticeQueue,
  createLetterProgress,
  parseMarkedWord,
} from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { isDialogue } from '../../engine/passageOrder'
import {
  countFrameSlots,
  createPatternProgress,
  evaluateChunkSlot,
  fillFrame,
} from '../../engine/patterns'
import { splitSentences } from '../../engine/prosody'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { qalbPath, qalbVariants } from './seed/seedHvpt'
import { knownLemmas } from './seed/wordForms'

const pack = getLanguagePack('he-ar')
const seed = getSeedPack('he-ar')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem
const digits = symbols.filter(({ groupId }) => groupId === 'digits')
const letters = symbols.filter(({ groupId }) => groupId !== 'digits')
const texts = seed.passages.filter((passage) => !isDialogue(passage))
const dialogues = seed.passages.filter(isDialogue)
const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)

const HAS_ARABIC = /\p{Script=Arabic}/u
const TASHKEEL = /[\u064b-\u0650\u0652]/
/** L1 wording: Hebrew, with every Arabic word marked in braces. */
const expectL1 = (textL1: string) => {
  expect(textL1).toMatch(/[א-ת]/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Arabic}{}]/u)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-ar\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).not.toBeNull()
}
const EASTERN_DIGITS = /[٠-٩]/g
const expectSound = (marked: string) => {
  // Digits have no transliteration: they stand for themselves.
  const text = marked.replace(EASTERN_DIGITS, '')
  expect(text, text).toMatch(HAS_ARABIC)
  expect(text, text).not.toMatch(TASHKEEL)
  expect(seed.transliterate!(text), text).toMatch(/[א-ת]/)
  expect(seed.transliterate!(text), text).not.toMatch(HAS_ARABIC)
}

describe('pack', () => {
  it('is written from right to left, in its own font, by ear first', () => {
    expect(pack).toMatchObject({
      targetDir: 'rtl',
      l1Dir: 'rtl',
      targetFontClass: 'target-arabic',
      scriptPolicy: 'audio_first_transliteration_fade',
    })
    expect(getLanguagePack('he-en')).toMatchObject({ targetDir: 'ltr', scriptPolicy: 'native_only' })
    expect(statSync('public/fonts/noto-naskh-arabic.woff2').size).toBeLessThan(150_000)
  })
})

describe('stages', () => {
  const tracks = ['letters_sounds', 'vocabulary', 'patterns', 'reading', 'speaking'] as const

  it('has the 12 agreed stages', () => {
    const levels = pack.stages.map(({ requiredTrackLevels }) =>
      tracks.map((id) => requiredTrackLevels[id]).join('/'),
    )
    expect(levels).toEqual([
      '0/0/0/0/0', '2/2/2/0/2', '3/5/5/0/4', '4/8/8/0/6', '5/11/11/0/9', '7/14/13/4/11',
      '8/17/16/8/14', '10/20/19/13/17', '10/23/22/17/21', '10/26/25/21/24', '10/28/28/26/27',
      '10/30/30/30/30',
    ])
    expect(pack.stages.map(({ stage }) => stage)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1))
    for (const { titleL1 } of pack.stages) expectL1(titleL1)
  })

  it('asks for no reading through stage 5, and tests none before it', () => {
    for (const { stage, requiredTrackLevels } of pack.stages) {
      if (stage <= 5) expect(requiredTrackLevels.reading).toBe(0)
      else expect(requiredTrackLevels.reading).toBeGreaterThan(0)
    }
    expect(hasScriptChecks(pack, 4)).toBe(false)
    expect(hasScriptChecks(pack, 5)).toBe(true)
  })

  it('caps letters at 10 and never holds them back', () => {
    const letters = pack.tracks.find(({ id }) => id === 'letters_sounds')!
    expect(letters).toMatchObject({ maxLevel: 10, lookaheadPolicy: 'unbounded' })
    for (const track of pack.tracks.filter(({ id }) => id !== 'letters_sounds')) {
      expect(track).toMatchObject({ maxLevel: 30, lookaheadPolicy: 'plus_two_stages' })
    }
  })

  it('reaches stage 12 with everything in the pack done', () => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    const snapshot = computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-ar', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-ar', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(
        seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }]),
      ),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.map(({ id }) => ({
        ...createPatternProgress(id, 'he-ar'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-ar',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 230,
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
        pairId: 'he-ar',
        dateIso: iso,
        mode: 'full' as const,
        completedBlocks: ['reading', 'speaking', `passage:${seed.passages[i % 22]!.id}`],
        durationSec: 800,
      })),
      now,
    })
    expect(snapshot).toMatchObject({ currentStage: 12, blockingTracks: [] })
  })
})

describe('letters', () => {
  it('has 28 letters and 3 more signs in six families by shape, and ten digits', () => {
    const glyphs = groups.map(({ id }) =>
      symbols.filter(({ groupId }) => groupId === id).map(({ glyph }) => glyph).join(''),
    )
    expect(glyphs).toEqual(['بتثني', 'جحخعغ', 'ادذرزو', 'سشصضطظ', 'فقمه', 'كلةىء', '٠١٢٣٤٥٦٧٨٩'])
    expect(letters).toHaveLength(31)
    expect(letters.filter(({ glyph }) => !'ةىء'.includes(glyph))).toHaveLength(28)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('shows four forms of each letter, and where joining stops', () => {
    for (const { glyph, forms } of letters) {
      if ('ةى'.includes(glyph)) {
        // Endings only: they have no form at the start or in the middle.
        expect(forms!.map(({ labelL1 }) => labelL1)).toEqual(['בודדת', 'סופית'])
        continue
      }
      if (glyph === 'ء') continue
      expect(forms!.map(({ labelL1 }) => labelL1)).toEqual(['בודדת', 'תחילית', 'אמצעית', 'סופית'])
      const stops = 'ادذرزو'.includes(glyph)
      expect(forms![1]!.glyph, glyph).toBe(stops ? glyph : `${glyph}ـ`)
      expect(forms![2]!.glyph, glyph).toBe(stops ? `ـ${glyph}` : `ـ${glyph}ـ`)
      expect(forms![1]!.noteL1 !== undefined, glyph).toBe(stops)
    }
  })

  it('teaches the digits beside ours, with their own numbers, and never as letters', () => {
    const numerals = groups.find(({ isNumerals }) => isNumerals)!
    expect(numerals.isBasic).toBe(false)
    digits.forEach(({ glyph, forms, groupId, roles, confusableWith }, value) => {
      expect(groupId).toBe(numerals.id)
      expect(glyph).toBe(String.fromCharCode(0x660 + value))
      expect(forms!.map((form) => form.glyph)).toEqual([String(value)])
      expect(confusableWith!.every((id) => id.startsWith('digit-'))).toBe(true)
      // The number that is heard is the number that is written.
      for (const { word, audioUrl } of [
        { word: roles[0]!.exampleWord, audioUrl: roles[0]!.audioUrl },
        ...roles[0]!.moreWords!,
      ]) {
        expect(parseMarkedWord(word).symbol).toBe(glyph)
        expectClip(audioUrl)
        const unit = units.find(({ id }) => audioUrl === seed.catalog[id]!.audioUrl)!
        const written = word.replace(/[[\]]/g, '').replace(EASTERN_DIGITS, (digit) =>
          String(digit.charCodeAt(0) - 0x660),
        )
        expect(unit.glossL1.split(',')[0], word).toBe(written)
      }
    })
    const confusable = (value: number) => digits[value]!.confusableWith
    expect(confusable(5)).toContain('digit-0')
    expect(confusable(6)).toEqual(expect.arrayContaining(['digit-7', 'digit-8']))
    // Unknown digits must not keep a word from being tested in its script, or fail a check.
    expect(basicSymbolIds(pack.scriptSystem)).toHaveLength(31)
    const check = buildLetterCheck(pack.scriptSystem, 50, Math.random)
    expect(check).toHaveLength(31)
    expect(check.every(({ symbolId }) => !symbolId.startsWith('digit-'))).toBe(true)
    const queue = buildLetterPracticeQueue(
      pack.scriptSystem,
      [{ ...createLetterProgress('digit-5', 'he-ar', new Date()), status: 'introduced' }],
      { symbolId: 'digit-5' },
    )
    const match = queue.find((drill) => drill.kind === 'case_form_match')!
    expect(match).toMatchObject({ shown: '٥' })
    expect(match.kind === 'case_form_match' && match.options[match.answer]!.glyph).toBe('5')
    for (const drill of queue) {
      if (drill.kind === 'sound_to_letter') {
        expect(drill.options.every(({ symbolId }) => symbolId.startsWith('digit-'))).toBe(true)
      }
    }
  })

  it('links a dual to a story only where the dual itself is written', () => {
    for (const { phrases } of seed.passages) {
      for (const { text, unitIds } of phrases) {
        expect(unitIds.includes('yomen'), text).toBe(text.includes('يومين'))
        expect(unitIds.includes('saaten'), text).toBe(text.includes('ساعتين'))
      }
    }
  })

  it.each(letters.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { glyph, variants = [], roles, nameL1, hebrewContrastL1, confusableWith } = symbol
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
      for (const { word, audioUrl: url } of [{ word: exampleWord, audioUrl }, ...moreWords!]) {
        expect([glyph, ...variants], word).toContain(parseMarkedWord(word).symbol)
        expectSound(word)
        expectClip(url)
      }
    }
  })

  it('says a word from another dialect the way it sounds there', () => {
    const { roles } = symbols.find(({ id }) => id === 'qaf')!
    expect(roles.map(({ audioUrl }) => seed.clipInfo!(audioUrl)!.dialect)).toEqual([
      'madani', 'druze', 'rural', 'bedouin',
    ])
    expect(roles.map(({ exampleSoundL1 }) => exampleSoundL1?.[0])).toEqual([undefined, 'ק', 'כ', 'ג'])
  })
})

describe('lexicon', () => {
  it('has 215 words, 15 of them false friends', () => {
    expect(units).toHaveLength(215)
    expect(new Set(units.map(({ id }) => id)).size).toBe(215)
    expect(units.filter(({ transferTrapTag }) => transferTrapTag === 'false_friend')).toHaveLength(15)
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-ar')).toBe(true)
  })

  it('begins every word without a transliteration count', () => {
    expect(units.every(({ nativeScriptRecalls }) => nativeScriptRecalls === undefined)).toBe(true)
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const { text, root, example } = entry
    const item = seed.catalog[id]!
    expectSound(text)
    expectSound(example)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectClip(item.audioUrl)
    // Particles and borrowed words have no root to point out.
    expect(root === '' || root.length >= 2, root).toBe(true)
    // A weak letter may be hidden, as in {باب}, but two are always there.
    if (root) expect([...root].filter((letter) => text.includes(letter)).length).toBeGreaterThanOrEqual(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect(item.semanticCategories[item.semanticAnswer]).toBeDefined()
  })

  it('tells apart the sounds that Hebrew has merged', () => {
    const sound = (text: string) => seed.transliterate!(text)!
    expect(sound('حال')).not.toBe(sound('خال'))
    expect(sound('عمل')).not.toBe(sound('أمل'))
    for (const { words } of seed.hvpt.pairs) expect(sound(words[0])).not.toBe(sound(words[1]))
  })
})

describe('sound pairs', () => {
  it('has six pairs in four voices, and one word in four dialects', () => {
    const { pairs, speakerIds, audioUrl } = seed.hvpt
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      'سار/صار', 'سيف/صيف', 'تين/طين', 'دار/ضار', 'حال/خال', 'عمل/أمل',
    ])
    for (const { words } of pairs) {
      for (const word of words) for (const speaker of speakerIds) expectClip(audioUrl(word, speaker))
    }
    for (const { dialect } of qalbVariants) {
      expect(audioManifest.clips[qalbPath(dialect)]).toMatchObject({ dialect })
    }
  })
})

describe('patterns', () => {
  it('has 12 exchanges and 16 sentence patterns', () => {
    expect(exchanges).toHaveLength(12)
    expect(frames).toHaveLength(16)
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item.exchange!] as const))('%s is complete', (_, exchange) => {
    const { call, callL1, callAudioUrl, reply, replyL1, replyAudioUrl, echoRoot } = exchange
    for (const text of [call, reply]) expectSound(text)
    for (const textL1 of [callL1, replyL1]) expectL1(textL1)
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
    // An echoed root is really there on both sides.
    for (const letter of echoRoot) expect([call, reply].every((text) => text.includes(letter)), letter).toBe(true)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { frame, contrastTipL1, intro, drills, imitations } = item
    expect(frame).toMatch(/\[[^\]]+\]/)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl)
    for (const chunk of intro.chunks) expectSound(chunk)
    expect(drills.length).toBeGreaterThanOrEqual(4)
    for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
      const slots = countFrameSlots(sentence)
      const [model] = acceptedVariants
      expectL1(cueL1)
      expect(acceptedVariants.every((variant) => variant.length === slots)).toBe(true)
      expect(model!.every((chunk) => tiles.includes(chunk)), sentence).toBe(true)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(tiles.length).toBeGreaterThan(slots)
      expect(tiles.slice(0, slots)).not.toEqual(model)
      // Before the script is known the tiles are read by their sound, so it has to differ.
      expect(new Set(tiles.map((tile) => seed.transliterate!(tile))).size, sentence).toBe(tiles.length)
      for (const tile of tiles) expectSound(tile)
      expectSound(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations.length).toBeGreaterThanOrEqual(1)
    for (const { sentence, questionL1, options, answer, audioUrl } of imitations) {
      expectSound(sentence)
      expectL1(questionL1)
      expect(options[0]).not.toBe(options[1])
      expect([0, 1]).toContain(answer)
      expectClip(audioUrl)
    }
  })
})

describe('passages', () => {
  it('has 14 dialogues for stages 1 to 5 and eight texts from stage 5 on', () => {
    expect(dialogues).toHaveLength(14)
    expect(texts).toHaveLength(8)
    expect(dialogues.every(({ fromStage }) => fromStage! >= 1 && fromStage! <= 5)).toBe(true)
    expect(texts.map(({ fromStage }) => fromStage)).toEqual([5, 5, 6, 6, 7, 8, 10, 12])
    expect(dialogues.filter(({ fromStage }) => fromStage === 1).length).toBeGreaterThanOrEqual(2)
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))('%s is complete', (_, passage) => {
    const text = passage.phrases.map((phrase) => phrase.text).join(' ')
    const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
    expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
    expect(passage.verifiedCoverage).toBe(report.coverageRatio)
    expect(passage.unitCount).toBe(pack.tokenize(text).length)
    expectSound(passage.title)
    for (const cue of passage.speakingCues) expectSound(cue)
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      expect(phrase.text).not.toMatch(TASHKEEL)
      expect(phrase.transliterationL1, phrase.text).toMatch(/[א-ת]/)
      expect(phrase.prosodyMarkup.split('*').length % 2, phrase.prosodyMarkup).toBe(1)
      expect(phrase.startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(phrase.endMs).toBeGreaterThan(phrase.startMs)
      previousEnd = phrase.endMs
      expect(phrase.speakerL1 !== undefined).toBe(isDialogue(passage))
    }
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()

    if (isDialogue(passage)) {
      expect(passage.phrases.length).toBeGreaterThanOrEqual(4)
      expect(passage.phrases.length).toBeLessThanOrEqual(6)
    } else {
      expect(passage.comprehensionQuestions).toHaveLength(2)
    }
  })

  it('keeps six probe passages and 30 probe words out of practice', () => {
    expect(seed.probePassages).toHaveLength(6)
    expect(seed.semanticProbeItems).toHaveLength(30)
    const practiced = new Set(seed.passages.map(({ title }) => title))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join(' ')
      expect(practiced.has(title)).toBe(false)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
    }
    const words = new Set(units.map(({ text }) => text))
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expect(words.has(text), text).toBe(false)
      expectClip(audioUrl)
    }
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 18 in order, linked from every sound pair and trap', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1))
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...units.filter((unit) => unit.transferTrapTag).map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    expect(missing).toEqual([])
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills } = card
    for (const text of [titleL1, summaryL1, hebrewContrastL1, ...explanationBlocks.map((b) => b.ruleL1)]) {
      expectL1(text)
    }
    for (const { target, glossL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectSound(target)
      expectL1(glossL1)
      expectClip(audioUrl)
    }
    expect(drills.length).toBeGreaterThanOrEqual(5)
    expect(drills.length).toBeLessThanOrEqual(6)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(new Set(drill.options).size).toBe(drill.options.length)
        expect(drill.options[drill.answer]).toBeDefined()
        for (const option of drill.options) expectSound(option)
        expectClip(drill.audioUrl)
        continue
      }
      const slots = countFrameSlots(drill.frame)
      const [model] = drill.acceptedVariants
      expect(model).toHaveLength(slots)
      expect(model!.every((chunk) => drill.tiles.includes(chunk)), drill.frame).toBe(true)
      expect(drill.tiles.length).toBeGreaterThan(slots)
      expect(drill.tiles.slice(0, slots), drill.frame).not.toEqual(model)
      for (const tile of drill.tiles) expectSound(tile)
      expectSound(fillFrame(drill.frame, model!))
    }
  })
})

describe('audio manifest', () => {
  const clips = Object.entries(audioManifest.clips)

  it('describes exactly the clips that the content asks for', () => {
    const { passages, ...single } = audioJobs
    const asked = [...Object.values(single).flat(), ...passages].map(({ path }) => path)
    expect(clips.map(([id]) => id).sort()).toEqual([...new Set(asked)].sort())
  })

  it('names a file, a source, a voice and a dialect for each', () => {
    for (const [id, { path, source, speakerId, dialect }] of clips) {
      expect(existsSync(`public/audio/he-ar/${path}`), id).toBe(true)
      expect(['synthetic_placeholder', 'human_recording']).toContain(source)
      expect(speakerId).not.toBe('')
      expect(['madani', 'rural', 'druze', 'bedouin', 'aravrit']).toContain(dialect)
    }
  })

  it('accounts for every file in the folder', () => {
    const files = readdirSync('public/audio/he-ar', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
