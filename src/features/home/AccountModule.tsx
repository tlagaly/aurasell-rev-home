import { TRACK_RECORDS } from '../../data/calibration'
import { useMemo } from 'react'
import { QUARTER_DAYS, QUOTA, formatDay } from '../../data/calendar'
import { DEALS, dealById } from '../../data/dataset'
import { commitOf, totals, vpCallAt } from '../../data/forecast'
import { snapshot } from '../../data/replay'
import { AiMark, Card, CardHeader } from '../../components/ui'
import { cx, money, pct } from '../../lib/format'
import { useStore } from '../../state/store'

const WEEK6 = 31 // the Thursday forecast call of week 5, the last call before the Monday brief

function useQuarter() {
  const decisions = useStore((s) => s.decisions)
  return useMemo(() => {
    const end = totals(QUARTER_DAYS, decisions)
    const wk = totals(WEEK6, decisions)
    const calls = [
      { who: 'Maya', value: vpCallAt(WEEK6 + 1, decisions) ?? 0 },
      { who: 'AI', value: commitOf(wk, 'ai') },
      { who: 'Managers', value: commitOf(wk, 'manager') },
      { who: 'Reps', value: commitOf(wk, 'rep') },
    ].map((c) => ({ ...c, error: (c.value - end.won) / end.won }))
    // Deals that were in commit at the Feb 4 call and slipped or lost by quarter end.
    let slipped = 0
    let slippedValue = 0
    for (const d of DEALS) {
      const a = snapshot(d, WEEK6, decisions)
      const b = snapshot(d, QUARTER_DAYS, decisions)
      if (!a || !b || a.closeDay > QUARTER_DAYS || a.calls.manager?.category !== 'commit') continue
      if (b.stage !== 'Closed Won' || b.closeDay > QUARTER_DAYS) {
        slipped += 1
        slippedValue += a.amount
      }
    }
    const decided = decisions.map((x) => ({
      x,
      deal: dealById(x.dealId)!,
      won: snapshot(dealById(x.dealId)!, QUARTER_DAYS, decisions)?.stage === 'Closed Won',
    }))
    return { end, calls, slipped, slippedValue, decided }
  }, [decisions])
}

export function StoryDraftCard() {
  const { end, calls, slipped, slippedValue, decided } = useQuarter()
  const showToast = useStore((s) => s.showToast)
  const ai = calls.find((c) => c.who === 'AI')!
  const reps = calls.find((c) => c.who === 'Reps')!
  const repRec = TRACK_RECORDS.find((r) => r.caller === 'rep')!
  const repsUsual = repRec.errors.reduce((a, b) => a + b, 0) / repRec.errors.length
  const wonFromDecisions = decided.filter((d) => d.won)
  return (
    <Card ai note="story-draft" className="overflow-hidden">
      <div className="px-6 pt-5 pb-6">
        <div className="flex items-center gap-2 text-xs text-ai-ink">
          <AiMark />
          <span className="font-medium">Draft for Victor (CRO)</span>
          <span className="text-ink-3">· edit anything before it goes</span>
        </div>
        <div
          contentEditable
          suppressContentEditableWarning
          className="mt-3 space-y-3 font-serif text-[16px] leading-[1.6] text-ink outline-none"
        >
          <p>
            Victor, Q1 closed at {money(end.won, { precise: true })}, {pct(end.won / QUOTA)} of the{' '}
            {money(QUOTA)} plan.
          </p>
          <p>
            <strong>How close we were.</strong> At the Feb 4 forecast call the AI called{' '}
            {money(ai.value, { precise: true })} and the reps’ roll-up was{' '}
            {money(reps.value, { precise: true })}. The AI landed within {pct(Math.abs(ai.error))}.
            The reps ran {pct(reps.error)} high, {reps.error < repsUsual ? 'better than' : 'about'}{' '}
            their usual {pct(repsUsual)}, so we’ll keep weighting their calls by track record.
          </p>
          <p>
            <strong>What moved it.</strong>{' '}
            {wonFromDecisions.length > 0
              ? `${wonFromDecisions.length} deals worth ${money(
                  wonFromDecisions.reduce(
                    (s, d) =>
                      s +
                      (snapshot(
                        d.deal,
                        QUARTER_DAYS,
                        decided.map((z) => z.x),
                      )?.amount ?? 0),
                    0,
                  ),
                )} closed after a decision in the last three weeks: ${wonFromDecisions.map((d) => d.deal.account).join(', ')}. Each one had a clear, logged reason.`
              : 'Three deals that needed a decision from me slipped to Q2. Each had a clear lever in the last three weeks, and I’ll own that.'}
          </p>
          <p>
            <strong>What we learned.</strong> {slipped} deals worth {money(slippedValue)} were in
            commit on Feb 4 and didn’t close. The two biggest patterns were the same as last
            quarter: single-threaded deals, and deals that went quiet after a good call. Kestrel was
            pulled early by Priya, which is the behavior we want more of.
          </p>
          <p>
            <strong>Q2.</strong> We start with thin early pipeline. I’ll come back with a coverage
            plan by {formatDay(QUARTER_DAYS + 12)}.
          </p>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => showToast('Saved as a draft. Nothing was sent.')}
            className="rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition-transform duration-[var(--dur-fast)] hover:-translate-y-px"
          >
            Save draft
          </button>
        </div>
      </div>
    </Card>
  )
}

export function CalibrationCard() {
  const { calls, end } = useQuarter()
  return (
    <Card note="calibration">
      <CardHeader
        title="How close were the Feb 4 calls?"
        meta={`Against ${money(end.won, { precise: true })} closed`}
      />
      <ul className="px-5 pb-4">
        {calls.map((c) => {
          const w = Math.min(100, Math.abs(c.error) * 400)
          return (
            <li
              key={c.who}
              className="grid grid-cols-[84px_1fr_120px] items-center gap-3 border-t border-line py-2.5 text-[13px] first:border-t-0"
            >
              <span className="font-medium">{c.who}</span>
              <span className="relative h-2 rounded-full bg-canvas">
                <span className="absolute inset-y-0 left-1/2 w-px bg-line-2" />
                <span
                  className={cx(
                    'absolute inset-y-0 rounded-full',
                    Math.abs(c.error) <= 0.05
                      ? 'bg-up'
                      : Math.abs(c.error) <= 0.1
                        ? 'bg-caution'
                        : 'bg-down',
                  )}
                  style={
                    c.error >= 0
                      ? { left: '50%', width: `${w / 2}%` }
                      : { right: '50%', width: `${w / 2}%` }
                  }
                />
              </span>
              <span className="num text-right text-ink-2">
                {money(c.value, { precise: true })}{' '}
                <span className="text-xs">
                  ({c.error >= 0 ? '+' : '−'}
                  {pct(Math.abs(c.error))})
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      <p className="px-5 pb-4 text-xs text-ink-3">
        Shared with each person and their manager first. Not an org-wide ranking.
      </p>
    </Card>
  )
}

export function AccountModule() {
  return (
    <div className="grid gap-5">
      <StoryDraftCard />
      <CalibrationCard />
    </div>
  )
}
