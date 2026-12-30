import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { createLetterProgress, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot } from '../../engine/patterns'
import { splitSentences } from '../../engine/prosody'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { hasPoints, plain, pointed } from './niqqud'
import { audioJobs } from './seed/audioJobs'
import { audioManifest, textSlug } from './seed/audioPaths'
import { knownLemmas } from './seed/familiarWords'
import { lexiconSources } from './seed/lexiconSources'
import { hvptClips } from './seed/seedHvpt'

const PAIR = 'he-he'
const pack = getLanguagePack(PAIR)
const seed = getSeedPack(PAIR)
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem

const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)
const TIERS = ['red_flag', 'register_upgrade', 'myth_ok']

/** L1 wording. Braces hold quoted Hebrew, and must come in pairs. */
const expectL1 = (textL1: string) => {
  expect(textL1).toMatch(/[א-ת\d]/)
  expect(textL1.replace(/\{[^{}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Latin}{}°|]/u)
}
/** Print as in a paper: Hebrew without a single point. */
const expectPrint = (text: string) => {
  expect(text, text).toMatch(/[א-ת]/)
  expect(hasPoints(text), text).toBe(false)
  expect(text, text).not.toMatch(/[\p{Script=Latin}{}°|[\]]/u)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-he\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({ source: 'synthetic_voice' })
}

describe('pack', () => {
  it('is for native speakers', () => {
    expect(pack).toMatchObject({
      targetDir: 'rtl',
      l1Dir: 'rtl',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'none',
      rubyAid: 'none',
      readingSpeedUnit: 'wpm',
      displayNameL1: 'עברית תקינה',
      isNativeUpgrade: true,
      showResponseLatency: true,
      speakingRoundSeconds: [120, 90, 60],
    })
  })

  it('takes a text apart, and takes off only small words before a known one', () => {
    expect(pack.tokenize('ביי״ד במאי, תת־ועדה ו-10 ש״ח.')).toEqual(['ביי״ד', 'במאי', 'תת', 'ועדה', 'ו', '10', 'ש״ח'])
    expect(pack.lemmatize('ולטלפון')).toBe('טלפון')
    // `שלום` is not `לום` with a prefix.
    expect(pack.lemmatize('שלום')).toBe('שלום')
  })

  it('leads from the source to the voice and to the screen', () => {
    expect(plain('תּוֹ°כְנִית')).toBe('תוכנית')
    expect(pointed('תּוֹ°כְנִית')).toBe('תּוֹכְנִית')
    expect(plain('תַּת־וַעֲדָה')).toBe('תת־ועדה')
    expect(textSlug('סֵפֶר')).not.toBe(textSlug('סַפָּר'))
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

  it('asks for the reading speeds of people who read Hebrew every day', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    expect(speeds[0]).toBe(160)
    expect(speeds.at(-1)).toBe(260)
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
        recordFoundationDrillResult(createFoundationProgress(card.id, PAIR, now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, PAIR, now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, PAIR),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: PAIR,
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: changes.speed ?? 272,
          readingSpeedUnit: 'wpm' as const,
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
        pairId: PAIR,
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
    // The last gate itself is enough, with every text read.
    expect(snapshotWith({ speed: 260 }).currentStage).toBe(12)
    expect(snapshotWith({ speed: 200 }).currentStage).toBeLessThan(12)
    expect(snapshotWith({ patterns: 20 }).currentStage).toBeLessThan(12)
    expect(snapshotWith({ sessions: 4 }).currentStage).toBeLessThan(12)
  })
})

describe('the lab', () => {
  it('has 36 rules in four groups', () => {
    const sizes = groups.map(({ id }) => symbols.filter(({ groupId }) => groupId === id).length)
    expect(sizes).toEqual([12, 10, 8, 6])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(36)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { roles, nameL1, hebrewContrastL1, confusableWith, groupId } = symbol
    expect(confusableWith!.length).toBeGreaterThanOrEqual(3)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expectL1(text)
    }
    for (const { exampleWord, exampleGlossL1, audioUrl, rivals, moreWords } of roles) {
      expect(moreWords!.length).toBeGreaterThan(0)
      const words = [{ word: exampleWord, glossL1: exampleGlossL1, audioUrl, rivals }, ...moreWords!]
      for (const { word, glossL1, audioUrl: url, rivals: wrong } of words) {
        expectL1(glossL1!)
        expectClip(url)
        const { symbol: right } = parseMarkedWord(word)
        expect(new Set([right, ...wrong!]).size, word).toBe(4)
        // Points help only where the sound is the question.
        if (groupId === 'spelling' || groupId === 'punctuation') expect(hasPoints(word), word).toBe(false)
      }
    }
  })
})

describe('lexicon', () => {
  const texts = units.map(({ text }) => text)

  it('has 230 different entries in three tiers, each with its level of urgency', () => {
    expect(units).toHaveLength(230)
    expect(new Set(units.map(({ id }) => id)).size).toBe(230)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([81, 78, 71])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === PAIR)).toBe(true)
    const count = (tier: string) => units.filter(({ id }) => seed.catalog[id]!.enforcementTier === tier).length
    for (const tier of TIERS) expect(count(tier), tier).toBeGreaterThan(8)
  })

  it('has the numbers in ready-made chunks', () => {
    const chunks = [
      'שלושה שקלים', 'חמש דקות', 'ארבע שעות', 'שבע שנים', 'חמישה חודשים', 'שלושה ימים', 'ארבעה אנשים',
      'שלושה ילדים', 'שבעה שולחנות', 'שלושה כיסאות', 'ארבעה חלונות', 'חמישה מקומות', 'שלושה שמות',
      'שלוש מילים', 'שלוש פעמים', 'שני צמתים', 'שלושה עטים', 'שני משקפיים', 'שני אופניים', 'שני מכנסיים',
      'שני מספריים', 'שלוש כיכרות', 'שתי מחבתות', 'שבעה באוקטובר', 'אחד באפריל', 'קו חמש', 'בית שתיים',
      'שני מטר', 'עשרים שקל',
    ]
    for (const text of chunks) expect(texts, text).toContain(text)
  })

  it('has the core of the 2017 spelling, and brakes where nothing is added', () => {
    const words = [
      'תוכנית', 'צוהריים', 'אומנות', 'חוכמה', 'עוצמה', 'הכול', 'אימא', 'אישה', 'אמיתי', 'לעיתים', 'ליבי',
      'איתך', 'מצידי', 'מיסים', 'כיתה', 'שמחה', 'מנהל', 'מספר', 'דמיון', 'תשמור', 'אזור', 'ממד', 'מרב',
      'מרוץ', 'תיאבון', 'היריון', 'ריאיון', 'שירות', 'ליהנות', 'מייד', 'בריכה', 'ברירה', 'סיוון', 'שמיים',
      'גילוי', 'עליי',
    ]
    for (const word of words) expect(texts.some((text) => text.split(' ').includes(word)), word).toBe(true)
  })

  it('marks what the Academy allows as fine, with nothing to say instead', () => {
    const allowed = units.filter(({ id }) => seed.catalog[id]!.enforcementTier === 'myth_ok')
    expect(allowed.map(({ text }) => text).join('|')).toMatch(/את אותו/)
    for (const { id } of allowed) expect(seed.catalog[id]!.heard!.avoid, id).toBeUndefined()
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectPrint(unit.text)
    expectPrint(entry.example)
    expect(entry.example).toContain(unit.text)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expect(TIERS).toContain(item.enforcementTier)
    // The exact points are kept for the listening layer.
    expect(plain(item.heard!.spoken)).toBe(unit.text)
    if (item.heard!.avoid) expect(item.heard!.avoid).not.toBe(unit.text)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect(pack.trapTags).toContain(entry.trap)
    expect(item.vowelSlots).toContain('_')
    expect(item.vowelSlots).toHaveLength(unit.text.length)
  })
})

