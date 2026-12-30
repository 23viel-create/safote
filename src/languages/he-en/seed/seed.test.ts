import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../../engine/foundations'
import { automatedWordsGoal, computeProgressionSnapshot } from '../../../engine/levels'
import { basicSymbolIds, createLetterProgress, parseMarkedWord } from '../../../engine/letters'
import {
  SLOT,
  countFrameSlots,
  createPatternProgress,
  evaluateChunkSlot,
  fillFrame,
} from '../../../engine/patterns'
import { splitSentences } from '../../../engine/prosody'
import { scoreComprehension } from '../../../engine/reading'
import { selectTrapReminders } from '../../../engine/traps'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../../allPacks'
import { lemmatizeEnglish } from '../lemmatizer'
import { audioJobs } from './audioJobs'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'

const pack = getLanguagePack('he-en')
const seed = getSeedPack('he-en')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const assetExists = (url: string) => existsSync(`public${url}`)

describe('seed lexicon', () => {
  it('has 221 units, and the first 75 exactly as they were', () => {
    expect(units).toHaveLength(221)
    const original =
      'quite quiet live leave through though desert dessert effect affect bit bite lose loose hope whole ' +
      'listen-to wait-for look-for interested-in good-at think-about depend-on pay-attention-to ' +
      'turn-on-the-light take-a-break make-a-mistake spend-time make-a-decision ' +
      'friend weather piece plan plane choose clothes enough beautiful believe receive island ' +
      'ask-for pay-for arrive-at afraid-of worry-about miss-the-bus have-a-good-time catch-a-cold ' +
      'borrow lend cute guess guest advice advise peace whether prize remind belong-to proud-of ' +
      'take-care-of do-homework appointment comfortable breath breathe receipt succeed-in actually ' +
      'eventually sympathetic convenient embarrassed'
    expect(units.slice(0, 75).map(({ id }) => id)).toEqual(original.split(' '))
  })

  it('spreads new words over three tiers', () => {
    const tiers = units.filter((unit) => unit.introducedAtIso === null).map(({ tier }) => tier)
    for (const tier of [1, 2, 3]) {
      expect(tiers.filter((value) => value === tier).length).toBeGreaterThanOrEqual(50)
    }
  })

  it('splits into ready-to-drill words and targets awaiting Errorless Intro', () => {
    const targets = units.filter((unit) => unit.stage === 'target_i_plus_1')
    const known = units.filter((unit) => unit.stage === 'declarative')
    expect(targets.length).toBe(180)
    expect(known.length).toBe(41)
    expect(targets.every((unit) => unit.introducedAtIso === null)).toBe(true)
    expect(known.every((unit) => unit.introducedAtIso !== null)).toBe(true)
    expect(units.every((unit) => unit.fsrs.reps === 0)).toBe(true)
  })

  it('uses unique ids and trap tags declared by the pack', () => {
    expect(new Set(units.map((unit) => unit.id)).size).toBe(units.length)
    for (const unit of units) expect(pack.trapTags).toContain(unit.transferTrapTag)
    for (const tag of pack.spokenTrapTags) expect(pack.trapTags).toContain(tag)
  })

  it('offers enough units for the word goal of the last stage', () => {
    expect(automatedWordsGoal(pack, { nextStageDef: null })).toBeLessThanOrEqual(units.length)
  })
})

describe('seed catalog', () => {
  it('puts the right concept in both positions, and never the same two', () => {
    const entries = Object.values(seed.catalog)
    const first = entries.filter(({ semanticAnswer }) => semanticAnswer === 0).length
    expect(first / entries.length).toBeGreaterThan(0.4)
    expect(first / entries.length).toBeLessThan(0.6)
    for (const { semanticCategories: [a, b] } of entries) expect(a).not.toBe(b)
  })

  it('covers exactly the lexicon', () => {
    expect(Object.keys(seed.catalog).sort()).toEqual(units.map((unit) => unit.id).sort())
  })

  it.each(units.map((unit) => [unit.id, unit.text] as const))('%s is consistent', (id, text) => {
    const { vowelSlots, exampleSentence, audioUrl, tipL1 } = seed.catalog[id]!
    expect(tipL1.replace(/\{[^}]*\}/g, '')).not.toMatch(/[a-z{}]/i)
    expect(vowelSlots).toHaveLength(text.length)
    expect(vowelSlots).toContain('_')
    expect([...vowelSlots].every((char, i) => char === '_' || char === text[i])).toBe(true)
    const lemmas = pack.tokenize(exampleSentence).map(pack.lemmatize).join(' ')
    expect(lemmas).toContain(pack.tokenize(text).map(pack.lemmatize).join(' '))
    expect(assetExists(audioUrl)).toBe(true)
  })
})

