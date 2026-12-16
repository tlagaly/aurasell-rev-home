import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { briefFor } from '../../data/brief'
import { formatDay, weekdayOf } from '../../data/calendar'
import { AI_NAME } from '../../data/people'
import { RichText } from '../../components/RichText'
import { AiMark } from '../../components/ui'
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
 * what to do. Every line cites its evidence (principle 5, proactive not reactive). It sits at
 * the top, beside the arc and under the number, because it's the page's opening voice.
 */
export function BriefCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const brief = useMemo(() => briefFor(day, decisions), [day, decisions])
  const [openCite, setOpenCite] = useState<number | null>(null)
  const key = brief.headline + brief.lines.map((l) => l.text).join('|')
  // Three lines up top keep the brief scannable beside the arc; the rest is one tap away.
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const expanded = expandedKey === key
  const SHOWN = 3
  const lines = expanded ? brief.lines : brief.lines.slice(0, SHOWN)
  const hidden = brief.lines.length - SHOWN

  return (
    <div data-note="brief" data-ai className="border-t border-night-line pt-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-night-ink">
          <AiMark />
          <span className="text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
            Morning brief
          </span>
          <span>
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
            <h2 className="mt-2 text-[14px] leading-snug font-semibold text-white">
              {brief.headline}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {lines.map((l, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.06 * i + 0.08, duration: 0.3 }}
                  className="group flex gap-3"
                >
                  <span
                    className={cx(
                      'mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full',
                      DOT[l.tone ?? 'none'],
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="font-serif text-[15px] leading-[1.5] text-ink">
                      <RichText text={l.text} />
                      <button
                        type="button"
                        onClick={() => setOpenCite(openCite === i ? null : i)}
                        aria-expanded={openCite === i}
                        className="ml-1.5 inline-flex translate-y-[-1px] items-center rounded px-1 font-sans text-[10.5px] font-medium text-ink-3 transition-colors duration-[var(--dur-fast)] group-hover:text-ink-2 hover:text-ai"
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
            {hidden > 0 && (
              <button
                type="button"
                onClick={() => setExpandedKey(expanded ? null : key)}
                aria-expanded={expanded}
                className="mt-3 ml-[18px] text-xs font-medium text-glow transition-colors duration-[var(--dur-fast)] hover:text-white"
              >
                {expanded ? 'Show less' : `${hidden} more ${hidden === 1 ? 'line' : 'lines'}`}
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
