import { useMemo } from 'react'
import { formatDay, phaseOf, type Phase } from '../../data/calendar'
import { RESOURCE, movesFor } from '../../data/moves'
import { firstName } from '../../data/people'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'

/** With no move to make, the one place the phase says to look first. */
const LOOK_FIRST: Record<Phase, { text: string; note: string } | null> = {
  reset: { text: 'Check there’s enough pipeline for next quarter', note: 'coverage' },
  inspect: { text: 'Read what changed since the last forecast call', note: 'changes' },
  close: null,
  account: { text: 'See whose calls held up this quarter', note: 'calibration' },
}

function scrollToNote(note: string) {
  const el = document.querySelector(`[data-note="${note}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

/**
 * One line that answers "what do I do?" before anything else. The moves are numbered here
 * and carry the same numbers on the road, so the headline, the list and the map read as one
 * thing. Pick one and it opens on the road.
 */
export function StartHere() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const asked = useStore((s) => s.asked)
  const openMove = useStore((s) => s.openMove)
  const moves = useMemo(() => movesFor(day, decisions), [day, decisions])
  const look = LOOK_FIRST[phaseOf(day)]

  if (moves.length === 0 && !look) return null

  return (
    <nav aria-label="Start here" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
        Start here
      </span>
      {moves.length ? (
        <ol className="flex flex-wrap gap-2">
          {moves.map((m, i) => {
            const waiting = asked[m.deal.id] != null
            return (
              <li key={m.deal.id}>
                <button
                  type="button"
                  onClick={() => openMove(m.deal.id)}
                  className="group flex items-center gap-2.5 rounded-full border border-glow/40 bg-white/[0.06] py-1.5 pr-4 pl-1.5 text-left text-[13px] transition-colors duration-[var(--dur-fast)] hover:border-glow hover:bg-white/10"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-glow text-[12px] font-bold text-night">
                    {i + 1}
                  </span>
                  <span className="font-semibold text-glow">{RESOURCE[m.resource].label}</span>
                  <span className="text-white">{m.deal.account.split(' ')[0]}</span>
                  <span className="text-night-ink">
                    {waiting
                      ? `waiting on ${firstName(m.deal.ownerId)}`
                      : `by ${formatDay(m.snap.closeDay)}`}
                  </span>
                  {m.lift ? (
                    <span className="num font-semibold text-white">+{money(m.lift)}</span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ol>
      ) : look ? (
        <button
          type="button"
          onClick={() => scrollToNote(look.note)}
          className="flex items-center gap-2.5 rounded-full border border-glow/40 bg-white/[0.06] py-1.5 pr-4 pl-1.5 text-[13px] text-white hover:border-glow hover:bg-white/10"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-glow text-[12px] font-bold text-night">
            1
          </span>
          {look.text}
          <span aria-hidden className="text-glow">
            ↓
          </span>
        </button>
      ) : null}
    </nav>
  )
}
