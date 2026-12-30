import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { createLetterProgress, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { fadeForPass, matchLetter } from '../../engine/orthography'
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
import { geminatesIn, knownLemmas, normalizeAmharic, printed, soundOfText } from './seed/wordForms'
import { rowOf, soundOf } from './sounds'

const pack = getLanguagePack('he-am')
const seed = getSeedPack('he-am')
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
const expectAmharic = (text: string) => {
  // Letters, quotes and signs of the script, and never a mark of the sources.
  expect(text, text).toMatch(/^[\u1200-\u135a፣።፦?!…“”‘’ ]+$/)
}
/** Pointed Hebrew letters, with nothing left of the Fidel. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0590-\u05ff ,.:!?…“”‘’፦-]+$/)
}
const expectClip = (url: string | undefined) => {
  expect(url).toMatch(/^\/audio\/he-am\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({
    source: 'synthetic_placeholder',
    dialect: 'addis',
  })
}

describe('pack', () => {
  it('is read from the start in Fidel, by the row and with a fading aid', () => {
    expect(pack).toMatchObject({
      targetDir: 'ltr',
      l1Dir: 'rtl',
      l2Code: 'am',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'gemination_fade',
      scriptLayout: 'abugida_matrix',
      readingSpeedUnit: 'wpm',
      displayNameL1: 'אמהרית',
    })
    expect(pack.uiCopy.draftAudioNoticeL1).toContain('טיוטה')
  })

  it('divides words at spaces and at the old word divider, and keeps a number whole', () => {
    expect(pack.tokenize('ሰላም፡ዳዊት፣ 1,500 ብር።')).toEqual(['ሰላም', 'ዳዊት', '1,500', 'ብር'])
  })

  it('finds the dictionary form in either spelling', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('ቤቱን ቤቴ በቤት')).toEqual(['ቤት', 'ቤት', 'ቤት'])
    expect(lemmas('ሠላም')).toEqual(lemmas('ሰላም'))
    expect(lemmas('ተራ')).not.toEqual(lemmas('ጠራ'))
  })
})

describe('sounds', () => {
  it.each([
    ['አለ+', 'אַל-לֶה'], ['አለ', 'אַלֶה'], ['ጤና', 'טֵ!נַא'], ['ይስጥል+ኝ', 'יִסְטִ!ל-לִנְי'],
    ['ትል+ቅ', 'תִל-לִק!'], ['ሰላም', 'סֶלַם'], ['ምግብ', 'מִגִבּ'], ['ቋንቋ', 'קְ!וַנְקְ!וַא'],
    ['ሽፍታ', 'שִׁפְתַא'], ['ሽፍ+ታ', 'שִׁפ-פִתַא'], ['ጾም', 'צ!וֹם'], ['ጨው', 'צֶ׳!אוּ'],
  ])('%s', (marked, soundL1) => {
    expect(soundOf(marked).normalize()).toBe(soundL1.normalize())
  })

  it('knows which of two words with one spelling a text means', () => {
    expect(soundOfText('ቡና አለ።').normalize()).toBe('בּוּנ-נַא אַל-לֶה.'.normalize())
    expect(soundOfText('እሺ አለ# ዳዊት።').normalize()).toBe('אִשׁ-שִׁי אַלֶה דַוִית.'.normalize())
    expect(printed('እሺ አለ# ዳዊት።')).toBe('እሺ አለ ዳዊት።')
    expect(geminatesIn('ቡና አለ።')).toEqual([1, 4])
    expect(geminatesIn('ቡና አለ#።')).toEqual([1])
  })

  it('explains both readings on a tap, and what the print hides', () => {
    expect(seed.explainWord!('አለ')!.glossL1).toMatch(/יש, או: אמר/)
    expect(seed.explainWord!('ዳቦ')).toMatchObject({ noteL1: expect.stringContaining('{ቦ} ארוכה') })
    expect(soundNote('ጠዋት')).toContain('מתפוצץ')
    expect(soundNote('ሥራ')).toContain('כתיב היסטורי')
    expect(soundNote('ማር')).toBeNull()
  })
})

describe('spelling with letters that sound alike', () => {
  const match = (typed: string, expected: string) =>
    matchLetter(typed, expected, pack.scriptSystem.equivalentLetters)

  it('accepts the other spelling, and says so', () => {
    for (const [typed, usual] of ['ሠሰ', 'ሐሀ', 'ኀሀ', 'ሃሀ', 'ዐአ', 'ኣአ', 'ፀጸ', 'ሥስ', 'ዓአ', 'ኁሁ']) {
      expect(match(typed!, usual!), typed! + usual!).toBe('variant')
      expect(match(usual!, typed!), usual! + typed!).toBe('variant')
    }
    expect(match('ሰ', 'ሰ')).toBe('same')
  })

  it('never lets a different sound or vowel through', () => {
    for (const [typed, right] of ['ሀአ', 'ተጠ', 'ከቀ', 'ሰጸ', 'ቸጨ', 'ሰሱ', 'ሠፀ', 'ሐዐ', 'አኡ']) {
      expect(match(typed!, right!), typed! + right!).toBe('different')
    }
  })

  it('offers the other spelling among the tiles where a word has one', () => {
    const { vowelSlots, slotRivals } = seed.catalog.selam!
    expect(vowelSlots).toBe('__ም')
    expect(slotRivals).toEqual(expect.arrayContaining(['ሠ', 'ጸ']))
  })

  it('folds both spellings in an open answer', () => {
    expect(normalizeAmharic('ሠላም')).toBe(normalizeAmharic('ሰላም'))
    expect(normalizeAmharic('ዐይን')).toBe(normalizeAmharic('ዓይን'))
  })
})

describe('long letters fade', () => {
  it('from clear to nothing over three passes, and over the meetings of a word', () => {
    expect([1, 2, 3].map((pass) => fadeForPass(pack.orthographyAid, pass as 1 | 2 | 3))).toEqual([
      'light', 'partial', 'none',
    ])
  })

  it('is in the data and never in the text', () => {
    const phrases = seed.passages.flatMap((passage) => passage.phrases)
    for (const { text, geminateIndices } of phrases) {
      for (const i of geminateIndices!) expect(text[i], text).toMatch(/[\u1200-\u135a]/)
      expect(text).not.toMatch(/[\u135f+~_#]/)
    }
    expect(phrases.filter(({ geminateIndices }) => geminateIndices!.length > 0).length).toBeGreaterThan(200)
    expect(JSON.stringify(seed.probePassages)).not.toMatch(/geminate|[\u135f+~_#]/)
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

  it('asks for reading speeds that suit Fidel', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    const isWithin = (stage: number, min: number, max: number) => {
      expect(speeds[stage - 1]).toBeGreaterThanOrEqual(min)
      expect(speeds[stage - 1]).toBeLessThanOrEqual(max)
    }
    // Sounding out signs, then following a story, then fluent print without any aid.
    isWithin(1, 25, 30)
    isWithin(2, 25, 30)
    isWithin(5, 50, 60)
    isWithin(7, 50, 60)
    isWithin(11, 100, 120)
    isWithin(12, 100, 120)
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
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-am', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-am', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-am'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-am',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 120,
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
        pairId: 'he-am',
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

  it('has 36 families and rules in four groups', () => {
    expect(groups.map(({ id }) => inGroup(id).length)).toEqual([10, 12, 9, 5])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(36)
    expect(inGroup('core').map(({ glyph }) => glyph).join('')).toBe('ሀለመረሰበተነአከ')
    expect(inGroup('historical').map(({ glyph }) => glyph).join('')).toBe('ሐኀዐሠፀ')
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('shows every family as a row of seven vowels, under one of four shapes', () => {
    const { rowHeadsL1, rowFamilies } = pack.scriptSystem
    expect(rowHeadsL1).toHaveLength(7)
    expect(rowFamilies!.map(({ id }) => id)).toEqual(['legs-0', 'legs-1', 'legs-2', 'legs-3'])
    const rows = symbols.filter(({ rowFamilyId }) => rowFamilyId)
    expect(rows).toHaveLength(33)
    for (const { glyph, forms, rowFamilyId } of rows) {
      expect(forms!.map((form) => form.glyph)).toEqual(rowOf(glyph))
      expect(rowFamilies!.some(({ id }) => id === rowFamilyId)).toBe(true)
    }
    expect(rows.find(({ glyph }) => glyph === 'ለ')!.forms!.map(({ glyph }) => glyph).join('')).toBe('ለሉሊላሌልሎ')
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { glyph, forms = [], roles, nameL1, hebrewContrastL1, confusableWith } = symbol
    expect(confusableWith!.length).toBeGreaterThanOrEqual(3)
    expect(confusableWith).not.toContain(symbol.id)
    for (const id of confusableWith!) expect(symbols.some((other) => other.id === id), id).toBe(true)
    for (const text of [nameL1, hebrewContrastL1, ...roles.flatMap((r) => [r.soundLabelL1, r.whenL1])]) {
      expect(text.replace(/\{[^}]*\}/g, ''), text).not.toMatch(/[\p{Script=Latin}{}]/u)
    }
    for (const { exampleWord, exampleGlossL1, audioUrl, moreWords, rivals } of roles) {
      expectL1(exampleGlossL1)
      const words = [{ word: exampleWord, audioUrl, rivals }, ...moreWords!]
      for (const { word, audioUrl: url, rivals: wrong } of words) {
        const written = parseMarkedWord(word).symbol
        if (symbol.rowFamilyId) expect(forms.map((form) => form.glyph), word).toContain(written)
        else if (symbol.id !== 'sixth') expect(written).toBe(glyph)
        expect(wrong!.length).toBeGreaterThanOrEqual(3)
        for (const rival of wrong!) {
          expect(matchLetter(rival, written, pack.scriptSystem.equivalentLetters), word).toBe('different')
        }
        expectClip(url)
      }
    }
  })
})

describe('lexicon', () => {
  const texts = units.map(({ text }) => text)

  it('has 260 different words in three tiers', () => {
    expect(units).toHaveLength(260)
    expect(new Set(units.map(({ id }) => id)).size).toBe(260)
    expect(new Set(texts).size).toBe(260)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([110, 104, 46])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-am')).toBe(true)
  })

  it.each([
    ['the Semitic bridge', 'ቤት ስም ዓይን እጅ ልብ ሰላም ሰበረ ሰማ ጾም እሳት እሑድ ሰኞ ማክሰኞ ረቡዕ ሐሙስ ዓርብ ቅዳሜ'],
    ['numbers and money', 'ዜሮ አንድ ሁለት ሦስት አራት አምስት ስድስት ሰባት ስምንት ዘጠኝ አስር ሃያ ሠላሳ አርባ ሃምሳ ስድሳ ሰባ ሰማንያ ዘጠና መቶ ሺህ ብር ሼቅል'],
    ['the clock', 'ሰዓት ጠዋት ከሰዓት ማታ'],
    ['respect and coffee', 'እርስዎ እርሳቸው ጋሼ እትዬ አባባ እማማ አቶ ወይዘሮ ይሉኝታ ቡና ጀበና አቦል ቶና በረካ በቃኝ ይበቃኛል ይቅርታ እሺ አይዞህ አይዞሽ'],
    ['Israel', 'ጥፑል ማሽካንታ ማዝኪራ ኢሪያ'],
  ])('covers %s', (_, list) => {
    for (const text of list.split(' ')) expect(texts, text).toContain(text)
  })

  it('has the set phrases, and no formula of another faith for a birth', () => {
    for (const text of ['ጤና ይስጥልኝ', 'እግዚአብሔር ይመስገን', 'አብሮ ይስጠን', 'ሰምና ወርቅ', 'ቤተ እስራኤል', 'እንኳን በሰላም ተገላገልሽ', 'ኩባት ሆሊም']) {
      expect(texts, text).toContain(text)
    }
    expect(JSON.stringify(audioJobs)).not.toContain('ማርያም')
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectAmharic(unit.text)
    expectAmharic(entry.example)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    expect(item.heard!.spoken).toBe(unit.text)
    for (const i of item.geminateIndices ?? []) expect(unit.text[i]).toMatch(/[\u1200-\u135a]/)
    if (entry.trap) expect(pack.trapTags).toContain(entry.trap)
    const slots = item.vowelSlots.split('_').length - 1
    expect(slots, item.vowelSlots).toBeGreaterThanOrEqual(1)
    expect(slots).toBeLessThanOrEqual(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
  })
})

describe('sound pairs', () => {
  const { pairs, audioUrl } = seed.hvpt

  it('has 16: six of throat bursts, seven of long letters and three of numbers', () => {
    expect(pairs.map(({ words }) => words.join('/'))).toEqual([
      'ተራ/ጠራ', 'መታ/መጣ', 'ከበረ/ቀበረ', 'ሰም/ጾም', 'ቸኮለ/ጨመረ', 'ፖሊስ/ጠረጴዛ',
      'አለ/አለ+', 'ገና/ገና+', 'ለጋ/ለጋ+', 'ሰፊ/ሰፊ+', 'ዋና/ዋና+', 'ሽፍታ/ሽፍ+ታ', 'ይሰማል/ይሰ+ማ+ል',
      'ሰባት/ሰባ', 'ስምንት/ሰማንያ', 'አስራ አራት/አርባ',
    ])
    const urls = hvptClips.map(({ word, speakerId }) => audioUrl(word, speakerId))
    expect(new Set(urls).size).toBe(urls.length)
    urls.forEach(expectClip)
  })

  it.each(pairs.map((pair) => [pair.id, pair] as const))('%s says what to listen for', (id, pair) => {
    pair.meaningsL1!.forEach(expectL1)
    expectL1(pair.noteL1!)
    if (!id.startsWith('gem-')) return expect(pair.spelled).toBeUndefined()
    // One spelling, and only the second word has long letters.
    const [first, second] = pair.spelled!
    expect(first.text).toBe(second.text)
    expectAmharic(first.text)
    expect(first.geminateIndices).toEqual([])
    expect(second.geminateIndices.length).toBeGreaterThan(0)
  })
})

describe('patterns', () => {
  it('has 37 topics: 26 sentence patterns and eleven exchanges, with the most useful first', () => {
    expect(frames).toHaveLength(26)
    expect(exchanges).toHaveLength(11)
    expect(seed.patterns.slice(0, 4).map(({ id }) => id)).toEqual([
      'call-tena-yistilin', 'x-is-y', 'there-is', 'object-verb-want',
    ])
    expect(frames.map(({ id }) => id).sort()).toEqual(patternSources.map(({ id }) => id).sort())
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectAmharic(text)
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
      expectAmharic(chunk)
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
      expectAmharic(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectAmharic(sentence)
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
    expect(passage.unitCount).toBeGreaterThanOrEqual(150)
    expect(passage.unitCount).toBeLessThanOrEqual(210)
    expectAmharic(passage.title)
    for (const cue of passage.speakingCues) {
      expectAmharic(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownLemmas.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl)

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard } = phrase
      expectAmharic(phraseText)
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
      expectAmharic(modelAnswer)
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

  it('keeps eight probe passages in plain print, and 30 probe words, out of practice', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    const practiced = new Set(seed.passages.map(({ title }) => title))
    for (const { title, paragraphs, comprehensionQuestions } of seed.probePassages) {
      const text = paragraphs.join(' ')
      expect(practiced.has(title)).toBe(false)
      expect(text + title).not.toMatch(/[()+~_#|\u135f]/)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
      for (const { prompt, modelAnswer } of comprehensionQuestions) {
        expectL1(prompt)
        expectAmharic(modelAnswer)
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
  it('leans on the long letters', () => {
    expect(markBeats('ቡና አለ።')).toBe('ቡ*ና* አ*ለ*።')
    expect(markBeats('“እሺ” አለ# ዳዊት።')).toBe('“እ*ሺ*” አለ ዳዊት።')
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 13 in order, linked from every sound pair, trap and pattern', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1))
    expect(cards.filter(({ trackId }) => trackId === 'patterns')).toHaveLength(8)
    const missing = [
      ...seed.hvpt.pairs.map(({ id }) => ({ kind: 'sound' as const, contrastId: id })),
      ...units.filter((unit) => unit.transferTrapTag).map((unit) => ({ kind: 'unit' as const, unit })),
    ].filter((subject) => findRelatedFoundationId(subject, cards) === null)
    expect(missing).toEqual([])
    const linkedPatterns = cards.flatMap(({ relatedTags }) => relatedTags).filter((tag) => tag.startsWith('pattern:'))
    expect(new Set(linkedPatterns)).toEqual(new Set(seed.patterns.map(({ id }) => `pattern:${id}`)))
  })

  it.each(cards.map((card) => [card.id, card] as const))('%s is complete', (_, card) => {
    const { titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills } = card
    for (const text of [titleL1, summaryL1, hebrewContrastL1, ...explanationBlocks.map((b) => b.ruleL1)]) {
      expectL1(text)
    }
    for (const { target, glossL1, soundL1, audioUrl } of explanationBlocks.flatMap((block) => block.examples)) {
      expect(target.split('[')).toHaveLength(target.split(']').length)
      expectAmharic(target.replace(/[[\]]/g, ''))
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
      expect(existsSync(`public/audio/he-am/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^am-(f1|m1)(-low|-high)?$/)
    }
    const files = readdirSync('public/audio/he-am', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices ordinary text, without brackets or marks', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[|()+~#\u135f]/)
    expect(new Set(clips.map(([, { speakerId }]) => speakerId)).size).toBe(4)
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
