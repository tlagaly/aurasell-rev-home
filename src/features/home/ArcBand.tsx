import { useEffect, useMemo, useRef, useState } from 'react'
import {
  PHASES,
  PHASE_START,
  QUARTER_DAYS,
  daysLeft,
  formatDay,
  phaseOf,
  weekOf,
} from '../../data/calendar'
import { dealById } from '../../data/dataset'
import { trajectory } from '../../data/forecast'
import { likelyRange } from '../../data/call'
import { arcHeadline, landing } from '../../data/moves'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'

/** One line under the headline: what to do about it, in the order it matters. */
function subline(phase: string, l: Readonly<ReturnType<typeof landing>>, after: boolean): string {
  const n = l.moves.length
  const moves =
    n === 1 ? 'one deal needs you' : `${['', '', 'two', 'three', 'four'][n] ?? n} deals need you`
  if (after) return 'The quarter is closed. Tell the story while it’s fresh.'
  if (phase === 'reset') return 'A fresh quarter. Check the pipeline before the first call.'
  if (n && l.quiet > l.lift) return `Find out what’s real in the quiet commit first. Then ${moves}.`
  if (n)
    return `Nothing is lost yet. ${moves[0]!.toUpperCase() + moves.slice(1)}, and they’re numbered on the right.`
  if (l.quiet > 0)
    return `Nothing needs you in a deal. The risk is ${money(l.quiet)} of commit gone quiet.`
  return 'Nothing needs you in a deal. Keep the managers honest on Thursday.'
}

/**
 * The frame of the home: the quarter as one arc. Where it's been, where it lands as it
 * stands, and where it lands if Maya makes her moves. Principle 1 (trajectory over
 * snapshot) and the drum beat, in one picture.
 */
export function ArcBand() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const phase = phaseOf(day)
  const head = useMemo(() => arcHeadline(day, decisions), [day, decisions])
  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const call = useMemo(() => likelyRange(day, decisions), [day, decisions])
  const after = day > QUARTER_DAYS
  const sub = useMemo(() => subline(phase, l, after), [phase, l, after])
  const { label, cue } = PHASES.find((p) => p.id === phase)!

  return (
    <section
      data-note="arc"
      aria-label="The quarter so far"
      className="relative overflow-hidden bg-night text-ink"
      style={{
        backgroundImage:
          'radial-gradient(900px 420px at 82% 20%, rgb(106 76 224 / 0.28), transparent 70%)',
      }}
    >
      <div className="mx-auto max-w-[1320px] px-6 pt-5 pb-3 @4xl:px-8">
        <div className="flex items-center justify-between gap-4">
          <p data-note="phase" className="text-[12px] text-night-ink">
            <span className="font-semibold tracking-[0.12em] text-glow uppercase">{label}</span>
            <span className="mx-2 text-night-dim">·</span>
            {cue}
            <span className="mx-2 text-night-dim">·</span>
            <span className="num">
              {after ? 'Quarter closed Mar 31' : `Week ${weekOf(day)} · ${daysLeft(day)} days left`}
            </span>
          </p>
          {/* The app's own Ask Aurasell, as it sits on every Aurasell page. */}
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('ask-input')
              el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
              el?.focus({ preventScroll: true })
            }}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-ai/25 bg-ai-wash px-3 py-1.5 text-[13px] font-semibold text-ai-ink transition-colors duration-[var(--dur-fast)] hover:border-ai/50"
          >
            <AiWave /> Ask Aurasell
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-10 gap-y-3">
          <div className="min-w-0 max-w-[820px] flex-1">
            <h1 className="max-w-[760px] text-[clamp(24px,2.8cqw,34px)] leading-[1.15] font-semibold tracking-[-0.02em]">
              {head.before}
              <em className="text-glow not-italic underline decoration-ai-2/60 decoration-2 underline-offset-[6px]">
                {head.emph}
              </em>
              {head.after}
            </h1>
            <p className="mt-2 max-w-[680px] text-[16px] leading-snug text-night-ink">{sub}</p>
          </div>
          <div data-note="number" className="text-right">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
              {after ? 'Closed won' : 'AI forecast, as it stands'}
            </p>
            <p className="num mt-1 text-[clamp(30px,3.6cqw,46px)] leading-none font-semibold tracking-[-0.02em]">
              {money(after ? l.won : l.asIs)}
            </p>
            {after ? (
              <p className="mt-1.5 text-xs text-night-ink">Plan was {money(l.quota)}.</p>
            ) : (
              <p className="num mt-1.5 text-xs text-night-ink">
                {call.vp > 0 ? `Your call ${money(call.vp)} · ` : ''}Plan {money(l.quota)}
              </p>
            )}
          </div>
        </div>

        <ArcChart />
      </div>
    </section>
  )
}

