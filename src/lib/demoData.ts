import type {
  AIInsight, DataSet, DemoBundle, DemoScenario, FieldDef, Kpis, Record_, SeriesPoint,
} from './types'
import { MODULES } from '@/modules/registry'

// ---------------------------------------------------------------------------
// NegoLinks Demo Data Engine
// Generates rich, realistic, interconnected demo data per scenario.
// Every regeneration produces a fresh dataset (different names, figures, charts).
// ---------------------------------------------------------------------------

export const SCENARIOS: { id: DemoScenario; name: string; blurb: string }[] = [
  { id: 'small', name: 'Small Organization', blurb: 'Single pit, lean team, modest volumes' },
  { id: 'medium', name: 'Medium Organization', blurb: 'Two pits, full processing plant' },
  { id: 'large', name: 'Large Enterprise', blurb: 'Multiple pits, high volumes, big fleet' },
  { id: 'multi_branch', name: 'Multi-Branch Enterprise', blurb: 'Several mine sites under one group' },
  { id: 'heavy_transactions', name: 'Enterprise with Heavy Daily Transactions', blurb: 'Dense transaction volumes across all modules' },
]

const SCALE: Record<DemoScenario, number> = {
  small: 1, medium: 2, large: 4, multi_branch: 3, heavy_transactions: 6,
}

const ORG_NAMES = [
  'Nego Gold Mining Ltd.', 'Nego Minerals Group', 'Nego Quarry & Aggregates Ltd.',
  'Nego Lithium Resources Ltd.', 'Nego Tin & Metals Ltd.', 'Nego Granite Works Ltd.',
]
const FIRST = ['Amina', 'Chinedu', 'Ibrahim', 'Ngozi', 'Tunde', 'Fatima', 'Emeka', 'Zainab', 'Musa', 'Ada', 'Yusuf', 'Blessing', 'Sani', 'Chioma', 'Danladi', 'Grace']
const LAST = ['Okafor', 'Bello', 'Adeyemi', 'Danjuma', 'Eze', 'Mohammed', 'Okonkwo', 'Suleiman', 'Obi', 'Yakubu', 'Adamu', 'Nwosu', 'Garba', 'Umeh', 'Lawal', 'Ojo']
const SUPPLIERS = ['Sahara Explosives Ltd.', 'Jos Plateau Fuels', 'TransAfrica Spares', 'Kaduna Reagents Co.', 'SafeGuard PPE Nigeria', 'Benue Drilling Services', 'Atlas Tyres West Africa', 'Savannah Logistics']
const PITS = ['Pit A — Zaria Lode', 'Pit B — Riverbend', 'Pit C — Hilltop', 'Underground — Level 2', 'Quarry East', 'Dredge Site 1']
const PROJECTS = ['Anka North Extension', 'Riverbend Deeps', 'Plateau Ridge', 'Kuru Greenfield', 'Maru South', 'Bauchi Corridor']

// Deterministic-ish random helpers (fresh seed each generation)
let seed = Date.now() % 2147483647
function rnd(): number { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646 }
export function reseed() { seed = (Date.now() + Math.floor(Math.random() * 1e6)) % 2147483647 }
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)]
const int = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min
const dec = (min: number, max: number, dp = 2) => Number((rnd() * (max - min) + min).toFixed(dp))
const person = () => `${pick(FIRST)} ${pick(LAST)}`
let idCounter = 0
const uid = () => `demo-${Date.now().toString(36)}-${(idCounter++).toString(36)}`

function recentDate(daysBack = 60): string {
  const d = new Date(Date.now() - int(0, daysBack) * 86400000)
  return d.toISOString().slice(0, 10)
}
function futureDate(daysAhead = 90): string {
  const d = new Date(Date.now() + int(3, daysAhead) * 86400000)
  return d.toISOString().slice(0, 10)
}

