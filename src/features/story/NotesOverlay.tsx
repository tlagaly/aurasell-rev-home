import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Pill } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'
import { NOTE_BY_ID } from './notes'

interface Marker {
  id: string
  n: number
  x: number
  y: number
}

/** Numbered markers on every element that has a design note. */
export function NotesOverlay() {
  const mode = useStore((s) => s.mode)
  const active = useStore((s) => s.activeNote)
  const setActive = useStore((s) => s.setActiveNote)
  const [markers, setMarkers] = useState<Marker[]>([])

  useEffect(() => {
    if (mode !== 'annotate') return
    let raf = 0
    let last = ''
    const tick = () => {
      // Number the notes in reading order (the order they appear in the page), counting every
      // note on the page, not just the ones in view, so a number never changes on scroll.
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-note]')).filter(
        (el) => NOTE_BY_ID.has(el.dataset.note!) && el.getBoundingClientRect().width > 0,
      )
      const order = new Map<string, number>()
      els.forEach((el) => {
        const id = el.dataset.note!
        if (!order.has(id)) order.set(id, order.size + 1)
      })
      const next: Marker[] = []
      els.forEach((el) => {
        const id = el.dataset.note!
        const r = el.getBoundingClientRect()
        // The global header (the quarter timeline) keeps its marker; anything scrolled under
        // the header drops its marker.
        const inHeader = r.top >= 0 && r.bottom <= 64
        if ((!inHeader && r.bottom < 80) || r.top > window.innerHeight) return
        // Sit in the gutter just left of the element, so the marker never covers its text.
        let x = Math.max(r.left - 15, 76)
        let y = inHeader ? r.top + r.height / 2 : Math.max(r.top + 12, 76)
        // Nudge down past any marker already in that spot.
        while (next.some((m) => Math.abs(m.x - x) < 26 && Math.abs(m.y - y) < 26)) y += 28
        if (x === 76 && r.left < 92) x = r.left + 4
        next.push({ id, n: order.get(id)!, x, y })
      })
      const key = next.map((m) => `${m.id}${Math.round(m.x)}${Math.round(m.y)}`).join()
      if (key !== last) {
        last = key
        setMarkers(next)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [mode])

  if (mode !== 'annotate') return null
  const note = active ? NOTE_BY_ID.get(active) : undefined
  const m = markers.find((x) => x.id === active)

  return (
    <div className="pointer-events-none fixed inset-0 z-[35]">
      {markers.map((mk) => (
        <button
          key={mk.id + mk.x + mk.y}
          type="button"
          aria-label={`Design note ${mk.n}: ${NOTE_BY_ID.get(mk.id)!.title}`}
          onClick={() => setActive(active === mk.id ? null : mk.id)}
          className={cx(
            'pointer-events-auto absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[11px] font-semibold shadow-[var(--shadow-pop)] transition-transform duration-[var(--dur-fast)] hover:scale-110',
            active === mk.id
              ? 'bg-[#1a1a1a] font-mono text-[#ffe680]'
              : 'border border-dashed border-[#1a1a1a]/40 bg-[#ffe680] font-mono text-[#1a1a1a]',
          )}
          style={{ left: mk.x, top: mk.y }}
        >
          {mk.n}
        </button>
      ))}
      <AnimatePresence>
        {note && m && (
          <motion.div
            key={note.id}
            role="dialog"
            aria-label={note.title}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto absolute w-[320px] rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-pop)]"
            style={{
              left: Math.min(m.x + 18, window.innerWidth - 340),
              top: Math.min(m.y + 4, window.innerHeight - 260),
            }}
          >
            <div className="flex items-center gap-2">
              <Pill tone="ai">{note.principle}</Pill>
              <Pill tone={note.evidence === 'Observed' ? 'neutral' : 'caution'}>
                {note.evidence}
              </Pill>
            </div>
            <h3 className="mt-2.5 text-[14px] font-semibold">{note.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{note.body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
