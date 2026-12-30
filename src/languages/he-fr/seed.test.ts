import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { createLetterProgress, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { fadeForPass, splitSilent } from '../../engine/orthography'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot, fillFrame } from '../../engine/patterns'
import { splitSentences, stripProsody } from '../../engine/prosody'
import { splitWords } from '../../engine/stress'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { silentNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { patternSources } from './seed/patternSources'
import { markBeats } from './seed/prosody'
import { markedText } from './seed/silent'
import { knownLemmas } from './seed/wordForms'

const pack = getLanguagePack('he-fr')
const seed = getSeedPack('he-fr')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem

it('never lets a punctuation mark stand alone at the edge of a line', () => {
  const shown = [
    ...seed.passages.flatMap(({ phrases }) => phrases.flatMap((p) => [p.text, p.prosodyMarkup])),
    ...seed.probePassages.flatMap(({ paragraphs }) => paragraphs),
    ...Object.values(seed.catalog).map(({ exampleSentence }) => exampleSentence),
  ]
  for (const text of shown) expect(text, text).not.toMatch(/ [?!:;»]|« /)
  // The voices get what they were recorded from.
  expect(JSON.stringify(audioJobs)).not.toContain('\u00a0')
})

const exchanges = seed.patterns.filter(({ exchange }) => exchange)
const frames = seed.patterns.filter(({ exchange }) => !exchange)

/** L1 wording: Hebrew, with everything in other letters marked in braces. */
const expectL1 = (textL1: string) => {
  expect(textL1).toMatch(/[א-ת]/)
  expect(textL1.replace(/\{[^}]*\}/g, ''), textL1).not.toMatch(/[\p{Script=Latin}{}]/u)
}
const expectFrench = (text: string) => {
  expect(text, text).toMatch(/\p{Script=Latin}/u)
  expect(text, text).not.toMatch(/[א-ת(){}’]/)
}
/** Vowel points, and `~` for a vowel through the nose. No full French spelling. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0590-\u05ff~ ,.:!?״׳-]+$/)
  // A nasal vowel is followed by the sign, never by a vowel point.
  expect(soundL1, soundL1).not.toMatch(/~[\u05b0-\u05bc]/)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-fr\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({ source: 'synthetic_voice', dialect: 'standard' })
}
/** The text with its silent letters in brackets. */
const show = (text: string, silentIndices: readonly number[]) =>
  splitSilent(text, silentIndices).map((part) => (part.isSilent ? `(${part.text})` : part.text)).join('')

describe('pack', () => {
  it('is read from the start, with silent letters that fade in', () => {
    expect(pack).toMatchObject({
      targetDir: 'ltr',
      l1Dir: 'rtl',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'silent_letter_fade',
      displayNameL1: 'צרפתית',
    })
    for (const other of ['he-en', 'he-ar', 'he-ru']) {
      expect(getLanguagePack(other).orthographyAid ?? 'none').toBe('none')
    }
    expect(([1, 2, 3] as const).map((pass) => fadeForPass(pack.orthographyAid, pass))).toEqual([
      'light', 'partial', 'none',
    ])
  })

  it('takes words apart at an apostrophe, but not at a hyphen', () => {
    expect(pack.tokenize("J'ai vu l’ami aujourd'hui, est-ce vrai ?")).toEqual([
      'J', 'ai', 'vu', 'l', 'ami', "aujourd'hui", 'est-ce', 'vrai',
    ])
  })

  it('finds the dictionary form of a word, and does not guess for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Les enfants étaient fatigués')).toEqual(['le', 'enfant', 'être', 'fatigué'])
    expect(lemmas('regardons proposait')).toEqual(['regarder', 'proposer'])
    expect(lemmas('bons salons')).toEqual(['bons', 'salons'])
  })
})

