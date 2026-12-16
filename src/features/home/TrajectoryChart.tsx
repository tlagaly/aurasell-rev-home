import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { PHASE_START, QUARTER_DAYS, QUOTA, formatDay } from '../../data/calendar'
import type { SeriesPoint } from '../../data/forecast'
import { money } from '../../lib/format'
import { SERIES } from './series'

/**
 * Commit over the quarter for every caller, against closed-won and quota. The shape of
 * each line is the trust signal: steady, or jumping around (principle 1).
 */
export function TrajectoryChart({ points, day }: { points: SeriesPoint[]; day: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(480)
  const [hover, setHover] = useState<number | null>(null)
  const h = 190
  const pad = { l: 8, r: 80, t: 12, b: 20 }

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e!.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const yMax = 17_000_000
  const x = (d: number) => pad.l + (d / QUARTER_DAYS) * (w - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / yMax) * (h - pad.t - pad.b)

  const paths = useMemo(() => {
    const line = (key: 'rep' | 'manager' | 'ai' | 'vp') => {
      let dStr = ''
      let started = false
      let prev: number | null = null
      for (const p of points) {
        const v = p[key]
        if (v == null || p.day < 5) continue
        if (key === 'vp' && started && prev !== null && v !== prev) {
          dStr += `L${x(p.day)},${y(prev)}`
        }
        dStr += `${started ? 'L' : 'M'}${x(p.day)},${y(v)}`
        started = true
        prev = v
      }
      return dStr
    }
    const wonArea =
      points.length > 0
        ? `M${x(0)},${y(0)}` +
          points.map((p) => `L${x(p.day)},${y(p.won)}`).join('') +
          `L${x(points.at(-1)!.day)},${y(0)}Z`
        : ''
    return { rep: line('rep'), manager: line('manager'), ai: line('ai'), vp: line('vp'), wonArea }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, w])

  const hp = hover !== null ? points[Math.min(hover, points.length - 1)] : null

  return (
    <div ref={ref} className="relative" data-note="trajectory">
      <svg
        width={w}
        height={h}
        role="img"
        aria-label="Commit over the quarter for reps, managers, AI and Maya, against quota"
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const d = Math.round(((e.clientX - r.left - pad.l) / (w - pad.l - pad.r)) * QUARTER_DAYS)
          setHover(d >= 0 && d <= Math.min(day, QUARTER_DAYS) ? d : null)
        }}
        onMouseLeave={() => setHover(null)}
      >
        {/* phase bands */}
        {[PHASE_START.inspect, PHASE_START.close].map((d) => (
          <line key={d} x1={x(d)} x2={x(d)} y1={pad.t} y2={h - pad.b} stroke="var(--color-line)" />
        ))}
        {/* quota */}
        <line
          x1={pad.l}
          x2={w - pad.r}
          y1={y(QUOTA)}
          y2={y(QUOTA)}
          stroke="var(--color-ink-3)"
          strokeDasharray="1 4"
          strokeLinecap="round"
        />
        <text
          x={w - pad.r + 6}
          y={y(QUOTA) + 3.5}
          fontSize="10.5"
          fill="var(--color-ink-3)"
          className="num"
        >
          Plan {money(QUOTA)}
        </text>
        {/* won */}
        <path d={paths.wonArea} fill="var(--color-up-wash)" />
        <path
          d={paths.wonArea.replace(/L[^L]*Z$/, '')}
          fill="none"
          stroke="var(--color-up)"
          strokeWidth="1.25"
          opacity="0.6"
        />
        {SERIES.map((s) => (
          <path
            key={s.key}
            d={paths[s.key]}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width}
            strokeDasharray={'dash' in s ? s.dash : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {/* today */}
        {day <= QUARTER_DAYS && (
          <g>
            <line
              x1={x(day)}
              x2={x(day)}
              y1={pad.t}
              y2={h - pad.b}
              stroke="var(--color-ai)"
              strokeOpacity="0.35"
            />
            <circle
              cx={x(day)}
              cy={y(points.at(-1)?.vp ?? 0)}
              r="3.5"
              fill="var(--color-ink)"
              stroke="white"
              strokeWidth="1.5"
            />
          </g>
        )}
        {/* x labels */}
        {[0, 21, 42, 63, 86].map((d) => (
          <text
            key={d}
            x={x(d)}
            y={h - 5}
            fontSize="10.5"
            fill="var(--color-ink-3)"
            textAnchor={d === 0 ? 'start' : d === 86 ? 'end' : 'middle'}
          >
            {formatDay(d)}
          </text>
        ))}
        {hp && (
          <line
            x1={x(hp.day)}
            x2={x(hp.day)}
            y1={pad.t}
            y2={h - pad.b}
            stroke="var(--color-ink-2)"
            strokeDasharray="2 2"
          />
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 z-10 w-44 rounded-lg border border-line bg-surface p-2.5 text-xs shadow-[var(--shadow-pop)]"
          style={{ left: Math.min(Math.max(x(hp.day) - 88, 0), w - 176) }}
        >
          <div className="mb-1 font-semibold">{formatDay(hp.day)}</div>
          {[...SERIES].reverse().map((s) => (
            <div key={s.key} className="flex justify-between">
              <span className="text-ink-2">{s.label}</span>
              <span className="num font-medium">
                {hp[s.key] == null ? '–' : money(hp[s.key] as number)}
              </span>
            </div>
          ))}
          <div className="mt-1 flex justify-between border-t border-line pt-1">
            <span className="text-up">Closed</span>
            <span className="num font-medium">{money(hp.won)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
