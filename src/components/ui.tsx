import { X } from 'lucide-react'
import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-card shadow-glass ${className}`}>{children}</div>
  )
}

export function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-txt-secondary">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Button({
  children, onClick, variant = 'primary', type = 'button', disabled, className = '',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}) {
  const styles = {
    primary:
      'bg-gradient-to-br from-accent to-accent-deep text-white hover:-translate-y-px hover:shadow-accent focus-visible:outline-accent-light',
    secondary:
      'border border-line bg-surface text-txt-secondary hover:border-accent/40 hover:text-white focus-visible:outline-accent',
    danger: 'bg-danger text-white hover:bg-danger/90 focus-visible:outline-danger',
    ghost: 'border border-accent/30 bg-transparent text-accent-light hover:bg-accent/10 focus-visible:outline-accent',
  }[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

const FIELD =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-white placeholder-txt-muted transition focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/15'

export function Input({
  label, value, onChange, type = 'text', placeholder, required,
}: {
  label?: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  required?: boolean
}) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1 block font-medium text-txt-secondary">{label}</span>}
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={FIELD}
      />
    </label>
  )
}

export function Select({
  label, value, onChange, options,
}: {
  label?: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="block text-sm">
      {label && <span className="mb-1 block font-medium text-txt-secondary">{label}</span>}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface">{o.label}</option>
        ))}
      </select>
    </label>
  )
}

const BADGE_TONES: Record<string, string> = {
  Operating: 'ok', Approved: 'ok', Completed: 'ok', Cleared: 'ok', Reported: 'ok',
  'Within Limit': 'ok', 'In Stock': 'ok', Income: 'ok', Closed: 'ok', 'On Site': 'ok',
  Delivered: 'ok', Measured: 'ok', Low: 'ok',
  Active: 'info', 'In Progress': 'info', 'In Circuit': 'info', 'In Analysis': 'info', Charged: 'info',
  Scheduled: 'info', Received: 'info', Day: 'info', Shipped: 'info', Indicated: 'info', 'First Aid': 'info',
  Planned: 'warn', Draft: 'warn', 'Pending Approval': 'warn', Standby: 'warn', Warning: 'warn',
  'Low Stock': 'warn', 'On Break': 'warn', Medium: 'warn', Investigating: 'warn', 'QC Hold': 'warn',
  Night: 'warn', Training: 'warn', Leave: 'warn', 'On Hold': 'warn', Fired: 'warn', Invoiced: 'warn',
  'Permit Pending': 'warn', Inferred: 'warn', 'Near Miss': 'warn',
  Breakdown: 'danger', Exceeded: 'danger', 'Out of Stock': 'danger', Expense: 'danger',
  Critical: 'danger', High: 'danger', LTI: 'danger', Open: 'danger',
  Maintenance: 'accent',
}

export function Badge({ value }: { value: string }) {
  const tone = BADGE_TONES[value] ?? 'muted'
  const cls = {
    ok: 'bg-ok/10 text-ok ring-ok/25',
    info: 'bg-info/10 text-info ring-info/25',
    warn: 'bg-warn/10 text-warn ring-warn/25',
    danger: 'bg-danger/10 text-danger ring-danger/25',
    accent: 'bg-accent/15 text-accent-light ring-accent/30',
    muted: 'bg-line text-txt-secondary ring-white/10',
  }[tone]
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${cls}`}>{value}</span>
}

export function Modal({
  open, title, onClose, children, wide,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className={`glass scrollbar-thin max-h-[88vh] w-full ${wide ? 'max-w-2xl' : 'max-w-md'} animate-fadeup overflow-y-auto rounded-2xl`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-display text-base font-bold text-white">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-txt-muted transition hover:bg-line hover:text-white">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

export function Stat({ label, value, hint, icon }: { label: string; value: string; hint?: string; icon?: ReactNode }) {
  return (
    <Card className="px-5 py-4 transition hover:border-accent/30">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-txt-secondary">{label}</p>
        {icon && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent-light">{icon}</span>}
      </div>
      <p className="accent-value mt-1.5 font-display text-2xl font-extrabold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-txt-muted">{hint}</p>}
    </Card>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-card/50 px-6 py-16 text-center">
      <div className="mb-4 h-2.5 w-16 rounded-full bg-gradient-to-r from-accent-light via-accent to-accent-deep" aria-hidden="true" />
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-txt-secondary">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