function valueFor(moduleId: string, f: FieldDef, i: number): unknown {
  // Field-aware realistic values
  const k = f.key
  if (f.type === 'select' || f.type === 'badge') return pick(f.options ?? ['—'])
  if (f.type === 'date') return k.toLowerCase().includes('next') || k.toLowerCase().includes('expiry') || k.toLowerCase().includes('planned') ? futureDate() : recentDate()
  if (f.type === 'currency') return int(180_000, 48_000_000)
  if (f.type === 'number') {
    if (k === 'availability' || k === 'recovery') return dec(72, 97, 1)
    if (k.includes('Grade') || k.startsWith('assay') || k === 'avgGrade' || k === 'cutOffGrade' || k === 'headGrade') return dec(0.4, 12.5, 2)
    if (k === 'stripRatio') return dec(1.5, 6.8, 1)
    if (k === 'reserveTonnes' || k === 'estResourceTonnes') return int(120_000, 4_800_000)
    if (k === 'quantityTonnes') return int(200, 12_000)
    if (k === 'coreSamples') return int(30, 800)
    if (k === 'balanceTonnes') return int(4_000, 220_000)
    if (k === 'feedTonnes') return int(800, 6_500)
    if (k === 'tonnes') return int(600, 4_200)
    if (k === 'metresDrilled') return int(400, 12_000)
    if (k === 'engineHours') return int(1_200, 28_000)
    if (k === 'explosiveKg') return int(800, 9_500)
    if (k === 'volumeBcm') return int(4_000, 60_000)
    if (k === 'outputOz') return int(40, 950)
    if (k === 'reading') return dec(1, 90, 1)
    if (k === 'limit') return dec(40, 120, 0)
    if (k === 'onHand') return int(0, 900)
    if (k === 'reorderLevel') return int(20, 150)
    if (k === 'unitCost') return int(1_500, 850_000)
    return int(2, 120)
  }
  // text fields
  if (k === 'project') return pick(PROJECTS)
  if (k === 'geologist' || k === 'analyst' || k === 'operator' || k === 'supervisor' || k === 'name') return person()
  if (k === 'supplier') return pick(SUPPLIERS)
  if (k === 'pit' || k === 'block' || k === 'source' || k === 'area') return pick(PITS)
  if (k === 'location') return pick(['ROM Pad', 'North Yard', 'Plant Apron', 'South Dump'])
  if (k === 'stockpile') return `SP-${int(1, 9)} ${pick(['North', 'South', 'ROM', 'Product'])}`
  if (k === 'truck' || k === 'unit') return `${pick(['CAT-777', 'CAT-745', 'KOM-HD465', 'VOLVO-A45', 'SANY-SRT95'])}-${int(1, 24).toString().padStart(2, '0')}`
  if (k === 'item') return pick(['Filter Kit 777', 'Diesel AGO (L)', 'Sodium Cyanide 25kg', 'Hard Hat Class E', 'Conveyor Belt 12m', 'Tyre 27.00R49', 'Hydraulic Hose Set', 'Grinding Media 80mm'])
  if (k === 'batch') return `PL-${int(1000, 9999)}`
  if (k === 'sampleId') return `AS-${int(10000, 99999)}`
  if (k === 'blastId') return `BL-${int(100, 999)}`
  if (k === 'contract') return `EXP-${new Date().getFullYear()}-${int(100, 999)}`
  if (k === 'buyer') return pick(['Shandong Metals Co.', 'Gulf Minerals DMCC', 'Mumbai Ore Traders', 'Antwerp Gem House', 'Lagos Aggregates Ltd.', 'Kuala Lumpur Tin Corp.'])
  if (k === 'exportPermit') return `MMSD/EXP/${int(10000, 99999)}`
  if (k === 'deposit') return `${pick(['Zaria', 'Riverbend', 'Hilltop', 'Kuru', 'Maru', 'Anka'])} ${pick(['Main Lode', 'East Zone', 'Deeps', 'North Vein'])}`
  if (k === 'poNumber') return `PO-${new Date().getFullYear()}-${int(1000, 9999)}`
  if (k === 'ref') return `${moduleId === 'hse' ? 'HSE' : 'FIN'}-${int(1000, 9999)}`
  if (k === 'station') return `ENV-${pick(['W', 'D', 'N'])}${int(1, 8)}`
  if (k === 'description') return pick([
    'Reported during shift change; corrective action assigned.',
    'Routine inspection finding; follow-up scheduled.',
    'Operator reported condition to supervisor immediately.',
  ])
  return `Item ${i + 1}`
}

function genModuleRows(moduleId: string, count: number): Record_[] {
  const mod = MODULES.find((m) => m.id === moduleId)!
  const rows: Record_[] = []
  for (let i = 0; i < count; i++) {
    const r: Record_ = { id: uid() }
    for (const f of mod.fields) r[f.key] = valueFor(moduleId, f, i)
    rows.push(r)
  }
  return rows
}

function months(n = 12): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    out.push(d.toLocaleString('en', { month: 'short' }))
  }
  return out
}

