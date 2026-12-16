import { AnimatePresence, motion } from 'motion/react'
import { PHASES, phaseOf, type Phase } from '../../data/calendar'
import { useStore } from '../../state/store'
import { AccountModule } from './AccountModule'
import { BriefCard } from './BriefCard'
import { CloseModule } from './CloseModule'
import { HealthCard } from './HealthCard'
import { InspectModule } from './InspectModule'
import { NumberCard } from './NumberCard'
import { ResetModule } from './ResetModule'

const MODULES: Record<Phase, () => React.JSX.Element> = {
  reset: ResetModule,
  inspect: InspectModule,
  close: CloseModule,
  account: AccountModule,
}

/**
 * The leader home. The brief and the number are anchors that never move. The rest
 * reshapes with the phase of the quarter (the drum beat).
 */
export function Home() {
  const day = useStore((s) => s.day)
  const phase = phaseOf(day)
  const Module = MODULES[phase]
  const meta = PHASES.find((p) => p.id === phase)!

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-5 p-6 @4xl:grid-cols-12">
      <div className="grid min-w-0 grid-cols-1 content-start gap-5 @4xl:col-span-7">
        <BriefCard />
        <div data-note="phase" className="flex items-baseline gap-3 px-1 pt-1">
          <h2 className="text-[11px] font-semibold tracking-wide text-ai uppercase">
            {meta.label}
          </h2>
          <p className="text-[13px] text-ink-2">{meta.asks}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
          >
            <Module />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="grid min-w-0 grid-cols-1 content-start gap-5 @4xl:col-span-5">
        <NumberCard />
        <HealthCard />
      </div>
    </div>
  )
}
