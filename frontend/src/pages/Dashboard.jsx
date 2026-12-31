import { money, nice, useLoad } from '../lib.js'
import { Card, ErrorBox } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'

function Bar({ label, value, max, text, color }) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between text-sm"><span>{label}</span><b>{text}</b></div>
      <div className="h-3 rounded-full bg-stone-100">
        <div className={`h-3 rounded-full transition-all duration-700 ${color}`} style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const status = useLoad('/api/analytics/applications-by-status')
  const totals = useLoad('/api/analytics/pending-vs-released')
  const funds = useLoad('/api/analytics/scheme-fund-utilization')

  const counts = status.data || []
  const total = counts.reduce((sum, s) => sum + s.count, 0)
  const pending = Number(totals.data?.totalPending || 0)
  const released = Number(totals.data?.totalReleased || 0)
  const tiles = [['Applications', total], ['Amount pending', money(pending)], ['Amount released', money(released)]]

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Dashboard" text="Applications and funds at a glance" />
      <ErrorBox text={status.error || totals.error || funds.error} />
      <div className="grid grid-cols-3 gap-4">
        {tiles.map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-stone-500">{label}</p>
            <p className="font-display text-3xl text-brand-900">{value}</p>
          </Card>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-3 gap-4">
        <Card title="Applications by status">
          {counts.map((s) => <Bar key={s.status} label={nice(s.status)} value={s.count} max={total} text={s.count} color="bg-brand-600" />)}
        </Card>
        <Card title="Pending vs released">
          <Bar label="Pending" value={pending} max={pending + released} text={money(pending)} color="bg-amber-500" />
          <Bar label="Released" value={released} max={pending + released} text={money(released)} color="bg-emerald-600" />
        </Card>
        <Card title="Disbursed out of sanctioned">
          {funds.data?.map((f) => (
            <Bar key={f.schemeId} label={f.schemeName} value={Number(f.totalDisbursed)} max={Number(f.totalSanctioned)}
              text={`${money(f.totalDisbursed)} / ${money(f.totalSanctioned)}`} color="bg-accent" />
          ))}
        </Card>
      </div>
    </div>
  )
}