describe('seed probes', () => {
  it('has ten passages kept apart from practice', () => {
    expect(seed.probePassages.map(({ id }) => id)).toEqual([
      'probe-second-floor', 'probe-wrong-clock', 'probe-long-walk', 'probe-yellow-chair',
      'probe-two-tickets', 'probe-bread-at-three', 'probe-snow-day', 'probe-blue-door',
      'probe-wrong-suitcase', 'probe-quiet-table',
    ])
    const sentences = new Set(
      seed.passages.flatMap(({ phrases }) =>
        splitSentences(phrases).map((sentence) => sentence.phrases.map((p) => p.text).join(' ')),
      ),
    )
    const probeText = seed.probePassages.flatMap(({ paragraphs }) => paragraphs).join(' ')
    const shared = [...sentences].filter((text) => text.split(' ').length > 4 && probeText.includes(text))
    expect(shared).toEqual([])
    const practice = new Set(seed.passages.flatMap(({ id, title }) => [id, title]))
    const probes = seed.probePassages.flatMap(({ id, title }) => [id, title])
    expect(probes.filter((name) => practice.has(name))).toEqual([])
  })

  it.each(seed.probePassages.map((passage) => [passage.id, passage] as const))(
    '%s is comparable, verified and answerable',
    (_, passage) => {
      const text = passage.paragraphs.join('\n')
      const report = verifyLexicalCoverage(text, seedBaselineKnownLemmas, pack, 'fluency')
      expect(report, report.unknownLemmas.join(', ')).toMatchObject({ passesTargetBand: true })
      expect(passage.verifiedCoverage).toBe(report.coverageRatio)
      expect(passage.unitCount).toBe(pack.tokenize(text).length)
      expect(passage.unitCount).toBeGreaterThanOrEqual(160)
      expect(passage.unitCount).toBeLessThanOrEqual(200)

      const { comprehensionQuestions: questions } = passage
      expect(questions).toHaveLength(2)
      const models = questions.map((question) => question.modelAnswer)
      expect(scoreComprehension(questions, models, pack).ratio).toBe(1)
      // Answering only one question must not open the gate.
      expect(scoreComprehension(questions, ['', models[1]!], pack).passed).toBe(false)
      expect(scoreComprehension(questions, [models[0]!, ''], pack).passed).toBe(false)
    },
  )

  it('has 30 known semantic items, balanced within every contrast', () => {
    const items = seed.semanticProbeItems
    expect(new Set(items.map(({ id }) => id)).size).toBe(30)
    for (const { text } of items) {
      expect(seedBaselineKnownLemmas.has(pack.lemmatize(text)), text).toBe(true)
    }
    for (const contrastId of new Set(items.map((item) => item.contrastId))) {
      const answers = items.filter((item) => item.contrastId === contrastId).map((i) => i.answer)
      expect(answers.filter((answer) => answer === 0)).toHaveLength(answers.length / 2)
    }
  })

  it('checks 6 to 8 single words in the diagnostic', () => {
    expect(seed.diagnosticUnitIds.length).toBeGreaterThanOrEqual(6)
    expect(seed.diagnosticUnitIds.length).toBeLessThanOrEqual(8)
    for (const id of seed.diagnosticUnitIds) expect(seed.catalog[id]).toBeDefined()
  })

  it('draws the spelling of a stage jump from everyday words with one spelling each', () => {
    const ids = seed.spellingCheckUnitIds
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBeGreaterThanOrEqual(12)
    for (const id of ids) {
      const unit = units.find((entry) => entry.id === id)
      expect(unit?.introducedAtIso, id).toBeTruthy()
      expect(unit?.text, id).not.toMatch(/ /)
    }
    expect(seed.speakingChecksL1.length).toBeGreaterThanOrEqual(3)
  })
})

