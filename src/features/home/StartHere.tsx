import { useMemo } from 'react'
import { formatDay, lastForecastCall, phaseOf, type Phase } from '../../data/calendar'
import { landing } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import { roadFor } from '../../data/road'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'

/** With no move to make, the one place the phase says to look first. */
function lookFirst(phase: Phase, day: number): { text: string; note: string } | null {
  if (phase === 'reset') return { text: 'whether there’s enough pipeline for Q2', note: 'coverage' }
  if (phase === 'inspect')
    return {
      text: `what changed since the ${formatDay(lastForecastCall(day))} call`,
      note: 'changes',
    }
  if (phase === 'account') return { text: 'whose calls held up this quarter', note: 'calibration' }
  return null
}

function scrollToNote(note: string) {
  const el = document.querySelector(`[data-note="${note}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const listJoin = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`

function Num({ n }: { n: number }) {
  return (
    <span className="mr-1.5 inline-grid h-5 w-5 translate-y-[-1px] place-items-center rounded-full bg-glow align-middle text-[11px] font-bold text-night">
      {n}
    </span>
  )
}

/**
 * The brief and the instruction in one place, under the headline: what to do first and why,
 * then the biggest risk. The moves carry the same numbers on the road, so the headline, this
 * line and the map read as one thing.
 */
export function StartHere() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const asked = useStore((s) => s.asked)
  const openMove = useStore((s) => s.openMove)
  const showToast = useStore((s) => s.showToast)
  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const lanes = useMemo(() => roadFor(day, decisions), [day, decisions])
  const phase = phaseOf(day)
  const look = lookFirst(phase, day)
  const moves = l.moves
  const quietOwners = lanes.filter((x) => x.quiet > 0).map((x) => x.name)

  if (moves.length === 0 && !look) return null

  const first = moves[0]
  const name = (i: number) => {
    const m = moves[i]!
    return (
      <button
        type="button"
        onClick={() => openMove(m.deal.id)}
        aria-label={`Move ${i + 1}: ${m.deal.account}`}
        className="font-semibold text-white underline decoration-glow/50 decoration-2 underline-offset-4 hover:decoration-glow"
      >
        <Num n={i + 1} />
        {m.deal.account.split(' ')[0]}
      </button>
    )
  }

  const askFirst = l.quiet > 0 && phase !== 'account' && moves.length > 0 && l.quiet > l.lift
  const who = listJoin(quietOwners) || 'the managers'
  const ask = (
    <button
      type="button"
      onClick={() =>
        showToast(
          `Asked ${listJoin(quietOwners)} which quiet commit is real, by Thursday. Answers will show on the road.`,
        )
      }
      className="font-semibold text-[#f2c98a] underline decoration-[#f2c98a]/50 underline-offset-4 hover:decoration-[#f2c98a]"
    >
      Ask {who}
    </button>
  )
  const label = (text: string) => (
    <span className="mr-2 text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
      {text}
    </span>
  )
  const movesLine = first ? (
    <>
      {name(0)}: {first.spec.hook}
      {first.lift ? `, worth ${money(first.lift)}` : ''}.{' '}
      {firstName(managerOf(first.deal.ownerId).id)} is in.
      {asked[first.deal.id] != null ? ' You asked the rep to confirm first.' : ''}
      {moves.length > 1 ? (
        <>
          {' '}
          Then {name(1)}
          {moves.length > 2 ? <> and {name(2)}</> : null}.
        </>
      ) : null}
    </>
  ) : null

  return (
    <div data-note="start" aria-label="Start here" role="region" className="mt-4 max-w-[780px]">
      {askFirst ? (
        <p className="text-[16px] leading-relaxed text-[#f2c98a]">
          {label('First')}
          {money(l.quiet)} of commit has had no buyer reply in a month
          {moves.length ? ', more than the moves add' : ''}. {ask} which of it is real, by Thursday.
          Managers only, no reps.
        </p>
      ) : null}
      {movesLine ? (
        <p
          className={
            askFirst
              ? 'mt-1.5 text-[16px] leading-relaxed text-white'
              : 'text-[17px] leading-relaxed text-white'
          }
        >
          {label(askFirst ? 'Then' : 'Start here')}
          {movesLine}
        </p>
      ) : look ? (
        <p className="mt-1.5 text-[16px] leading-relaxed text-white">
          {label(askFirst ? 'Then' : 'Start here')}
          Nothing needs you in a deal. Read{' '}
          <button
            type="button"
            onClick={() => scrollToNote(look.note)}
            className="font-semibold text-white underline decoration-glow/50 decoration-2 underline-offset-4 hover:decoration-glow"
          >
            {look.text}
          </button>
          .
        </p>
      ) : null}
      {!askFirst && l.quiet > 0 && phase !== 'account' ? (
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#f2c98a]">
          <span className="font-semibold">Also:</span> {money(l.quiet)} of commit has had no buyer
          reply in a month. {ask} which of it is real.
        </p>
      ) : null}
    </div>
  )
}
