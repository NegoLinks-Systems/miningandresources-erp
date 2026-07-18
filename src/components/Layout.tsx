import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Banknote, Bell, Bot, Compass, Database, FlaskConical, Factory, FileText, Layers, LayoutDashboard,
  Leaf, LogOut, Map, Menu, MessageSquare, Moon, Mountain, Package, Route, ScrollText, Settings,
  ShieldCheck, Ship, ShoppingCart, Sun, Truck, Users, X, Zap,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { MODULES, MODULE_GROUPS } from '@/modules/registry'

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Compass, Mountain, Map, Zap, Truck, Route, Factory, Layers, FlaskConical, ShieldCheck, Leaf,
  ShoppingCart, Package, Banknote, Users, Ship,
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  const org = useApp((s) => s.org)
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-950 dark:bg-ink-800">
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
          <path d="M7 22 L13 9 L17 17 L20 12 L25 22 Z" fill="#e3a834" />
          <rect x="7" y="24" width="18" height="2.5" rx="1.25" fill="#d5dade" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-base font-extrabold tracking-tight text-ink-900 dark:text-ink-50">NegoLinks</p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Mining &amp; Mineral Resources ERP
          </p>
          {org.name !== 'Your Organization Name' && (
            <p className="mt-0.5 truncate text-[10px] text-ink-500 dark:text-ink-400">{org.name}</p>
          )}
        </div>
      )}
    </div>
  )
}

function DemoBanner() {
  const demo = useApp((s) => s.demo)
  if (!demo) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-brand-500 px-4 py-1.5 text-center text-xs font-bold uppercase tracking-widest text-white">
      <Database size={13} />
      Demo Mode — Sample Data Loaded ({demo.organization})
    </div>
  )
}

function NavItem({ to, icon: Icon, label, onNavigate }: { to: string; icon: React.ComponentType<{ size?: number }>; label: string; onNavigate: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
          isActive
            ? 'bg-brand-500/10 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
            : 'text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800'
        }`
      }
    >
      <Icon size={16} />
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout, dark, toggleDark, demo } = useApp()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const close = () => setOpen(false)

  const isSuper = user?.role === 'super_admin'

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-ink-50 font-body text-ink-900 dark:bg-ink-950 dark:text-ink-100">
        <DemoBanner />
        <div className="flex">
          {/* Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-ink-200 bg-white transition-transform dark:border-ink-800 dark:bg-ink-900 lg:static lg:translate-x-0 ${
              open ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-ink-100 px-4 py-4 dark:border-ink-800">
                <BrandMark />
                <button className="lg:hidden" onClick={close} aria-label="Close menu"><X size={18} /></button>
              </div>
              <div className="strata-bar" aria-hidden="true" />
              <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
                <div>
                  <NavItem to="/app" icon={LayoutDashboard} label="Executive Dashboard" onNavigate={close} />
                </div>
                {MODULE_GROUPS.map((group) => (
                  <div key={group}>
                    <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-ink-400 dark:text-ink-500">{group}</p>
                    <div className="space-y-0.5">
                      {MODULES.filter((m) => m.group === group).map((m) => (
                        <NavItem key={m.id} to={`/app/m/${m.id}`} icon={ICONS[m.icon] ?? Layers} label={m.name} onNavigate={close} />
                      ))}
                    </div>
                  </div>
                ))}
                <div>
                  <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-ink-400 dark:text-ink-500">Platform</p>
                  <div className="space-y-0.5">
                    <NavItem to="/app/reports" icon={FileText} label="Reports & Documents" onNavigate={close} />
                    <NavItem to="/app/communication" icon={MessageSquare} label="Communication Center" onNavigate={close} />
                    <NavItem to="/app/ai" icon={Bot} label="AI Platform Management" onNavigate={close} />
                    <NavItem to="/app/settings" icon={Settings} label="Organization Settings" onNavigate={close} />
                    {isSuper && <NavItem to="/app/demo-data" icon={Database} label="Demo Data Management" onNavigate={close} />}
                    <NavItem to="/app/audit" icon={ScrollText} label="Audit Trail" onNavigate={close} />
                  </div>
                </div>
              </nav>
              <div className="border-t border-ink-100 px-4 py-3 text-xs text-ink-500 dark:border-ink-800 dark:text-ink-400">
                <p className="font-semibold text-ink-700 dark:text-ink-200">{user?.name}</p>
                <p className="capitalize">{user?.role.replace('_', ' ')}</p>
              </div>
            </div>
          </aside>
          {open && <div className="fixed inset-0 z-30 bg-ink-950/50 lg:hidden" onClick={close} aria-hidden="true" />}

          {/* Main */}
          <div className="min-h-screen flex-1">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-ink-800 dark:bg-ink-900/90">
              <div className="flex items-center gap-3">
                <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
                <div className="lg:hidden"><BrandMark compact /></div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="relative">
                  <button
                    onClick={() => setNotifOpen((v) => !v)}
                    className="relative rounded-lg p-2 text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
                    aria-label="Notifications"
                  >
                    <Bell size={18} />
                    {demo && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500" />}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-ink-200 bg-white p-2 shadow-xl dark:border-ink-800 dark:bg-ink-900">
                      <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-ink-400">Notifications</p>
                      {demo ? (
                        demo.notifications.map((n) => (
                          <div key={n.id} className="rounded-lg px-2 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-800">
                            <p className="text-ink-800 dark:text-ink-100">{n.text}</p>
                            <p className="text-xs text-ink-400">{n.at}</p>
                          </div>
                        ))
                      ) : (
                        <p className="px-2 py-3 text-sm text-ink-500">No notifications yet. Load demo data to see the platform in action.</p>
                      )}
                    </div>
                  )}
                </div>
                <button onClick={toggleDark} className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800" aria-label="Toggle dark mode">
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button
                  onClick={() => { logout(); navigate('/') }}
                  className="flex items-center gap-1.5 rounded-lg p-2 text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
                >
                  <LogOut size={16} /> <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </header>
            <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
              <Outlet />
            </main>
            <footer className="border-t border-ink-200 px-4 py-4 text-center text-xs text-ink-400 dark:border-ink-800">
              NegoLinks Enterprise Suite · Mining &amp; Mineral Resources ERP · mining.negolinks.com
            </footer>
          </div>
        </div>
      </div>
    </div>
  )
}
