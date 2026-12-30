import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { LanguageFlag } from '../../components/LanguageFlag'
import { CloseButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { languages, loadPack } from '../../languages'
import { offlineAudioService, storageService } from '../../platform'
import { useCoach } from '../learner/useCoach'
import { type StageSummary, readStage, wasStarted } from '../learner/readStage'
import { usePreferences } from '../settings/PreferencesContext'

const PAIR_IDS = languages.map(({ pairId }) => pairId)

/** `new`: nothing was done in it yet. Missing: still being read. */
type StageInfo = StageSummary | 'new'

/** Stages of the other languages. Only packs of languages already in use are loaded for it. */
function useOtherStages(activeId: string): ReadonlyMap<string, StageInfo> {
  const [stages, setStages] = useState<ReadonlyMap<string, StageInfo>>(new Map())
  useEffect(() => {
    let isCurrent = true
    const read = async (pairId: string): Promise<StageInfo> =>
      (await wasStarted(storageService, pairId))
        ? readStage(storageService, await loadPack(pairId), new Date())
        : 'new'
    for (const pairId of PAIR_IDS) {
      if (pairId === activeId) continue
      read(pairId).then(
        (info) => {
          if (isCurrent) setStages((previous) => new Map(previous).set(pairId, info))
        },
        (error: unknown) => console.warn(`Could not read the stage of "${pairId}"`, error),
      )
    }
    return () => {
      isCurrent = false
    }
  }, [activeId])
  return stages
}

/** Every language in one centered window, however many there are: only its list scrolls. */
export function LanguageDialog({ onClose }: { onClose: () => void }) {
  const pack = useActivePack()
  const { pairId: activeId } = pack
  const { snapshot } = useCoach()
  const { setActivePairId } = usePreferences()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const [hasMoreBelow, setHasMoreBelow] = useState(false)
  const otherStages = useOtherStages(activeId)
  const { subscribe, getStatuses } = offlineAudioService
  const offline = useSyncExternalStore(subscribe, getStatuses)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    // With a long list, the language in use is the place to start from.
    activeRef.current?.focus()
    activeRef.current?.scrollIntoView({ block: 'nearest' })
    void offlineAudioService.look(PAIR_IDS)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setHasMoreBelow(!entry!.isIntersecting),
      { root: listRef.current!.parentElement },
    )
    observer.observe(endRef.current!)
    return () => observer.disconnect()
  }, [])

  /** Closing the element itself returns the focus to the button that opened it. */
  const close = () => dialogRef.current?.close()

  const choose = (pairId: string) => {
    close()
    if (pairId !== activeId) setActivePairId(pairId)
  }

  const stageOf = (pairId: string): StageInfo | undefined =>
    pairId === activeId
      ? { stage: snapshot.currentStage, stageCount: pack.stages.length }
      : otherStages.get(pairId)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="languages-heading"
      onClose={onClose}
      // The content fills the window, so a click on the element itself was on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      // Placed by the visible height (dvh), so that a phone's toolbars never cover an end of it.
      className="fixed inset-x-0 top-[50dvh] bottom-auto mx-auto my-0 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-elevated p-0 text-ink backdrop:bg-black/50 open:flex"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-line py-1 ps-5 pe-2">
        <h2 id="languages-heading" className="text-lg font-bold">
          בחירת שפה
        </h2>
        <CloseButton onClick={close} />
      </header>
      <div className="relative flex min-h-0 flex-col">
        <div
          data-language-list
          className="max-h-[min(75dvh,520px)] min-h-0 overflow-y-auto overscroll-contain px-3 py-2"
        >
          <ul ref={listRef} className="flex flex-col gap-1">
            {languages.map(({ pairId, displayNameL1, flagId }) => {
              const isActive = pairId === activeId
              const info = stageOf(pairId)
              return (
                <li key={pairId}>
                  <button
                    ref={isActive ? activeRef : undefined}
                    type="button"
                    data-language={pairId}
                    aria-pressed={isActive}
                    onClick={() => choose(pairId)}
                    className="touch-target pressable flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent active:bg-tint aria-pressed:bg-lang-tint"
                  >
                    <LanguageFlag flagId={flagId} className="size-7" />
                    <span className="min-w-0 flex-1 font-semibold">{displayNameL1}</span>
                    {info && (
                      <span className="shrink-0 rounded-full bg-canvas px-2 py-0.5 text-sm text-ink tabular-nums">
                        {info === 'new' ? 'חדשה' : `שלב ${info.stage}/${info.stageCount}`}
                      </span>
                    )}
                    {/* Both marks keep their place, so that the stages stand in one column. */}
                    <span className="grid size-5 shrink-0 place-items-center text-success">
                      {offline.get(pairId)?.state === 'ready' && (
                        <span role="img" aria-label="מוכנה לאופליין" title="מוכנה לאופליין">
                          <Icon name="verified" className="size-5" />
                        </span>
                      )}
                    </span>
                    <span className="size-5 shrink-0 text-lang">
                      {isActive && <Icon name="check" className="size-5" />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div ref={endRef} aria-hidden="true" className="h-px" />
        </div>
        <div
          aria-hidden="true"
          data-more-below={hasMoreBelow}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-elevated to-transparent transition-opacity duration-140 ${hasMoreBelow ? '' : 'opacity-0'}`}
        />
      </div>
    </dialog>
  )
}
