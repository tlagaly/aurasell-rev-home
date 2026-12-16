import { Fragment } from 'react'
import { dealById } from '../data/dataset'
import { useStore } from '../state/store'
import { CompanyPill } from './Marks'

/** Renders text with [[dealId]] references as chips that open the deal. */
export function RichText({ text }: { text: string }) {
  const openDeal = useStore((s) => s.openDeal)
  const parts = text.split(/(\[\[[a-z0-9-]+\]\])/g)
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[\[([a-z0-9-]+)\]\]$/)
        if (!m) return <Fragment key={i}>{p}</Fragment>
        const deal = dealById(m[1]!)
        if (!deal) return <Fragment key={i}>{p}</Fragment>
        return (
          <CompanyPill
            key={i}
            name={deal.account}
            onClick={() => openDeal(deal.id)}
            className="mx-0.5"
          />
        )
      })}
    </>
  )
}
