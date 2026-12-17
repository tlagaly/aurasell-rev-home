import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LAST_DAY } from '../data/calendar'
import { useStore, type Mode } from './store'

const MODES: Mode[] = ['explore', 'annotate', 'story']

/** Keeps day, mode, story step, open deal and the focused view in the URL, so any moment can be linked. */
export function useUrlState() {
  const [params, setParams] = useSearchParams()
  const hydrated = useRef(false)

  useEffect(() => {
    if (hydrated.current) return
    hydrated.current = true
    const s = useStore.getState()
    const day = Number(params.get('day'))
    if (params.has('day') && Number.isFinite(day)) s.setDay(Math.max(0, Math.min(LAST_DAY, day)))
    const mode = params.get('mode') as Mode | null
    if (mode && MODES.includes(mode)) s.setMode(mode)
    const step = Number(params.get('step'))
    if (params.has('step') && Number.isFinite(step)) s.setStep(step)
    const deal = params.get('deal')
    if (deal) s.openDeal(deal)
    if (params.get('view') === 'focus' && s.mode !== 'story') s.setFocus(true)
  }, [params])

  useEffect(
    () =>
      useStore.subscribe((s) => {
        const next = new URLSearchParams()
        next.set('mode', s.mode)
        if (s.mode === 'story') next.set('step', String(s.step))
        else next.set('day', String(s.day))
        if (s.openDealId) next.set('deal', s.openDealId)
        if (s.focus) next.set('view', 'focus')
        setParams(next, { replace: true })
      }),
    [setParams],
  )
}