/**
 * Mar 31, zoomed in: one vertical scale from just under the downside to just over plan. The
 * likely band is tall enough to read, and Maya's call, the AI forecast, plan, the moves and the
 * quiet commit each sit at their real height, labeled on the right with leader lines.
 */
function LandingZone({
  x0,
  y0,
  left,
  top,
  bottom,
  l,
  call,
}: {
  x0: number
  y0: number
  left: number
  top: number
  bottom: number
  l: ReturnType<typeof landing>
  call: ReturnType<typeof likelyRange>
}) {
  const vals = [l.low, call.lo, call.hi, l.asIs, l.quota, l.withMoves, call.vp || l.asIs]
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)
  const padV = (hi - lo) * 0.12 + 100_000
  const Z = (v: number) =>
    top + 14 + (1 - (v - (lo - padV)) / (hi - lo + 2 * padV)) * (bottom - top - 14)
  const ax = left + 30 // the zone's axis
  const lx = ax + 48 // where labels start

  type Mark = { y: number; text: string; cls: string; from: number }
  const marks: Mark[] = [
    { y: Z(l.quota), text: `Plan ${money(l.quota)}`, cls: 'fill-night-ink', from: ax + 22 },
    ...(l.lift > 0
      ? [
          {
            y: Z(l.withMoves),
            text: `${money(l.withMoves)} with the moves`,
            cls: 'fill-glow font-semibold',
            from: ax - 12,
          },
        ]
      : []),
    {
      y: Z(l.asIs),
      text: `${money(l.asIs)} AI forecast`,
      cls: 'fill-ai-ink font-semibold',
      from: ax + 5,
    },
    ...(call.vp > 0
      ? [
          {
            y: Z(call.vp),
            text: `${money(call.vp)} your call`,
            cls: 'fill-ink font-semibold',
            from: ax + 7,
          },
        ]
      : []),
    {
      y: Z((call.lo + call.hi) / 2),
      text: `Likely ${money(call.lo)}–${money(call.hi)}`,
      cls: 'fill-night-ink',
      from: ax + 10,
    },
    ...(l.quiet > 0
      ? [
          {
            y: Z(l.low + l.quiet / 2),
            text: `${money(l.quiet)} gone quiet`,
            cls: 'fill-caution',
            from: ax + 16,
          },
        ]
      : []),
  ]
  // Spread the labels so none overlap, keeping each as close to its mark as it can.
  const GAP = 17
  const sorted = [...marks].sort((a, b) => a.y - b.y)
  const ys: number[] = []
  sorted.forEach((m, i) => ys.push(i ? Math.max(m.y, ys[i - 1]! + GAP) : m.y))
  const over = ys.length ? ys[ys.length - 1]! - (bottom - 2) : 0
  if (over > 0)
    for (let i = ys.length - 1; i >= 0; i--)
      ys[i] = Math.min(
        ys[i]!,
        (i < ys.length - 1 ? ys[i + 1]! : bottom - 2) - (i < ys.length - 1 ? GAP : 0),
      )

  return (
    <g data-note="call" fontSize="12">
      {/* the zone */}
      <rect
        x={left}
        y={top}
        width={64}
        height={bottom - top}
        rx={10}
        fill="var(--color-ink)"
        fillOpacity="0.03"
        stroke="var(--color-night-line)"
      />
      <text x={left + 32} y={top - 4} textAnchor="middle" className="fill-night-dim" fontSize="10">
        Mar 31
      </text>
      {/* zoom connector from the arc's end */}
      <path
        d={`M${x0 + 6},${y0} C${x0 + 24},${y0} ${left - 16},${Z(l.asIs)} ${ax - 6},${Z(l.asIs)}`}
        fill="none"
        stroke="var(--color-ai-2)"
        strokeOpacity="0.45"
        strokeDasharray="2 3"
      />
      {/* plan */}
      <line
        x1={left + 6}
        x2={left + 58}
        y1={Z(l.quota)}
        y2={Z(l.quota)}
        stroke="var(--color-night-ink)"
        strokeDasharray="3 3"
      />
      {/* likely band */}
      <rect
        x={ax - 9}
        y={Z(call.hi)}
        width={18}
        height={Math.max(4, Z(call.lo) - Z(call.hi))}
        rx={9}
        fill="var(--color-ai-2)"
        fillOpacity="0.28"
        stroke="var(--color-ai-2)"
        strokeOpacity="0.55"
      />
      {/* quiet commit: the part of the AI forecast with no buyer reply in a month */}
      {l.quiet > 0 ? (
        <rect
          x={ax + 13}
          y={Z(l.asIs)}
          width={4}
          height={Math.max(3, Z(l.low) - Z(l.asIs))}
          rx={2}
          className="fill-amber"
        />
      ) : null}
      {/* the moves, above the forecast */}
      {l.lift > 0 ? (
        <>
          <line
            x1={ax - 14}
            x2={ax - 14}
            y1={Z(l.asIs)}
            y2={Z(l.withMoves) + 4}
            stroke="var(--color-glow)"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <path d={`M${ax - 18} ${Z(l.withMoves) + 6} l4 -6 l4 6 z`} fill="var(--color-glow)" />
        </>
      ) : null}
      {/* AI forecast */}
      <circle
        cx={ax}
        cy={Z(l.asIs)}
        r={5}
        fill="var(--color-ai-2)"
        stroke="var(--color-night)"
        strokeWidth="1.5"
      />
      {/* Maya's call */}
      {call.vp > 0 ? (
        <path
          d={`M${ax} ${Z(call.vp) - 7} l7 7 l-7 7 l-7 -7 z`}
          fill="var(--color-ink)"
          stroke="var(--color-night)"
          strokeWidth="1.5"
        />
      ) : null}
      {/* labels with leader lines */}
      {sorted.map((m, i) => (
        <g key={m.text}>
          <path
            d={`M${m.from + 3},${m.y} L${lx - 12},${m.y} L${lx - 4},${ys[i]!}`}
            fill="none"
            stroke="var(--color-night-ink)"
            strokeOpacity="0.35"
          />
          <text x={lx} y={ys[i]! + 4} className={m.cls}>
            {m.text}
          </text>
        </g>
      ))}
    </g>
  )
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(900)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function ArcChart() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const pts = useMemo(() => trajectory(day, decisions), [day, decisions])
  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const call = useMemo(() => likelyRange(day, decisions), [day, decisions])
  const [ref, W] = useWidth<HTMLDivElement>()
  const H = 230
  // At quarter end the outcome gets its own zoomed scale on the right: the calls and the range
  // sit within a few million of each other and would crush into a few pixels on the arc.
  const zone = W >= 760 && day < QUARTER_DAYS
  const pad = { l: 44, r: W < 640 ? 16 : zone ? 290 : 150, t: 18, b: 26 }
  const max = 16e6
  const X = (d: number) => pad.l + (d / QUARTER_DAYS) * (W - pad.l - pad.r)
  const Y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const line = (key: 'won' | 'ai' | 'vp', from = 0) =>
    pts
      .filter((p) => p.day >= from && p[key] != null)
      .map((p, i) => `${i ? 'L' : 'M'}${X(p.day).toFixed(1)},${Y(p[key]!).toFixed(1)}`)
      .join(' ')
  const end = Math.min(day, QUARTER_DAYS)
  const last = pts[pts.length - 1]!
  const open = day < QUARTER_DAYS
  const x0 = X(end)
  const y0 = Y(last.won)
  const x1 = X(QUARTER_DAYS)
  const spread = (QUARTER_DAYS - end) * 18_000 + 150_000
  const labels = W >= 640

  return (
    <div ref={ref} data-note="trajectory" className="relative mt-3">
      <svg
        width={W}
        height={H}
        role="img"
        aria-label={`Closed won so far ${money(last.won)}. Projected landing ${money(l.asIs)}${l.lift ? `, or ${money(l.withMoves)} with the moves` : ''}, against a ${money(l.quota)} plan.`}
      >
        <defs>
          <linearGradient id="arc-won" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#12131c" stopOpacity="0.08" />
            <stop offset="1" stopColor="#12131c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="arc-moves" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-ai-2)" stopOpacity="0.05" />
            <stop offset="1" stopColor="var(--color-ai-2)" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="arc-asis" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#12131c" stopOpacity="0.02" />
            <stop offset="1" stopColor="#12131c" stopOpacity="0.08" />
          </linearGradient>
          <filter id="arc-glow">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        {[4e6, 8e6, 12e6].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={Y(v)} y2={Y(v)} stroke="var(--color-night-line)" />
            <text
              x={pad.l - 8}
              y={Y(v) + 4}
              fill="var(--color-night-dim)"
              fontSize="11"
              textAnchor="end"
            >
              ${v / 1e6}M
            </text>
          </g>
        ))}
        {[PHASE_START.inspect, PHASE_START.close].map((d) => (
          <line
            key={d}
            x1={X(d)}
            x2={X(d)}
            y1={pad.t}
            y2={H - pad.b}
            stroke="var(--color-night-line)"
            strokeDasharray="2 4"
          />
        ))}
        <line
          x1={pad.l}
          x2={W - pad.r + 6}
          y1={Y(l.quota)}
          y2={Y(l.quota)}
          stroke="var(--color-ink)"
          strokeOpacity="0.7"
          strokeDasharray="6 5"
        />
        {labels ? (
          <text
            x={pad.l + 6}
            y={Y(l.quota) - 7}
            fill="var(--color-ink)"
            fontSize="12"
            fontWeight="600"
          >
            Plan {money(l.quota)}
          </text>
        ) : null}

        <path d={`${line('won')} L${x0},${Y(0)} L${X(0)},${Y(0)} Z`} fill="url(#arc-won)" />
        <path d={line('won')} stroke="var(--color-ink)" strokeWidth="2.5" fill="none" />
        <path
          d={line('ai', 5)}
          stroke="var(--color-ai-2)"
          strokeWidth="1.5"
          fill="none"
          opacity="0.8"
        />
        <path
          d={line('vp', 5)}
          stroke="var(--color-night-ink)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          fill="none"
        />

        {open ? (
          <g>
            <path
              d={`M${x0},${y0} L${x1},${Y(l.asIs + spread)} L${x1},${Y(l.asIs - spread)} Z`}
              fill="url(#arc-asis)"
            />
            <line
              x1={x0}
              y1={y0}
              x2={x1}
              y2={Y(l.asIs)}
              stroke="var(--color-night-ink)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <circle cx={x1} cy={Y(l.asIs)} r="4" fill="var(--color-night-ink)" />
            {l.lift > 0 ? (
              <g>
                <path
                  d={`M${x0},${y0} L${x1},${Y(l.withMoves + spread)} L${x1},${Y(l.withMoves - spread * 0.6)} Z`}
                  fill="url(#arc-moves)"
                />
                <line
                  x1={x0}
                  y1={y0}
                  x2={x1}
                  y2={Y(l.withMoves)}
                  stroke="var(--color-glow)"
                  strokeWidth="3"
                  filter="url(#arc-glow)"
                />
                <line
                  x1={x0}
                  y1={y0}
                  x2={x1}
                  y2={Y(l.withMoves)}
                  stroke="var(--color-glow)"
                  strokeWidth="2"
                />
                <circle cx={x1} cy={Y(l.withMoves)} r="5.5" fill="var(--color-glow)" />
              </g>
            ) : null}
          </g>
        ) : null}

        {open && zone ? (
          <LandingZone
            x0={x1}
            y0={Y(l.asIs)}
            left={x1 + 44}
            top={pad.t}
            bottom={H - pad.b}
            l={l}
            call={call}
          />
        ) : null}

        {decisions.map((d) => {
          const p = pts.find((q) => q.day === d.day)
          if (!p) return null
          const deal = dealById(d.dealId)!
          return (
            <g
              key={d.dealId}
              className="cursor-pointer"
              onClick={() => openDeal(d.dealId)}
              role="button"
              aria-label={`Move on ${deal.account}, ${formatDay(d.day)}`}
            >
              <line
                x1={X(d.day)}
                x2={X(d.day)}
                y1={Y(p.won)}
                y2={Y(p.won) - 34}
                stroke="var(--color-ai-2)"
              />
              <circle cx={X(d.day)} cy={Y(p.won) - 34} r="4" fill="var(--color-glow)" />
              {labels ? (
                <text
                  x={X(d.day) - 6}
                  y={Y(p.won) - 42}
                  fill="var(--color-glow)"
                  fontSize="11"
                  textAnchor="end"
                >
                  You · {deal.account.split(' ')[0]}
                </text>
              ) : null}
            </g>
          )
        })}

        <circle cx={x0} cy={y0} r="5" fill="var(--color-ink)" />
        <circle cx={x0} cy={y0} r="12" fill="none" stroke="var(--color-ink)" strokeOpacity="0.35" />
        <text
          x={x0 + (open ? 12 : -12)}
          y={y0 + 26}
          fill="var(--color-ink)"
          fontSize="12"
          fontWeight="600"
          textAnchor={open ? 'start' : 'end'}
        >
          {money(last.won)} closed{open ? ' today' : ''}
        </text>
      </svg>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 pb-1 text-xs text-night-ink">
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-ink" /> Closed won
        </li>
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-ai-2" /> Aurasell AI forecast
        </li>
        <li className="flex items-center gap-2">
          <span className="w-4 border-t border-dashed border-night-ink" /> Maya’s calls
        </li>
      </ul>
    </div>
  )
}

/** Aurasell's waveform mark, in the AI gradient. */
function AiWave() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <defs>
        <linearGradient id="aiwave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6a4ce0" />
          <stop offset="0.55" stopColor="#c04fd8" />
          <stop offset="1" stopColor="#f08a4b" />
        </linearGradient>
      </defs>
      <path
        d="M2 7v2M4.5 5v6M7 3v10M9.5 5v6M12 6.5v3M14 7.5v1"
        stroke="url(#aiwave)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
