import logo from '@/assets/negolinks-logo.png'
import { useApp } from '@/lib/store'

export const PRODUCT_NAME = 'Mining & Mineral Resources ERP'
export const PRODUCT_SHORT = 'Mining ERP'

/** The NegoLinks gold infinity-loop emblem. Never recolored, never removable. */
export function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <img
      src={logo}
      alt="NegoLinks"
      width={size}
      height={size}
      className={`select-none object-contain ${className}`}
      style={{ width: size, height: size }}
      draggable={false}
    />
  )
}

/** NegoLinks wordmark in gold gradient with the product subtitle in white. */
export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }[size]
  const sub = { sm: 'text-[9px]', md: 'text-[10px]', lg: 'text-xs' }[size]
  return (
    <div className="leading-tight">
      <p className={`brand-gold font-display font-extrabold tracking-tight ${cls}`}>NegoLinks</p>
      <p className={`font-semibold uppercase tracking-[0.18em] text-txt ${sub}`}>{PRODUCT_NAME}</p>
    </div>
  )
}

/** After login the customer's own identity leads; NegoLinks reduces to footer/About. */
export function OrgMark() {
  const org = useApp((s) => s.org)
  const named = org.name && org.name !== 'Your Organization Name'
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {org.logoDataUrl ? (
        <img src={org.logoDataUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-contain" />
      ) : (
        <Logo size={36} />
      )}
      <div className="min-w-0 leading-tight">
        <p className="truncate font-display text-sm font-bold text-txt">
          {named ? org.name : 'NegoLinks'}
        </p>
        <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-accent-light">
          {PRODUCT_SHORT}
        </p>
      </div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-4 text-center text-xs text-txt-muted">
      <p>Powered by NegoLinks Enterprise Suite</p>
      <p className="mt-0.5">© {new Date().getFullYear()} Nego Links Systems Ltd. All rights reserved.</p>
    </footer>
  )
}

/** Splash screen — industrial mood: dark with amber ember glow and drifting sparks. */
export function Splash() {
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#080810]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(60% 50% at 50% 60%, rgba(180,83,9,0.22), transparent 70%)' }}
        aria-hidden="true"
      />
      <div className="geo-noise pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      {[12, 28, 46, 63, 79, 91].map((left, i) => (
        <span
          key={left}
          className="pointer-events-none absolute bottom-24 h-1.5 w-1.5 rounded-full bg-accent-light animate-ember"
          style={{ left: `${left}%`, animationDelay: `${i * 0.8}s` }}
          aria-hidden="true"
        />
      ))}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <Logo size={104} className="animate-crystal drop-shadow-[0_0_28px_rgba(212,175,55,0.35)]" />
        <p className="brand-gold mt-5 font-display text-4xl font-extrabold tracking-tight">NegoLinks</p>
        <p className="mt-1 font-display text-sm font-semibold uppercase tracking-[0.22em] text-white">
          {PRODUCT_NAME}
        </p>
        <p className="mt-6 text-sm text-[#5A5A78]">Loading Enterprise Platform…</p>
        <div className="mt-4 h-1 w-56 overflow-hidden rounded-full bg-[#1C1C34]">
          <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light animate-progress" />
        </div>
      </div>
    </div>
  )
}
