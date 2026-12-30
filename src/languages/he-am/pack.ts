import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeAmharic, tokenizeAmharic } from './lemmatizer'
import { heAmStages, heAmTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** The Amharic of Addis Ababa, with the words and manners of the community in Israel. */
export const heAmPack: LanguagePack = {
  pairId: 'he-am',
  l1Code: 'he',
  l2Code: 'am',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  targetFontClass: 'target-ethiopic',
  displayNameL1: 'אמהרית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'gemination_fade',
  scriptLayout: 'abugida_matrix',
  scriptChecksFromStage: 3,
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות באמהרית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו באמהרית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. אין הברה חזקה. את האות המודגשת מחזיקים עוד רגע.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. שתי נקודות מעל אות אומרות שהיא ארוכה. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. הנקודות כבר בהירות יותר, והאורך צריך לבוא מהאוזן.',
      3: 'פידל רגיל, כמו בעיתון: בלי שום סימן. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'לא צריך להכיר אף סימן. מתחילים מהאוזן ומעשר משפחות, ולכל משפחה אותם שבעה חוקים. מי שקורא עברית כבר יודע חצי מהצלילים.',
    knowsScriptLabelL1: 'אני כבר קורא אמהרית',
    draftAudioNoticeL1:
      'ההקלטות באמהרית הן טיוטה בקול ממוחשב. הן טובות למשפטים ולקצב, אבל עיצורים ארוכים ומתפוצצים לא תמיד מדויקים בהן. בהמשך יחליפו אותן הקלטות של דוברים.',
    draftAudioBadgeL1: 'קול ממוחשב, טיוטה',
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'cognate',
    'gemination',
    'ejective',
    'fidel_variant',
    'word_order',
    'verb_sentence',
    'binyan',
    'frame',
    'number',
    'clock',
    'politeness',
    'israel',
  ],
  spokenTrapTags: ['ejective', 'gemination', 'number', 'politeness'],
  pacerSpeed: { min: 20, max: 160, step: 5, initial: 35 },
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
  tracks: heAmTracks,
  stages: heAmStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeAmharic,
  lemmatize: lemmatizeAmharic,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
