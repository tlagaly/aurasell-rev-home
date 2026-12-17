import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Pill } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'
import { NOTES, NOTE_BY_ID } from './notes'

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
      const next: Marker[] = []
      NOTES.forEach((note, i) => {
        document.querySelectorAll<HTMLElement>(`[data-note="${note.id}"]`).forEach((el) => {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.bottom < 60 || r.top > window.innerHeight) return
          next.push({ id: note.id, n: i + 1, x: r.left + 10, y: Math.max(r.top + 10, 64) })
        })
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
      {/* With no mode switch in the header, notes carry their own way out. */}
      <button
        type="button"
        onClick={() => useStore.getState().setMode('explore')}
        className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-ai px-4 py-2 text-[13px] font-semibold text-white shadow-[var(--shadow-pop)]"
      >
        Hide design notes
      </button>
      {markers.map((mk) => (
        <button
          key={mk.id + mk.x + mk.y}
          type="button"
          aria-label={`Design note ${mk.n}: ${NOTE_BY_ID.get(mk.id)!.title}`}
          onClick={() => setActive(active === mk.id ? null : mk.id)}
          className={cx(
            'pointer-events-auto absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[11px] font-semibold shadow-[var(--shadow-pop)] transition-transform duration-[var(--dur-fast)] hover:scale-110',
            active === mk.id ? 'bg-ink text-white' : 'bg-ai text-white',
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
