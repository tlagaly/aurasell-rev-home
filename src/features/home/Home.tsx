import { AnimatePresence, motion } from 'motion/react'
import { phaseOf, type Phase } from '../../data/calendar'
import { useStore } from '../../state/store'
import { AccountModule } from './AccountModule'
import { ArcBand } from './ArcBand'
import { AskCard } from './AskCard'
import { BriefCard } from './BriefCard'
import { InspectModule } from './InspectModule'
import { InMotion } from './MoveWorkspace'
import { NumberCard } from './NumberCard'
import { ResetModule } from './ResetModule'
import { Road } from './Road'

const CONTEXT: Record<Phase, (() => React.JSX.Element) | null> = {
  reset: ResetModule,
  inspect: InspectModule,
  close: null,
  account: AccountModule,
}

/**
 * The leader home, built the way a VP thinks about the quarter: a road to Mar 31. The arc on
 * top says where it lands. The road below shows each manager's lane, where their deals close,
 * which ones look stale, and the few that need Maya. She shapes those moves on the road itself.
 * After quarter end the road is gone and the home tells the story of what happened.
 */
export function Home() {
  const day = useStore((s) => s.day)
  const phase = phaseOf(day)
  const Context = CONTEXT[phase]
  const onRoad = phase !== 'account'

  return (
    <div className="surface-night min-h-full bg-night">
      <ArcBand />
      {onRoad ? <Road /> : null}
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-6 p-6 @4xl:grid-cols-12 @4xl:px-8">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6 @4xl:col-span-7">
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
          {Context ? null : <BriefCard />}
          <InMotion />
        </div>
        <div className="grid min-w-0 grid-cols-1 content-start gap-6 @4xl:col-span-5">
          {Context ? <BriefCard /> : null}
          {onRoad ? null : <AskCard />}
          <NumberCard />
        </div>
      </div>
    </div>
  )
}
