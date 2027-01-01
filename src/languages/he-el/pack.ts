import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeGreek, tokenizeGreek } from './lemmatizer'
import { heElStages, heElTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Everyday Greek of Athens, written with one accent and always in NFC. What speech does between
 * words is for the ear: learners hear it and are told that they do not need it.
 */
export const heElPack: LanguagePack = {
  pairId: 'he-el',
  l1Code: 'he',
  l2Code: 'el',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'יוונית',
  scriptPolicy: 'native_only',
  // Nobody can be asked to read before the first letters.
  scriptChecksFromStage: 2,
  // Print has the accent of every word, so there is nothing to add or to fade.
  stressPolicy: 'none',
  orthographyAid: 'none',
  // `;` asks a question, and a quotation may end after it: `«Τι θέλεις;»`.
  sentenceRules: { terminators: ';', closers: '»' },
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות ביוונית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו ביוונית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברה הגדולה חזקה יותר, אבל גם שאר התנועות נשארות נקיות וקצרות.',
    newScriptNoteL1:
      'לא צריך לדעת לקרוא יוונית. מתחילים מאותיות וממילים קצרות, והסימן שעל כל מילה מראה איפה להדגיש.',
    knowsScriptLabelL1: 'אני כבר קורא יוונית',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הסימן מראה איפה להדגיש. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס מילה שלמה, בלי לפענח אות אחרי אות.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { el_gr: 'יוונית של אתונה' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'letters',
    'stress',
    'sound',
    'number',
    'gender',
    'accusative',
    'vocative',
    'na_verb',
    'aspect',
    'clitic',
    'genitive',
    'iotacism',
    'elision',
    'formal',
    'false_friend',
    'diminutive',
    'discourse',
  ],
  spokenTrapTags: ['na_verb', 'aspect', 'clitic', 'formal'],
  pacerSpeed: { min: 40, max: 200, step: 10, initial: 70 },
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
  tracks: heElTracks,
  stages: heElStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeGreek,
  lemmatize: lemmatizeGreek,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