describe('sound pairs', () => {
  it('has 18 by four voicings, each shown with points', () => {
    const { pairs, audioUrl } = seed.hvpt
    expect(pairs).toHaveLength(18)
    for (const { words, meaningsL1 } of pairs) {
      expect(words[0]).not.toBe(words[1])
      for (const word of words) expect(hasPoints(word), word).toBe(true)
      meaningsL1!.forEach(expectL1)
    }
    // Two readings of one spelling can only be told apart by ear.
    const homographs = pairs.filter(({ id }) => id.startsWith('homograph'))
    for (const { words } of homographs) expect(plain(words[0])).toBe(plain(words[1]))
    const urls = hvptClips.map(({ word, speakerId }) => audioUrl(word, speakerId))
    expect(new Set(urls).size).toBe(18 * 2 * 4)
    urls.forEach(expectClip)
  })
})

describe('patterns', () => {
  it('has 39 topics: 29 frames and ten exchanges, with the first person first', () => {
    expect(frames).toHaveLength(29)
    expect(exchanges).toHaveLength(10)
    expect(seed.patterns[0]!.id).toBe('first-person-mix')
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('mixes the first person with the third, so that nobody answers without looking', () => {
    const { drills } = seed.patterns[0]!
    const answers = drills.flatMap(({ acceptedVariants }) => acceptedVariants[0]!)
    expect(answers.some((word) => word.startsWith('א'))).toBe(true)
    expect(answers.some((word) => word.startsWith('י'))).toBe(true)
  })

  it('has filters in which the right answer is often to leave a sentence alone', () => {
    const filters = frames.filter(({ id }) => id.startsWith('myth-filter'))
    expect(filters).toHaveLength(2)
    const verdicts = filters.flatMap(({ drills }) => drills.map(({ acceptedVariants }) => acceptedVariants[0]![0]!))
    expect(verdicts.filter((verdict) => /תקין|משאירים|רק בדיבור/.test(verdict)).length).toBeGreaterThanOrEqual(5)
    expect(verdicts.filter((verdict) => /טעות|מתקנים/.test(verdict)).length).toBeGreaterThanOrEqual(3)
  })

  it('does not give the answer away by its place', () => {
    const places = [0, 0, 0]
    for (const { tiles, acceptedVariants } of frames.flatMap(({ drills }) => drills)) {
      if (tiles.length === 3) places[tiles.indexOf(acceptedVariants[0]![0]!)]!++
    }
    for (const count of places) expect(count).toBeGreaterThan(places.reduce((a, b) => a + b) / 5)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectPrint(text)
    for (const textL1 of [callL1, replyL1, item.contrastTipL1]) expectL1(textL1)
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { contrastTipL1, intro, drills, imitations, enforcementTier } = item
    expect(TIERS).toContain(enforcementTier)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl)
    intro.chunks.forEach(expectPrint)
    for (const slot of intro.slotIndices) expect(intro.chunks[slot]).toBeDefined()
    expect(drills).toHaveLength(5)
    for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
      const [model] = acceptedVariants
      expectL1(cueL1)
      expect(model).toHaveLength(countFrameSlots(sentence))
      const left = [...tiles]
      for (const chunk of model!) {
        const at = left.indexOf(chunk)
        expect(at, `${sentence} ${chunk}`).toBeGreaterThanOrEqual(0)
        left.splice(at, 1)
      }
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl } of imitations) {
      expectPrint(sentence)
      expectL1(questionL1)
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
    expect(passage.unitCount).toBeGreaterThanOrEqual(150)
    expect(passage.unitCount).toBeLessThanOrEqual(220)
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)
    let previousEnd = 0
    for (const { text: phrase, glossL1, startMs, endMs, heard, enforcementTier } of passage.phrases) {
      expect(hasPoints(phrase), phrase).toBe(false)
      if (glossL1) expectL1(glossL1)
      if (enforcementTier) expect(glossL1).not.toBe('')
      if (heard) expect(plain(heard.spoken)).toBe(phrase)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    expect(passage.phrases.some(({ heard }) => heard)).toBe(true)
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
  })

  it('keeps eight probe passages without points, and 30 probe words, out of practice', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    const practiced = new Set(seed.passages.map(({ title }) => title))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join(' ')
      expect(practiced.has(title)).toBe(false)
      expectPrint(text)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
    }
    const { probe: _, passages, ...rest } = audioJobs
    const practicedText = [
      ...Object.values(rest).flat().map(({ text }) => text),
      ...passages.flatMap(({ phrases }) => phrases),
      ...units.map(({ id }) => seed.catalog[id]!.exampleSentence),
    ]
    const words = new Set(practicedText.flatMap((text) => pack.tokenize(text)))
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expect(words.has(text), text).toBe(false)
      expectClip(audioUrl)
    }
    for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds]) {
      expect(units.some((unit) => unit.id === id), id).toBe(true)
    }
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order, linked from every sound pair, trap and pattern', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    expect(cards.filter(({ trackId }) => trackId === 'patterns')).toHaveLength(9)
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...units.map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    expect(missing).toEqual([])
    const linked = cards.flatMap(({ relatedTags }) => relatedTags).filter((tag) => tag.startsWith('pattern:'))
    expect(new Set(linked)).toEqual(new Set(seed.patterns.map(({ id }) => `pattern:${id}`)))
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills } = card
    for (const text of [titleL1, summaryL1, ...explanationBlocks.map((b) => b.ruleL1)]) expectL1(text)
    // Two cards compare with English, in braces.
    expectL1(hebrewContrastL1)
    for (const { target, glossL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectL1(glossL1)
      expectClip(audioUrl)
    }
    expect(drills).toHaveLength(5)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(drill.options[drill.answer]).toBe(drill.word)
        expectClip(drill.audioUrl)
        continue
      }
      const [model] = drill.acceptedVariants
      expectL1(drill.cueL1)
      expect(model).toHaveLength(countFrameSlots(drill.frame))
      expect(model!.every((chunk) => drill.tiles.includes(chunk)), drill.frame).toBe(true)
    }
  })
})