describe('silent letters', () => {
  it.each([
    ['petit', 'peti(t)'], ['les grands', 'le(s) gran(ds)'], ['temps', 'tem(ps)'],
    ['parler', 'parle(r)'], ['la mer', 'la mer'], ["l'homme", "l'(h)omme"], ['chat', 'cha(t)'],
    ['le thé', 'le t(h)é'], ['un fils', 'un fi(l)s'], ['les‿amis', 'les ami(s)'],
    ['ils parl(ent)', 'il(s) parl(ent)'], ['un moment', 'un momen(t)'], ['avec', 'avec'],
    ["aujourd'hui", "aujour(d)'(h)ui"], ['six bus', 'six bus'],
  ])('%s', (marked, shown) => {
    const { text, silentIndices } = markedText(marked)
    expect(show(text, silentIndices)).toBe(shown)
    expect(text).toBe(marked.replace(/[()]/g, '').replace('‿', ' '))
  })

  it.each([
    ['grand', '{grande}'], ['petit', '{petite}'], ['parlent', '{ent}'], ['étaient', '{aient}'],
    ['les', 'ז׳'], ['homme', '{h}'],
  ])('says why %s is written that way', (word, expected) => {
    expect(silentNote(word === 'parlent' ? 'arrivent' : word)).toContain(expected)
  })

  it('has nothing to say about a word that sounds as it is written', () => {
    for (const word of ['bonjour', 'café', 'sac', 'je']) expect(silentNote(word)).toBeNull()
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

  it('asks for reading speeds that suit French', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    const isWithin = (stage: number, min: number, max: number) => {
      expect(speeds[stage - 1]).toBeGreaterThanOrEqual(min)
      expect(speeds[stage - 1]).toBeLessThanOrEqual(max)
    }
    isWithin(1, 95, 110)
    isWithin(6, 140, 160)
    isWithin(9, 190, 210)
    isWithin(11, 200, 235)
    isWithin(12, 215, 235)
    expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
  })

  /** Everything in the pack done in practice, with no check, no jump and no AI. */
  const snapshotWith = (changes: { patterns?: number; sessions?: number } = {}) => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    return computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-fr', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-fr', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-fr'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-fr',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 235,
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
        pairId: 'he-fr',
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
  })
})

