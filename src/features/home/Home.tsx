import { AnimatePresence, motion } from 'motion/react'
import { phaseOf, type Phase } from '../../data/calendar'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'
import { CalibrationCard, StoryDraftCard } from './AccountModule'
import { FocusView } from './FocusView'
import { ArcBand } from './ArcBand'
import { TodayBand } from './Ask'
import { InspectModule } from './InspectModule'
import { InMotion } from './MoveWorkspace'
import { NumberCard } from './NumberCard'
import { ResetModule } from './ResetModule'
import { Road } from './Road'

const CONTEXT: Record<Phase, (() => React.JSX.Element) | null> = {
  reset: ResetModule,
  inspect: InspectModule,
  // The bridge since the last call stays in close week, when changes matter most.
  close: InspectModule,
  account: StoryDraftCard,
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
  const focus = useStore((s) => s.focus)
  if (focus) return <FocusView />

  return (
    <div className="surface-night min-h-full bg-night">
      <ArcBand />
      <TodayBand />
      {onRoad ? <Road /> : null}
      {/*
        Two cards under the road: what the phase calls for (what changed since the last call,
        say) beside who's calling what.
      */}
      <div className="mx-auto max-w-[1320px] px-6 pt-2 pb-10 @4xl:px-8">
        <div
          className={cx('grid grid-cols-1 items-stretch gap-5', Context ? '@4xl:grid-cols-2' : '')}
        >
          {Context ? (
            <div className="card-night min-w-0 px-6 pb-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={phase}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
                >
                  <Context />
                </motion.div>
              </AnimatePresence>
            </div>
          ) : null}
          <div className="card-night grid min-w-0 content-start px-6 pb-4">
            <NumberCard />
            {/* After quarter end, how close each call was sits with the calls themselves. */}
            {phase === 'account' ? <CalibrationCard /> : null}
            <InMotion />
          </div>
        </div>
      </div>
    </div>
  )
}
