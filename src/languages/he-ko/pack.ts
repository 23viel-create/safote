import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmaOf, tokenizeKorean } from './words'
import { heKoStages, heKoTracks } from './progression'
import { trapTags } from './seed/lexiconSources'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Seoul Korean as it is spoken today. Korean has spaces of its own, and Hangul is read from the
 * first day, so there is nothing above the words. Latin letters are never used.
 */
export const heKoPack: LanguagePack = {
  pairId: 'he-ko',
  l1Code: 'he',
  l2Code: 'ko',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  targetFontClass: 'target-hangul',
  displayNameL1: 'קוריאנית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  spacingAid: 'none',
  rubyAid: 'none',
  scriptChecksFromStage: 3,
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בקוריאנית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בקוריאנית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. בסימן המודגש הקול עולה: כבר בהברה הראשונה אחרי עיצור נשוף או מתוח, ואחרת בשנייה. גבוה יותר, לא חזק יותר.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. מילה נשמעת אחרת מהכתוב? פתחו את ״מה נשמע בפועל״.',
      2: 'קצת יותר מהר. תנו לעין לתפוס בלוק שלם, לא אות אחר אות.',
      3: 'כמו בספר קוריאני. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'לא צריך להכיר אף אות. מתחילים מהאוזן ומבלוקים של הנגול, בלי אותיות לטיניות. בתעתיק העברי ° אומר: השפתיים רפויות, לא מעוגלות.',
    knowsScriptLabelL1: 'אני כבר קורא הנגול',
  },
  readingSpeedUnit: 'cpm',
  trapTags,
  spokenTrapTags: ['fortis', 'aspirated', 'vowel_lips', 'number', 'honorific'],
  pacerSpeed: { min: 40, max: 300, step: 10, initial: 70 },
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
  tracks: heKoTracks,
  stages: heKoStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeKorean,
  lemmatize: lemmaOf,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
