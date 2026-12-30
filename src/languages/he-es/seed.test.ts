import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { createLetterProgress, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot, fillFrame } from '../../engine/patterns'
import { splitSentences, stripProsody } from '../../engine/prosody'
import { splitWords } from '../../engine/stress'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { patternSources } from './seed/patternSources'
import { markBeats } from './seed/prosody'
import { hvptClips } from './seed/seedHvpt'
import { knownLemmas } from './seed/wordForms'
import { soundOf } from './sounds'
import { stressedSyllable, syllablesOf } from './syllables'

const pack = getLanguagePack('he-es')
const seed = getSeedPack('he-es')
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
const expectSpanish = (text: string) => {
  expect(text, text).toMatch(/\p{Script=Latin}/u)
  expect(text, text).not.toMatch(/[א-ת(){}’]/)
}
/** Pointed Hebrew letters, with nothing left of the Spanish spelling. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0590-\u05ff ,.:!?-]+$/)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-es\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({
    source: 'synthetic_voice',
    dialect: expect.stringMatching(/^(neutral_latam|rioplatense|castilian)$/),
  })
}
const dialectOfClip = (url: string) => seed.clipInfo!(url)!.dialect

describe('pack', () => {
  it('is read from the start, in Latin letters', () => {
    expect(pack).toMatchObject({
      targetDir: 'ltr',
      l1Dir: 'rtl',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'none',
      displayNameL1: 'ספרדית',
    })
    expect(Object.keys(pack.uiCopy.dialectNamesL1!)).toEqual(['rioplatense', 'castilian'])
  })

  it('keeps an amount and a time in one piece', () => {
    expect(pack.tokenize('¿Son 1.500,50 a las 19:45? ¡Sí!')).toEqual(['Son', '1.500,50', 'a', 'las', '19:45', 'Sí'])
  })

  it('finds the dictionary form of a word, and does not guess for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Las casas estaban cerradas')).toEqual(['el', 'casa', 'estar', 'cerradas'])
    expect(lemmas('compramos necesitaba complicada')).toEqual(['comprar', 'necesitar', 'complicado'])
    expect(lemmas('osos')).toEqual(['osos'])
  })
})

describe('sounds', () => {
  it.each([
    ['va‿a‿estar', 'בַּאסְטַאר'], ['los‿amigos', 'לוֹסַאמִיגוֹס'], ['estás‿haciendo', 'אֶסְטַאסַאסְיֶינְדוֹ'],
    ['perro', 'פֶּרְרוֹ'], ['guitarra', 'גִיטַארְרָה'], ['gente', 'חֶנְטֶה'], ['queso', 'קֶסוֹ'],
    ['hoy', 'אוֹי'], ['México', 'מֶחִיקוֹ'], ['país', 'פַּאִיס'],
  ])('%s', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it('knows how the other regions say it', () => {
    const said = (...args: Parameters<typeof soundOf>) => soundOf(...args).normalize()
    expect(said('calle', 'rioplatense')).toBe('קַאשֶׁה'.normalize())
    expect(said('estos perros', 'rioplatense')).toBe('אֶהְטוֹה פֶּרְרוֹס'.normalize())
    expect(soundOf('me voy‿a casa', 'rioplatense')).not.toContain('שׁ')
    expect(said('cinco cervezas', 'castilian')).toBe('ת׳ִינְקוֹ ת׳ֶרְבֶּת׳ַאס'.normalize())
  })

  it.each([
    ['hablo', 'HA-blo'], ['habló', 'ha-BLÓ'], ['hablan', 'HA-blan'], ['hotel', 'ho-TEL'],
    ['ciudad', 'ciu-DAD'], ['teléfono', 'te-LÉ-fo-no'], ['día', 'DÍ-a'], ['perro', 'PE-rro'],
    ['instrucción', 'ins-truc-CIÓN'], ['leer', 'le-ER'], ['veintidós', 'vein-ti-DÓS'], ['Uruguay', 'U-ru-GUAY'],
  ])('puts the stress of %s where the rules say', (word, expected) => {
    const syllables = syllablesOf(word)
    const at = stressedSyllable(word)
    expect(syllables.map((part, i) => (i === at ? part.toUpperCase() : part)).join('-')).toBe(expected)
  })

  it('explains what the letters do not give away', () => {
    expect(soundNote('hablo')).toContain('{h}')
    expect(soundNote('habló')).toContain('{bló}')
    expect(soundNote('calle')).toContain('{ll}')
    for (const word of ['mesa', 'nota', 'son']) expect(soundNote(word)).toBeNull()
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

  it('asks for reading speeds that suit a spelling this easy', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    const isWithin = (stage: number, min: number, max: number) => {
      expect(speeds[stage - 1]).toBeGreaterThanOrEqual(min)
      expect(speeds[stage - 1]).toBeLessThanOrEqual(max)
    }
    // Past sounding out syllables, then groups of words, then silent reading.
    isWithin(1, 45, 60)
    isWithin(4, 100, 110)
    isWithin(6, 110, 130)
    isWithin(9, 170, 180)
    isWithin(12, 215, 225)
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
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-es', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-es', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-es'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-es',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 225,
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
        pairId: 'he-es',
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

  it('has 28 entries in four groups', () => {
    expect(groups.map(({ id }) => inGroup(id).length)).toEqual([6, 7, 9, 6])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(28)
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
        expect(spellings, word).toContain(written)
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

  it('has 222 different words in three tiers', () => {
    expect(units).toHaveLength(222)
    expect(new Set(units.map(({ id }) => id)).size).toBe(222)
    expect(new Set(texts).size).toBe(222)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([103, 68, 51])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-es')).toBe(true)
  })

  it('covers every number a learner has to hear', () => {
    const numbers = [
      'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once',
      'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
      'veinte', 'veintiuno', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
      'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta', 'treinta y uno', 'cuarenta',
      'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa', 'cien', 'ciento', 'doscientos',
      'quinientos', 'setecientos', 'novecientos', 'mil', 'un millón', 'primero', 'primer', 'segundo',
      'tercero', 'tercer',
    ]
    for (const text of numbers) expect(texts, text).toContain(text)
  })

  it('has every false friend with what to say instead', () => {
    const replacements = {
      embarazada: 'qué vergüenza', actualmente: 'en realidad', 'el éxito': 'la salida',
      soportar: 'apoyar', constipado: 'estreñido', asistir: 'ayudar', recordar: 'realizar',
      realizar: 'darse cuenta', 'la carpeta': 'la alfombra', 'la librería': 'la biblioteca',
    }
    for (const [text, instead] of Object.entries(replacements)) {
      expect(units.find((unit) => unit.text === text)?.transferTrapTag, text).toBe('false_friend')
      expect(texts, instead).toContain(instead)
    }
  })

  it('gives every noun its article, and words of a region a voice from there', () => {
    for (const text of ['el sol', 'la nariz', 'el problema', 'el mapa', 'la leche', 'el puente', 'la cama', 'la mano']) {
      expect(texts).toContain(text)
    }
    const dialects = Object.fromEntries(units.map(({ id }) => [id, dialectOfClip(seed.catalog[id]!.audioUrl)]))
    expect(dialects).toMatchObject({
      che: 'rioplatense', dale: 'rioplatense', copado: 'rioplatense', vale: 'castilian', guay: 'castilian',
      chevere: 'neutral_latam', hola: 'neutral_latam',
    })
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectSpanish(unit.text)
    expectSpanish(entry.example)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    if (entry.trap) expect(pack.trapTags).toContain(entry.trap)
    const slots = item.vowelSlots.split('_').length - 1
    expect(slots, item.vowelSlots).toBeGreaterThanOrEqual(1)
    expect(slots).toBeLessThanOrEqual(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
  })
})

describe('sound pairs', () => {
  const { pairs, audioUrl } = seed.hvpt

  it('has 12 word pairs by four people, and four pairs of regions', () => {
    const show = (isRegion: boolean) =>
      pairs.filter(({ regions }) => (regions !== undefined) === isRegion).map(({ words }) => words.join('/'))
    expect(show(false)).toEqual([
      'pero/perro', 'caro/carro', 'coro/corro', 'hablo/habló', 'compro/compró', 'papa/papá', 'peso/beso',
      'cana/caña', 'sesenta/setenta', 'catorce/cuarenta', 'quince/quinientos', 'dos/doce',
    ])
    expect(show(true)).toEqual([
      'pollo/pollo', 'estos perros/estos perros', 'cinco cervezas/cinco cervezas', 'tienes/tenés',
    ])
    const urls = hvptClips.map(({ word, speakerId }) => audioUrl(word, speakerId))
    expect(new Set(urls).size).toBe(urls.length)
    urls.forEach(expectClip)
  })

  it('lets the two sides of a pair of regions be said by different regions', () => {
    for (const { words, regions } of pairs) {
      if (!regions) continue
      const [first, second] = regions.map(({ speakerIds }, i) =>
        new Set(speakerIds.map((speakerId) => dialectOfClip(audioUrl(words[i]!, speakerId)))),
      )
      expect([...first!]).toEqual(['neutral_latam'])
      expect(second!.size).toBe(1)
      expect(second!.has('neutral_latam')).toBe(false)
      regions.forEach(({ labelL1 }) => expectL1(labelL1))
    }
  })
})

describe('patterns', () => {
  it('has 34 topics: 25 sentence patterns and nine exchanges, with the most useful first', () => {
    expect(frames).toHaveLength(25)
    expect(exchanges).toHaveLength(9)
    expect(seed.patterns.slice(0, 4).map(({ id }) => id)).toEqual([
      'call-como-estas', 'call-cafecito', 'numbers-prices', 'call-cuanto-cuesta',
    ])
    expect(frames.map(({ id }) => id).sort()).toEqual(patternSources.map(({ id }) => id).sort())
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectSpanish(text)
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
    for (const chunk of intro.chunks) {
      expectSpanish(chunk)
      expect(chunk).not.toContain('‿')
    }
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
      expectSpanish(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectSpanish(sentence)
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
    expectSpanish(passage.title)
    for (const cue of passage.speakingCues) {
      expectSpanish(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownLemmas.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard } = phrase
      expectSpanish(phraseText)
      expect(phraseText).not.toContain('‿')
      expectL1(glossL1)
      if (heard) expectSound(heard.soundL1)
      expect(stripProsody(prosodyMarkup!)).toBe(phraseText)
      expect(startMs).toBeGreaterThanOrEqual(previousEnd)
      expect(endMs).toBeGreaterThan(startMs)
      previousEnd = endMs
    }
    expect(passage.phrases.some(({ heard }) => heard)).toBe(true)
    const sentences = splitSentences(passage.phrases)
    for (const index of passage.shadowingSentenceIndices) expect(sentences[index]).toBeDefined()
    expect(passage.comprehensionQuestions).toHaveLength(2)
    for (const { prompt, modelAnswer } of passage.comprehensionQuestions) {
      expectL1(prompt)
      expectSpanish(modelAnswer)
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
    expect(met('un café')).toContain('el-cafe')
    expect(met('De repente se fue')).toContain('de-repente')
  })

  it('has one told in Argentina and one in Spain, and the rest in Latin America', () => {
    const dialects = seed.passages.map(({ audioUrl }) => dialectOfClip(audioUrl))
    expect(dialects.filter((dialect) => dialect === 'neutral_latam')).toHaveLength(8)
    expect([dialects[5], dialects[8]]).toEqual(['rioplatense', 'castilian'])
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
        expectSpanish(modelAnswer)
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
    ['Tomo un café en la esquina.', '*To*mo un ca*fé* en la es*qui*na.'],
    ['¿Qué estás haciendo?', '¿*Qué* es*tás* ha*cien*do?'],
    ['La ciudad es grande.', 'La ciu*dad* *es* *gran*de.'],
  ])('%s', (text, markup) => {
    expect(markBeats(text)).toBe(markup)
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order, linked from every sound pair, trap and pattern', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    expect(cards.filter(({ trackId }) => trackId === 'patterns')).toHaveLength(9)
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
    for (const { target, glossL1, soundL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectSpanish(target)
      expectL1(glossL1)
      if (soundL1) expectSound(soundL1)
      expectClip(audioUrl)
    }
    expect(drills).toHaveLength(5)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(new Set(drill.options).size).toBe(drill.options.length)
        // `vaca` sounds like `baca`, so there the right answer is the two of them together.
        expect(drill.options[drill.answer]!.split(', ')).toContain(drill.word)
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
      expect(existsSync(`public/audio/he-es/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^es-(co|mx|ar|es)-[mf]$/)
    }
    const files = readdirSync('public/audio/he-es', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices ordinary text, without brackets or arcs', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[‿|()]/)
    expect(new Set(clips.map(([, { speakerId }]) => speakerId)).size).toBe(8)
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
