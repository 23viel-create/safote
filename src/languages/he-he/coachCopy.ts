import type { CoachCopy } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'

const { focus, stepLabels, reasons, assessment } = hebrewCoachCopy

/** The shared wording, without the parts that speak to someone who is learning a new language. */
export const nativeCoachCopy: CoachCopy = {
  focus: {
    ...focus,
    words: (context) => ({
      ...focus.words(context),
      headlineL1: 'מילים גבוהות וצורות תקניות',
    }),
    patterns: (context) => ({
      ...focus.patterns(context),
      headlineL1: 'מכלל לרפלקס',
    }),
    sounds: (context) => ({
      ...focus.sounds(context),
      headlineL1: 'לתפוס את השיבוש באוזן',
    }),
  },
  stepLabels: {
    ...stepLabels,
    foundation: 'כרטיס קצר',
    words: 'מילים גבוהות ותקן',
    patterns: 'רפלקסים במשפט',
    reading: 'קריאה לא מנוקדת',
  },
  reasons: {
    ...reasons,
    unitTrap: 'שיבוש שחוזר',
    unitNew: 'מילה או צורה חדשה, בלי מבחן',
    patternDue: 'רפלקס שהגיע זמנו לחזרה',
    patternBridge: (nextStage) =>
      nextStage === null ? 'הצורה התקנית בתוך משפט' : `הצורה התקנית בתוך משפט, בדרך לשלב ${nextStage}`,
    soundWeak: 'צמדים שהאוזן עוד מדלגת עליהם',
    passageNew: 'טקסט חדש, בלי ניקוד',
  },
  assessment: {
    testedTracks: {
      letters_sounds: 'כתיב והגייה',
      vocabulary: 'מילים גבוהות',
      patterns: 'רפלקסים במשפט',
      reading: 'קריאה לא מנוקדת',
      speaking: 'דיבור',
    },
    remaining: (trackId, miss) =>
      trackId === 'letters_sounds' && miss === 'accuracy'
        ? 'כמה כללי כתיב והגייה עוד מתחלפים. כמה סבבים במסך ״כתיב והגייה״ ייצבו אותם.'
        : assessment.remaining(trackId, miss),
  },
}