function genInsights(org: string, scale: number): AIInsight[] {
  const t = (n: number) => Math.round(n * scale).toLocaleString()
  return [
    {
      id: uid(), kind: 'forecast', title: 'Production forecast — next quarter',
      body: `Based on current drill-and-blast cadence and plant availability, ${org} is projected to process ${t(int(38_000, 52_000))} t of ore next quarter at an average head grade of ${dec(2.1, 4.6)} g/t, yielding an estimated ${t(int(2_800, 4_400))} oz. Throughput trend is ${pick(['up 6%', 'up 3%', 'flat', 'up 9%'])} on the trailing quarter.`,
    },
    {
      id: uid(), kind: 'maintenance', title: 'Predictive maintenance alert',
      body: `Vibration and engine-hour patterns indicate ${pick(['CAT-777-04', 'KOM-HD465-11', 'VOLVO-A45-07'])} has an elevated failure risk within ${int(9, 21)} days. Recommend advancing the ${pick(['2,000-hour', '4,000-hour'])} service and inspecting the ${pick(['final drive', 'transmission', 'front suspension'])} to avoid an estimated ${t(int(6, 18))} hours of unplanned downtime.`,
    },
    {
      id: uid(), kind: 'finance', title: 'Cost-per-tonne analysis',
      body: `All-in sustaining cost is trending at ${dec(28, 46)} USD/t against a budget of ${dec(30, 42)} USD/t. Fuel is the largest variance driver at ${dec(4, 12)}% over plan; consolidating haul routes from ${pick(PITS)} could recover an estimated ${dec(1.2, 3.8)}% of unit cost.`,
    },
    {
      id: uid(), kind: 'safety', title: 'Safety trend insight',
      body: `Near-miss reporting is ${pick(['up 14%', 'up 22%', 'up 8%'])} month-on-month — a leading-indicator improvement. Two recurring themes: light-vehicle interactions near the ROM pad and housekeeping in the reagents store. Recommend a targeted toolbox-talk series and a traffic-management review.`,
    },
    {
      id: uid(), kind: 'operations', title: 'Grade reconciliation',
      body: `Mill head grade reconciles within ${dec(1, 4.5)}% of grade-control estimates for the month — inside tolerance. Stockpile SP-${int(1, 4)} shows grade dilution of ${dec(3, 8)}%; recommend re-flagging low-grade dig blocks in the dispatch system.`,
    },
  ]
}

export function generateDemoBundle(scenario: DemoScenario): DemoBundle {
  reseed()
  const scale = SCALE[scenario]
  const organization = pick(ORG_NAMES)

  const baseCounts: Record<string, number> = {
    exploration: 4, geology: 5, mine_planning: 5, blast_explosives: 6, fleet: 8, haulage: 10,
    processing: 8, stockpile: 5, laboratory: 10, hse: 7, environmental: 8,
    procurement: 8, warehouse: 9, sales_export: 6, finance: 12, hr: 10,
  }
  const dataset: DataSet = {}
  for (const m of MODULES) {
    dataset[m.id] = genModuleRows(m.id, Math.min(60, Math.round((baseCounts[m.id] ?? 6) * scale)))
  }

  const labels = months(12)
  const productionSeries: SeriesPoint[] = labels.map((label) => ({
    label,
    'Ore mined (t)': int(9_000, 22_000) * scale,
    'Waste (t)': int(14_000, 40_000) * scale,
  }))
  const gradeSeries: SeriesPoint[] = labels.map((label) => ({
    label,
    'Head grade (g/t)': dec(1.8, 4.8, 2),
    'Recovery (%)': dec(84, 95, 1),
  }))
  const stockpileSeries: SeriesPoint[] = ['SP-1 ROM', 'SP-2 High Grade', 'SP-3 Low Grade', 'SP-4 Crushed', 'Product'].map((label) => ({
    label, 'Tonnes': int(6_000, 90_000) * Math.max(1, Math.round(scale / 2)),
  }))
  const fleetSeries: SeriesPoint[] = ['Haul Trucks', 'Excavators', 'Dozers', 'Drill Rigs', 'Loaders'].map((label) => ({
    label, 'Utilization (%)': dec(58, 94, 1),
  }))
  const costRevenueSeries: SeriesPoint[] = labels.map((label) => ({
    label,
    'Revenue': int(180, 520) * scale * 1_000_000,
    'Operating cost': int(110, 340) * scale * 1_000_000,
  }))

  const kpis: Kpis = {
    oreMinedTonnes: productionSeries.reduce((a, p) => a + (p['Ore mined (t)'] as number), 0),
    goldOz: int(9_000, 30_000) * scale,
    revenue: costRevenueSeries.reduce((a, p) => a + (p['Revenue'] as number), 0),
    fleetUtilization: dec(74, 92, 1),
    safetyDaysLTI: int(48, 420),
    recoveryRate: dec(85, 94, 1),
  }

  const notifications = [
    { id: uid(), text: `Blast BL-${int(100, 999)} cleared — post-blast inspection complete`, at: 'Today 09:42' },
    { id: uid(), text: `Assay batch AS-${int(10000, 99999)} reported: ${dec(2, 9)} g/t Au`, at: 'Today 08:15' },
    { id: uid(), text: `PO-${new Date().getFullYear()}-${int(1000, 9999)} approved for ${pick(SUPPLIERS)}`, at: 'Yesterday 16:03' },
    { id: uid(), text: `${pick(['CAT-777-02', 'KOM-HD465-05'])} scheduled for 2,000-hour service`, at: 'Yesterday 11:20' },
    { id: uid(), text: `Environmental reading ENV-W${int(1, 8)} within permit limits`, at: 'Yesterday 07:55' },
  ]

  return {
    scenario, organization, dataset, kpis,
    productionSeries, gradeSeries, stockpileSeries, fleetSeries, costRevenueSeries,
    insights: genInsights(organization, scale), notifications,
  }
}
