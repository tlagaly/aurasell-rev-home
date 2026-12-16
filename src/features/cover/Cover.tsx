import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { PHASES } from '../../data/calendar'

const ease = [0.2, 0, 0, 1] as const

export function Cover() {
  return (
    <div className="min-h-full bg-nav text-white">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col px-8 py-10">
        <header className="flex items-center justify-between text-sm text-nav-ink">
          <span className="flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
              <path
                d="M9 21V11m4.67 10V8m4.66 13v-7M23 21V12"
                stroke="#8B73FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            Rev home concept
          </span>
          <span>Tyler Lagaly · Principal Product Designer exercise</span>
        </header>

        <main className="flex flex-1 flex-col justify-center py-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="text-xs font-semibold tracking-[0.14em] text-ai-2 uppercase"
          >
            Rethink the Rev home for a revenue leader
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease }}
            className="mt-5 max-w-3xl font-serif text-[52px] leading-[1.06] font-medium tracking-[-0.02em]"
          >
            A home that tells the story of the quarter, not a snapshot someone can prop up.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-nav-ink"
          >
            Revenue leaders don’t lack data. They lack a number they trust and a clear next move.
            This concept shows how the number got where it is, scores every forecast call against
            what actually happened, and remembers what the VP did about it.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/prototype?mode=story&step=0"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-nav shadow-[var(--shadow-pop)] transition-transform duration-[var(--dur-fast)] hover:-translate-y-px"
            >
              Walk through the story
            </Link>
            <Link
              to="/prototype?mode=explore&day=35"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors duration-[var(--dur-fast)] hover:bg-white/10"
            >
              Explore the prototype
            </Link>
            <span className="ml-2 text-sm text-nav-ink">
              About 6 minutes. Best on a laptop or larger.
            </span>
          </motion.div>

          <motion.ol
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 md:grid-cols-4"
          >
            {PHASES.map((p, i) => (
              <li key={p.id} className="bg-nav-2 p-5">
                <div className="text-[11px] font-semibold tracking-wide text-ai-2 uppercase">
                  {i + 1}. {p.label}
                </div>
                <div className="mt-1 text-xs text-nav-ink">{p.weeks}</div>
                <p className="mt-3 text-sm leading-snug text-white/90">{p.asks}</p>
              </li>
            ))}
          </motion.ol>
        </main>

        <footer className="border-t border-white/10 pt-6 text-xs leading-relaxed text-nav-ink">
          A concept by Tyler Lagaly, built on public Aurasell material. This is not an Aurasell
          product. Every company, person and number in it is fictional.
        </footer>
      </div>
    </div>
  )
}
