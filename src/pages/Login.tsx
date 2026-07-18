import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { useApp, DEMO_ACCOUNTS } from '@/lib/store'
import { Button, Input } from '@/components/ui'

export default function Login() {
  const login = useApp((s) => s.login)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = () => {
    const err = login(email, password)
    if (err) setError(err)
    else navigate('/app')
  }

  return (
    <div className="flex min-h-screen font-body">
      {/* Left — brand panel with strata signature */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-ink-950 p-10 text-white lg:flex">
        <div className="strata-hero absolute inset-x-0 bottom-0 h-2/3" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10">
            <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
              <path d="M7 22 L13 9 L17 17 L20 12 L25 22 Z" fill="#e3a834" />
              <rect x="7" y="24" width="18" height="2.5" rx="1.25" fill="#d5dade" />
            </svg>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold tracking-tight">NegoLinks</p>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Enterprise Suite</p>
          </div>
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            From pit to <span className="text-brand-400">profit.</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-200">
            Exploration, drill &amp; blast, haulage, processing, assay, HSE and finance — one
            AI-powered platform for mines, quarries and mineral processors.
          </p>
        </div>
        <p className="relative z-10 text-xs text-ink-400">© Nego Links Systems Ltd. · mining.negolinks.com</p>
      </div>

      {/* Right — sign in */}
      <div className="flex w-full items-center justify-center bg-ink-50 p-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <p className="font-display text-3xl font-extrabold tracking-tight text-ink-900">NegoLinks</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
              Mining &amp; Mineral Resources ERP
            </p>
          </div>
          <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-ink-900">Sign in</h2>
            <p className="mb-4 text-sm text-ink-500">Use your organization account to continue.</p>
            <form
              className="space-y-3"
              onSubmit={(e) => { e.preventDefault(); submit() }}
            >
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-[38px] text-ink-400" />
                <div className="[&_input]:pl-9">
                  <Input label="Email" value={email} onChange={setEmail} type="email" placeholder="you@company.com" required />
                </div>
              </div>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3 top-[38px] text-ink-400" />
                <div className="[&_input]:pl-9">
                  <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••" required />
                </div>
              </div>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <Button type="submit" className="w-full justify-center">Sign in</Button>
            </form>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-ink-300 bg-white/60 p-4 text-xs text-ink-600">
            <p className="mb-1.5 font-bold uppercase tracking-wide text-ink-500">Evaluation accounts</p>
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.id}
                className="block w-full rounded-md px-2 py-1 text-left hover:bg-ink-100"
                onClick={() => { setEmail(a.email); setPassword(a.password) }}
              >
                <span className="font-semibold">{a.email}</span> · {a.password} · <span className="capitalize">{a.role.replace('_', ' ')}</span>
              </button>
            ))}
            <p className="mt-2 text-[11px] text-ink-400">
              In production this screen authenticates through Supabase with MFA-ready policies.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
