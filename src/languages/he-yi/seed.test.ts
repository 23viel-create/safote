import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { familiarityOf, joinTokens, showsRuby, showsRubyInRecall } from '../../engine/cjkReading'
import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../../engine/foundations'
import { createLetterProgress, parseMarkedWord } from '../../engine/letters'
import { computeProgressionSnapshot } from '../../engine/levels'
import { matchLetter } from '../../engine/orthography'
import { countFrameSlots, createPatternProgress, evaluateChunkSlot, fillFrame } from '../../engine/patterns'
import { splitSentences, stripProsody } from '../../engine/prosody'
import { verifyLexicalCoverage } from '../../engine/verifier'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { composeLetters } from './letters'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { patternSources } from './seed/patternSources'
import { markBeats } from './seed/prosody'
import { dialectOf, hvptClips } from './seed/seedHvpt'
import { heardAs, knownLemmas, markedWord, soundOfText, wordForm } from './seed/wordForms'
import { hebrewSound } from './sounds'
import { yiddishToTtsPhonetic } from './tts'

const pack = getLanguagePack('he-yi')
const seed = getSeedPack('he-yi')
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
const expectYiddish = (text: string) => {
  // Letters in their one composed form, high hyphen and signs, and never a mark of the sources.
  expect(text, text).toMatch(/^[\u05d0-\u05ea\ufb1d-\ufb4e„”‘’…,.!?:־ ]+$/)
  expect(text).toBe(composeLetters(text))
}
/** Pointed Hebrew letters, with no sign that only Yiddish has. */
const expectSound = (soundL1: string) => {
  expect(soundL1, soundL1).toMatch(/^[\u0591-\u05ea׳„”‘’…,.!?:'-]+(?: [\u0591-\u05ea׳„”‘’…,.!?:'-]+)*$/)
}
const expectClip = (url: string | undefined, dialect = 'yivo') => {
  expect(url).toMatch(/^\/audio\/he-yi\//)
  expect(existsSync(`public${url}`), url).toBe(true)
  expect(seed.clipInfo!(url!), url).toMatchObject({ source: 'synthetic_placeholder', dialect })
}
const wordsOf = (text: string) => pack.tokenize(text).filter((token) => !pack.isIgnorableToken!(token))
const isLoshnKoydesh = (text: string) => wordsOf(text).some((word) => wordForm(word)?.isLoshnKoydesh)

describe('pack', () => {
  it('is a right-to-left language read from the start in its own letters, with a fading gloss', () => {
    expect(pack).toMatchObject({
      targetDir: 'rtl',
      l1Dir: 'rtl',
      l2Code: 'yi',
      scriptPolicy: 'native_only',
      stressPolicy: 'none',
      orthographyAid: 'none',
      rubyAid: 'fading_ruby',
      readingSpeedUnit: 'wpm',
      variantsFromStage: 3,
      displayNameL1: 'יידיש',
    })
    expect(pack.uiCopy.draftAudioNoticeL1).toContain('טיוטה')
  })

  it('knows a word however its signs were typed', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('הײַנט'.normalize('NFD'))).toEqual(lemmas('\u05d4\u05f2\u05b7\u05e0\u05d8'))
    expect(lemmas('גוטע גוטן גוטער')).toEqual(['גוט', 'גוט', 'גוט'])
    expect(pack.tokenize('בלי עין־הרע, נו!')).toEqual(['בלי', 'עין־הרע', 'נו'])
  })
})

