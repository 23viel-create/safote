import type { RecorderProblem } from './useRecorder'

const GUIDANCE: Record<RecorderProblem, string> = {
  denied:
    'הגישה למיקרופון חסומה. כדי להקליט, אפשרו מיקרופון בהגדרות הדפדפן או המכשיר ונסו שוב. אפשר גם לתרגל בקול בלי הקלטה.',
  unavailable: 'לא נמצא מיקרופון, או שהדפדפן אינו תומך בהקלטה. אפשר לתרגל בקול בלי הקלטה.',
  failed: 'ההקלטה לא הצליחה הפעם. אפשר לנסות שוב, או לתרגל בקול בלי הקלטה.',
}

export function MicProblem({ problem }: { problem: RecorderProblem | null }) {
  return (
    <div role="status">
      {problem && <p className="rounded-xl bg-tint px-4 py-3 text-sm">{GUIDANCE[problem]}</p>}
    </div>
  )
}
