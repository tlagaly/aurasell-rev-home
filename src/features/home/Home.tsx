import { AnimatePresence, motion } from 'motion/react'
import { phaseOf, type Phase } from '../../data/calendar'
import { useStore } from '../../state/store'
import { AccountModule } from './AccountModule'
import { ArcBand } from './ArcBand'
import { AskCard } from './AskCard'
import { BriefCard } from './BriefCard'
import { InspectModule } from './InspectModule'
import { MovesPanel } from './Moves'
import { NumberCard } from './NumberCard'
import { ResetModule } from './ResetModule'

const CONTEXT: Record<Phase, (() => React.JSX.Element) | null> = {
  reset: ResetModule,
  inspect: InspectModule,
  close: null,
  account: AccountModule,
}

/**
 * The leader home, built around one idea: tell Maya where to spend herself. The arc on top
 * is the quarter as a story (where it's been, where it lands, what her moves would add).
 * Below it, the moves, then the context the phase calls for. Detail is a click away.
 */
export function Home() {
  const day = useStore((s) => s.day)
  const phase = phaseOf(day)
  const Context = CONTEXT[phase]

  return (
    <div>
      <ArcBand />
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-6 p-6 @4xl:grid-cols-12 @4xl:px-8">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6 @4xl:col-span-7">
          {phase !== 'account' ? <MovesPanel /> : null}
          <AnimatePresence mode="wait" initial={false}>
            {Context ? (
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
              >
                <Context />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        <div className="grid min-w-0 grid-cols-1 content-start gap-6 @4xl:col-span-5">
          <BriefCard />
          <AskCard />
          <NumberCard />
        </div>
      </div>
    </div>
  )
}
