import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Shell } from '../components/Shell'
import { Toast } from '../components/Toast'
import { LAST_DAY } from '../data/calendar'
import { useStore } from '../state/store'
import { useUrlState } from '../state/useUrlState'
import { DealDrawer } from './deal/DealDrawer'
import { MovePanel } from './home/MovePanel'
import { Rail } from './home/Rail'
import { Home } from './home/Home'
import { NotesOverlay } from './story/NotesOverlay'
import { PresenterBar } from './story/PresenterBar'
import { StoryRail, useStoryHighlight } from './story/StoryRail'
import { STEPS } from './story/steps'

function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey)
        return
      const s = useStore.getState()
      if (e.key === 's') s.setMode('story')
      else if (e.key === 'n') s.setMode('annotate')
      else if (e.key === 'e') s.setMode('explore')
      else if (e.key === 'Escape') {
        if (s.activeNote) s.setActiveNote(null)
        else if (s.openDealId) s.openDeal(null)
        else if (s.focus && !s.openMoveId && !s.openAsk) s.setFocus(false)
      } else if (e.key === '[') s.setDay(Math.max(0, s.day - 1))
      else if (e.key === ']') s.setDay(Math.min(LAST_DAY, s.day + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

function SmallScreenNotice() {
  const [hidden, setHidden] = useState(false)
  if (hidden) return null
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 rounded-2xl bg-nav p-4 text-[13px] text-white shadow-[var(--shadow-pop)] lg:hidden">
      This prototype is built for a laptop screen. It works here, but it’s cramped.
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="ml-2 font-semibold underline"
      >
        Got it
      </button>
    </div>
  )
}

export function Prototype() {
  useUrlState()
  useShortcuts()
  const mode = useStore((s) => s.mode)
  const focus = useStore((s) => s.focus)
  const step = useStore((s) => s.step)
  const highlight = useStoryHighlight()
  const StoryPage = mode === 'story' ? STEPS[step]?.page : undefined

  return (
    <div className="flex h-full">
      {highlight && (
        // A soft halo, not a stroke: the purple outline in the demo video was a recording
        // artifact, not part of the product.
        <style>{`[data-note="${highlight}"]{background-color:rgb(139 115 255 / 0.07);box-shadow:0 0 0 10px rgb(139 115 255 / 0.07);border-radius:var(--radius-card);transition:box-shadow var(--dur-med)}`}</style>
      )}
      {mode === 'story' && <StoryRail />}
      <div className="relative flex min-w-0 flex-1">
        <Shell
          aside={
            <>
              {!focus && (mode !== 'story' || STEPS[step]?.rail) ? <Rail /> : null}
              <MovePanel />
            </>
          }
        >
          <Home />
        </Shell>
        <AnimatePresence>
          {StoryPage && (
            <motion.div
              key={step}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-20 overflow-y-auto bg-canvas"
              tabIndex={0}
              role="region"
              aria-label="Story page"
            >
              <StoryPage />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <DealDrawer />
      <NotesOverlay />
      <PresenterBar />
      <Toast />
      <SmallScreenNotice />
    </div>
  )
}
