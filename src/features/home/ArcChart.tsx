import { useEffect, useMemo, useRef, useState } from 'react'
import { PHASE_START, QUARTER_DAYS, formatDay } from '../../data/calendar'
import { arcModel } from '../../data/arc'
import { dealById } from '../../data/dataset'
import { MANAGERS } from '../../data/people'
import { money } from '../../lib/format'
import { track } from '../../lib/track'
import { useStore } from '../../state/store'

type Series = 'won' | 'ai' | 'vp' | 'manager' | 'rep'

const SERIES: { key: Series; label: (team?: string) => string; swatch: string }[] = [
  { key: 'won', label: () => 'Closed won', swatch: 'h-0.5 bg-ink' },
  { key: 'ai', label: () => 'AI forecast', swatch: 'h-0.5 bg-ai-2' },
  { key: 'vp', label: () => 'Maya’s calls', swatch: 'border-t border-dashed border-ink' },
  {
    key: 'manager',
    label: (team) => (team ? `${firstName(team)}’s call` : 'Managers’ calls'),
    swatch: 'h-0.5 bg-steady',
  },
  { key: 'rep', label: () => 'Reps’ calls', swatch: 'border-t border-dotted border-night-ink' },
]

const STROKE: Record<Exclude<Series, 'won'>, { color: string; dash?: string; width: number }> = {
  ai: { color: 'var(--color-ai-2)', width: 2 },
  vp: { color: 'var(--color-ink)', dash: '4 3', width: 1.5 },
  manager: { color: 'var(--color-steady)', width: 1.5 },
  rep: { color: 'var(--color-night-ink)', dash: '1 3', width: 1.5 },
}

const firstName = (id: string) => MANAGERS.find((m) => m.id === id)!.name.split(' ')[0]!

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

/** Spread labels apart vertically so none overlap, keeping their order. */
function nudge(ys: number[], gap: number, top: number, bottom: number): number[] {
  const out = [...ys]
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i]!, out[i - 1]! + gap)
  const over = out[out.length - 1]! - bottom
  if (over > 0) for (let i = 0; i < out.length; i++) out[i] = out[i]! - over
  for (let i = 0; i < out.length; i++) out[i] = Math.max(out[i]!, top + i * gap)
  return out
}

/**
 * The quarter as one chart. Behind today: closed won and the history of every call. Ahead of
 * today: a cone of what still has to close, opening onto the likely range on Mar 31, with the
 * at-risk commit in amber and Maya's moves as the upside above it. Chips above the chart turn
 * series on and off and narrow it to one manager's team.
 */
