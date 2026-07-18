import { Link } from 'react-router-dom'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Bot, Database, TrendingUp } from 'lucide-react'
import { useApp } from '@/lib/store'
import { compact, useMoney } from '@/lib/format'
import { Card, CardHeader, EmptyState, Stat, Button } from '@/components/ui'

const GOLD = '#d98b1f'
const GOLD_LIGHT = '#eac05c'
const SLATE = '#6c7a88'
const GREEN = '#0ea672'
const RED = '#dc4b4b'
const STRATA = ['#d98b1f', '#9f4c16', '#6b3217', '#47505c', '#8a97a3']

function ChartTip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-ink-700 dark:bg-ink-900">
      <p className="mb-1 font-bold text-ink-800 dark:text-ink-100">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === 'number' ? compact(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const demo = useApp((s) => s.demo)
  const user = useApp((s) => s.user)
  const org = useApp((s) => s.org)
  const money = useMoney()

  if (!demo) {
    return (
      <EmptyState
        title="Welcome to your Mining ERP"
        body={
          user?.role === 'super_admin'
            ? 'Your workspace is production-ready and empty. Load a demo scenario to populate every module, dashboard, chart and AI insight with realistic mining data.'
            : 'Your workspace is production-ready and empty. Ask a Super Admin to load demo data, or start creating records in any module.'
        }
        action={
          user?.role === 'super_admin' ? (
            <Link to="/app/demo-data">
              <Button><Database size={15} /> Open Demo Data Management</Button>
            </Link>
          ) : undefined
        }
      />
    )
  }

  const k = demo.kpis
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-ink-50">Executive Dashboard</h1>
        <p className="text-sm text-ink-500 dark:text-ink-400">{demo.organization} · live operational picture across all sites</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Ore mined (12 mo)" value={`${compact(k.oreMinedTonnes)} t`} accent />
        <Stat label="Gold produced" value={`${compact(k.goldOz)} oz`} />
        <Stat label="Revenue (12 mo)" value={money(k.revenue)} accent />
        <Stat label="Fleet utilization" value={`${k.fleetUtilization}%`} />
        <Stat label="Plant recovery" value={`${k.recoveryRate}%`} />
        <Stat label="Days since LTI" value={`${k.safetyDaysLTI}`} hint="Lost-time injury free" />
      </div>

      {/* Row 1: production + grade/recovery */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Ore & Waste Movement" subtitle="Monthly tonnes mined — trailing 12 months" />
          <div className="h-72 px-2 py-3">
            <ResponsiveContainer>
              <AreaChart data={demo.productionSeries}>
                <defs>
                  <linearGradient id="ore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GOLD} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={GOLD} stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="waste" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={SLATE} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={SLATE} stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#8a97a833" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => compact(v)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                <Tooltip content={<ChartTip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="Waste (t)" stroke={SLATE} fill="url(#waste)" strokeWidth={2} />
                <Area type="monotone" dataKey="Ore mined (t)" stroke={GOLD} fill="url(#ore)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Grade & Recovery" subtitle="Head grade vs plant recovery" />
          <div className="h-72 px-2 py-3">
            <ResponsiveContainer>
              <ComposedChart data={demo.gradeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8a97a833" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="g" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
                <YAxis yAxisId="r" orientation="right" domain={[70, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={34} />
                <Tooltip content={<ChartTip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="g" dataKey="Head grade (g/t)" fill={GOLD_LIGHT} radius={[4, 4, 0, 0]} />
                <Line yAxisId="r" type="monotone" dataKey="Recovery (%)" stroke={GREEN} strokeWidth={2.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: finance + stockpiles + fleet */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="Revenue vs Operating Cost" subtitle={`Monthly, ${org.currency}`} />
          <div className="h-64 px-2 py-3">
            <ResponsiveContainer>
              <AreaChart data={demo.costRevenueSeries}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GREEN} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={GREEN} stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#8a97a833" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => compact(v)} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={44} />
                <Tooltip content={<ChartTip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="Revenue" stroke={GREEN} fill="url(#rev)" strokeWidth={2.5} />
                <Line type="monotone" dataKey="Operating cost" stroke={RED} strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Stockpile Balances" subtitle="Current tonnes by stockpile" />
          <div className="h-64 px-2 py-3">
            <ResponsiveContainer>
              <BarChart data={demo.stockpileSeries} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8a97a833" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => compact(v)} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={92} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="Tonnes" radius={[0, 4, 4, 0]}>
                  {demo.stockpileSeries.map((_, i) => (
                    <Cell key={i} fill={STRATA[i % STRATA.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Fleet Utilization" subtitle="By equipment category" />
          <div className="h-64 px-2 py-3">
            <ResponsiveContainer>
              <BarChart data={demo.fleetSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8a97a833" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} interval={0} angle={-18} height={48} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="Utilization (%)" fill={GOLD} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* AI insights */}
      <Card>
        <CardHeader
          title={`${org.aiAssistantName} — Executive Insights`}
          subtitle="AI-generated forecasts, maintenance alerts and financial analysis"
          right={<span className="flex items-center gap-1 rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-bold text-brand-700 dark:text-brand-300"><Bot size={13} /> AI</span>}
        />
        <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
          {demo.insights.map((ins) => (
            <div key={ins.id} className="rounded-xl border border-ink-100 bg-ink-50/60 p-4 dark:border-ink-800 dark:bg-ink-950/50">
              <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-ink-900 dark:text-ink-50">
                <TrendingUp size={14} className="text-brand-500" /> {ins.title}
              </p>
              <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{ins.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