describe('seed passages', () => {
  it('has twelve stories, with the first six as they were and open to everyone', () => {
    expect(seed.passages).toHaveLength(12)
    expect(seed.passages.slice(0, 6).map(({ id }) => id)).toEqual([
      'first-hour', 'wrong-bus', 'one-word', 'island-winter', 'bag-on-train', 'seven-shirts',
    ])
    expect(seed.passages.map(({ fromStage = 1 }) => fromStage)).toEqual([
      1, 1, 1, 1, 1, 1, 5, 5, 7, 8, 9, 10,
    ])
    for (const { id, unitCount } of seed.passages.slice(6)) {
      expect(unitCount, id).toBeGreaterThanOrEqual(180)
      expect(unitCount, id).toBeLessThanOrEqual(240)
    }
  })

  it('lists the baseline vocabulary as lemmas', () => {
    const nonLemmas = [...seedBaselineKnownLemmas].filter((word) => lemmatizeEnglish(word) !== word)
    expect(nonLemmas).toEqual([])
  })

  it('does not count units awaiting intro as known vocabulary', () => {
    const targets = units.filter((unit) => unit.introducedAtIso === null).map((unit) => unit.text)
    expect(targets.filter((text) => seedBaselineKnownLemmas.has(text))).toEqual([])
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s is valid fluency material',
    (_, passage) => {
      const text = passage.phrases.map((phrase) => phrase.text).join(' ')
      const report = verifyLexicalCoverage(text, seedBaselineKnownLemmas, pack, 'fluency')
      expect(report, report.unknownLemmas.join(', ')).toMatchObject({ passesTargetBand: true })
      expect(passage.verifiedCoverage).toBe(report.coverageRatio)

      expect(passage.unitCount).toBe(pack.tokenize(text).length)
      expect(passage.unitCount).toBeGreaterThanOrEqual(170)
      expect(passage.unitCount).toBeLessThanOrEqual(220)

      for (const phrase of passage.phrases) {
        const words = phrase.text.split(' ').length
        expect(words, phrase.text).toBeGreaterThanOrEqual(2)
        expect(words, phrase.text).toBeLessThanOrEqual(5)
        expect(phrase.glossL1).not.toBe('')
        expect(phrase.text).not.toContain('*')
        expect(phrase.prosodyMarkup.split('*').length % 2, phrase.prosodyMarkup).toBe(1)
      }

      const sentences = splitSentences(passage.phrases)
      expect(passage.shadowingSentenceIndices.length).toBeGreaterThanOrEqual(3)
      for (const index of passage.shadowingSentenceIndices) {
        const { phrases, startMs, endMs } = sentences[index]!
        expect(endMs - startMs).toBeLessThan(5000)
        expect(phrases.every((phrase) => phrase.prosodyMarkup.includes('*'))).toBe(true)
      }

      // Keywords, not sentences to read aloud.
      expect(passage.speakingCues.length).toBeGreaterThanOrEqual(3)
      expect(passage.speakingCues.length).toBeLessThanOrEqual(4)
      expect(passage.speakingCues.every((cue) => cue.split(' ').length <= 4)).toBe(true)
      const linkedIds = new Set(passage.phrases.flatMap((phrase) => phrase.unitIds))
      const linkedUnits = units.filter((unit) => linkedIds.has(unit.id))
      expect(selectTrapReminders(linkedUnits, pack)).toHaveLength(2)
      expect(passage.comprehensionQuestions).toHaveLength(2)
      expect(new Set(passage.phrases.flatMap((phrase) => phrase.unitIds)).size).toBeGreaterThan(3)
    },
  )

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s has ordered timestamps and an audio file',
    (_, passage) => {
      let previousEnd = 0
      for (const { startMs, endMs } of passage.phrases) {
        expect(startMs).toBeGreaterThanOrEqual(previousEnd)
        expect(endMs).toBeGreaterThan(startMs)
        previousEnd = endMs
      }
      expect(assetExists(passage.audioUrl)).toBe(true)
    },
  )
})