export function ArcChart() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const [team, setTeam] = useState<string | undefined>(undefined)
  const [show, setShow] = useState<Record<Series, boolean>>({
    won: true,
    ai: true,
    vp: true,
    manager: false,
    rep: false,
  })
  const m = useMemo(() => arcModel(day, decisions, team), [day, decisions, team])
  const [ref, W] = useWidth<HTMLDivElement>()

  const open = day < QUARTER_DAYS
  const labels = W >= 640
  const H = 300
  const pad = { l: 48, r: labels && open ? 200 : 16, t: 16, b: 26 }
  const vis = (k: Series) => show[k] && !(k === 'vp' && team)
  const peak = Math.max(
    m.plan,
    m.hi,
    m.ai + m.lift,
    ...m.pts.flatMap((p) =>
      (['ai', 'vp', 'manager', 'rep'] as const).filter(vis).map((k) => p[k] ?? 0),
    ),
  )
  const step = peak > 8e6 ? 4e6 : peak > 4e6 ? 2e6 : 1e6
  const max = Math.ceil((peak * 1.08) / step) * step
  const X = (d: number) => pad.l + (d / QUARTER_DAYS) * (W - pad.l - pad.r)
  const Y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const path = (key: Series, from = 0) =>
    m.pts
      .filter((p) => p.day >= from && p[key] != null)
      .map((p, i) => `${i ? 'L' : 'M'}${X(p.day).toFixed(1)},${Y(p[key]!).toFixed(1)}`)
      .join(' ')

  const last = m.pts[m.pts.length - 1]!
  const end = Math.min(day, QUARTER_DAYS)
  const x0 = X(end)
  const y0 = Y(last.won)
  const x1 = X(QUARTER_DAYS)
  const xm = (x0 + x1) / 2
  const ends: { key: Series; v: number }[] = (['ai', 'vp', 'manager', 'rep'] as const)
    .filter(vis)
    .map((k) => ({ key: k, v: k === 'ai' ? m.ai : k === 'vp' ? (m.vp ?? 0) : m[k] }))
    .filter((e) => e.v > 0)

  // Labels on the right edge, top to bottom.
  type Label = { y: number; text: string; fill: string; weight?: number }
  const tags: Label[] = []
  if (open) {
    if (m.lift > 0 && vis('ai'))
      tags.push({
        y: Y(m.ai + m.lift),
        text: `${money(m.ai + m.lift)} with your moves`,
        fill: 'var(--color-glow)',
        weight: 600,
      })
    tags.push({
      y: Y(m.hi),
      text: `Likely ${money(m.lo)} to ${money(m.hi)}`,
      fill: 'var(--color-ink)',
      weight: 600,
    })
    for (const e of ends)
      tags.push({
        y: Y(e.v),
        text: `${e.key === 'ai' ? 'AI forecast' : e.key === 'vp' ? 'Your call' : e.key === 'manager' ? (team ? `${firstName(team)}’s call` : 'Managers') : 'Reps'} ${money(e.v)}`,
        fill: STROKE[e.key as Exclude<Series, 'won'>].color,
      })
    if (m.quiet > 0 && vis('ai'))
      tags.push({
        y: Y(m.ai - m.quiet / 2),
        text: `${money(m.quiet)} at risk, gone quiet`,
        fill: 'var(--color-amber)',
      })
  }
  tags.sort((a, b) => a.y - b.y)
  const tagYs = nudge(
    tags.map((t) => t.y),
    16,
    pad.t + 4,
    H - pad.b,
  )

  const scope = team ? `${firstName(team)}’s team` : 'The whole team'
  const summary = open
    ? `${scope}: ${money(last.won)} closed so far. Likely lands ${money(m.lo)} to ${money(m.hi)} against a ${money(m.plan)} plan${m.quiet ? `, with ${money(m.quiet)} of commit gone quiet` : ''}${m.lift ? `, or ${money(m.ai + m.lift)} with the moves` : ''}.`
    : `${scope}: closed ${money(last.won)} against a ${money(m.plan)} plan.`

  return (
    <div data-note="trajectory" className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div role="group" aria-label="Show on the chart" className="flex flex-wrap gap-1.5">
          {SERIES.filter((s) => !(s.key === 'vp' && team)).map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={show[s.key]}
              onClick={() => {
                track('chart_series', { series: s.key, on: !show[s.key] })
                setShow((v) => ({ ...v, [s.key]: !v[s.key] }))
              }}
              className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition-colors duration-[var(--dur-fast)] ${
                show[s.key]
                  ? 'border-night-ink/40 bg-white/[0.08] text-ink'
                  : 'border-night-line text-night-ink hover:text-ink'
              }`}
            >
              <span className={`w-3.5 ${s.swatch} ${show[s.key] ? '' : 'opacity-40'}`} />
              {s.label(team)}
            </button>
          ))}
        </div>
        <div
          role="radiogroup"
          aria-label="Whose numbers"
          className="flex rounded-full border border-night-line p-0.5"
        >
          {[undefined, ...MANAGERS.map((p) => p.id)].map((id) => (
            <button
              key={id ?? 'all'}
              type="button"
              role="radio"
              aria-checked={team === id}
              onClick={() => {
                track('chart_team', { team: id ?? 'all' })
                setTeam(id)
              }}
              className={`rounded-full px-2.5 py-0.5 text-xs transition-colors duration-[var(--dur-fast)] ${
                team === id
                  ? 'bg-white/[0.12] font-semibold text-ink'
                  : 'text-night-ink hover:text-ink'
              }`}
            >
              {id ? firstName(id) : 'Whole team'}
            </button>
          ))}
        </div>
      </div>

      <div ref={ref} className="relative mt-2">
        <svg width={W} height={H} role="img" aria-label={summary}>
          <defs>
            <linearGradient id="arc-won" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--color-ink)" stopOpacity="0.1" />
              <stop offset="1" stopColor="var(--color-ink)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="arc-cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--color-ai-2)" stopOpacity="0.04" />
              <stop offset="1" stopColor="var(--color-ai-2)" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="arc-risk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--color-amber)" stopOpacity="0" />
              <stop offset="1" stopColor="var(--color-amber)" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {[1, 2, 3].map((i) => {
            const v = (max / 4) * i
            return (
              <g key={v}>
                <line x1={pad.l} x2={x1} y1={Y(v)} y2={Y(v)} stroke="var(--color-night-line)" />
                <text
                  x={pad.l - 8}
                  y={Y(v) + 4}
                  fill="var(--color-night-dim)"
                  fontSize="11"
                  textAnchor="end"
                >
                  {money(v)}
                </text>
              </g>
            )
          })}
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
          <text x={x1} y={H - 8} fill="var(--color-night-ink)" fontSize="11" textAnchor="middle">
            Mar 31
          </text>
          {open ? (
            <text x={x0} y={H - 8} fill="var(--color-night-ink)" fontSize="11" textAnchor="middle">
              Today
            </text>
          ) : null}

          <line
            x1={pad.l}
            x2={x1}
            y1={Y(m.plan)}
            y2={Y(m.plan)}
            stroke="var(--color-ink)"
            strokeOpacity="0.6"
            strokeDasharray="6 5"
          />
          {labels ? (
            <text
              x={pad.l + 6}
              y={Y(m.plan) - 7}
              fill="var(--color-ink)"
              fontSize="12"
              fontWeight="600"
            >
              Plan {money(m.plan)}
            </text>
          ) : null}

          {/* Ahead of today: what still has to close, opening onto the likely range. */}
          {open ? (
            <g>
              <path
                d={`M${x0},${y0} C${xm},${y0} ${xm},${Y(m.hi)} ${x1},${Y(m.hi)} L${x1},${Y(m.lo)} C${xm},${Y(m.lo)} ${xm},${y0} ${x0},${y0} Z`}
                fill="url(#arc-cone)"
              />
              {m.quiet > 0 && vis('ai') ? (
                <path
                  d={`M${xm},${Y(m.ai)} L${x1},${Y(m.ai)} L${x1},${Y(m.ai - m.quiet)} L${xm},${Y(m.ai - m.quiet)} Z`}
                  fill="url(#arc-risk)"
                />
              ) : null}
              <rect
                x={x1 - 4}
                y={Y(m.hi)}
                width="8"
                height={Math.max(2, Y(m.lo) - Y(m.hi))}
                rx="3"
                fill="var(--color-ink)"
                fillOpacity="0.28"
              />
              {m.quiet > 0 && vis('ai') ? (
                <rect
                  x={x1 - 4}
                  y={Y(m.ai)}
                  width="8"
                  height={Math.max(2, Y(m.ai - m.quiet) - Y(m.ai))}
                  rx="3"
                  fill="var(--color-amber)"
                />
              ) : null}
              {labels && x1 - x0 > 260 && m.ai - last.won > 0 ? (
                <text
                  x={xm + 18}
                  y={(y0 + Y(m.lo)) / 2 + 18}
                  fill="var(--color-night-ink)"
                  fontSize="11"
                >
                  {money(m.ai - last.won)} still to close
                </text>
              ) : null}
              {m.lift > 0 && vis('ai') ? (
                <g>
                  <path
                    d={`M${x0},${Y(last.ai)} C${xm},${Y(last.ai)} ${xm},${Y(m.ai + m.lift)} ${x1},${Y(m.ai + m.lift)}`}
                    fill="none"
                    stroke="var(--color-glow)"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.85"
                  />
                  <circle cx={x1} cy={Y(m.ai + m.lift)} r="4.5" fill="var(--color-glow)" />
                </g>
              ) : null}
              {ends.map((e) => (
                <line
                  key={e.key}
                  x1={x0}
                  x2={x1}
                  y1={Y(last[e.key] ?? e.v)}
                  y2={Y(e.v)}
                  stroke={STROKE[e.key as Exclude<Series, 'won'>].color}
                  strokeWidth="1.25"
                  strokeDasharray="1 4"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              ))}
              {ends.map((e) =>
                e.key === 'vp' ? (
                  <rect
                    key={e.key}
                    x={x1 - 4}
                    y={Y(e.v) - 4}
                    width="8"
                    height="8"
                    transform={`rotate(45 ${x1} ${Y(e.v)})`}
                    fill="var(--color-night)"
                    stroke="var(--color-ink)"
                    strokeWidth="1.5"
                  />
                ) : (
                  <circle
                    key={e.key}
                    cx={x1}
                    cy={Y(e.v)}
                    r="3.5"
                    fill={STROKE[e.key as Exclude<Series, 'won'>].color}
                  />
                ),
              )}
            </g>
          ) : null}

          {/* Behind today: what closed, and what each caller said along the way. */}
          {(['rep', 'manager', 'vp', 'ai'] as const).filter(vis).map((k) => (
            <path
              key={k}
              d={path(k, 5)}
              stroke={STROKE[k].color}
              strokeWidth={STROKE[k].width}
              strokeDasharray={STROKE[k].dash}
              fill="none"
            />
          ))}
          {vis('won') ? (
            <g>
              <path d={`${path('won')} L${x0},${Y(0)} L${X(0)},${Y(0)} Z`} fill="url(#arc-won)" />
              <path d={path('won')} stroke="var(--color-ink)" strokeWidth="2.5" fill="none" />
            </g>
          ) : null}

          {team
            ? null
            : decisions.map((d) => {
                const p = m.pts.find((q) => q.day === d.day)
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
          <circle
            cx={x0}
            cy={y0}
            r="11"
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity="0.35"
          />
          <text
            x={x0 + (open ? 12 : -12)}
            y={y0 + 24}
            fill="var(--color-ink)"
            fontSize="12"
            fontWeight="600"
            textAnchor={open ? 'start' : 'end'}
          >
            {money(last.won)} closed
          </text>

          {labels
            ? tags.map((t, i) => (
                <g key={t.text}>
                  <path
                    d={`M${x1 + 8},${t.y} L${x1 + 16},${t.y} L${x1 + 22},${tagYs[i]!}`}
                    fill="none"
                    stroke="var(--color-night-ink)"
                    strokeOpacity="0.35"
                  />
                  <text
                    x={x1 + 26}
                    y={tagYs[i]! + 4}
                    fill={t.fill}
                    fontSize="12"
                    fontWeight={t.weight ?? 500}
                  >
                    {t.text}
                  </text>
                </g>
              ))
            : null}
        </svg>
      </div>
    </div>
  )
}
