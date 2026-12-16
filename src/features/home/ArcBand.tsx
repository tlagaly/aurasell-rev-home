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
import { arcHeadline, landing } from '../../data/moves'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'
import { BriefCard } from './BriefCard'
import { StartHere } from './StartHere'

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
  const after = day > QUARTER_DAYS
  const { label, cue } = PHASES.find((p) => p.id === phase)!

  return (
    <section
      data-note="arc"
      aria-label="The quarter so far"
      className="relative overflow-hidden bg-night text-white"
      style={{
        backgroundImage:
          'radial-gradient(900px 420px at 82% 20%, rgb(106 76 224 / 0.28), transparent 70%)',
      }}
    >
      <div className="mx-auto max-w-[1320px] px-6 pt-5 pb-3 @4xl:px-8">
        <p data-note="phase" className="text-[12px] text-night-ink">
          <span className="font-semibold tracking-[0.12em] text-glow uppercase">{label}</span>
          <span className="mx-2 text-night-dim">·</span>
          {cue}
          <span className="mx-2 text-night-dim">·</span>
          <span className="num">
            {after ? 'Quarter closed Mar 31' : `Week ${weekOf(day)} · ${daysLeft(day)} days left`}
          </span>
        </p>

        {/*
          Two columns: the story of the quarter on the left (headline, what to do, the arc),
          the number and the morning brief on the right, as the page's opening voice.
        */}
        <div className="mt-3 grid gap-x-12 gap-y-6 @5xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            <h1 className="max-w-[760px] font-serif text-[clamp(26px,3.2cqw,40px)] leading-[1.12] font-normal tracking-[-0.01em]">
              {head.before}
              <em className="text-glow not-italic underline decoration-ai-2/60 decoration-2 underline-offset-[6px]">
                {head.emph}
              </em>
              {head.after}
            </h1>
            <StartHere />
            <ArcChart />
          </div>
          <div className="grid content-start gap-5">
            <div data-note="number">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
                {after ? 'Closed won' : 'AI forecast, as it stands'}
              </p>
              <p className="num mt-1 text-[clamp(30px,3.6cqw,46px)] leading-none font-semibold tracking-[-0.02em]">
                {money(after ? l.won : l.asIs)}
              </p>
              {after ? (
                <p className="mt-1.5 text-xs text-night-ink">Plan was {money(l.quota)}.</p>
              ) : (
                <>
                  {l.lift > 0 ? (
                    <p className="num mt-1.5 text-[15px] font-semibold text-glow">
                      + up to {money(l.lift)} if the moves land
                    </p>
                  ) : null}
                  <p className="num mt-1 text-xs text-night-ink">
                    {l.quiet > 0 || l.lift > 0
                      ? [
                          l.quiet > 0 ? `Downside ${money(l.low)}` : null,
                          l.lift > 0 ? `With the moves ${money(l.withMoves)}` : null,
                          `Plan ${money(l.quota)}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : `Plan ${money(l.quota)}.`}
                  </p>
                  {l.quiet > 0 ? (
                    <p className="mt-1 text-xs text-[#f2c98a]">
                      {money(l.asIs)} counts {money(l.quiet)} of quiet commit. Without it,{' '}
                      {money(l.low)}.
                    </p>
                  ) : null}
                </>
              )}
            </div>
            <BriefCard />
          </div>
        </div>
      </div>
    </section>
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
  const [ref, W] = useWidth<HTMLDivElement>()
  const H = 230
  const pad = { l: 44, r: W < 640 ? 16 : 150, t: 18, b: 26 }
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
            <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="arc-moves" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-ai-2)" stopOpacity="0.05" />
            <stop offset="1" stopColor="var(--color-ai-2)" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="arc-asis" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.02" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.14" />
          </linearGradient>
          <filter id="arc-glow">
            <feGaussianBlur stdDeviation="5" />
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
          stroke="#fff"
          strokeOpacity="0.7"
          strokeDasharray="6 5"
        />
        {labels ? (
          <text x={pad.l + 6} y={Y(l.quota) - 7} fill="#fff" fontSize="12" fontWeight="600">
            Plan {money(l.quota)}
          </text>
        ) : null}

        <path d={`${line('won')} L${x0},${Y(0)} L${X(0)},${Y(0)} Z`} fill="url(#arc-won)" />
        <path d={line('won')} stroke="#fff" strokeWidth="2.5" fill="none" />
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
            {labels ? (
              <text
                x={x1 + 12}
                y={Y(l.asIs) + (l.lift ? 16 : 4)}
                fill="var(--color-night-ink)"
                fontSize="12"
              >
                {money(l.asIs)} as it stands
              </text>
            ) : null}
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
                {labels ? (
                  <text
                    x={x1 + 12}
                    y={Y(l.withMoves) - 6}
                    fill="var(--color-glow)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {money(l.withMoves)} with the moves
                  </text>
                ) : null}
              </g>
            ) : null}
          </g>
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

        <circle cx={x0} cy={y0} r="5" fill="#fff" />
        <circle cx={x0} cy={y0} r="12" fill="none" stroke="#fff" strokeOpacity="0.35" />
        <text
          x={x0 + (open ? 12 : -12)}
          y={y0 + 26}
          fill="#fff"
          fontSize="12"
          fontWeight="600"
          textAnchor={open ? 'start' : 'end'}
        >
          {money(last.won)} closed{open ? ' today' : ''}
        </text>
      </svg>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 pb-1 text-xs text-night-ink">
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-white" /> Closed won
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