describe('letters', () => {
  const inGroup = (id: string) => symbols.filter(({ groupId }) => groupId === id)

  it('has 36 entries in four groups', () => {
    expect(groups.map(({ id }) => inGroup(id).length)).toEqual([11, 6, 8, 11])
    expect(inGroup('nasals').slice(0, 3).map(({ glyph, forms }) => [glyph, ...forms!.map((f) => f.glyph)])).toEqual([
      ['an', 'en', 'am', 'em'], ['on', 'om'], ['in', 'ain', 'ein', 'un'],
    ])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(36)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { glyph, forms = [], roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(confusableWith!.length).toBeGreaterThanOrEqual(3)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expect(text.replace(/\{[^}]*\}/g, ''), text).not.toMatch(/[\p{Script=Latin}{}]/u)
    }
    for (const { exampleWord, exampleGlossL1, audioUrl, alsoFitIds, moreWords } of roles) {
      expectL1(exampleGlossL1)
      expect(moreWords!.length).toBeGreaterThan(0)
      for (const { word, audioUrl: url } of [{ word: exampleWord, audioUrl }, ...moreWords!]) {
        const written = parseMarkedWord(word).symbol
        const spellings = [glyph, ...forms.map((form) => form.glyph)]
        expect(symbol.id === 'eu' ? ['eu', 'œu'] : spellings, word).toContain(written)
        expectClip(url)
      }
      for (const id of alsoFitIds!) expect(symbols.some((other) => other.id === id), id).toBe(true)
      // Enough of the likely mistakes are left to choose from.
      expect(confusableWith!.filter((id) => !alsoFitIds!.includes(id)).length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('lexicon', () => {
  const texts = units.map(({ text }) => text)

  it('has 215 different words in three tiers', () => {
    expect(units).toHaveLength(215)
    expect(new Set(units.map(({ id }) => id)).size).toBe(215)
    expect(new Set(texts).size).toBe(215)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([95, 69, 51])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-fr')).toBe(true)
  })

  it('has all 11 false friends, each with what to say instead', () => {
    const replacements = {
      excité: 'avoir hâte de', 'le préservatif': 'le conservateur', actuellement: 'en fait',
      attendre: 'assister à', 'la librairie': 'la bibliothèque', demander: 'exiger',
      rester: 'se reposer', sensible: 'raisonnable', blesser: 'bénir', supporter: 'soutenir',
      'passer un examen': 'réussir un examen',
    }
    const falseFriends = units.filter(({ transferTrapTag }) => transferTrapTag === 'false_friend')
    expect(falseFriends.map(({ text }) => text).sort()).toEqual(Object.keys(replacements).sort())
    for (const text of Object.values(replacements)) expect(texts, text).toContain(text)
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectFrench(unit.text)
    expectFrench(entry.example)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    if (entry.trap) expect(pack.trapTags).toContain(entry.trap)
    for (const i of item.silentIndices!) expect(unit.text[i], unit.text).toMatch(/\p{L}/u)
    const slots = item.vowelSlots.split('_').length - 1
    expect(slots, item.vowelSlots).toBeGreaterThanOrEqual(1)
    expect(slots).toBeLessThanOrEqual(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
  })
})

describe('sound pairs', () => {
  it('has 12 pairs in four voicings by two people, and six of numbers in two', () => {
    const { pairs, speakerIds, audioUrl } = seed.hvpt
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      'tu/tout', 'rue/roue', 'vu/vous', 'beau/bon', 'vin/vent', 'sans/son', 'bon/bonne', 'un/une',
      'deux/doux', 'allé/allait', 'ils ont/ils sont', 'les héros/les zéros', 'deux euros/douze euros',
      'deux/deux euros', 'six euros/dix euros', 'six euros/six livres', 'neuf euros/neuf heures',
      'vingt/vingt-deux',
    ])
    expect(new Set(speakerIds.map((id) => id.slice(0, 5))).size).toBe(2)
    const urls = pairs.flatMap(({ words, speakerIds: own = speakerIds }) =>
      words.flatMap((word) => own.map((speaker) => audioUrl(word, speaker))),
    )
    expect(new Set(urls).size).toBe(96 - 4 + 18)
    urls.forEach(expectClip)
  })
})

describe('patterns', () => {
  it('has 30 topics: 22 sentence patterns and eight exchanges, the visit to a shop first', () => {
    expect(frames).toHaveLength(22)
    expect(exchanges).toHaveLength(8)
    expect(seed.patterns.slice(0, 4).map(({ id }) => id)).toEqual([
      'call-bonjour', 'call-je-voudrais', 'call-merci', 'call-bonne-journee',
    ])
    expect(frames.map(({ id }) => id)).toEqual(patternSources.map(({ id }) => id))
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectFrench(text)
    for (const textL1 of [callL1, replyL1, item.contrastTipL1]) expectL1(textL1)
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url)
    if (callHeard) expectSound(callHeard.soundL1)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { frame, contrastTipL1, intro, drills, imitations } = item
    expect(frame).toMatch(/\[[^\]]+\]/)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl)
    for (const chunk of intro.chunks) expectFrench(chunk)
    if (intro.heard) expectSound(intro.heard.soundL1)
    for (const slot of intro.slotIndices) expect(intro.chunks[slot]).toBeDefined()
    expect(drills).toHaveLength(5)
    for (const { cueL1, frame: sentence, tiles, acceptedVariants } of drills) {
      const [model] = acceptedVariants
      expectL1(cueL1)
      expect(model).toHaveLength(countFrameSlots(sentence))
      expect(model!.every((chunk) => tiles.includes(chunk)), sentence).toBe(true)
      expect(new Set(tiles).size).toBe(tiles.length)
      expect(tiles[0], sentence).not.toBe(model![0])
      expectFrench(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectFrench(sentence)
      expectL1(questionL1)
      options.forEach(expectL1)
      expect(options[0]).not.toBe(options[1])
      expectClip(audioUrl)
      if (heard) expectSound(heard.soundL1)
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
    expect(passage.unitCount).toBeGreaterThanOrEqual(170)
    expect(passage.unitCount).toBeLessThanOrEqual(230)
    expectFrench(passage.title)
    for (const cue of passage.speakingCues) {
      expectFrench(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownLemmas.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard, silentIndices } = phrase
      expectFrench(phraseText)
      expect(phraseText).not.toContain('‿')
      expectL1(glossL1)
      if (heard) expectSound(heard.soundL1)
      for (const i of silentIndices!) expect(phraseText[i], phraseText).toMatch(/\p{L}/u)
      expect(stripProsody(prosodyMarkup!)).toBe(phraseText)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    expect(passage.phrases.some(({ heard }) => heard)).toBe(true)
    expect(passage.phrases.flatMap(({ silentIndices }) => silentIndices!).length).toBeGreaterThan(40)
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
    for (const { prompt, modelAnswer } of passage.comprehensionQuestions) {
      expectL1(prompt)
      expectFrench(modelAnswer)
    }
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s explains every word, part by part as it can be tapped',
    (_, { phrases }) => {
      const text = phrases.map((phrase) => phrase.text).join(' ')
      for (const word of splitWords(text).filter((_, i) => i % 2 === 1)) {
        const explanation = seed.explainWord!(word)
        expect(explanation, word).not.toBeNull()
        expectL1(explanation!.glossL1)
        if (explanation!.noteL1) expectL1(explanation!.noteL1)
      }
    },
  )

  it('meets a noun without its article, and an expression only as a whole', () => {
    const met = (text: string) =>
      seed.passages.flatMap(({ phrases }) => phrases).find((phrase) => phrase.text.includes(text))!.unitIds
    expect(met('je vais au café')).toContain('le-cafe')
    expect(met('il y a un problème')).toEqual(expect.arrayContaining(['il-y-a', 'le-probleme']))
  })

  it('keeps eight probe passages in plain print, and 30 probe words, out of practice', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    const practiced = new Set(seed.passages.map(({ title }) => title))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join(' ')
      expect(practiced.has(title)).toBe(false)
      expect(text + title).not.toMatch(/[()‿|]/)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
      for (const { prompt, modelAnswer } of comprehensionQuestions) {
        expectL1(prompt)
        expectFrench(modelAnswer.replaceAll('’', "'"))
      }
    }
    const { probe: _, passages, ...rest } = audioJobs
    const practicedText = [
      ...Object.values(rest).flat().map(({ text }) => text),
      ...passages.flatMap(({ phrases }) => phrases),
      ...units.map(({ id }) => seed.catalog[id]!.exampleSentence),
    ]
    const words = new Set(practicedText.flatMap((text) => pack.tokenize(text.toLowerCase())))
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expect(words.has(text), text).toBe(false)
      expectClip(audioUrl)
    }
    for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds]) {
      expect(units.some((unit) => unit.id === id), id).toBe(true)
    }
  })
})

describe('beats', () => {
  it.each([
    ['Je vais au café.', 'Je vais au ca*fé*.'],
    ['Il est sur une chaise,', 'Il est sur une *chaise*,'],
    ['Merci beaucoup ! Bonne journée !', 'Merci beau*coup* ! Bonne jour*née* !'],
    ['à côté de la fenêtre.', 'à côté de la fe*nêtre*.'],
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
      ...seed.hvpt.pairs
        .filter(({ id }) => id !== 'e-closed-open')
        .map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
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
    for (const { target, glossL1, soundL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectFrench(target)
      expectL1(glossL1)
      if (soundL1) expectSound(soundL1)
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
      expect(existsSync(`public/audio/he-fr/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^fr-(f1(-low)?|m1(-high)?)$/)
    }
    const files = readdirSync('public/audio/he-fr', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices no liaison signs, and the form that people say', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[‿|()]/)
    expect(audioJobs.words.find(({ path }) => path === 'words/je-suis')?.text).toBe('chuis')
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
