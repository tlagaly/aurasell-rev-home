import type { ReactNode } from 'react'
import { cx } from '../lib/format'

export function Card({
  children,
  className,
  note,
  ai,
  ...rest
}: {
  children: ReactNode
  className?: string
  note?: string
  ai?: boolean
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      data-note={note}
      data-ai={ai || undefined}
      className={cx(
        // No box: a section of the one surface, marked by a hairline above it. The negative
        // margin lines its padded content up with everything else on the grid.
        '-mx-5 border-t border-line',
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  )
}

export function CardHeader({
  title,
  meta,
  icon,
}: {
  title: ReactNode
  meta?: ReactNode
  icon?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-5 pt-4 pb-2">
      <h2 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-ink-3 uppercase">
        {icon}
        {title}
      </h2>
      {meta ? <div className="text-xs text-ink-3">{meta}</div> : null}
    </header>
  )
}

export function Pill({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: 'neutral' | 'up' | 'down' | 'caution' | 'ai'
  className?: string
}) {
  const tones = {
    neutral: 'bg-canvas text-ink-2 border-line',
    up: 'bg-up-wash text-up border-transparent',
    down: 'bg-down-wash text-down border-transparent',
    caution: 'bg-caution-wash text-caution border-transparent',
    ai: 'bg-ai-wash text-ai-ink border-transparent',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function AiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx('h-3.5 w-3.5', className)} aria-hidden>
      <defs>
        <linearGradient id="aimark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a4ce0" />
          <stop offset="0.55" stopColor="#c04fd8" />
          <stop offset="1" stopColor="#f08a4b" />
        </linearGradient>
      </defs>
      <path d="M8 1.5l1.6 3.9 3.9 1.6-3.9 1.6L8 12.5 6.4 8.6 2.5 7l3.9-1.6z" fill="url(#aimark)" />
      <circle cx="13" cy="12.5" r="1.3" fill="url(#aimark)" />
    </svg>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-line-2 bg-surface px-1 font-sans text-[10px] font-medium text-ink-3">
      {children}
    </kbd>
  )
}