describe('audio manifest', () => {
  const clips = Object.entries(audioManifest.clips)

  it('describes exactly the clips that the content asks for, and accounts for every file', () => {
    const { passages, ...single } = audioJobs
    const asked = [...Object.values(single).flat(), ...passages].map(({ path }) => path)
    expect(new Set(asked).size).toBe(asked.length)
    expect(clips.map(([id]) => id).sort()).toEqual(asked.sort())
    for (const [id, { path, speakerId }] of clips) {
      expect(existsSync(`public/audio/he-he/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^he-(f1|m1)(-low|-high)?$/)
    }
    const files = readdirSync('public/audio/he-he', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices points wherever plain spelling would let them guess', () => {
    const { passages, ...single } = audioJobs
    const all = [...Object.values(single).flat().map(({ text }) => text), ...passages.flatMap(({ phrases }) => phrases)]
    for (const text of all) expect(text).not.toMatch(/[°|()[\]{}]/)
    // The one word that the voices read rightly only without points.
    const plainOnly = (text: string) => text.replaceAll('תוכנית', '').trim() === ''
    for (const { text } of [...audioJobs.words, ...audioJobs.hvpt, ...audioJobs.probe]) {
      expect(hasPoints(text) || plainOnly(text), text).toBe(true)
    }
    expect(all.filter((text) => /[תד]\u05bcוֹ/.test(text))).toEqual([])
    for (const { id, phrases } of passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
