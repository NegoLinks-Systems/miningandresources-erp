import { X } from 'lucide-react'
import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-ink-200 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900 ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-ink-100 px-5 py-4 dark:border-ink-800">
      <div>
        <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-ink-800 dark:text-ink-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>}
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
    primary: 'bg-brand-500 text-white hover:bg-brand-600 focus-visible:outline-brand-500',
    secondary: 'border border-ink-300 bg-white text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100 dark:hover:bg-ink-700 focus-visible:outline-ink-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-500',
    ghost: 'text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800 focus-visible:outline-ink-400',
  }[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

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
      {label && <span className="mb-1 block font-medium text-ink-700 dark:text-ink-200">{label}</span>}
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-ink-900 placeholder-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100"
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
      {label && <span className="mb-1 block font-medium text-ink-700 dark:text-ink-200">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  )
}

const BADGE_TONES: Record<string, string> = {
  // status-aware tones
  Operating: 'green', Approved: 'green', Completed: 'green', Cleared: 'green', Reported: 'green',
  'Within Limit': 'green', 'In Stock': 'green', Income: 'green', Closed: 'green', 'On Site': 'green',
  Active: 'blue', 'In Progress': 'blue', 'In Circuit': 'blue', 'In Analysis': 'blue', Charged: 'blue',
  Delivered: 'blue', Scheduled: 'blue', Received: 'blue', Day: 'blue',
  Planned: 'amber', Draft: 'amber', 'Pending Approval': 'amber', Standby: 'amber', Warning: 'amber',
  'Low Stock': 'amber', 'On Break': 'amber', Medium: 'amber', Investigating: 'amber', 'QC Hold': 'amber', Night: 'amber', Training: 'amber', Leave: 'amber', 'On Hold': 'amber', Fired: 'amber', Invoiced: 'amber',
  Breakdown: 'red', Exceeded: 'red', 'Out of Stock': 'red', Expense: 'red', Critical: 'red', High: 'red',
  Maintenance: 'purple', LTI: 'red', 'Near Miss': 'amber', 'First Aid': 'blue', Open: 'red', Low: 'green',
}

export function Badge({ value }: { value: string }) {
  const tone = BADGE_TONES[value] ?? 'gray'
  const cls = {
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    blue: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    purple: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
    gray: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300',
  }[tone]
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{value}</span>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4" role="dialog" aria-modal="true">
      <div className={`max-h-[88vh] w-full ${wide ? 'max-w-2xl' : 'max-w-md'} overflow-y-auto rounded-xl bg-white shadow-2xl dark:bg-ink-900`}>
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-ink-800">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

export function Stat({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <Card className="px-5 py-4">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${accent ? 'text-brand-600 dark:text-brand-400' : 'text-ink-900 dark:text-ink-50'}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{hint}</p>}
    </Card>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-300 px-6 py-14 text-center dark:border-ink-700">
      <div className="strata-chip mb-4" aria-hidden="true" />
      <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-500 dark:text-ink-400">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
