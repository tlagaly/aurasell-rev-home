import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { formatDay } from '../../data/calendar'
import { RESOURCE, movesFor } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'
import { AnswerSheet } from './Ask'
import { MoveWorkspace } from './MoveWorkspace'
import { Avatar, CompanyMark } from '../../components/Marks'

/**
 * Shaping a move happens in a panel beside the road, not below it. The road narrows and stays
 * in view, with the chosen deal ringed, so the move never loses its place, however many
 * lanes the team has.
 */
export function MovePanel() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openMoveId = useStore((s) => s.openMoveId)
  const openMove = useStore((s) => s.openMove)
  // Beside the road when there's room. Over it in the story, where the rail takes the space.
  const beside = useStore((s) => s.mode !== 'story')
  const openAsk = useStore((s) => s.openAsk)
  const askAbout = useStore((s) => s.askAbout)
  const move = openMoveId ? movesFor(day, decisions).find((m) => m.deal.id === openMoveId) : null
  const open = Boolean(move || openAsk)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      openMove(null)
      askAbout(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, openMove, askAbout])
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.aside
          key="move-panel"
          role="dialog"
          aria-modal={false}
          aria-labelledby={move ? 'move-title' : 'ask-answer-title'}
          className={cx(
            'surface-night fixed inset-y-0 right-0 z-30 w-[560px] max-w-full overflow-hidden border-l border-night-line bg-night shadow-[var(--shadow-pop)]',
            beside && 'xl:relative xl:inset-auto xl:z-auto xl:shrink-0 xl:shadow-none',
          )}
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 560, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        >
          <div className="h-full w-[560px] max-w-[100vw] overflow-y-auto">
            {move ? (
              <MoveSheet key={move.deal.id} moveId={move.deal.id} />
            ) : (
              <AnswerSheet key={openAsk?.q} />
            )}
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}

function MoveSheet({ moveId }: { moveId: string }) {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openMove = useStore((s) => s.openMove)
  const openDeal = useStore((s) => s.openDeal)
  const move = movesFor(day, decisions).find((m) => m.deal.id === moveId)
  if (!move) return null
  const lever = move.deal.hero!.lever!
  const owner = move.deal.ownerId
  return (
    <div className="text-ink">
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="rounded-full bg-ai-wash px-2.5 py-0.5 text-[11px] font-semibold text-ai-ink">
              {RESOURCE[move.resource].label}
            </span>
            <button
              type="button"
              onClick={() => openDeal(move.deal.id)}
              id="move-title"
              className="inline-flex items-center gap-2 text-[16px] font-semibold hover:underline"
            >
              <CompanyMark name={move.deal.account} size={20} />
              {move.deal.account}
            </button>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-3">
              <span className="flex -space-x-1.5">
                <Avatar id={owner} size={20} />
                <Avatar id={managerOf(owner).id} size={20} />
              </span>
              {firstName(owner)}’s deal on {firstName(managerOf(owner).id)}’s team. Closes{' '}
              {formatDay(move.snap.closeDay)}.
            </span>
          </p>
          <p className="mt-1.5 text-[14px] text-ink-2">{lever.why}</p>
          <p className="mt-1 text-[12.5px] text-ink-3">{move.spec.lastTime}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="num text-[18px] font-semibold">
            +{money(move.lift || move.snap.amount)}
          </span>
          <button
            type="button"
            onClick={() => openMove(null)}
            autoFocus
            className="rounded-full bg-ink/[0.06] px-3.5 py-1.5 text-[13px] font-semibold text-ink-2 hover:bg-ink/10"
          >
            Close
          </button>
        </div>
      </div>
      <MoveWorkspace move={move} />
    </div>
  )
}
