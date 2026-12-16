/** Turns deal events into plain sentences for the deal's path. */
import { formatDay } from './calendar'
import { AI_NAME, firstName } from './people'
import type { Category, Day, DealEvent } from './types'
import { money } from '../lib/format'

export const CATEGORY_LABEL: Record<Category, string> = {
  commit: 'Commit',
  best: 'Best case',
  pipeline: 'Pipeline',
  omit: 'Omitted',
  won: 'Won',
  lost: 'Lost',
}

export interface PathItem {
  day: Day
  kind: 'call' | 'buyer' | 'slip' | 'pull-in' | 'amount' | 'stage' | 'created'
  text: string
  tone?: 'up' | 'down' | 'neutral' | 'ai'
}

export function describe(events: DealEvent[], upTo: Day): PathItem[] {
  const out: PathItem[] = []
  let amount = 0
  let close = 0
  for (const e of events) {
    if (e.day > upTo) break
    switch (e.type) {
      case 'created':
        amount = e.amount
        close = e.closeDay
        out.push({
          day: e.day,
          kind: 'created',
          text: `Opened at ${money(e.amount)}, closing ${formatDay(e.closeDay)}`,
        })
        break
      case 'amount':
        out.push({
          day: e.day,
          kind: 'amount',
          text: `${firstName(e.by)} changed the amount ${money(amount)} → ${money(e.amount)}`,
          tone: e.amount > amount ? 'up' : 'down',
        })
        amount = e.amount
        break
      case 'close': {
        const later = e.closeDay > close
        out.push({
          day: e.day,
          kind: later ? 'slip' : 'pull-in',
          text: `${firstName(e.by)} moved the close date ${formatDay(close)} → ${formatDay(e.closeDay)}`,
          tone: later ? 'down' : 'up',
        })
        close = e.closeDay
        break
      }
      case 'stage':
        out.push({
          day: e.day,
          kind: 'stage',
          text: `Stage: ${e.stage}`,
          tone: e.stage === 'Closed Won' ? 'up' : e.stage === 'Closed Lost' ? 'down' : 'neutral',
        })
        break
      case 'call': {
        const who = e.by === 'ai' ? AI_NAME : firstName(e.by)
        out.push({
          day: e.day,
          kind: 'call',
          text: `${who} called it ${CATEGORY_LABEL[e.category]}${e.reason ? `: “${e.reason}”` : ''}`,
          tone: e.by === 'ai' ? 'ai' : 'neutral',
        })
        break
      }
      case 'buyer':
        out.push({
          day: e.day,
          kind: 'buyer',
          text: e.text,
          tone: e.tone === 'positive' ? 'up' : e.tone === 'negative' ? 'down' : 'neutral',
        })
        break
    }
  }
  return out.reverse()
}
