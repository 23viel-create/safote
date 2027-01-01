import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeItalian, tokenizeItalian } from './lemmatizer'
import { heItStages, heItTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Standard Italian, as it is spoken today. What only the centre and the south do, doubling a
 * consonant between words, is for the ear: learners are told that they do not need it.
 */
export const heItPack: LanguagePack = {
  pairId: 'he-it',
  l1Code: 'he',
  l2Code: 'it',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'איטלקית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות באיטלקית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו באיטלקית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותה מנגינה. התנועה המודגשת ארוכה וגבוהה. על עיצור כפול עוצרים רגע.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { it_it: 'איטלקית תקנית' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'doppie',
    'stress',
    'sound_spelling',
    'gender_flip',
    'article',
    'number',
    'preposition',
    'reverse_verb',
    'clitic',
    'pronominal',
    'auxiliary',
    'verb_mood',
    'formal',
    'false_friend',
    'discourse',
  ],
  spokenTrapTags: ['reverse_verb', 'clitic', 'auxiliary', 'formal'],
  pacerSpeed: { min: 60, max: 240, step: 10, initial: 90 },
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
  tracks: heItTracks,
  stages: heItStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeItalian,
  lemmatize: lemmatizeItalian,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
