import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { briefFor } from '../../data/brief'
import { formatDay, weekdayOf } from '../../data/calendar'
import { AI_NAME } from '../../data/people'
import { RichText } from '../../components/RichText'
import { AiMark, Card } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'

const DOT = {
  up: 'bg-up',
  down: 'bg-down',
  caution: 'bg-caution',
  ai: 'bg-ai',
  none: 'bg-line-2',
}

/**
 * A short written brief, like a sharp chief of staff at 8am: what moved, what it means,
 * what to do. Every line cites its evidence (principle 5, proactive not reactive).
 */
export function BriefCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const brief = useMemo(() => briefFor(day, decisions), [day, decisions])
  const [openCite, setOpenCite] = useState<number | null>(null)
  const key = brief.headline + brief.lines.map((l) => l.text).join('|')

  return (
    <Card ai note="brief" className="overflow-hidden">
      <div className="bg-gradient-to-b from-ai-wash/70 to-surface px-6 pt-5 pb-6">
        <div className="flex items-center gap-2 text-xs text-ai-ink">
          <AiMark />
          <span className="font-medium">Morning brief</span>
          <span className="text-ink-3">
            · {AI_NAME} · {weekdayOf(day)} {formatDay(day)}, 7:52 AM
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          >
            <h1 className="mt-3 font-serif text-[26px] leading-[1.2] font-medium tracking-[-0.015em] text-ink">
              {brief.headline}
            </h1>
            <ul className="mt-4 space-y-3">
              {brief.lines.map((l, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.06 * i + 0.08, duration: 0.3 }}
                  className="group flex gap-3"
                >
                  <span
                    className={cx(
                      'mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full',
                      DOT[l.tone ?? 'none'],
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="font-serif text-[16.5px] leading-[1.55] text-ink">
                      <RichText text={l.text} />
                      <button
                        type="button"
                        onClick={() => setOpenCite(openCite === i ? null : i)}
                        aria-expanded={openCite === i}
                        className="ml-1.5 inline-flex translate-y-[-1px] items-center rounded px-1 font-sans text-[10.5px] font-medium text-ink-3 opacity-60 transition-opacity duration-[var(--dur-fast)] group-hover:opacity-100 hover:text-ai"
                      >
                        source
                      </button>
                    </p>
                    <AnimatePresence>
                      {openCite === i && (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden text-xs text-ink-2"
                        >
                          <span className="mt-1 block border-l-2 border-ai/40 pl-2">{l.cite}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </Card>
  )
}
