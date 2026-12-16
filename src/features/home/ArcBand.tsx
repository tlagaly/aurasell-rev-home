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
              <CallBar
                ai={l.asIs}
                low={l.low}
                quiet={l.quiet}
                lift={l.lift}
                quota={l.quota}
                vp={call.vp}
                lo={call.lo}
                hi={call.hi}
              />
            )}
          </div>
        </div>

        <ArcChart />
      </div>
    </section>
  )
}

/**
 * Maya's call as a picture, not sentences: one line from downside to plan. The band is where
 * the four calls likely land once each is corrected by its track record. Amber is commit that
 * has gone quiet; the dashed violet run is what the moves could add, outside the call.
 */
function CallBar(p: {
  ai: number
  low: number
  quiet: number
  lift: number
  quota: number
  vp: number
  lo: number
  hi: number
}) {
  const W = 320
  const pad = 6
  const vals = [p.low, p.lo, p.vp || p.ai, p.ai]
  const max = Math.max(p.quota, p.hi, p.ai + p.lift)
  const min = Math.min(...vals) - (max - Math.min(...vals)) * 0.04
  const x = (v: number) => pad + ((v - min) / (max - min)) * (W - pad * 2)
  const y = 30
  // When Maya's call sits near plan, plan's label drops under the line so they don't collide.
  const crowded = p.vp > 0 && Math.abs(x(p.quota) - x(p.vp)) < 90
  const H = crowded ? 56 : 46
  const summary = [
    p.vp > 0 ? `Your call ${money(p.vp)}.` : null,
    `Likely ${money(p.lo)} to ${money(p.hi)}, once each call is corrected for its track record.`,
    p.quiet > 0 ? `${money(p.quiet)} of the AI forecast has had no buyer reply in a month.` : null,
    p.lift > 0 ? `The moves could add ${money(p.lift)}. Not in the call.` : null,
    `Plan ${money(p.quota)}.`,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <figure className="mt-2 ml-auto w-[320px]" title={summary}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={summary}>
        <line x1={pad} x2={W - pad} y1={y} y2={y} className="stroke-line-2" strokeWidth={2} />
        {/* likely range */}
        <rect
          x={x(p.lo)}
          y={y - 6}
          width={Math.max(2, x(p.hi) - x(p.lo))}
          height={12}
          rx={6}
          className="fill-ai-wash stroke-ai-2/40"
        />
        {/* quiet commit */}
        {p.quiet > 0 ? (
          <line
            x1={x(p.low)}
            x2={x(p.ai)}
            y1={y}
            y2={y}
            className="stroke-amber"
            strokeWidth={3}
            strokeLinecap="round"
          />
        ) : null}
        {/* what the moves could add */}
        {p.lift > 0 ? (
          <line
            x1={x(p.ai)}
            x2={x(p.ai + p.lift)}
            y1={y}
            y2={y}
            className="stroke-glow"
            strokeWidth={2}
            strokeDasharray="3 3"
          />
        ) : null}
        {/* plan */}
        <line
          x1={x(p.quota)}
          x2={x(p.quota)}
          y1={y - 9}
          y2={y + 9}
          className="stroke-ink-3"
          strokeWidth={1.5}
        />
        <text
          x={x(p.quota)}
          y={crowded ? y + 22 : y - 13}
          textAnchor="end"
          className="num fill-ink-3 text-[10px]"
        >
          Plan {money(p.quota)}
        </text>
        {/* AI forecast */}
        <circle cx={x(p.ai)} cy={y} r={4} className="fill-ai" />
        {/* Maya's call */}
        {p.vp > 0 ? (
          <>
            <path
              d={`M${x(p.vp)} ${y - 6} l5 6 l-5 6 l-5 -6 z`}
              className="fill-ink stroke-night"
              strokeWidth={1.5}
            />
            <text
              x={x(p.vp)}
              y={y - 13}
              textAnchor="middle"
              className="num fill-ink text-[10px] font-semibold"
            >
              You {money(p.vp)}
            </text>
          </>
        ) : null}
      </svg>
      <figcaption className="num -mt-0.5 flex justify-end gap-2.5 text-[11px] whitespace-nowrap text-night-ink">
        <span>
          <span className="mr-1 inline-block h-2 w-3 rounded-full border border-ai-2/40 bg-ai-wash align-middle" />
          Likely {money(p.lo)}–{money(p.hi)}
        </span>
        {p.quiet > 0 ? (
          <span className="text-caution">
            <span className="mr-1 inline-block h-[3px] w-3 bg-amber align-middle" />
            {money(p.quiet)} quiet
          </span>
        ) : null}
        {p.lift > 0 ? (
          <span className="text-glow">
            <span className="mr-1 inline-block w-3 border-t-2 border-dashed border-glow align-middle" />
            +{money(p.lift)} moves
          </span>
        ) : null}
      </figcaption>
    </figure>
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
