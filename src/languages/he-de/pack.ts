import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeGerman, tokenizeGerman } from './lemmatizer'
import { heDeStages, heDeTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Learners speak the spoken standard of Germany, and train their ear for the street, for Austria
 * and for Switzerland. Whatever is said there carries `dialect: 'de_at'` or `'de_ch'`.
 */
export const heDePack: LanguagePack = {
  pairId: 'he-de',
  l1Code: 'he',
  l2Code: 'de',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'גרמנית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בגרמנית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בגרמנית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברות המודגשות חזקות, והסיומות שאחריהן כמעט נבלעות.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { de_at: 'אוסטריה', de_ch: 'שווייץ' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'gender_article',
    'number',
    'sound_spelling',
    'compound',
    'case_ending',
    'adjective_ending',
    'separable',
    'word_order',
    'spoken_past',
    'particle',
    'social_formula',
    'discourse',
    'spoken_form',
    'dach',
  ],
  spokenTrapTags: ['separable', 'word_order', 'case_ending', 'false_friend'],
  pacerSpeed: { min: 60, max: 240, step: 10, initial: 80 },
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
  tracks: heDeTracks,
  stages: heDeStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeGerman,
  lemmatize: lemmatizeGerman,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
