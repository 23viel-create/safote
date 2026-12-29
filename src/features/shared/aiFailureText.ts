import type { AIFailureReason } from '../../platform'

/** What happened, and what the learner can do about it. */
export const AI_FAILURE_TEXT: Record<AIFailureReason, string> = {
  invalid_key: 'המפתח לא תקין או שפג תוקפו. כדאי להעתיק אותו שוב במלואו.',
  blocked: 'המפתח חסום לשימוש כאן. בדקו בחשבון גוגל את הגבלות המפתח ואת הגדרות החיוב.',
  region: 'השירות של גוגל לא זמין במדינה שממנה אתם מחוברים.',
  quota: 'המכסה של המפתח נגמרה כרגע. אפשר לנסות שוב מאוחר יותר.',
  model_unavailable: 'המודל שהאפליקציה משתמשת בו לא זמין למפתח הזה.',
  overloaded: 'השירות של גוגל עמוס כרגע. אפשר לנסות שוב בעוד כמה דקות.',
  timeout: 'התשובה לא הגיעה בזמן. אפשר לנסות שוב.',
  network: 'אין תקשורת עם גוגל. בדקו את החיבור לרשת, או תוסף שחוסם אתרים.',
  bad_request: 'גוגל לא קיבלה את הבקשה. המפתח עצמו כנראה תקין.',
  bad_response: 'הגיעה תשובה שאי אפשר לקרוא. אפשר לנסות שוב.',
}