describe('sounds', () => {
  it.each([
    ['שלאָפֿן', 'שְׁלוֹפְן', 'שְׁלוּפְן'], ['גוט', 'גוּט', 'גִיט'], ['מײַן', 'מַיין', 'מַאן'],
    ['שיין', 'שֵׁיין', 'שַׁיין'], ['הויז', 'הוֹיז', 'הַאוּז'], ['שוין', 'שׁוֹין', 'שׁוֹין'],
    ['וואָס', 'ווֹס', 'ווּס'], ['מאָרגן', 'מוֹרְגְן', 'מוֹרְגְן'],
  ])('%s in the standard and in Hasidic speech', (word, yivo, hasidic) => {
    expect(soundOfText(word).normalize()).toBe(yivo.normalize())
    expect(soundOfText(word, 'hasidic').normalize()).toBe(hasidic.normalize())
  })

  it.each([
    ['שבת', 'שַׁאבֶּעס'], ['משפּחה', 'מִישְׁפּוֹכֶע'], ['אמת', 'אֶעמֶעס'], ['חבֿר', 'חַאווֶער'], ['תּכלית', 'טַכְלֶעס'],
  ])('glosses %s with its Ashkenazi sound', (word, gloss) => {
    expect(seed.tokenizeText!(word)[0]!.ruby!.normalize()).toBe(gloss.normalize())
  })

  it('gives a German voice a spelling it says rightly, in both varieties', () => {
    const respelled = (word: string) =>
      (['yivo', 'hasidic'] as const).map((dialect) => yiddishToTtsPhonetic(markedWord(word), dialect))
    expect(respelled('גוט')).toEqual(['gutt', 'gitt'])
    expect(respelled('וואָס')).toEqual(['woss', 'wuss'])
    expect(respelled('הויז')).toEqual(['hois', 'haus'])
    expect(respelled('שבת')).toEqual(['schabbess', 'schabbess'])
    expect(respelled('ישיבֿה')[0]).toBe('jeschiwe')
  })

  it('has both varieties in the listening layer wherever they differ, and one where they do not', () => {
    expect(heardAs('גוט').variants!.map(({ labelL1 }) => labelL1)).toEqual(['תקנית', 'חסידית'])
    expect(heardAs('קאַלט').variants).toBeUndefined()
    // What a recording says comes first, in whichever variety it is.
    expect(heardAs('גוט', 'hasidic').soundL1).toBe(hebrewSound('גוט', 'hasidic'))
  })
})

describe('the gloss above words from Hebrew', () => {
  const phrases = seed.passages.flatMap((passage) => passage.phrases)

  it('stands above every one of them, and above nothing else', () => {
    let count = 0
    for (const { text, tokens } of phrases) {
      expect(joinTokens(tokens!)).toBe(text)
      for (const { surface, ruby } of tokens!) {
        const isGlossed = wordForm(surface)?.isLoshnKoydesh ?? false
        expect(ruby !== undefined, surface).toBe(isGlossed)
        if (ruby) {
          expectSound(ruby)
          count++
        }
      }
    }
    expect(count).toBeGreaterThan(60)
  })

  it('fades over three passes and with every recall', () => {
    const unit = { ...units.find(({ id }) => id === 'shabes')!, introducedAtIso: '2026-01-02T08:00:00.000Z' }
    const known = { exposure: 4, recalls: 1 }
    expect([1, 2, 3].map((pass) => showsRuby(pack.rubyAid, pass as 1 | 2 | 3, familiarityOf(unit)))).toEqual([
      true, true, false,
    ])
    expect([1, 2, 3].map((pass) => showsRuby(pack.rubyAid, pass as 1 | 2 | 3, known))).toEqual([true, false, false])
    expect(showsRubyInRecall(pack.rubyAid, known)).toBe(false)
    expect(showsRuby(pack.rubyAid, 1, { exposure: 5, recalls: 3 })).toBe(false)
  })

  it('is never part of a probe', () => {
    expect(JSON.stringify(seed.probePassages)).not.toMatch(/ruby|tokens|[~^[\]]\p{L}/u)
  })
})

