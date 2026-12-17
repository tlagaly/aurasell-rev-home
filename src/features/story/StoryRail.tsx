import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Kbd } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'
import { CHAPTERS, STEPS, type Step } from './steps'

const BW = {
  dealId: 'brightwater',
  lever: 'exec-call' as const,
  day: 71,
  reason: 'CFO has never met us. I can open that door.',
  shaped: ['Who joins: Just me', 'The ask: 30-minute call', 'Copied Rosa'],
}

/** Applies a step's state to the live prototype. */
export function applyStep(step: Step) {
  const s = useStore.getState()
  if (step.day !== undefined) s.setDay(step.day)
  if (step.deal !== undefined) s.openDeal(step.deal)
  s.openMove(step.move ?? null)
  if (step.decisions === 'clear') s.setDecisions([])
  if (step.decisions === 'brightwater' && !s.decisions.some((d) => d.dealId === 'brightwater'))
    s.setDecisions([...s.decisions, BW])
  s.setActiveNote(null)
}

export function useStoryHighlight() {
  const mode = useStore((s) => s.mode)
  const step = useStore((s) => s.step)
  const id = mode === 'story' ? STEPS[step]?.highlight : undefined
  useEffect(() => {
    if (!id) return
    const t = setTimeout(() => {
      // Scroll only vertically, inside whichever panel holds the element.
      const el = document.querySelector<HTMLElement>(`[data-note="${id}"]`)
      const scroller = el?.closest<HTMLElement>('main, aside')
      if (!el || !scroller) return
      const top =
        el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      // Near the top of the page, show the page from the top so the headline stays in view.
      const y = top < scroller.clientHeight * 0.55 ? 0 : top - 96
      scroller.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'smooth' })
    }, 380)
    return () => clearTimeout(t)
  }, [id, step])
  return id
}

export function StoryRail() {
  const step = useStore((s) => s.step)
  const setStep = useStore((s) => s.setStep)
  const setMode = useStore((s) => s.setMode)
  const current = STEPS[step] ?? STEPS[0]!
  const chapterIdx = CHAPTERS.indexOf(current.chapter)
  const go = (n: number) => setStep(Math.max(0, Math.min(STEPS.length - 1, n)))

  useEffect(() => applyStep(current), [current])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return
      if (e.key === 'ArrowRight') go(step + 1)
      if (e.key === 'ArrowLeft') go(step - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <aside
      aria-label="Story"
      className="flex w-[380px] shrink-0 flex-col border-r border-line bg-surface"
    >
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <Link to="/" className="text-xs font-medium text-ink-3 hover:text-ink">
          ← Cover
        </Link>
        <button
          type="button"
          onClick={() => setMode('explore')}
          className="text-xs font-medium text-ink-3 hover:text-ink"
        >
          Exit story
        </button>
      </div>
      <nav aria-label="Chapters" className="flex gap-1 px-6 pt-5">
        {CHAPTERS.map((c, i) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={`Chapter ${i + 1}: ${c}`}
            onClick={() => go(STEPS.findIndex((s) => s.chapter === c))}
            className={cx(
              'h-1 flex-1 rounded-full transition-colors duration-[var(--dur-med)]',
              i < chapterIdx ? 'bg-ai/50' : i === chapterIdx ? 'bg-ai' : 'bg-line',
            )}
          />
        ))}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          >
            <p className="text-[11px] font-semibold tracking-[0.12em] text-ai uppercase">
              {chapterIdx + 1}. {current.chapter}
            </p>
            <h2 className="mt-2 font-serif text-[24px] leading-[1.2] font-medium tracking-[-0.015em]">
              {current.title}
            </h2>
            <div className="mt-4 space-y-3 text-[14.5px] leading-[1.6] text-ink-2">
              {current.body}
            </div>
            {current.tryIt && (
              <p className="mt-5 rounded-xl bg-ai-wash px-4 py-3 text-[13px] text-ai-ink">
                <span className="font-semibold">Try it · </span>
                {current.tryIt}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
        <button
          type="button"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className="rounded-full px-4 py-2 text-[13px] font-medium text-ink-2 hover:bg-canvas disabled:opacity-40"
        >
          Back
        </button>
        <span className="num flex items-center gap-1.5 text-xs text-ink-3">
          {step + 1} / {STEPS.length} <Kbd>←</Kbd>
          <Kbd>→</Kbd>
        </span>
        <button
          type="button"
          onClick={() => go(step + 1)}
          disabled={step === STEPS.length - 1}
          className="rounded-full bg-ink px-5 py-2 text-[13px] font-semibold text-white transition-transform duration-[var(--dur-fast)] hover:-translate-y-px disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </aside>
  )
}
