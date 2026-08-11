import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { useApp, DEMO_ACCOUNTS, supabaseConfigured } from '@/lib/store'
import { Button, Input } from '@/components/ui'
import { Logo, PRODUCT_NAME } from '@/components/Brand'

/** Crystal formation — grows out of the strata, matching the Mining ERP hero concept. */
function Crystals() {
  return (
    <svg viewBox="0 0 320 200" className="w-full max-w-sm" aria-hidden="true">
      <defs>
        <linearGradient id="cr1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5D67A" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#92400E" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="cr2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D97706" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#3a2109" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g className="animate-crystal" style={{ transformOrigin: '160px 200px' }}>
        <polygon points="120,190 138,96 160,124 150,190" fill="url(#cr1)" />
        <polygon points="150,190 160,124 186,70 196,190" fill="url(#cr2)" />
        <polygon points="196,190 186,70 214,118 220,190" fill="url(#cr1)" opacity="0.75" />
        <polygon points="86,190 104,132 122,110 120,190" fill="url(#cr2)" opacity="0.65" />
        <polygon points="220,190 214,118 238,148 244,190" fill="url(#cr2)" opacity="0.55" />
      </g>
    </svg>
  )
}

export default function Login() {
  const login = useApp((s) => s.login)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const err = await login(email, password)
      if (err) setError(err)
      else navigate('/app')
    } catch {
      setError('Could not reach the authentication service. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-base font-body">
      {/* Left hero — geological layers + crystal formation, amber earth tones */}
      <div className="geo-strata relative hidden w-1/2 flex-col justify-between overflow-hidden p-10 lg:flex">
        <div className="geo-noise absolute inset-0 opacity-50" aria-hidden="true" />
        {[16, 34, 52, 70, 88].map((left, i) => (
          <span
            key={left}
            className="absolute bottom-32 h-1.5 w-1.5 rounded-full bg-gold-light animate-ember"
            style={{ left: `${left}%`, animationDelay: `${i * 1.1}s` }}
            aria-hidden="true"
          />
        ))}
        <div className="relative z-10 flex items-center gap-3">
          <Logo size={52} />
          <div>
            <p className="brand-gold font-display text-2xl font-extrabold tracking-tight">NegoLinks</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">Enterprise Suite</p>
          </div>
        </div>
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white drop-shadow">
            From pit to <span className="brand-gold">profit.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
            Exploration, geology, drill &amp; blast, haulage, processing, assay, export, HSE and finance —
            one AI-powered platform for mines, quarries and mineral processors.
          </p>
          <div className="mt-6 flex justify-start"><Crystals /></div>
        </div>
        <p className="relative z-10 text-xs text-white/70">© {new Date().getFullYear()} Nego Links Systems Ltd. · mining.negolinks.com</p>
      </div>

      {/* Right — login card */}
      <div className="relative flex w-full items-center justify-center overflow-hidden p-6 lg:w-1/2">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(70% 50% at 50% 30%, rgba(180,83,9,0.14), transparent 70%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-sm animate-fadeup">
          <div className="glass rounded-[20px] p-6">
            <div className="mb-5 flex flex-col items-center text-center">
              <Logo size={64} className="lg:hidden" />
              <p className="brand-gold mt-2 font-display text-3xl font-extrabold tracking-tight">NegoLinks</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">{PRODUCT_NAME}</p>
              <p className="mt-1.5 text-xs text-txt-secondary">Enterprise AI-Powered Business Management Platform</p>
            </div>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit() }}>
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-[38px] text-txt-muted" />
                <div className="[&_input]:pl-9">
                  <Input label="Email" value={email} onChange={setEmail} type="email" placeholder="you@company.com" required />
                </div>
              </div>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3 top-[38px] text-txt-muted" />
                <div className="[&_input]:pl-9">
                  <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••" required />
                </div>
              </div>
              {error && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger ring-1 ring-danger/25">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full justify-center">{busy ? 'Signing in…' : 'Sign In'}</Button>
            </form>
          </div>

          {!supabaseConfigured && DEMO_ACCOUNTS.length > 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-card/60 p-4 text-xs text-txt-secondary">
            <p className="mb-1.5 font-bold uppercase tracking-wide text-txt-muted">Evaluation accounts</p>
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.id}
                className="block w-full rounded-md px-2 py-1 text-left transition hover:bg-accent/10 hover:text-white"
                onClick={() => { setEmail(a.email); setPassword(a.password) }}
              >
                <span className="font-semibold text-white">{a.email}</span> · {a.password} · <span className="capitalize">{a.role.replace('_', ' ')}</span>
              </button>
            ))}
            <p className="mt-2 text-[11px] text-txt-muted">
              Evaluation mode — Supabase is not configured. Add your keys to .env to switch to real authentication.
            </p>
          </div>
          )}
          <p className="mt-4 text-center text-[11px] text-txt-muted">Powered by NegoLinks Enterprise Suite</p>
        </div>
      </div>
    </div>
  )
}
