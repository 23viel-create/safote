import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { splitSentences } from '../../../engine/prosody'
import { scoreComprehension } from '../../../engine/reading'
import { selectTrapReminders } from '../../../engine/traps'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../../index'
import { lemmatizeEnglish } from '../lemmatizer'
import { audioJobs } from './audioJobs'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'

const pack = getLanguagePack('he-en')
const seed = getSeedPack('he-en')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const assetExists = (url: string) => existsSync(`public${url}`)

describe('seed lexicon', () => {
  it('splits into ready-to-drill words and targets awaiting Errorless Intro', () => {
    const targets = units.filter((unit) => unit.stage === 'target_i_plus_1')
    const known = units.filter((unit) => unit.stage === 'declarative')
    expect(targets.length).toBeGreaterThanOrEqual(6)
    expect(targets.length).toBeLessThanOrEqual(8)
    expect(known.length).toBeGreaterThanOrEqual(20)
    expect(targets.every((unit) => unit.introducedAtIso === null)).toBe(true)
    expect(known.every((unit) => unit.introducedAtIso !== null)).toBe(true)
    expect(units.every((unit) => unit.fsrs.reps === 0)).toBe(true)
  })

  it('uses unique ids and trap tags declared by the pack', () => {
    expect(new Set(units.map((unit) => unit.id)).size).toBe(units.length)
    for (const unit of units) expect(pack.trapTags).toContain(unit.transferTrapTag)
    for (const tag of pack.spokenTrapTags) expect(pack.trapTags).toContain(tag)
  })

  it('offers enough units to reach the automatization target', () => {
    expect(pack.milestoneTargets.automatedUnits).toBeLessThanOrEqual(units.length)
  })
})

describe('seed catalog', () => {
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
  it('has three passages kept apart from practice', () => {
    expect(seed.probePassages).toHaveLength(3)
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
})

describe('seed passages', () => {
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
      expect(passage.unitCount).toBeGreaterThanOrEqual(180)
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
  it('has all six voices for every word', () => {
    const { pairs, speakerIds, audioUrl } = seed.hvpt
    expect(pairs).toHaveLength(6)
    expect(speakerIds).toHaveLength(6)
    const urls = pairs.flatMap(({ words }) =>
      words.flatMap((word) => speakerIds.map((speaker) => audioUrl(word, speaker))),
    )
    expect(new Set(urls).size).toBe(72)
    expect(urls.filter((url) => !assetExists(url))).toEqual([])
  })
})

it('generates audio for the current phrases', () => {
  expect(audioJobs.passages.map((job) => job.phrases)).toEqual(
    seed.passages.map((passage) => passage.phrases.map((phrase) => phrase.text)),
  )
})
