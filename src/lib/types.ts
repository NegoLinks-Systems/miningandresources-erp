// NegoLinks Mining & Mineral Resources ERP — core types

export type Role = 'super_admin' | 'admin' | 'manager' | 'operator' | 'viewer'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface OrgSettings {
  name: string
  shortName: string
  tagline: string
  address: string
  phone: string
  email: string
  website: string
  registration: string
  currency: string
  currencySymbol: string
  language: string
  timezone: string
  taxLabel: string
  taxRate: number
  primaryColor: string
  aiAssistantName: string
  logoDataUrl: string | null
}

export interface AIProvider {
  id: string
  name: string
  baseUrl: string
  model: string
  apiKey: string
  enabled: boolean
}

export interface AISettings {
  activeProviderId: string
  providers: AIProvider[]
}

export type DemoScenario =
  | 'small'
  | 'medium'
  | 'large'
  | 'multi_branch'
  | 'heavy_transactions'

export interface AuditEntry {
  id: string
  at: string
  actor: string
  action: string
  detail: string
}

export interface Record_ {
  id: string
  [key: string]: unknown
}

export type FieldType = 'text' | 'number' | 'currency' | 'date' | 'select' | 'badge'

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  options?: string[]
  inTable?: boolean
}

export interface ModuleDef {
  id: string
  name: string
  group: string
  icon: string
  description: string
  fields: FieldDef[]
  statKeys?: { key: string; label: string; agg: 'count' | 'sum' | 'avg'; currency?: boolean }[]
}

export interface DataSet {
  [moduleId: string]: Record_[]
}

export interface Kpis {
  oreMinedTonnes: number
  goldOz: number
  revenue: number
  fleetUtilization: number
  safetyDaysLTI: number
  recoveryRate: number
}

export interface SeriesPoint {
  label: string
  [key: string]: string | number
}

export interface AIInsight {
  id: string
  title: string
  body: string
  kind: 'forecast' | 'maintenance' | 'finance' | 'safety' | 'operations'
}

export interface DemoBundle {
  scenario: DemoScenario
  organization: string
  dataset: DataSet
  kpis: Kpis
  productionSeries: SeriesPoint[]
  gradeSeries: SeriesPoint[]
  stockpileSeries: SeriesPoint[]
  fleetSeries: SeriesPoint[]
  costRevenueSeries: SeriesPoint[]
  insights: AIInsight[]
  notifications: { id: string; text: string; at: string }[]
}
