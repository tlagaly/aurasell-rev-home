import { useEffect } from 'react'
import { Shell } from '../components/Shell'
import { Toast } from '../components/Toast'
import { LAST_DAY } from '../data/calendar'
import { useStore } from '../state/store'
import { useUrlState } from '../state/useUrlState'
import { DealDrawer } from './deal/DealDrawer'
import { Home } from './home/Home'

function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey)
        return
      const s = useStore.getState()
      if (e.key === 's') s.setMode('story')
      else if (e.key === 'n') s.setMode('annotate')
      else if (e.key === 'e') s.setMode('explore')
      else if (e.key === 'Escape') s.openDeal(null)
      else if (e.key === '[') s.setDay(Math.max(0, s.day - 1))
      else if (e.key === ']') s.setDay(Math.min(LAST_DAY, s.day + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export function Prototype() {
  useUrlState()
  useShortcuts()
  return (
    <div className="flex h-full">
      <Shell>
        <Home />
      </Shell>
      <DealDrawer />
      <Toast />
    </div>
  )
}
