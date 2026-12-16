import { Fragment } from 'react'
import { dealById } from '../data/dataset'
import { useStore } from '../state/store'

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
          <button
            key={i}
            type="button"
            onClick={() => openDeal(deal.id)}
            className="mx-0.5 inline rounded-md bg-canvas px-1.5 py-px font-sans text-[0.86em] font-medium text-ink underline decoration-line-2 decoration-1 underline-offset-[3px] transition-colors duration-[var(--dur-fast)] hover:bg-ai-wash hover:text-ai-ink hover:decoration-ai"
          >
            {deal.account}
          </button>
        )
      })}
    </>
  )
}
