import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeArabic, tokenizeArabic } from './lemmatizer'
import { heArStages, heArTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** Spoken Arabic as it is heard in the mixed and Arab cities of Israel, for Hebrew speakers. */
export const heArPack: LanguagePack = {
  pairId: 'he-ar',
  l1Code: 'he',
  l2Code: 'ar',
  l1Dir: 'rtl',
  targetDir: 'rtl',
  targetFontClass: 'target-arabic',
  displayNameL1: 'ערבית מדוברת',
  scriptPolicy: 'audio_first_transliteration_fade',
  scriptChecksFromStage: 5,
  transliterationUntilStage: 8,
  uiCopy: {
    answerHintL1: 'אפשר לענות בערבית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בערבית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. המילים הגדולות נאמרות חזק יותר, והשאר עוברות מהר.',
    newScriptNoteL1:
      'לא צריך לדעת לקרוא ערבית. מתחילים מהקשבה ומדיבור, עם תעתיק בעברית לצד כל מילה. הכתב נכנס אחר כך, על מילים שכבר מכירים.',
    knowsScriptLabelL1: 'אני כבר קורא ערבית',
    cutoffNoteL1: 'את המילה הזו כבר קראתם שלוש פעמים בכתב ערבי, ולכן התעתיק ירד. הכתב לבדו מספיק לכם.',
    draftAudioNoticeL1:
      'ההקלטות בערבית הן טיוטה בקול ממוחשב, מירדן ומלבנון. הן מתאימות להכרת המבנה והמשפטים, אבל לא מדויקות בצלילים הכבדים והגרוניים. בהמשך יחליפו אותן הקלטות של דוברים מקומיים.',
    draftAudioBadgeL1: 'קול ממוחשב, טיוטה',
  },
  readingSpeedUnit: 'wpm',
  trapTags: ['false_friend', 'emphatic', 'pharyngeal', 'qaf'],
  spokenTrapTags: ['false_friend'],
  pacerSpeed: { min: 40, max: 160, step: 10, initial: 80 },
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    // A new script is read more slowly than one known from childhood.
    automatedRtMaxMs: 900,
    automatedCvrtMax: 0.25,
    automatedAccuracyMin: 0.92,
    comprehensionGateMin: 0.8,
  },
  milestoneTargets: {
    automatedUnits: 20,
    readingSpeedGain: 0.25,
    meanLengthOfRunGain: 0.25,
    midClausePauseReduction: 0.25,
  },
  tracks: heArTracks,
  stages: heArStages,
  scriptSystem: seedScriptSystem,
  coachCopy: {
    ...hebrewCoachCopy,
    stepLabels: { ...hebrewCoachCopy.stepLabels, dialogue: 'שיחה קצרה', patterns: 'ברכות ומשפטים' },
  },
  tokenize: tokenizeArabic,
  lemmatize: lemmatizeArabic,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
