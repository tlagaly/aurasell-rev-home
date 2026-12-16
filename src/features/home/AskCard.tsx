import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, type FormEvent } from 'react'
import { matchQuestion, suggestionsFor, type Suggestion } from '../../data/ask'
import { RichText } from '../../components/RichText'
import { AiMark, Card } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'

type Asked = { q: string; s: Suggestion | null; typed: boolean }

/**
 * Ask the data, without an empty chat. The questions are written from Maya's own numbers
 * and change with the phase, so she can see what's worth asking before she types anything.
 */
export function AskCard({ dark = false }: { dark?: boolean }) {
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
    <Wrap dark={dark}>
      <div
        className={cx('flex items-center gap-2 text-xs', dark ? 'text-night-ink' : 'text-ai-ink')}
      >
        <AiMark />
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">
          Ask about the quarter
        </span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Suggested questions">
        {options.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              aria-pressed={asked?.s?.id === o.id && !asked.typed}
              onClick={() => setAsked({ q: o.q, s: o, typed: false })}
              className={cx(
                'rounded-xl border px-3 py-2 text-left text-[13px] leading-snug transition-colors duration-[var(--dur-fast)]',
                asked?.s?.id === o.id && !asked.typed
                  ? 'border-ai bg-ai-wash text-ai-ink'
                  : dark
                    ? 'border-transparent bg-white/[0.06] text-white hover:bg-white/10'
                    : 'border-line-2 bg-surface text-ink hover:border-ai/50 hover:bg-ai-wash/40',
              )}
            >
              {o.q}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence mode="wait" initial={false}>
        {asked ? (
          <motion.div
            key={asked.q}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-4 rounded-xl bg-canvas p-4"
            aria-live="polite"
          >
            <p className="text-[13px] font-semibold text-ink">{asked.q}</p>
            {asked.typed && asked.s ? (
              <p className="mt-1 text-xs text-ink-3">Closest question I can answer: {asked.s.q}</p>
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
                prototype, try one of the questions above.
              </p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input
          aria-label="Ask a question"
          placeholder="Or ask your own"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={cx(
            'min-w-0 flex-1 rounded-lg border px-3 py-2 text-[13px] outline-none',
            dark
              ? 'border-night-line bg-night text-white placeholder:text-night-ink focus:border-glow'
              : 'border-line-2 bg-surface focus:border-ai',
          )}
        />
        <button
          type="submit"
          className={cx(
            'rounded-lg px-3.5 py-2 text-[13px] font-semibold',
            dark ? 'bg-glow text-night' : 'bg-ink text-white',
          )}
        >
          Ask
        </button>
      </form>
    </Wrap>
  )
}

/** On the road the Ask row sits on the dark surface; elsewhere it's a card. */
function Wrap({ dark, children }: { dark: boolean; children: React.ReactNode }) {
  if (!dark) {
    return (
      <Card note="ask" className="px-5 pt-4 pb-5">
        {children}
      </Card>
    )
  }
  return (
    <div data-note="ask" className="border-t border-night-line pt-4">
      {children}
    </div>
  )
}
