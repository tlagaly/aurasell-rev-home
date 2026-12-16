import { useMemo, useState, type FormEvent } from 'react'
import { matchQuestion, suggestionsFor } from '../../data/ask'
import { formatDay, weekdayOf } from '../../data/calendar'
import { AI_NAME } from '../../data/people'
import { RichText } from '../../components/RichText'
import { AiMark } from '../../components/ui'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'
import { BriefCard } from './BriefCard'

/**
 * What needs Maya today, in one block: the morning brief on the left (what moved, what it
 * means) and the questions worth asking on the right, both written from her own numbers.
 * They used to be two sections, but they answer the same question, so they share one header.
 * Answers open beside the road, like a move. Anything typed goes to Ask Aurasell, the app's
 * own chat, so the home doesn't grow a second one.
 */
export function TodayBand() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openAsk = useStore((s) => s.openAsk)
  const askAbout = useStore((s) => s.askAbout)
  const options = useMemo(() => suggestionsFor(day, decisions), [day, decisions])
  const [text, setText] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    const match = matchQuestion(text, options)
    askAbout({ q: text.trim(), id: match?.id ?? null, typed: true })
    setText('')
  }

  return (
    <section
      aria-labelledby="today-title"
      className="@container mx-auto max-w-[1320px] px-6 pt-2 pb-8 @4xl:px-8"
    >
      <div className="card-night px-6 pt-5 pb-6 @4xl:px-7">
        <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-night-ink">
          <h2
            id="today-title"
            className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-glow uppercase"
          >
            <AiMark /> Today
          </h2>
          <span>
            · Morning brief from {AI_NAME} · {weekdayOf(day)} {formatDay(day)}, 7:52 AM
          </span>
        </div>
        <div className="mt-4 grid gap-x-14 gap-y-8 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <BriefCard />
          <div data-note="ask" className="min-w-0">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
              Worth asking
            </h3>
            <ul className="mt-3 grid gap-2" aria-label="Suggested questions">
              {options.map((o) => {
                const on = openAsk?.id === o.id && !openAsk.typed
                const conf = o.answer().confidence
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => askAbout(on ? null : { q: o.q, id: o.id, typed: false })}
                      className={cx(
                        'group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left transition-colors duration-[var(--dur-fast)]',
                        on
                          ? 'bg-[#2a2350]'
                          : 'bg-gradient-to-r from-ai-2/20 to-ai-2/[0.05] hover:from-ai-2/30',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block font-serif text-[16px] leading-snug text-white">
                          {o.q}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-night-ink">
                          {conf} confidence
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] font-semibold text-glow">
                        {on ? 'Showing' : 'Ask →'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <form
              onSubmit={submit}
              className="mt-2 flex items-center gap-2 rounded-xl border border-night-line px-3 focus-within:border-glow/60"
            >
              <span className="text-glow" aria-hidden>
                <AiMark />
              </span>
              <input
                aria-label="Ask a question"
                placeholder="Or ask Aurasell anything"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] text-white outline-none placeholder:text-night-ink"
              />
              <button
                type="submit"
                className="text-[13px] font-semibold text-glow hover:text-white"
              >
                Ask
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The answer, in the side panel. Confidence, what it can't see and its sources come with it. */
export function AnswerSheet() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const asked = useStore((s) => s.openAsk)
  const askAbout = useStore((s) => s.askAbout)
  const showToast = useStore((s) => s.showToast)
  const options = useMemo(() => suggestionsFor(day, decisions), [day, decisions])
  if (!asked) return null
  const s = asked.id ? (options.find((o) => o.id === asked.id) ?? null) : null
  const answer = s?.answer()
  return (
    <div className="px-5 pt-5 pb-8 text-ink" aria-live="polite">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
            <AiMark /> Aurasell AI
          </p>
          <h2 id="ask-answer-title" className="mt-2 font-serif text-[20px] leading-snug text-white">
            {asked.q}
          </h2>
          {asked.typed && s ? (
            <p className="mt-1 text-xs text-ink-3">Closest question I can answer: {s.q}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => askAbout(null)}
          autoFocus
          className="shrink-0 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-ink-2 hover:bg-white/15"
        >
          Close
        </button>
      </div>
      <div className="mt-4">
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
            prototype, try one of the questions worth asking.
          </p>
        )}
      </div>
      {asked.typed ? (
        <p className="mt-6 border-t border-night-line pt-4 text-xs text-ink-3">
          In the product, a typed question opens in Ask Aurasell, the app’s own chat, with this
          context attached.
        </p>
      ) : null}
    </div>
  )
}
