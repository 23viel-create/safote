import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmaOf, tokenizeJapanese } from './segmenter'
import { heJaStages, heJaTracks } from './progression'
import { trapTags } from './seed/lexiconSources'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Standard Japanese as it is spoken in Tokyo. The reading above kanji is there at first, and goes
 * away word by word and pass by pass. Latin letters are never used.
 */
export const heJaPack: LanguagePack = {
  pairId: 'he-ja',
  l1Code: 'he',
  l2Code: 'ja',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  targetFontClass: 'target-ja',
  displayNameL1: 'יפנית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  // Kanji among kana already show where words begin.
  spacingAid: 'none',
  isUnspaced: true,
  rubyAid: 'fading_ruby',
  scriptChecksFromStage: 5,
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות ביפנית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו ביפנית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. אחרי הסימן המודגש הקול יורד. הוא גבוה יותר, לא ארוך יותר: כל מורה באותו אורך.',
    passHintsL1: {
      1: 'יש פוריגאנה מעל קאנג׳י שעוד לא מוכר. קראו יחד עם ההקלטה.',
      2: 'הפוריגאנה נשארה רק מעל מילים חדשות. הקשה על מילה מראה הכול.',
      3: 'כמו בספר יפני: בלי פוריגאנה. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'לא צריך להכיר אף סימן. מתחילים מהאוזן ומהיראגאנה, בלי אותיות לטיניות. הקריאה שמעל הקאנג׳י יורדת מכל מילה אחרי שנזכרתם בה שלוש פעמים.',
    knowsScriptLabelL1: 'אני כבר קורא יפנית',
  },
  readingSpeedUnit: 'cpm',
  trapTags,
  spokenTrapTags: ['mora', 'geminate', 'pitch', 'number', 'date'],
  pacerSpeed: { min: 60, max: 420, step: 10, initial: 120 },
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    automatedRtMaxMs: 900,
    automatedCvrtMax: 0.25,
    automatedAccuracyMin: 0.92,
    comprehensionGateMin: 0.8,
  },
  milestoneTargets: {
    readingSpeedGain: 0.25,
    meanLengthOfRunGain: 0.25,
    midClausePauseReduction: 0.25,
  },
  tracks: heJaTracks,
  stages: heJaStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeJapanese,
  lemmatize: lemmaOf,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
