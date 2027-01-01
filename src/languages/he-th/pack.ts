import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { heThStages, heThTracks } from './progression'
import { trapTags } from './seed/lexiconSources'
import { seedScriptSystem } from './seed/seedLetters'
import { tokenizeThai } from './segmenter'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Spoken Bangkok Thai in Thai script only: no Latin letters in any text. Spaces between words are
 * there at first and go away pass by pass.
 */
export const heThPack: LanguagePack = {
  pairId: 'he-th',
  l1Code: 'he',
  l2Code: 'th',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  targetFontClass: 'target-thai',
  displayNameL1: 'תאית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  spacingAid: 'fading_word_spaces',
  rubyAid: 'none',
  sentenceRules: { boundaries: 'marked' },
  scriptChecksFromStage: 5,
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בתאית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בתאית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברה המודגשת ארוכה וברורה יותר, והקצרות שלפניה עוברות מהר. כל הברה שומרת על הטון שלה, גם בשאלה.',
    passHintsL1: {
      1: 'יש רווח בין מילים. קראו יחד עם ההקלטה, והקישו על מילה שלא מוכרת.',
      2: 'הרווחים קטנו. חפשו את תחילת ההברה: תנועה מקדימה, או עיצור עם סימן טון.',
      3: 'כמו שזה נדפס בתאילנד: רווח רק במקום שבו נושמים. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'לא צריך להכיר אותיות. מתחילים מהאוזן: חמישה טונים, קצר וארוך, עם אוויר ובלי. הצליל כתוב בעברית, כי כתיב לטיני מסתיר את שלושתם.',
    knowsScriptLabelL1: 'אני כבר קורא תאית',
  },
  readingSpeedUnit: 'cpm',
  trapTags,
  spokenTrapTags: ['tone', 'vowel_length', 'aspiration', 'question', 'particle_gender'],
  pacerSpeed: { min: 100, max: 900, step: 25, initial: 200 },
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
  tracks: heThTracks,
  stages: heThStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeThai,
  // Words never change their form.
  lemmatize: (word) => word,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
