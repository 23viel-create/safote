import { useState } from 'react'
import { type MascotState, createReactionPicker } from '../../engine/mascotReactions'

/** What the monkey says. Five for each state; the engine keeps one from coming twice in a row. */
export const REACTION_LINES: Record<
  Exclude<MascotState, 'idle_guide'>,
  readonly [string, string, string, string, string]
> = {
  happy: ['יפה מאוד', 'בול!', 'ככה בדיוק', 'זה יושב טוב', 'איזה יופי'],
  miss_encourage: ['קורה, ממשיכים', 'כמעט!', 'ככה לומדים', 'זה עוד יחזור אלינו', 'שווה עוד מבט'],
  celebrate: [
    'איזה תרגול! אני גאה בך.',
    'זה עבד, ורואים את זה.',
    'עבודה יפה, ממש ככה.',
    'עוד צעד קדימה, ביחד.',
    'קפיצה של שמחה!',
  ],
  sad_encourage: [
    'לא בכל יום מטפסים. אנחנו איתך.',
    'גם תרגול כזה נשאר בראש. ננסה עוד פעם?',
    'זה חלק מהדרך. עוד סיבוב קטן יעזור.',
    'לפעמים צריך עוד פגישה אחת עם החומר.',
    'נושמים רגע, וחוזרים למה שהיה קשה.',
  ],
}

/** One for the whole visit, so that also two exercises in a row do not begin alike. */
const picker = createReactionPicker(Math.random)

/** A line and a variation of the pose, fixed for as long as the reaction is on the screen. */
export function useReaction(mood: MascotState): { line: string; variant: number } {
  const [variant] = useState(() => picker.next(mood))
  return { line: mood === 'idle_guide' ? '' : REACTION_LINES[mood][variant]!, variant }
}
