import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatDay, weekdayOf } from '../data/calendar'
import { VP } from '../data/people'
import { cx } from '../lib/format'
import { useStore, type Mode } from '../state/store'
import { Scrubber } from './Scrubber'

const NAV = [
  {
    label: 'Home',
    active: true,
    d: 'M3 10.5 10 4l7 6.5V17a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z',
  },
  { label: 'Forecast', d: 'M3 16 8 10l3 3 6-7M13 6h4v4' },
  { label: 'Deals', d: 'M3 6h14M3 10h14M3 14h9' },
  {
    label: 'Team',
    d: 'M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6 0a2.5 2.5 0 1 0 0-5M2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 12c2.2.4 4 2.4 4 5',
  },
  { label: 'Agents', d: 'M10 2v3M10 15v3M2 10h3M15 10h3M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2' },
  { label: 'Analytics', d: 'M4 17V9M10 17V4M16 17v-6' },
]

function Sidebar() {
  return (
    <nav
      aria-label="Primary"
      className="flex w-[64px] shrink-0 flex-col items-center gap-1 bg-nav py-4"
    >
      <Link
        to="/"
        aria-label="Back to the cover"
        className="mb-5 grid h-9 w-9 place-items-center rounded-xl bg-nav-2"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
          <path
            d="M9 21V11m4.67 10V8m4.66 13v-7M23 21V12"
            stroke="#8B73FF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </Link>
      {NAV.map((n) => (
        <button
          key={n.label}
          type="button"
          title={n.active ? n.label : `${n.label} (not part of this concept)`}
          aria-current={n.active ? 'page' : undefined}
          className={cx(
            'group grid h-10 w-10 place-items-center rounded-xl transition-colors duration-[var(--dur-fast)]',
            n.active ? 'bg-nav-2 text-white' : 'text-nav-ink/70 hover:bg-nav-2 hover:text-nav-ink',
          )}
        >
          <svg
            viewBox="0 0 20 20"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d={n.d} />
          </svg>
          <span className="sr-only">{n.label}</span>
        </button>
      ))}
      <div
        className="mt-auto grid h-8 w-8 place-items-center rounded-full bg-ai text-[11px] font-semibold text-white"
        title={VP.name}
      >
        MO
      </div>
    </nav>
  )
}

const MODES: { id: Mode; label: string; key: string }[] = [
  { id: 'story', label: 'Story', key: 'S' },
  { id: 'annotate', label: 'Notes', key: 'N' },
  { id: 'explore', label: 'Explore', key: 'E' },
]

export function ModeSwitch() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  return (
    <div
      role="tablist"
      aria-label="View mode"
      className="flex shrink-0 rounded-full border border-line bg-canvas p-0.5"
    >
      {MODES.map((m) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={mode === m.id}
          type="button"
          onClick={() => setMode(m.id)}
          title={`${m.label} (${m.key})`}
          className={cx(
            'rounded-full px-3 py-1 text-xs font-medium transition-all duration-[var(--dur-fast)]',
            mode === m.id
              ? 'bg-surface text-ink shadow-[var(--shadow-card)]'
              : 'text-ink-3 hover:text-ink-2',
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const day = useStore((s) => s.day)
  return (
    <div className="flex h-full min-h-0 flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-6 border-b border-line bg-surface px-6 py-3">
          <div className="shrink-0 leading-tight">
            <div className="text-[15px] font-semibold tracking-[-0.01em]">Good morning, Maya</div>
            <div className="text-xs text-ink-3">
              {weekdayOf(day)}, {formatDay(day)}
              <span className="ml-2 rounded-full bg-caution-wash px-1.5 py-px text-[10px] font-semibold text-caution">
                Fictional data
              </span>
            </div>
          </div>
          <Scrubber />
          <ModeSwitch />
        </header>
        <main className="@container min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
