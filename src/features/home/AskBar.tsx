import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, type FormEvent } from 'react'
import { matchQuestion, suggestionsFor, type Suggestion } from '../../data/ask'
import { RichText } from '../../components/RichText'
import { AiMark } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'

type Asked = { q: string; s: Suggestion | null; typed: boolean }

/**
 * Ask the data, without an empty chat. It floats at the bottom of the screen so it's there
 * while Maya scans, and the questions are written from her own numbers and change with the
 * phase, so she can see what's worth asking before she types anything.
 */
export function AskBar() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const showToast = useStore((s) => s.showToast)
  const options = useMemo(() => suggestionsFor(day, decisions), [day, decisions])
  const [asked, setAsked] = useState<Asked | null>(null)
  const [text, setText] = useState('')
  const [lastDay, setLastDay] = useState(day)
  if (lastDay !== day) {
    // A new day means new questions; drop yesterday's answer.
    setLastDay(day)
    setAsked(null)
  }
  const answer = asked?.s?.answer()

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setAsked({ q: text.trim(), s: matchQuestion(text, options), typed: true })
    setText('')
  }

  return (
    <div className="pointer-events-none sticky bottom-0 z-20 px-6 pt-6 pb-5">
      <div
        data-note="ask"
        role="region"
        aria-label="Ask about the quarter"
        onKeyDown={(e) => e.key === 'Escape' && setAsked(null)}
        className="pointer-events-auto mx-auto max-w-[860px] rounded-2xl border border-white/10 bg-[#16172c]/90 p-3 shadow-[0_16px_48px_rgb(0_0_0/0.55)] backdrop-blur-md"
      >
        <AnimatePresence initial={false}>
          {asked ? (
            <motion.div
              key={asked.q}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="max-h-[46vh] overflow-y-auto px-2 pt-1 pb-3" aria-live="polite">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-semibold text-ink">{asked.q}</p>
                  <button
                    type="button"
                    onClick={() => setAsked(null)}
                    aria-label="Close answer"
                    className="-mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-white/10 hover:text-ink"
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                      <path
                        d="M4 4l8 8M12 4l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
                {asked.typed && asked.s ? (
                  <p className="mt-1 text-xs text-ink-3">
                    Closest question I can answer: {asked.s.q}
                  </p>
                ) : null}
                {answer ? (
                  <>
                    <p className="mt-2 font-serif text-[15.5px] leading-[1.55] text-ink">
                      <RichText text={answer.text} />
                    </p>
                    <p className="mt-2 text-xs text-ink-3">
                      Confidence:{' '}
                      <span
                        className={cx(
                          'font-semibold',
                          answer.confidence === 'High'
                            ? 'text-up'
                            : answer.confidence === 'Medium'
                              ? 'text-caution'
                              : 'text-down',
                        )}
                      >
                        {answer.confidence}
                      </span>
                    </p>
                    {answer.gaps.length ? (
                      <div className="mt-3 rounded-lg border border-caution/30 bg-caution-wash/40 p-3">
                        <p className="text-[11px] font-semibold tracking-wide text-caution uppercase">
                          What I can’t see
                        </p>
                        <ul className="mt-1.5 space-y-2">
                          {answer.gaps.map((g) => (
                            <li
                              key={g.text}
                              className="flex items-start justify-between gap-3 text-[13px] text-ink-2"
                            >
                              <span>
                                <RichText text={g.text} />
                              </span>
                              {g.who ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    showToast(`Asked ${g.who}. Their answer will update this.`)
                                  }
                                  className="shrink-0 rounded-full border border-line-2 bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-canvas"
                                >
                                  Ask {g.who}
                                </button>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <p className="mt-3 text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
                      Sources
                    </p>
                    <ul className="mt-1 space-y-0.5 border-l-2 border-ai/40 pl-2 text-xs text-ink-2">
                      {answer.sources.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-2 text-[13px] text-ink-2">
                    In the product this goes to Aurasell AI, answered from the same sources. In this
                    prototype, try one of the suggested questions.
                  </p>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <ul
          className="flex gap-2 overflow-x-auto pb-2 [mask-image:linear-gradient(90deg,#000_92%,transparent)] [scrollbar-width:none]"
          aria-label="Suggested questions"
        >
          {options.map((o) => (
            <li key={o.id} className="shrink-0">
              <button
                type="button"
                aria-pressed={asked?.s?.id === o.id && !asked.typed}
                onClick={() => setAsked({ q: o.q, s: o, typed: false })}
                className={cx(
                  'rounded-full border px-3 py-1.5 text-[12.5px] whitespace-nowrap transition-colors duration-[var(--dur-fast)]',
                  asked?.s?.id === o.id && !asked.typed
                    ? 'border-glow bg-glow/15 text-white'
                    : 'border-transparent bg-white/[0.07] text-white hover:bg-white/[0.12]',
                )}
              >
                {o.q}
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={submit} className="flex items-center gap-2">
          <span className="pl-2 text-glow" aria-hidden>
            <AiMark />
          </span>
          <input
            aria-label="Ask a question"
            placeholder="Ask about the quarter"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[14px] text-white outline-none placeholder:text-night-ink"
          />
          <button
            type="submit"
            className="rounded-xl bg-glow px-4 py-2 text-[13px] font-semibold text-night"
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  )
}
