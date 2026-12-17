/**
 * Event tracking for the hosted prototype. Page views come from <Analytics /> in main.tsx; this
 * adds the interactions that say whether the story landed: presenter mode, story steps, the
 * timeline, moves, Ask and the chart filters. Events go to Vercel Web Analytics on whichever
 * domain serves the page (on tylerlagaly.com, the site's own dashboard). No typed text, no
 * personal data: only ids and small numbers.
 */
import { track as send } from '@vercel/analytics'
import { phaseOf } from '../data/calendar'
import { useStore } from '../state/store'

type Props = Record<string, string | number | boolean>

export function track(name: string, props?: Props) {
  try {
    send(name, props)
  } catch {
    // Analytics must never break the prototype.
  }
}

let started = false

/** Watches the store and turns meaningful changes into events. Call once at startup. */
export function startTracking() {
  if (started) return
  started = true
  let dayTimer: ReturnType<typeof setTimeout> | undefined
  useStore.subscribe((s, p) => {
    // Changes the story makes on its own are tagged, so they don't read as exploration.
    const via = s.mode === 'story' ? 'story' : 'user'
    if (s.mode !== p.mode) track('presenter_mode', { mode: s.mode })
    if (s.focus !== p.focus) track('focus_view', { on: s.focus })
    if (s.mode === 'story' && (s.step !== p.step || p.mode !== 'story'))
      track('story_step', { step: s.step + 1 })
    if (s.day !== p.day) {
      clearTimeout(dayTimer)
      // The scrubber fires on every drag tick; record where it settles.
      dayTimer = setTimeout(() => track('timeline_day', { day: s.day, phase: phaseOf(s.day) }), 800)
    }
    if (s.openMoveId && s.openMoveId !== p.openMoveId)
      track('move_opened', { deal: s.openMoveId, via })
    if (s.decisions.length > p.decisions.length) {
      const d = s.decisions[s.decisions.length - 1]!
      if (via === 'user') track('move_sent', { deal: d.dealId, lever: d.lever })
    }
    const askedNow = Object.keys(s.asked).find((k) => !(k in p.asked))
    if (askedNow) track('move_ask_rep_first', { deal: askedNow })
    if (s.openAsk && s.openAsk !== p.openAsk)
      track('ask', { question: s.openAsk.id ?? 'unmatched', typed: s.openAsk.typed })
    if (s.openDealId && s.openDealId !== p.openDealId)
      track('deal_opened', { deal: s.openDealId, via })
    if (s.activeNote && s.activeNote !== p.activeNote) track('note_opened', { note: s.activeNote })
  })
}
