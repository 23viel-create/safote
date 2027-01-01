import type { LanguagePack } from '../../engine/types'
import { nativeCoachCopy } from './coachCopy'
import { lemmatizeHebrew, tokenizeHebrew } from './lemmatizer'
import { heHeStages, heHeTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Hebrew for people who already speak it. Nothing here teaches the language from the start: the
 * pack replaces habits (`אני יעשה`) with forms that come out by themselves, and protects forms
 * that are fine from being corrected.
 */
export const heHePack: LanguagePack = {
  pairId: 'he-he',
  l1Code: 'he',
  l2Code: 'he',
  l1Dir: 'rtl',
  targetDir: 'rtl',
  targetFontClass: 'target-hebrew',
  displayNameL1: 'עברית תקינה',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  rubyAid: 'none',
  isNativeUpgrade: true,
  showResponseLatency: true,
  speakingRoundSeconds: [120, 90, 60],
  uiCopy: {
    answerHintL1: 'ענו במשפט קצר. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו במילים שלכם. במקום מילת פקק, פעימה אחת של שקט. לא חייבים למלא את כל הזמן.',
    stressHintL1: 'הקשיבו לשורה, ואז אמרו אותה באותו קצב, עם הצורה התקנית ובלי להדגיש אותה במיוחד.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. הקשה על צירוף מודגש מראה את ההגייה, את המשלב ואת השיבוש הנפוץ.',
      2: 'קצת יותר מהר. תנו לעין לתפוס צירופים שלמים, ולמילה השכנה לפענח מילים דו־משמעיות.',
      3: 'טקסט רגיל, כמו מייל או חוזה. לא בטוחים איך קוראים? הקישו על הצירוף.',
    },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'first_person',
    'numbers',
    'smikhut',
    'verbs',
    'direction',
    'precision',
    'valency',
    'connectors',
    'myth',
    'spelling',
    'register',
    'filler',
    'elevated',
  ],
  spokenTrapTags: ['first_person', 'numbers', 'smikhut', 'verbs'],
  pacerSpeed: { min: 120, max: 320, step: 10, initial: 170 },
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
  tracks: heHeTracks,
  stages: heHeStages,
  scriptSystem: seedScriptSystem,
  coachCopy: nativeCoachCopy,
  tokenize: tokenizeHebrew,
  lemmatize: lemmatizeHebrew,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
