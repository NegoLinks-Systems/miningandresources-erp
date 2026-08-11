import { Link } from 'react-router-dom'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Bot, Database, Gem, Layers, Percent, ShieldCheck, Timer, TrendingUp, Truck } from 'lucide-react'
import { useApp } from '@/lib/store'
import { compact, useMoney } from '@/lib/format'
import { Card, CardHeader, EmptyState, Stat, Button } from '@/components/ui'

// Industrial chart palette (Construction / Manufacturing / Mining / Oil & Gas)
const ACCENT = '#B45309'
const ACCENT_LIGHT = '#D97706'
const AMBER = '#F59E0B'
const SLATE = '#5A5A78'
const GREEN = '#22C55E'
const RED = '#EF4444'
const STRATA = ['#F59E0B', '#D97706', '#B45309', '#EF4444', '#DC2626']

function ChartTip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-bold text-txt">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === 'number' ? compact(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const theme = useApp((s) => s.theme)
  const grid = theme === 'dark' ? '#1C1C34' : '#E2E8F0'
  const axis = theme === 'dark' ? '#A0A0B8' : '#475569'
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
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-txt">Executive Dashboard</h1>
        <p className="text-sm text-txt-secondary">{demo.organization} · live operational picture across all sites</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Ore mined (12 mo)" value={`${compact(k.oreMinedTonnes)} t`} icon={<Layers size={14} />} />
        <Stat label="Gold produced" value={`${compact(k.goldOz)} oz`} icon={<Gem size={14} />} />
        <Stat label="Revenue (12 mo)" value={money(k.revenue)} icon={<TrendingUp size={14} />} />
        <Stat label="Fleet utilization" value={`${k.fleetUtilization}%`} icon={<Truck size={14} />} />
        <Stat label="Plant recovery" value={`${k.recoveryRate}%`} icon={<Percent size={14} />} />
        <Stat label="Days since LTI" value={`${k.safetyDaysLTI}`} hint="Lost-time injury free" icon={<ShieldCheck size={14} />} />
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
                    <stop offset="0%" stopColor={ACCENT_LIGHT} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={ACCENT_LIGHT} stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="waste" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={SLATE} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={SLATE} stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axis }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => compact(v)} tick={{ fontSize: 11, fill: axis }} tickLine={false} axisLine={false} width={48} />
                <Tooltip content={<ChartTip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="Waste (t)" stroke={SLATE} fill="url(#waste)" strokeWidth={2} />
                <Area type="monotone" dataKey="Ore mined (t)" stroke={ACCENT_LIGHT} fill="url(#ore)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Grade & Recovery" subtitle="Head grade vs plant recovery" />
          <div className="h-72 px-2 py-3">
            <ResponsiveContainer>
              <ComposedChart data={demo.gradeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="g" tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} width={30} />
                <YAxis yAxisId="r" orientation="right" domain={[70, 100]} tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} width={34} />
                <Tooltip content={<ChartTip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="g" dataKey="Head grade (g/t)" fill={AMBER} radius={[4, 4, 0, 0]} />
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
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => compact(v)} tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} width={44} />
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
                <CartesianGrid strokeDasharray="3 3" stroke={grid} horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => compact(v)} tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} width={92} />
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
                <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} interval={0} angle={-18} height={48} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: axis }} tickLine={false} axisLine={false} width={30} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="Utilization (%)" fill={ACCENT} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* AI insights */}
      <Card>
        <CardHeader
          title={`${org.aiAssistantName} — AI Executive Insights`}
          subtitle="AI-generated forecasts, maintenance alerts and financial analysis"
          right={<span className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold text-accent-light"><Bot size={13} /> AI</span>}
        />
        <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
          {demo.insights.map((ins) => (
            <div key={ins.id} className="rounded-xl border border-line bg-card/60 p-4">
              <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-txt">
                <TrendingUp size={14} className="text-accent-light" /> {ins.title}
              </p>
              <p className="text-sm leading-relaxed text-txt-secondary">{ins.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
