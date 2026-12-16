/**
 * Small identity marks for a fictional org. Companies get a generated geometric logo and
 * people get an initials avatar, both colored from one muted palette by a hash of the name,
 * so the same account or person always looks the same everywhere on the page.
 */
import type { ReactNode } from 'react'
import { person } from '../data/people'

const HUES = [
  '#3b6bd0',
  '#b8503f',
  '#1f7f6b',
  '#94640f',
  '#7354c4',
  '#2a7799',
  '#a8437a',
  '#56742a',
]

function hash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

const GLYPHS: ((c: string) => ReactNode)[] = [
  (c) => <circle cx="8" cy="8" r="3.6" fill={c} />,
  (c) => <path d="M8 3.8 12.4 11.6H3.6Z" fill={c} />,
  (c) => (
    <>
      <rect x="4" y="4.5" width="8" height="2.6" rx="1.3" fill={c} />
      <rect x="4" y="8.9" width="5.2" height="2.6" rx="1.3" fill={c} />
    </>
  ),
  (c) => <path d="M8 3.6 12.4 8 8 12.4 3.6 8Z" fill={c} />,
  (c) => <circle cx="8" cy="8" r="3.4" fill="none" stroke={c} strokeWidth="2" />,
  (c) => <path d="M4 12V8a4 4 0 0 1 4-4h4v4a4 4 0 0 1-4 4Z" fill={c} />,
  (c) => (
    <>
      <circle cx="5" cy="8" r="1.6" fill={c} />
      <circle cx="8" cy="8" r="1.6" fill={c} />
      <circle cx="11" cy="8" r="1.6" fill={c} />
    </>
  ),
  (c) => (
    <path
      d="M4 5.5 8 9.5l4-4M4 9 8 13l4-4"
      fill="none"
      stroke={c}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
]

/** A generated logo for a fictional company. */
export function CompanyMark({ name, size = 14 }: { name: string; size?: number }) {
  const h = hash(name)
  const bg = HUES[h % HUES.length]!
  const glyph = GLYPHS[(h >>> 3) % GLYPHS.length]!
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden
      className="inline-block shrink-0 align-[-0.15em]"
    >
      <rect width="16" height="16" rx="4" fill={bg} />
      {glyph('#fff')}
    </svg>
  )
}

/** A company as a compact pill: logo and name. Pass onClick to make it open the deal. */
export function CompanyPill({
  name,
  onClick,
  className = '',
}: {
  name: string
  onClick?: () => void
  className?: string
}) {
  const body = (
    <>
      <CompanyMark name={name} size={14} />
      <span className="truncate">{name}</span>
    </>
  )
  const base = `inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-canvas py-px pr-2 pl-1 align-[0.05em] font-sans text-[0.86em] leading-[1.6] font-medium text-ink ${className}`
  if (!onClick) return <span className={base}>{body}</span>
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${base} transition-colors duration-[var(--dur-fast)] hover:border-ai/50 hover:bg-ai-wash hover:text-ai-ink`}
    >
      {body}
    </button>
  )
}

/** An initials avatar for a person on the team (by id, or a free-form name). */
export function Avatar({
  id,
  name,
  size = 20,
  className = '',
}: {
  id?: string
  name?: string
  size?: number
  className?: string
}) {
  const full = name ?? (id ? person(id).name : '?')
  const parts = full.split(' ')
  const initials = (
    parts[0]![0]! + (parts.length > 1 ? parts[parts.length - 1]![0]! : '')
  ).toUpperCase()
  const bg = HUES[hash(full) % HUES.length]!
  return (
    <span
      aria-hidden
      title={full}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-1 ring-black/10 ${className}`}
      style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.42) }}
    >
      {initials}
    </span>
  )
}
