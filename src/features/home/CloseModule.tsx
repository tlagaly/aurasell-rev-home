import { Card, CardHeader } from '../../components/ui'

export function CloseModule() {
  return (
    <Card>
      <CardHeader title="Decision queue" />
      <p className="px-5 pb-5 text-[13px] text-ink-2">
        The Close phase arrives with the daily action flow.
      </p>
    </Card>
  )
}