describe('HVPT pack', () => {
  it('has all six voices for every word, and at least two for every number', () => {
    const { pairs, speakerIds, audioUrl } = seed.hvpt
    expect(speakerIds).toHaveLength(6)
    const numbers = pairs.filter((pair) => pair.speakerIds)
    expect(pairs.length - numbers.length).toBe(6)
    expect(numbers.map(({ words }) => words.join('/'))).toEqual([
      'thirteen/thirty', 'fourteen/forty', 'fifteen/fifty', 'sixteen/sixty', 'seventeen/seventy',
      'eighteen/eighty', 'nineteen/ninety',
    ])
    expect(numbers.every((pair) => pair.speakerIds!.length >= 2)).toBe(true)
    expect(new Set(numbers.flatMap((pair) => pair.speakerIds))).toEqual(new Set(speakerIds))
    const urls = pairs.flatMap(({ words, speakerIds: own = speakerIds }) =>
      words.flatMap((word) => own.map((speaker) => audioUrl(word, speaker))),
    )
    expect(new Set(urls).size).toBe(72 + 28)
    expect(urls.filter((url) => !assetExists(url))).toEqual([])
  })
})

it('generates audio for the current phrases', () => {
  expect(audioJobs.passages.map((job) => job.phrases)).toEqual(
    seed.passages.map((passage) => passage.phrases.map((phrase) => phrase.text)),
  )
})

describe('seed patterns', () => {
  it('has 26 patterns with unique ids, and the first twelve as they were', () => {
    expect(seed.patterns).toHaveLength(26)
    expect(seed.patterns.slice(0, 12).map(({ id }) => id)).toEqual([
      'it-depends-on', 'there-is-are', 'its-a-adj-noun', 'did-you', 'make-a', 'going-to-will',
      'should-could-might', 'have-been-for', 'since-for', 'comparatives', 'tell-say', 'used-to',
    ])
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id,
      ...drills.map((drill) => drill.id),
      ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(seed.patterns.map((pattern) => [pattern.id, pattern] as const))(
    '%s is complete',
    (_, { frame, contrastTipL1, intro, drills, imitations }) => {
      expect(frame).toMatch(/\[[^\]]+\]/)
      expect(contrastTipL1).toMatch(/\{[^}]+\}/)
      expect(contrastTipL1.replace(/\{[^}]*\}/g, '')).not.toMatch(/[a-z{}]/i)
      expect(intro.chunks.length).toBeGreaterThanOrEqual(2)
      expect(new Set(intro.chunks).size).toBe(intro.chunks.length)
      expect(intro.slotIndices.length).toBeGreaterThan(0)
      for (const index of intro.slotIndices) expect(intro.chunks[index]).toBeDefined()
      expect(intro.meaningL1).toMatch(/[א-ת]/)
      expect(assetExists(intro.audioUrl), intro.audioUrl).toBe(true)

      expect(drills.length).toBeGreaterThanOrEqual(4)
      expect(drills.length).toBeLessThanOrEqual(5)
      for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
        const slots = countFrameSlots(sentence)
        expect(cueL1).toMatch(/[א-ת]/)
        expect(slots).toBeGreaterThanOrEqual(1)
        expect(acceptedVariants.every((variant) => variant.length === slots)).toBe(true)
        const [model] = acceptedVariants
        expect(model!.every((chunk) => tiles.includes(chunk)), sentence).toBe(true)
        expect(new Set(tiles).size).toBe(tiles.length)
        // Something has to be left over, or there is nothing to decide.
        expect(tiles.length).toBeGreaterThan(slots)
        // The tiles must not give the answer away by their order.
        expect(tiles.slice(0, slots)).not.toEqual(model)
        expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
        expect(fillFrame(sentence, model!)).not.toContain(SLOT)
      }

      expect(imitations).toHaveLength(2)
      for (const { sentence, questionL1, options, answer, audioUrl } of imitations) {
        expect(pack.tokenize(sentence).length).toBeGreaterThanOrEqual(6)
        expect(questionL1).toMatch(/[א-ת].*\?$/)
        expect(options[0]).not.toBe(options[1])
        expect([0, 1]).toContain(answer)
        expect(audioUrl).toContain('/audio/he-en/patterns/')
        expect(assetExists(audioUrl), audioUrl).toBe(true)
      }
    },
  )

  it('puts the right meaning in both positions', () => {
    const answers = seed.patterns.flatMap(({ imitations }) => imitations.map((i) => i.answer))
    expect(answers.filter((answer) => answer === 0)).toHaveLength(26)
  })
})

