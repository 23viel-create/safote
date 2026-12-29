import { type ChangeEvent, useRef, useState } from 'react'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { getLanguagePack, hasLanguagePack } from '../../languages'
import {
  BackupError,
  type BackupPreview,
  type BackupProblem,
  type BackupSummary,
  backupService,
  navigationService,
} from '../../platform'
import { FailureCode } from '../shared/FailureCode'

const PROBLEM_TEXT: Record<BackupProblem, string> = {
  too_large: 'הקובץ גדול מדי ולא נראה כמו גיבוי של האפליקציה.',
  not_json: 'אי אפשר לקרוא את הקובץ. ייתכן שהוא נקטע בדרך או שזה קובץ אחר.',
  not_backup: 'זה לא קובץ גיבוי של האפליקציה.',
  newer_version: 'הגיבוי נוצר בגרסה חדשה יותר של האפליקציה. עדכנו אותה ונסו שוב.',
  damaged: 'הקובץ פגום, ולכן לא נלקח ממנו דבר. נסו קובץ אחר.',
  storage_failed: 'האחסון במכשיר לא זמין כרגע. מה שהיה שמור לא השתנה.',
}

/** Shown only where there is something to count. */
const COUNTS = [
  ['wordsStarted', 'מילים שתורגלו'],
  ['patternsStarted', 'תבניות שתורגלו'],
  ['cards', 'כרטיסי יסוד'],
  ['letters', 'אותיות'],
  ['sessions', 'תרגולים'],
  ['probes', 'בדיקות'],
] as const

type View =
  | { kind: 'idle' }
  | { kind: 'working' }
  | { kind: 'exported'; name: string }
  | { kind: 'preview'; fileName: string; preview: BackupPreview }
  | { kind: 'failed'; error: BackupError }

const asBackupError = (error: unknown) =>
  error instanceof BackupError ? error : new BackupError('storage_failed', '', error)

/** All progress as one file: to keep, and to bring back after seeing what is in it. */
export function BackupSection() {
  const [view, setView] = useState<View>({ kind: 'idle' })
  const inputRef = useRef<HTMLInputElement>(null)
  const isWorking = view.kind === 'working'

  const run = async (work: () => Promise<View>) => {
    setView({ kind: 'working' })
    setView(await work().catch((error): View => ({ kind: 'failed', error: asBackupError(error) })))
  }
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // The same file can be chosen again after it was replaced.
    event.target.value = ''
    if (!file) return
    void run(async () => ({
      kind: 'preview',
      fileName: file.name,
      preview: await backupService.inspect(file),
    }))
  }

  return (
    <section data-backup={view.kind} className="mt-5 border-t border-line pt-5">
      <h3 className="font-semibold">גיבוי ההתקדמות</h3>
      <p className="mt-1 text-sm text-muted">
        קובץ אחד עם כל ההתקדמות בכל השפות. הוא נשמר אצלכם ולא נשלח לשום מקום. מפתח ה-
        <bdi lang="en">AI</bdi> וההקלטות לא נכללים בו.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <SecondaryButton
          disabled={isWorking}
          onClick={() =>
            void run(async () => ({
              kind: 'exported',
              name: await backupService.exportFile(new Date()),
            }))
          }
        >
          ייצוא גיבוי
        </SecondaryButton>
        <SecondaryButton disabled={isWorking} onClick={() => inputRef.current?.click()}>
          ייבוא גיבוי
        </SecondaryButton>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          aria-label="קובץ גיבוי"
          tabIndex={-1}
          onChange={choose}
          className="sr-only"
        />
      </div>
      <div role="status" className="mt-3 min-h-10 text-sm">
        {isWorking && <p className="text-muted">רגע…</p>}
        {view.kind === 'exported' && (
          <p>
            הקובץ נשמר: <bdi dir="ltr">{view.name}</bdi>
          </p>
        )}
        {view.kind === 'failed' && (
          <>
            <p className="text-warn">{PROBLEM_TEXT[view.error.reason]}</p>
            <FailureCode code={view.error.code} />
          </>
        )}
      </div>
      {view.kind === 'preview' && (
        <Preview
          {...view}
          onCancel={() => setView({ kind: 'idle' })}
          onRestore={() =>
            void run(async () => {
              await view.preview.restore()
              // Everything on screen came from the old data.
              navigationService.reload()
              return { kind: 'working' }
            })
          }
        />
      )}
    </section>
  )
}

interface PreviewProps {
  fileName: string
  preview: BackupPreview
  onRestore: () => void
  onCancel: () => void
}

/** What the file holds next to what it would replace. Nothing has changed yet. */
function Preview({ fileName, preview, onRestore, onCancel }: PreviewProps) {
  const { exportedAtIso, inFile, onDevice } = preview
  return (
    <div data-backup-preview className="rounded-2xl bg-tint p-4 text-sm">
      <p className="font-semibold">הקובץ תקין. עוד לא השתנה דבר.</p>
      <p className="mt-1 text-muted">
        <bdi dir="ltr" className="break-all">
          {fileName}
        </bdi>
        , נוצר ב-
        {new Date(exportedAtIso).toLocaleString('he-IL', { dateStyle: 'long', timeStyle: 'short' })}
      </p>
      <SummaryList title="בקובץ" summary={inFile} />
      <SummaryList title="במכשיר עכשיו, ויוחלף" summary={onDevice} />
      <div className="mt-4 flex flex-col gap-2">
        <PrimaryButton onClick={onRestore}>להחליף את מה שבמכשיר</PrimaryButton>
        <SecondaryButton onClick={onCancel}>ביטול</SecondaryButton>
      </div>
    </div>
  )
}

function SummaryList({ title, summary }: { title: string; summary: BackupSummary }) {
  return (
    <div className="mt-3">
      <h4 className="font-semibold">
        {title}: <span className="tabular-nums">{summary.totalRecords}</span> רשומות
      </h4>
      {summary.languages.length === 0 && <p className="text-muted">אין התקדמות באף שפה.</p>}
      <ul className="mt-1 flex flex-col gap-1 tabular-nums">
        {summary.languages.map(({ pairId, records, ...counts }) => (
          <li key={pairId} data-backup-language={pairId}>
            <span className="font-semibold">
              {hasLanguagePack(pairId) ? getLanguagePack(pairId).displayNameL1 : pairId}
            </span>{' '}
            <span className="text-muted">
              ({records} רשומות)
              {COUNTS.filter(([field]) => counts[field] > 0).map(
                ([field, label]) => ` · ${label}: ${counts[field]}`,
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