describe('the first stage', () => {
  it('has no word from Hebrew in its story, and none among the first hundred words', () => {
    const [first, ...rest] = seed.passages
    expect(first!.fromStage).toBe(1)
    expect(first!.phrases.some(({ text }) => isLoshnKoydesh(text))).toBe(false)
    expect(isLoshnKoydesh(first!.title)).toBe(false)
    expect(units.slice(0, 100).filter(({ text }) => isLoshnKoydesh(text))).toEqual([])
    for (const { id, phrases } of rest) {
      expect(phrases.some(({ text }) => isLoshnKoydesh(text)), id).toBe(true)
    }
  })

  it('opens the lab with the vowel letters, in words without Hebrew spelling', () => {
    const vowels = symbols.filter(({ groupId }) => groupId === 'vowels')
    const words = vowels.flatMap(({ roles }) =>
      roles.flatMap(({ exampleWord, moreWords }) => [exampleWord, ...moreWords!.map(({ word }) => word)]),
    )
    for (const word of words) expect(isLoshnKoydesh(word.replace(/[[\]]/g, '')), word).toBe(false)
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

  it('asks for the speeds of rewiring, then of whole words, then of silent reading', () => {
    const speeds = pack.stages.map(({ assessmentGate }) => assessmentGate.minReadingSpeed!)
    expect(speeds).toEqual([45, 55, 65, 75, 85, 95, 105, 115, 125, 140, 155, 175])
  })

  /** Everything in the pack done in practice, with no check, no jump and no AI. */
  const snapshotWith = (changes: { patterns?: number; sessions?: number } = {}) => {
    const now = new Date('2026-03-01T08:00:00.000Z')
    const iso = now.toISOString()
    return computeProgressionSnapshot({
      pack,
      foundationCards: seed.foundations,
      foundations: seed.foundations.map((card) =>
        recordFoundationDrillResult(createFoundationProgress(card.id, 'he-yi', now), 1, now),
      ),
      letters: symbols.map(({ id }) => ({
        ...createLetterProgress(id, 'he-yi', now),
        status: 'mastered' as const,
      })),
      assessment: null,
      hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
      units: units.map((unit) => ({ ...unit, firstAutomatedIso: iso })),
      patterns: seed.patterns.slice(0, changes.patterns).map(({ id }) => ({
        ...createPatternProgress(id, 'he-yi'),
        firstAutomatedIso: iso,
      })),
      passages: seed.passages,
      probes: [
        {
          pairId: 'he-yi',
          weekNumber: 30,
          dateIso: iso,
          passageId: 'x',
          isPassageUnseen: true,
          unseenReadingSpeed: 175,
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
        pairId: 'he-yi',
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
    expect(snapshotWith({ patterns: 12 }).currentStage).toBeLessThan(12)
    expect(snapshotWith({ sessions: 4 }).currentStage).toBeLessThan(12)
  })
})

describe('the rewiring lab', () => {
  const inGroup = (id: string) => symbols.filter(({ groupId }) => groupId === id)

  it('has 32 rules in four groups, and teaches no alphabet', () => {
    expect(groups.map(({ id }) => [id, inGroup(id).length])).toEqual([
      ['vowels', 9], ['units', 9], ['loshn-koydesh', 7], ['bridge', 7],
    ])
    expect(new Set(symbols.map(({ id }) => id)).size).toBe(32)
    expect(groups.every(({ formPromptL1 }) => formPromptL1 === undefined)).toBe(true)
    for (const id of pack.scriptSystem.basicCardIds) {
      expect(seed.foundations.some((card) => card.id === id)).toBe(true)
    }
  })

  it('has each of the five shifts in both varieties, with a clip of each', () => {
    for (const id of ['shift-komets', 'shift-vov', 'shift-yudn', 'shift-pasekh-yudn', 'shift-vov-yud']) {
      const { roles } = symbols.find((symbol) => symbol.id === id)!
      const dialects = roles.map(({ audioUrl }) => seed.clipInfo!(audioUrl)!.dialect)
      expect(dialects.slice(0, 2), id).toEqual(['yivo', 'hasidic'])
    }
  })

  it.each(symbols.map((symbol) => [symbol.id, symbol] as const))('%s is complete', (_, symbol) => {
    const { roles, nameL1, hebrewContrastL1, confusableWith } = symbol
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
        expect(written.length, word).toBeGreaterThan(0)
        expect(wrong!.length).toBeGreaterThanOrEqual(3)
        for (const rival of wrong!) {
          expect(matchLetter(rival, written, pack.scriptSystem.equivalentLetters), word).toBe('different')
        }
        expectClip(url, seed.clipInfo!(url)!.dialect)
      }
    }
  })
})

describe('lexicon', () => {
  const texts = units.map(({ text }) => text)

  it('has 241 different words in three tiers', () => {
    expect(units).toHaveLength(241)
    expect(new Set(units.map(({ id }) => id)).size).toBe(241)
    // {די זון}, the sun, and {דער זון}, the son, differ in the article alone.
    expect(new Set(texts).size).toBe(241)
    expect([1, 2, 3].map((tier) => units.filter((unit) => unit.tier === tier).length)).toEqual([118, 83, 40])
    expect(units.every(({ introducedAtIso, pairId }) => introducedAtIso === null && pairId === 'he-yi')).toBe(true)
  })

  it.each([
    ['the phonetic core', 'איך דו ער זי מיר איר זיי וואָס וווּ עסן רעדן לעבן גיין קומען זאָגן שלאָפֿן גוט שיין קליין אָבער אויך שוין הײַנט נעכטן מאָרגן'],
    ['nouns with their article', 'דער_טיש די_שטוב דאָס_קינד דאָס_בוך דאָס_הויז דאָס_בעט דאָס_וואַסער דאָס_ברויט דאָס_פֿלייש דאָס_געלט די_אַרבעט'],
    ['the false friends', 'דער_חכם פּשוט דער_טעם דער_בעל־הבית די_בעל־הביתטע דער_תּכלית דער_בלבול דער_סרסור דער_ממזר נישׂרף אָסור די_עבֿירה דער_גזלן די_מחיה'],
    ['the bridges from slang', 'די_חוצפּה דער_פֿרײַער דער_שוויצער דער_פּלאָנטער פֿאַרגינען דער_מאַכער דער_שנאָרער דער_נודניק די_פּיטשעווקעס'],
    ['numbers', 'נול איינס צוויי דרײַ פֿיר פֿינף זעקס זיבן אַכט נײַן צען עלף צוועלף דרײַצן פֿערצן פֿופֿצן זעכצן זיבעצן אַכצן נײַנצן צוואַנציק איין_און_צוואַנציק פֿינף_און_דרײַסיק הונדערט טויזנט'],
    ['the week', 'זונטיק מאָנטיק דינסטיק מיטוואָך דאָנערשטיק פֿרײַטיק דער_שבת'],
    ['small forms and set phrases', 'דאָס_קינדל דאָס_קינדעלע דאָס_מיידל דאָס_מיידעלע אַ_ביסל אַ_ביסעלע דאָס_הענטל דאָס_זינדל דאָס_טאַטעלע בלי_עין־הרע קיין_עין־הרע אם_ירצה_השם ברוך_השם חלילה חס־ושלום נו טאַקע ממש אַ_דאַנק זײַ_אַזוי_גוט זײַט_מוחל'],
  ])('covers %s', (_, list) => {
    for (const text of composeLetters(list).split(' ')) expect(texts).toContain(text.replaceAll('_', ' '))
  })

  it('never credits Yiddish with slang that came from Arabic', () => {
    expect(JSON.stringify(lexiconSources)).not.toMatch(/דוגרי|דאווין/)
  })

  it.each(lexiconSources.map((entry) => [entry.id, entry] as const))('%s is complete', (id, entry) => {
    const item = seed.catalog[id]!
    const unit = units.find((candidate) => candidate.id === id)!
    expectYiddish(unit.text)
    expectYiddish(item.exampleSentence)
    expectL1(item.meaningL1)
    expectL1(entry.tipL1)
    expectSound(item.heard!.soundL1)
    expectClip(item.audioUrl)
    expect(item.semanticCategories).toHaveLength(2)
    expect(item.semanticCategories[0]).not.toBe(item.semanticCategories[1])
    expect([0, 1]).toContain(item.semanticAnswer)
    expect(item.heard!.spoken).toBe(unit.text)
    expect(item.isLoshnKoydesh ?? false).toBe(isLoshnKoydesh(unit.text))
    if (entry.trap) expect(pack.trapTags).toContain(entry.trap)
    const slots = item.vowelSlots.split('_').length - 1
    expect(slots, item.vowelSlots).toBeGreaterThanOrEqual(1)
    expect(slots).toBeLessThanOrEqual(2)
    expect(item.vowelSlots).toHaveLength(unit.text.length)
    // The article is given: what is asked is the word.
    expect(item.vowelSlots).toMatch(/^(?:(?!(?:ד_ר|_ער|ד_|_י|ד_ס|_אָס) ).*)$/u)
    for (const rival of item.slotRivals!) expect([...rival]).toHaveLength(rival === 'יי' || rival === 'וי' ? 2 : 1)
  })
})

describe('sound pairs', () => {
  const { pairs, audioUrl } = seed.hvpt

  it('has 19: spelling, rhythm, the two varieties and numbers', () => {
    const kinds = ['stress-', 'region-', 'number-']
    expect(pairs).toHaveLength(19)
    expect(kinds.map((kind) => pairs.filter(({ id }) => id.startsWith(kind)).length)).toEqual([4, 6, 3])
    const urls = hvptClips.map(({ word, speakerId }) => audioUrl(word, speakerId))
    expect(new Set(urls).size).toBe(urls.length)
    for (const { word, speakerId } of hvptClips) expectClip(audioUrl(word, speakerId), dialectOf(speakerId))
  })

  it('asks who speaks with the same voices on both sides', () => {
    for (const { regions } of pairs.filter(({ id }) => id.startsWith('region-'))) {
      const [yivo, hasidic] = regions!
      expect(yivo.speakerIds.map(dialectOf)).toEqual(Array(4).fill('yivo'))
      expect(hasidic.speakerIds.map((id) => id.replace('yi-h', 'yi-'))).toEqual(yivo.speakerIds)
      expect([yivo.labelL1, hasidic.labelL1]).toEqual(['תקנית', 'חסידית'])
    }
  })

  it.each(pairs.map((pair) => [pair.id, pair] as const))('%s says what to listen for', (_, pair) => {
    pair.words.forEach(expectYiddish)
    pair.meaningsL1?.forEach((meaning) => expect(meaning).toMatch(/[א-ת]|^\d+$/))
    expectL1(pair.noteL1!)
  })
})

describe('patterns', () => {
  it('has 36 topics: 27 sentence patterns and nine exchanges', () => {
    expect(frames).toHaveLength(27)
    expect(exchanges).toHaveLength(9)
    expect(frames.map(({ id }) => id).sort()).toEqual(patternSources.map(({ id }) => id).sort())
    const ids = seed.patterns.flatMap(({ id, drills, imitations }) => [
      id, ...drills.map((drill) => drill.id), ...imitations.map((item) => item.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(exchanges.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { call, callL1, callAudioUrl, callHeard, reply, replyL1, replyAudioUrl } = item.exchange!
    for (const text of [call, reply]) expectYiddish(text)
    for (const textL1 of [callL1, replyL1, item.contrastTipL1]) expectL1(textL1)
    const dialect = item.id === 'call-hasidic-greeting' ? 'hasidic' : 'yivo'
    for (const url of [callAudioUrl, replyAudioUrl]) expectClip(url, dialect)
    if (callHeard) expectSound(callHeard.soundL1)
    // The latency is counted from the end of the call.
    expect(seed.clipInfo!(callAudioUrl)!.speechEndMs).toBeGreaterThan(200)
  })

  it.each(frames.map((item) => [item.id, item] as const))('%s is complete', (_, item) => {
    const { frame, contrastTipL1, intro, drills, imitations } = item
    expect(frame).toMatch(/\[[^\]]+\]/)
    expectL1(contrastTipL1)
    expectL1(intro.meaningL1)
    expectClip(intro.audioUrl, item.id === 'hasidic-simple' ? 'hasidic' : 'yivo')
    for (const chunk of intro.chunks) {
      expectYiddish(chunk)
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
      expectYiddish(fillFrame(sentence, model!))
      expect(evaluateChunkSlot(model!, acceptedVariants).isCorrect).toBe(true)
    }
    expect(imitations).toHaveLength(2)
    for (const { sentence, questionL1, options, audioUrl, heard } of imitations) {
      expectYiddish(sentence)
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
    expectYiddish(passage.title)
    for (const cue of passage.speakingCues) {
      expectYiddish(cue)
      for (const word of pack.tokenize(cue)) {
        expect(knownLemmas.has(pack.lemmatize(word)), cue).toBe(true)
      }
    }
    expectL1(passage.speakingPromptL1)
    expectClip(passage.audioUrl, passage.id === 'bus-to-bney-brak' ? 'mixed' : 'yivo')

    let previousEnd = 0
    for (const phrase of passage.phrases) {
      const { text: phraseText, prosodyMarkup, glossL1, startMs, endMs, heard } = phrase
      expectYiddish(phraseText)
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
      expectYiddish(modelAnswer)
    }
  })

  it.each(seed.passages.map((passage) => [passage.id, passage] as const))(
    '%s explains every word as it can be tapped',
    (_, { phrases }) => {
      const words = phrases.flatMap(({ tokens }) => tokens!.filter(({ surface }) => /\p{L}/u.test(surface)))
      for (const { surface } of words) {
        const explanation = seed.explainWord!(surface)
        expect(explanation, surface).not.toBeNull()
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
      expectYiddish(title)
      paragraphs.forEach(expectYiddish)
      const report = verifyLexicalCoverage(text, knownLemmas, pack, 'fluency')
      expect(report.coverageRatio, report.unknownLemmas.join(', ')).toBeGreaterThanOrEqual(0.98)
      expect(comprehensionQuestions).toHaveLength(2)
      for (const { prompt, modelAnswer } of comprehensionQuestions) {
        expectL1(prompt)
        expectYiddish(modelAnswer)
      }
    }
    for (const { text, audioUrl } of seed.semanticProbeItems) {
      expectYiddish(text)
      expect(knownLemmas.has(pack.lemmatize(text)), text).toBe(false)
      expectClip(audioUrl)
    }
    for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds]) {
      expect(units.some((unit) => unit.id === id), id).toBe(true)
    }
  })
})

describe('beats', () => {
  it('leans on the stressed syllable, before the last in words from Hebrew', () => {
    const beats = (text: string) => markBeats(text)
    expect(beats('די משפּחה עסט.')).toBe(composeLetters('די מש*פּ*חה *עסט*.'))
    expect(beats('פֿאַרשטייסט ייִדיש?')).toBe(composeLetters('פֿאַר*שטייסט* *ייִ*דיש?'))
    expect(beats('אַ מלחמה')).toBe(composeLetters('אַ מל*ח*מה'))
  })
})

describe('foundation cards', () => {
  const cards = seed.foundations

  it('has 14 in order, linked from every sound pair, trap and pattern', () => {
    expect(cards.map(({ order }) => order)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1))
    expect(cards.filter(({ trackId }) => trackId === 'patterns')).toHaveLength(11)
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
      expectYiddish(target.replace(/[[\]]/g, ''))
      expectL1(glossL1)
      if (soundL1) expectSound(soundL1)
      expectClip(audioUrl, seed.clipInfo!(audioUrl!)!.dialect)
    }
    expect(drills).toHaveLength(5)
    for (const drill of drills) {
      if (drill.type === 'sound_pick') {
        expect(new Set(drill.options).size).toBe(drill.options.length)
        expect(drill.options[drill.answer]).toBe(drill.word)
        expectClip(drill.audioUrl, seed.clipInfo!(drill.audioUrl)!.dialect)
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
      expect(existsSync(`public/audio/he-yi/${path}`), id).toBe(true)
      expect(speakerId).toMatch(/^yi-h?(f1-low|m1-high|f1|m1)(\+yi-hm1)?$/)
    }
    const files = readdirSync('public/audio/he-yi', { recursive: true }).map((name) => String(name).replaceAll('\\', '/'))
    const paths = new Set(clips.map(([, { path }]) => path))
    expect(files.filter((file) => file.endsWith('.mp3') && !paths.has(file))).toEqual([])
  })

  it('gives the voices a German respelling, and never the displayed text', () => {
    const { passages, ...single } = audioJobs
    const texts = [...Object.values(single).flat().map(({ text }) => text), ...passages.flatMap(({ phrases }) => phrases)]
    for (const text of texts) expect(text, text).toMatch(/^[a-zäß ,.!?:…]+$/)
    expect(new Set(clips.flatMap(([, { speakerId }]) => speakerId.split('+'))).size).toBe(8)
  })

  it('goes with the current words of every passage', () => {
    for (const { id, phrases } of audioJobs.passages) {
      expect(audioManifest.passageTimings[id], id).toHaveLength(phrases.length)
    }
  })
})