const plain = (textL1: string) => textL1.replace(/\{[^}]*\}/g, '')

describe('stages and tracks', () => {
  const { stages, tracks } = pack
  const cardsOf = (trackId: string) => seed.foundations.filter((card) => card.trackId === trackId)

  it('has five tracks with their own ceilings and lookahead', () => {
    expect(tracks.map(({ id, maxLevel, lookaheadPolicy }) => [id, maxLevel, lookaheadPolicy])).toEqual([
      ['letters_sounds', 10, 'unbounded'],
      ['vocabulary', 30, 'plus_two_stages'],
      ['patterns', 30, 'plus_two_stages'],
      ['reading', 30, 'plus_two_stages'],
      ['speaking', 30, 'plus_two_stages'],
    ])
  })

  it('has 12 titled stages that start at 0, never fall, and end at every ceiling', () => {
    expect(stages.map(({ stage }) => stage)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1))
    expect(new Set(stages.map(({ titleL1 }) => titleL1)).size).toBe(12)
    for (const { id, maxLevel } of tracks) {
      const levels = stages.map(({ requiredTrackLevels }) => requiredTrackLevels[id])
      expect(levels[0]).toBe(0)
      expect(levels.at(-1)).toBe(maxLevel)
      expect(levels).toEqual([...levels].sort((a, b) => a - b))
      expect(levels.every(Number.isInteger)).toBe(true)
      // No stage asks for a leap.
      for (const [i, level] of levels.slice(1).entries()) expect(level - levels[i]!).toBeLessThanOrEqual(4)
    }
  })

  /** Someone who used what the pack holds, with ordinary results in the weekly check. */
  const progressWith = (cards: number, words: number, practiced: number, speed: number) => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    return computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: ['letters_sounds', 'patterns'].flatMap((id) =>
        cardsOf(id)
          .slice(0, cards)
          .map((card) => recordFoundationDrillResult(createFoundationProgress(card.id, 'he-en', now), 1, now)),
      ),
      letters: [],
      assessment: null,
      hvptStats: {},
      units: units.map((unit, i) => ({ ...unit, firstAutomatedIso: i < words ? iso : null })),
      patterns: [],
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-en',
          weekNumber: 1,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: speed,
          readingSpeedUnit: 'wpm',
          comprehensionRatio: 1,
          semanticMeanRtMs: 1300,
          semanticCvrt: 0.4,
          prunedSpeechRateSpm: null,
          meanLengthOfRun: null,
          midClausePausesPerMin: null,
        },
      ],
      sessions: Array.from({ length: practiced }, (_, i) => ({
        id: `s${i}`,
        pairId: 'he-en',
        dateIso: iso,
        mode: 'full' as const,
        completedBlocks: ['reading', 'speaking', `passage:${seed.passages[i % 3]!.id}`],
        durationSec: 800,
      })),
      now,
    })
  }

  it('lets stages 2 and 3 be earned with the content of the pack', () => {
    expect(progressWith(3, 4, 3, 85).currentStage).toBe(2)
    expect(progressWith(5, 11, 6, 100).currentStage).toBe(3)
    // Speaking takes real practice: cards and words alone do not open stage 2.
    expect(progressWith(7, 29, 0, 150)).toMatchObject({
      currentStage: 1,
      blockingTracks: ['speaking'],
    })
  })

  it('reaches stage 12 of 12 with offline practice alone', () => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    const everything = {
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-en', now), 1, now),
      ),
      letters: pack.scriptSystem.symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-en', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.map(({ id }) => ({
        ...createPatternProgress(id, 'he-en'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-en',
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
        pairId: 'he-en',
        dateIso: iso,
        mode: 'full' as const,
        completedBlocks: ['reading', 'speaking', `passage:${seed.passages[i % 12]!.id}`],
        durationSec: 800,
      })),
      now,
    }
    expect(computeProgressionSnapshot(everything)).toMatchObject({
      currentStage: 12,
      nextStage: null,
      blockingTracks: [],
    })
    // Neither a stage jump nor generated texts had a part in it.
    expect(everything.assessment).toBeNull()
  })

  it('has a gate for every stage that never gets easier', () => {
    for (const [i, { assessmentGate: gate }] of stages.entries()) {
      const previous = stages[i - 1]?.assessmentGate
      if (!previous) continue
      expect(gate.maxMeanRtMs).toBeLessThan(previous.maxMeanRtMs)
      expect(gate.maxCvrt).toBeLessThan(previous.maxCvrt)
      expect(gate.minReadingSpeed).toBeGreaterThan(previous.minReadingSpeed)
      expect(gate.minRunLength).toBeGreaterThan(previous.minRunLength)
      expect(gate.maxPausesPerMin).toBeLessThan(previous.maxPausesPerMin)
    }
  })

  it('has calm words for whatever remains after a check', () => {
    const { testedTracks, remaining } = pack.coachCopy.assessment
    const misses = ['accuracy', 'speed', 'steadiness', 'comprehension', 'run_length', 'pauses', 'not_measured'] as const
    for (const { id } of tracks) {
      expect(testedTracks[id]).toMatch(/[א-ת]/)
      for (const miss of misses) {
        expect(remaining(id, miss)).toMatch(/[א-ת]/)
        expect(remaining(id, miss)).not.toMatch(/[a-z{}]|נכשל/i)
      }
    }
  })

  it('keeps L1 wording free of unmarked English', () => {
    for (const { titleL1, summaryL1 } of stages) expect(titleL1 + summaryL1).not.toMatch(/[a-z{}]/i)
    for (const { titleL1, descriptionL1 } of tracks) {
      expect(titleL1 + descriptionL1).not.toMatch(/[a-z{}]/i)
    }
  })

  it('says which track holds the next stage back, next to one that is ahead', () => {
    const { rationaleL1 } = pack.coachCopy.focus.speaking({
      nextStage: 2,
      dueCount: 0,
      blocking: { titleL1: 'דיבור', level: 0, requiredLevel: 1 },
      ahead: { titleL1: 'קריאה', stage: 4 },
      cardTitleL1: null,
    })
    expect(rationaleL1).toContain('בקריאה אתם כבר בשלב 4, אבל דיבור עדיין ברמה 0')
  })

  it('gives reasons of three to six words', () => {
    const { patternBridge, foundation, ...fixed } = pack.coachCopy.reasons
    const built = [3, null].flatMap((stage) => [patternBridge(stage), foundation(stage)])
    for (const reason of [...Object.values(fixed), ...built]) {
      expect(reason.split(' ').length, reason).toBeGreaterThanOrEqual(3)
      expect(reason.split(' ').length, reason).toBeLessThanOrEqual(6)
    }
  })
})

