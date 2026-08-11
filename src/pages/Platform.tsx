import { useState } from 'react'
import { Bot, CheckCircle2, FileSpreadsheet, FileText, Mail, MessageSquare, Phone, ScrollText, Send } from 'lucide-react'
import { useApp } from '@/lib/store'
import type { AIProvider } from '@/lib/types'
import { Badge, Button, Card, CardHeader, Input, Select } from '@/components/ui'

// ---------------------------------------------------------------------------
// Organization Settings
// ---------------------------------------------------------------------------
export function OrganizationSettings() {
  const { org, setOrg } = useApp()
  const [form, setForm] = useState(org)
  const [saved, setSaved] = useState(false)
  const f = (k: keyof typeof form) => ({
    value: String(form[k] ?? ''),
    onChange: (v: string) => setForm((s) => ({ ...s, [k]: v })),
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Organization Settings</h1>
        <p className="text-sm text-txt-secondary">Branding and defaults used across screens, documents and reports. Nothing is hardcoded.</p>
      </div>

      <Card>
        <CardHeader title="Identity" />
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Input label="Organization name" {...f('name')} />
          <Input label="Short name" {...f('shortName')} />
          <Input label="Tagline" {...f('tagline')} />
          <Input label="Registration (RC / CAC)" {...f('registration')} />
          <Input label="Website" {...f('website')} />
          <Input label="AI assistant name" {...f('aiAssistantName')} />
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium text-txt-secondary">Organization logo</span>
            <div className="flex items-center gap-3">
              {form.logoDataUrl && <img src={form.logoDataUrl} alt="" className="h-12 w-12 rounded-lg border border-line object-contain" />}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => setForm((s2) => ({ ...s2, logoDataUrl: String(reader.result) }))
                  reader.readAsDataURL(file)
                }}
                className="block w-full text-xs text-txt-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
              />
            </div>
            <span className="mt-1 block text-xs text-txt-muted">Shown across the app after sign-in and on generated documents. The NegoLinks mark remains in the footer.</span>
          </label>
        </div>
      </Card>

      <Card>
        <CardHeader title="Contact & Locale" />
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Input label="Address" {...f('address')} />
          <Input label="Phone" {...f('phone')} />
          <Input label="Email" {...f('email')} type="email" />
          <Select label="Currency" value={form.currency} onChange={(v) => setForm((s) => ({ ...s, currency: v, currencySymbol: v === 'NGN' ? '₦' : v === 'USD' ? '$' : v === 'GHS' ? '₵' : v }))} options={[{ value: 'NGN', label: 'NGN — Nigerian Naira' }, { value: 'USD', label: 'USD — US Dollar' }, { value: 'GHS', label: 'GHS — Ghana Cedi' }, { value: 'ZAR', label: 'ZAR — South African Rand' }]} />
          <Select label="Timezone" value={form.timezone} onChange={(v) => setForm((s) => ({ ...s, timezone: v }))} options={[{ value: 'Africa/Lagos', label: 'Africa/Lagos (WAT)' }, { value: 'Africa/Accra', label: 'Africa/Accra (GMT)' }, { value: 'Africa/Johannesburg', label: 'Africa/Johannesburg (SAST)' }, { value: 'UTC', label: 'UTC' }]} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Tax label" {...f('taxLabel')} />
            <Input label="Tax rate %" value={String(form.taxRate)} onChange={(v) => setForm((s) => ({ ...s, taxRate: Number(v) }))} type="number" />
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={() => { setOrg(form); setSaved(true); setTimeout(() => setSaved(false), 2500) }}>Save settings</Button>
        {saved && <span className="flex items-center gap-1 text-sm font-medium text-ok"><CheckCircle2 size={15} /> Settings saved</span>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// AI Platform Management (Grok default)
// ---------------------------------------------------------------------------
export function AIPlatform() {
  const { ai, setAI } = useApp()
  const [local, setLocal] = useState(ai)
  const [saved, setSaved] = useState(false)

  const patchProvider = (id: string, patch: Partial<AIProvider>) => {
    setLocal((s) => ({ ...s, providers: s.providers.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">AI Assistance</h1>
        <p className="text-sm text-txt-secondary">
          Configure the AI engines behind insights, forecasts and document generation. The active provider is never exposed to end users — they only see your assistant’s name.
        </p>
      </div>

      <Card>
        <CardHeader
          title="NegoLinks Intelligence Engine"
          subtitle="Groq Cloud is the NegoLinks suite default (API keys start with gsk_)"
          right={<span className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold text-accent-light"><Bot size={13} /> {local.providers.find((p) => p.id === local.activeProviderId)?.name}</span>}
        />
        <div className="p-4">
          <Select
            label="Provider used for all AI features"
            value={local.activeProviderId}
            onChange={(v) => setLocal((s) => ({ ...s, activeProviderId: v, providers: s.providers.map((p) => (p.id === v ? { ...p, enabled: true } : p)) }))}
            options={local.providers.map((p) => ({ value: p.id, label: p.name }))}
          />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {local.providers.map((p) => (
          <Card key={p.id} className={p.id === local.activeProviderId ? 'ring-2 ring-accent/40' : ''}>
            <CardHeader
              title={p.name}
              right={p.id === local.activeProviderId ? <Badge value="Active" /> : p.enabled ? <Badge value="In Progress" /> : undefined}
            />
            <div className="grid gap-3 p-4">
              <Input label="Base URL" value={p.baseUrl} onChange={(v) => patchProvider(p.id, { baseUrl: v })} placeholder="https://api…" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Model" value={p.model} onChange={(v) => patchProvider(p.id, { model: v })} />
                <Input label="API key" value={p.apiKey} onChange={(v) => patchProvider(p.id, { apiKey: v })} type="password" placeholder="••••••••" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={() => { setAI(local); setSaved(true); setTimeout(() => setSaved(false), 2500) }}>Save AI settings</Button>
        {saved && <span className="flex items-center gap-1 text-sm font-medium text-ok"><CheckCircle2 size={15} /> AI settings saved</span>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Audit Trail
// ---------------------------------------------------------------------------
export function AuditTrail() {
  const audit = useApp((s) => s.audit)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Audit Trail</h1>
        <p className="text-sm text-txt-secondary">Every sign-in, settings change, record change and demo-data action, in order.</p>
      </div>
      <Card>
        {audit.length === 0 ? (
          <p className="p-6 text-sm text-txt-secondary">No audit entries yet. Actions across the platform will appear here automatically.</p>
        ) : (
          <ul className="divide-y divide-line">
            {audit.slice(0, 120).map((a) => (
              <li key={a.id} className="flex items-start gap-3 px-4 py-3">
                <ScrollText size={15} className="mt-0.5 shrink-0 text-accent-light" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{a.action}</p>
                  <p className="truncate text-sm text-txt-secondary">{a.detail}</p>
                  <p className="text-xs text-txt-muted">{a.actor} · {a.at}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Reports & Documents
// ---------------------------------------------------------------------------
const REPORTS = [
  { name: 'Monthly Production Report', desc: 'Ore, waste, grade and recovery for the month with variance to plan.', fmt: 'PDF' },
  { name: 'Cost per Tonne Analysis', desc: 'AISC breakdown by cost centre with fuel, labour and consumables detail.', fmt: 'XLSX' },
  { name: 'HSE Statistics Pack', desc: 'TRIFR, LTIFR, near-miss trends and open corrective actions.', fmt: 'PDF' },
  { name: 'Stockpile Reconciliation', desc: 'Opening/closing balances, movements and grade reconciliation.', fmt: 'XLSX' },
  { name: 'Assay Certificate Batch', desc: 'Laboratory certificates for the selected assay batch.', fmt: 'PDF' },
  { name: 'Executive Board Pack', desc: 'AI-written executive summary with charts, KPIs and outlook.', fmt: 'DOCX' },
]

export function Reports() {
  const { demo, log, org } = useApp()
  const [generated, setGenerated] = useState<string | null>(null)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Reports &amp; Documents</h1>
        <p className="text-sm text-txt-secondary">
          Professional PDF, DOCX and XLSX documents generated with your organization identity ({org.name === 'Your Organization Name' ? 'set your name in Organization Settings' : org.name}).
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.name} className="flex flex-col p-5">
            <div className="mb-2 flex items-center gap-2">
              {r.fmt === 'XLSX' ? <FileSpreadsheet size={17} className="text-ok" /> : <FileText size={17} className="text-accent-light" />}
              <span className="rounded bg-line px-1.5 py-0.5 text-[10px] font-bold text-txt-secondary">{r.fmt}</span>
            </div>
            <h3 className="font-display text-sm font-bold text-white">{r.name}</h3>
            <p className="mt-1 flex-1 text-sm text-txt-secondary">{r.desc}</p>
            <Button
              variant="secondary"
              className="mt-3 w-full justify-center"
              disabled={!demo}
              onClick={() => { log('Report generated', `${r.name} (${r.fmt})`); setGenerated(r.name); setTimeout(() => setGenerated(null), 2500) }}
            >
              {generated === r.name ? <><CheckCircle2 size={14} className="text-ok" /> Generated</> : 'Generate'}
            </Button>
          </Card>
        ))}
      </div>
      {!demo && <p className="text-sm text-txt-muted">Load demo data to generate sample reports, or connect Supabase for production reporting.</p>}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Communication Center
// ---------------------------------------------------------------------------
const CHANNELS = [
  { id: 'email', name: 'Email', detail: 'EmailJS · SMTP · Gmail · Microsoft 365', icon: Mail },
  { id: 'sms', name: 'SMS', detail: 'Termii · SmartSMSSolutions · Africa’s Talking · Twilio', icon: Phone },
  { id: 'whatsapp', name: 'WhatsApp', detail: 'WhatsApp Business API / Meta Cloud API', icon: MessageSquare },
]

export function CommunicationCenter() {
  const { log } = useApp()
  const [channel, setChannel] = useState('email')
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Communication Center</h1>
        <p className="text-sm text-txt-secondary">Send notifications to teams, suppliers and contractors. Provider credentials are configured per organization at deployment.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {CHANNELS.map((c) => (
          <button
            key={c.id}
            onClick={() => setChannel(c.id)}
            className={`rounded-xl border p-4 text-left transition ${channel === c.id ? 'border-accent bg-accent/10 ring-2 ring-accent/40' : 'border-line hover:border-line'}`}
          >
            <c.icon size={18} className="mb-2 text-accent-light" />
            <p className="font-display text-sm font-bold text-white">{c.name}</p>
            <p className="mt-0.5 text-xs text-txt-secondary">{c.detail}</p>
          </button>
        ))}
      </div>
      <Card>
        <CardHeader title="Compose message" subtitle={`Channel: ${CHANNELS.find((c) => c.id === channel)?.name}`} />
        <form
          className="grid gap-3 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            log('Message queued', `${channel.toUpperCase()} to ${to || 'recipient'}`)
            setSent(true); setTo(''); setMessage(''); setTimeout(() => setSent(false), 2500)
          }}
        >
          <Input label="Recipient" value={to} onChange={setTo} placeholder={channel === 'email' ? 'name@company.com' : '+234…'} required />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-txt-secondary">Message</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              required
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
              placeholder="Shift change briefing, blast notification, PO approval…"
            />
          </label>
          <div className="flex items-center gap-3">
            <Button type="submit"><Send size={14} /> Queue message</Button>
            {sent && <span className="flex items-center gap-1 text-sm font-medium text-ok"><CheckCircle2 size={15} /> Queued for delivery</span>}
          </div>
        </form>
      </Card>
    </div>
  )
}
