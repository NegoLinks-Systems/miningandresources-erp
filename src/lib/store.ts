import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AISettings, AuditEntry, DemoBundle, DemoScenario, OrgSettings, Record_, User,
} from './types'
import { generateDemoBundle } from './demoData'

// ---------------------------------------------------------------------------
// Application store. Persists to localStorage in this package; the Supabase
// data layer (src/lib/supabase.ts + supabase/schema.sql) mirrors this shape
// for production deployment.
// ---------------------------------------------------------------------------

const DEFAULT_ORG: OrgSettings = {
  name: 'Your Organization Name',
  shortName: 'YourOrg',
  tagline: 'Mining & Mineral Resources',
  address: '',
  phone: '',
  email: '',
  website: '',
  registration: '',
  currency: 'NGN',
  currencySymbol: '₦',
  language: 'English',
  timezone: 'Africa/Lagos',
  taxLabel: 'VAT',
  taxRate: 7.5,
  primaryColor: '#d98b1f',
  aiAssistantName: 'Nego AI',
  logoDataUrl: null,
}

// AI Platform Management — Groq Cloud is the NegoLinks suite default provider.
const DEFAULT_AI: AISettings = {
  activeProviderId: 'groq',
  providers: [
    { id: 'groq', name: 'Groq Cloud', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', apiKey: '', enabled: true },
    { id: 'grok', name: 'xAI (Grok)', baseUrl: 'https://api.x.ai/v1', model: 'grok-3', apiKey: '', enabled: false },
    { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o', apiKey: '', enabled: false },
    { id: 'gemini', name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.0-flash', apiKey: '', enabled: false },
    { id: 'claude', name: 'Anthropic Claude', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-6', apiKey: '', enabled: false },
    { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', apiKey: '', enabled: false },
    { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'auto', apiKey: '', enabled: false },
    { id: 'ollama', name: 'Ollama (self-hosted)', baseUrl: 'http://localhost:11434/v1', model: 'llama3.1', apiKey: '', enabled: false },
    { id: 'azure', name: 'Azure OpenAI', baseUrl: '', model: 'gpt-4o', apiKey: '', enabled: false },
    { id: 'bedrock', name: 'AWS Bedrock', baseUrl: '', model: 'anthropic.claude-sonnet', apiKey: '', enabled: false },
    { id: 'custom', name: 'Custom (OpenAI-compatible)', baseUrl: '', model: '', apiKey: '', enabled: false },
  ],
}

const DEMO_USERS: (User & { password: string })[] = [
  { id: 'u-super', name: 'Super Administrator', email: 'superadmin@negolinks.com', role: 'super_admin', password: 'demo1234' },
  { id: 'u-admin', name: 'Site Administrator', email: 'admin@negolinks.com', role: 'admin', password: 'demo1234' },
  { id: 'u-manager', name: 'Mine Manager', email: 'manager@negolinks.com', role: 'manager', password: 'demo1234' },
]

interface AppState {
  user: User | null
  org: OrgSettings
  ai: AISettings
  demo: DemoBundle | null
  audit: AuditEntry[]
  dark: boolean

  login: (email: string, password: string) => string | null
  logout: () => void
  setOrg: (patch: Partial<OrgSettings>) => void
  setAI: (ai: AISettings) => void
  toggleDark: () => void

  loadDemo: (scenario: DemoScenario) => void
  reloadDemo: () => void
  deleteDemo: () => void

  addRecord: (moduleId: string, record: Record_) => void
  updateRecord: (moduleId: string, record: Record_) => void
  deleteRecord: (moduleId: string, id: string) => void

  log: (action: string, detail: string) => void
}

let auditId = 0
const entry = (actor: string, action: string, detail: string): AuditEntry => ({
  id: `aud-${Date.now()}-${auditId++}`,
  at: new Date().toLocaleString(),
  actor, action, detail,
})

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      org: DEFAULT_ORG,
      ai: DEFAULT_AI,
      demo: null,
      audit: [],
      dark: false,

      login: (email, password) => {
        const found = DEMO_USERS.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
        )
        if (!found) return 'Email or password is incorrect. Try the demo accounts listed below.'
        const { password: _pw, ...user } = found
        set((s) => ({ user, audit: [entry(user.name, 'Sign in', `${user.email} signed in`), ...s.audit] }))
        return null
      },

      logout: () => {
        const u = get().user
        set((s) => ({
          user: null,
          audit: u ? [entry(u.name, 'Sign out', `${u.email} signed out`), ...s.audit] : s.audit,
        }))
      },

      setOrg: (patch) => {
        set((s) => ({
          org: { ...s.org, ...patch },
          audit: [entry(s.user?.name ?? 'System', 'Organization settings updated', Object.keys(patch).join(', ')), ...s.audit],
        }))
      },

      setAI: (ai) => {
        set((s) => ({
          ai,
          audit: [entry(s.user?.name ?? 'System', 'AI platform settings updated', `Active provider: ${ai.providers.find((p) => p.id === ai.activeProviderId)?.name ?? ai.activeProviderId}`), ...s.audit],
        }))
      },

      toggleDark: () => set((s) => ({ dark: !s.dark })),

      loadDemo: (scenario) => {
        const bundle = generateDemoBundle(scenario)
        set((s) => ({
          demo: bundle,
          audit: [entry(s.user?.name ?? 'System', 'Demo data loaded', `Scenario: ${scenario} — organization "${bundle.organization}"`), ...s.audit],
        }))
      },

      reloadDemo: () => {
        const current = get().demo
        if (!current) return
        const bundle = generateDemoBundle(current.scenario)
        set((s) => ({
          demo: bundle,
          audit: [entry(s.user?.name ?? 'System', 'Demo data regenerated', `Scenario: ${current.scenario} — new organization "${bundle.organization}"`), ...s.audit],
        }))
      },

      deleteDemo: () => {
        set((s) => ({
          demo: null,
          audit: [entry(s.user?.name ?? 'System', 'Demo data deleted', 'All demo records removed; production data untouched'), ...s.audit],
        }))
      },

      addRecord: (moduleId, record) => {
        set((s) => {
          if (!s.demo) return s
          const dataset = { ...s.demo.dataset, [moduleId]: [record, ...(s.demo.dataset[moduleId] ?? [])] }
          return {
            demo: { ...s.demo, dataset },
            audit: [entry(s.user?.name ?? 'System', 'Record created', `${moduleId}: ${record.id}`), ...s.audit],
          }
        })
      },

      updateRecord: (moduleId, record) => {
        set((s) => {
          if (!s.demo) return s
          const rows = (s.demo.dataset[moduleId] ?? []).map((r) => (r.id === record.id ? record : r))
          return {
            demo: { ...s.demo, dataset: { ...s.demo.dataset, [moduleId]: rows } },
            audit: [entry(s.user?.name ?? 'System', 'Record updated', `${moduleId}: ${record.id}`), ...s.audit],
          }
        })
      },

      deleteRecord: (moduleId, id) => {
        set((s) => {
          if (!s.demo) return s
          const rows = (s.demo.dataset[moduleId] ?? []).filter((r) => r.id !== id)
          return {
            demo: { ...s.demo, dataset: { ...s.demo.dataset, [moduleId]: rows } },
            audit: [entry(s.user?.name ?? 'System', 'Record deleted', `${moduleId}: ${id}`), ...s.audit],
          }
        })
      },

      log: (action, detail) => {
        set((s) => ({ audit: [entry(s.user?.name ?? 'System', action, detail), ...s.audit] }))
      },
    }),
    { name: 'negolinks-mining-erp' },
  ),
)

export const DEMO_ACCOUNTS = DEMO_USERS.map(({ password, ...u }) => ({ ...u, password }))