describe('script system', () => {
  const { groups, symbols, basicCardIds } = pack.scriptSystem

  it('has 26 letters and 8 combinations in order', () => {
    expect(groups.map(({ id, titleL1 }) => [id, titleL1])).toEqual([
      ['consonants', 'עיצורים'],
      ['vowels', 'תנועות'],
      ['combinations', 'צירופי אותיות'],
    ])
    expect(symbols).toHaveLength(34)
    expect(symbols.map(({ order }) => order)).toEqual(symbols.map((_, i) => i + 1))
    expect(basicSymbolIds(pack.scriptSystem).sort().join('')).toBe('abcdefghijklmnopqrstuvwxyz')
    expect(symbols.filter(({ groupId }) => groupId === 'vowels').map(({ glyph }) => glyph)).toEqual(
      ['A', 'E', 'I', 'O', 'U', 'Y'],
    )
    for (const id of basicCardIds) expect(seed.foundations.some((card) => card.id === id)).toBe(true)
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { groupId, glyph, secondaryGlyph, roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(roles.length).toBeGreaterThan(0)
    if (groupId !== 'combinations') {
      expect([glyph, secondaryGlyph]).toEqual([symbol.id.toUpperCase(), symbol.id])
    }
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    expect(confusableWith).not.toContain(symbol.id)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expect(text).toMatch(/[א-ת]/)
      expect(plain(text), text).not.toMatch(/[a-z{}]/i)
    }
    for (const { exampleWord, exampleGlossL1, audioUrl, moreWords } of roles) {
      expect(exampleGlossL1).toMatch(/[א-ת]/)
      expect(moreWords!.length).toBeGreaterThan(0)
      for (const { word, audioUrl: url } of [{ word: exampleWord, audioUrl }, ...moreWords!]) {
        expect([glyph.toLowerCase(), secondaryGlyph], word).toContain(parseMarkedWord(word).symbol)
        expect(url).toContain('/audio/he-en/letters/')
        expect(assetExists(url), url).toBe(true)
      }
    }
  })

  it('names the letters whose sound changes', () => {
    const roleCount = (id: string) => symbols.find((symbol) => symbol.id === id)!.roles.length
    for (const id of ['c', 'g', 's', 'a', 'e', 'i', 'o', 'u', 'y', 'th']) {
      expect(roleCount(id), id).toBeGreaterThan(1)
    }
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order: five on letters, eight on structure', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    expect(cards.map(({ trackId }) => trackId)).toEqual([
      ...Array(5).fill('letters_sounds'),
      ...Array(8).fill('patterns'),
    ])
    const ids = cards.flatMap(({ id, drills }) => [id, ...drills.map((drill) => drill.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('is linked from every sound pair, pattern and spelling trap', () => {
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...seed.patterns.map(({ id }) => ({ kind: 'pattern' as const, patternId: id })),
      ...units
        .filter(({ transferTrapTag: tag }) => tag === 'silent_e' || tag === 'vowel_choice' || tag === 'number')
        .map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    // Choosing between words, and what is built on several rules, is not something a card explains.
    expect(missing).toEqual(
      [
        'make-a', 'should-could-might', 'comparatives', 'tell-say', 'enjoy-ing-want-to',
        'phrasal-object', 'relative-who-that', 'would-you-mind', 'if-would', 'although-however',
        'it-seems-might',
      ].map((patternId) => ({
        kind: 'pattern',
        patternId,
      })),
    )
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills, trackId } = card
    expect(card.targetTrackLevel).toBeLessThanOrEqual(trackId === 'letters_sounds' ? 10 : 12)
    const texts = [titleL1, summaryL1, hebrewContrastL1, ...explanationBlocks.map((b) => b.ruleL1)]
    for (const textL1 of texts) expect(plain(textL1), textL1).not.toMatch(/[a-z{}]/i)
    // A minute or so of reading.
    expect(texts.join(' ').split(/\s+/).length).toBeLessThanOrEqual(120)

    const examples = explanationBlocks.flatMap((block) => block.examples)
    expect(explanationBlocks.every((block) => block.examples.length > 0)).toBe(true)
    for (const { target, glossL1, audioUrl } of examples) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expect(glossL1).toMatch(/^[^a-z]*[א-ת][^a-z]*$/i)
      // A number is recorded once, for the ear training or as a word.
      expect(audioUrl).toMatch(/^\/audio\/he-en\/(foundations|words|hvpt)\//)
      expect(assetExists(audioUrl!), audioUrl).toBe(true)
    }

    expect(drills.length).toBeGreaterThanOrEqual(5)
    expect(drills.length).toBeLessThanOrEqual(6)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(drill.options.length).toBeGreaterThanOrEqual(2)
        expect(drill.options.length).toBeLessThanOrEqual(3)
        expect(new Set(drill.options).size).toBe(drill.options.length)
        expect(drill.options[drill.answer]).toBeDefined()
        expect(assetExists(drill.audioUrl), drill.audioUrl).toBe(true)
        continue
      }
      const { cueL1, frame, tiles, acceptedVariants, type, source } = drill
      const slots = countFrameSlots(frame)
      const [model] = acceptedVariants
      expect(cueL1).toMatch(/^[^a-z]*[א-ת][^a-z]*$/i)
      expect(slots).toBeGreaterThanOrEqual(1)
      expect(acceptedVariants.every((variant) => variant.length === slots)).toBe(true)
      expect(model!.every((chunk) => tiles.includes(chunk)), frame).toBe(true)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(tiles.length).toBeGreaterThan(slots)
      expect(tiles.slice(0, slots), frame).not.toEqual(model)
      expect(type === 'transform').toBe(source !== undefined)
    }
  })

  it('puts right answers to listening in both positions', () => {
    const answers = cards.flatMap(({ drills }) =>
      drills.flatMap((drill) => (drill.type === 'sound_pick' ? drill.answer : [])),
    )
    const first = answers.filter((answer) => answer === 0).length
    expect(first / answers.length).toBeGreaterThan(0.3)
    expect(first / answers.length).toBeLessThan(0.7)
  })
})
