import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import {
  Banknote, Bell, Bot, Compass, Database, FlaskConical, Factory, FileText, Layers, LayoutDashboard,
  Leaf, LogOut, Map, Menu, MessageSquare, Mountain, Package, Route, ScrollText, Settings,
  Moon, ShieldCheck, Ship, ShoppingCart, Sun, Truck, Users, X, Zap,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { MODULES, MODULE_GROUPS } from '@/modules/registry'
import { Footer, OrgMark, PRODUCT_SHORT } from '@/components/Brand'

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  Compass, Mountain, Map, Zap, Truck, Route, Factory, Layers, FlaskConical, ShieldCheck, Leaf,
  ShoppingCart, Package, Banknote, Users, Ship,
}

function DemoBanner() {
  const demo = useApp((s) => s.demo)
  if (!demo) return null
  return (
    <div
      className="flex items-center justify-center gap-2 border-b border-accent/30 px-4 py-1.5 text-center text-xs font-bold uppercase tracking-widest text-accent-light"
      style={{ background: 'linear-gradient(90deg, var(--accent-glow), transparent)' }}
    >
      <Zap size={13} /> Demo Mode — Sample Data Loaded ({demo.organization})
    </div>
  )
}

function NavItem({ to, icon: Icon, label, onNavigate }: { to: string; icon: React.ComponentType<{ size?: number }>; label: string; onNavigate: () => void }) {
  return (
    <NavLink
      to={to}
      end={to === '/app'}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg py-2 pr-3 text-sm font-medium transition ${
          isActive
            ? 'border-l-4 border-accent bg-accent/15 pl-2 font-semibold text-accent-light'
            : 'border-l-4 border-transparent pl-2 text-txt-secondary hover:bg-accent/10 hover:text-txt'
        }`
      }
    >
      <Icon size={16} />
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout, demo, org, theme, toggleTheme } = useApp()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const close = () => setOpen(false)
  const isSuper = user?.role === 'super_admin'

  // Browser title switches to the customer's organization after login.
  useEffect(() => {
    const named = org.name && org.name !== 'Your Organization Name'
    document.title = `${named ? org.name : 'NegoLinks'} | ${PRODUCT_SHORT}`
  }, [org.name])

  return (
    <div className="min-h-screen bg-base font-body text-txt">
      <DemoBanner />
      <div className="flex">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-line bg-surface transition-transform lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <OrgMark />
              <button className="lg:hidden" onClick={close} aria-label="Close menu"><X size={18} /></button>
            </div>
            <nav className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-3 py-4">
              <NavItem to="/app" icon={LayoutDashboard} label="Executive Dashboard" onNavigate={close} />
              {MODULE_GROUPS.map((group) => (
                <div key={group}>
                  <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-txt-muted">{group}</p>
                  <div className="space-y-0.5">
                    {MODULES.filter((m) => m.group === group).map((m) => (
                      <NavItem key={m.id} to={`/app/m/${m.id}`} icon={ICONS[m.icon] ?? Layers} label={m.name} onNavigate={close} />
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-txt-muted">Platform</p>
                <div className="space-y-0.5">
                  <NavItem to="/app/reports" icon={FileText} label="Reports & Documents" onNavigate={close} />
                  <NavItem to="/app/communication" icon={MessageSquare} label="Communication Center" onNavigate={close} />
                  <NavItem to="/app/ai" icon={Bot} label="AI Assistance" onNavigate={close} />
                  <NavItem to="/app/settings" icon={Settings} label="Organization Settings" onNavigate={close} />
                  {isSuper && <NavItem to="/app/demo-data" icon={Database} label="Demo Data Management" onNavigate={close} />}
                  <NavItem to="/app/audit" icon={ScrollText} label="Audit Trail" onNavigate={close} />
                </div>
              </div>
            </nav>
            <div className="border-t border-line px-4 py-3 text-xs">
              <p className="font-semibold text-txt">{user?.name}</p>
              <p className="capitalize text-txt-muted">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>
        </aside>
        {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={close} aria-hidden="true" />}

        <div className="min-h-screen flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface/80 px-4 backdrop-blur-[10px]">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
              <div className="lg:hidden"><OrgMark /></div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative rounded-lg p-2 text-txt-secondary transition hover:bg-accent/10 hover:text-txt"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {demo && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-light" />}
                </button>
                {notifOpen && (
                  <div className="glass absolute right-0 mt-2 w-80 rounded-xl p-2">
                    <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-txt-muted">Notifications</p>
                    {demo ? (
                      demo.notifications.map((n) => (
                        <div key={n.id} className="rounded-lg px-2 py-2 text-sm transition hover:bg-accent/10">
                          <p className="text-txt">{n.text}</p>
                          <p className="text-xs text-txt-muted">{n.at}</p>
                        </div>
                      ))
                    ) : (
                      <p className="px-2 py-3 text-sm text-txt-secondary">No notifications yet. Load demo data to see the platform in action.</p>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 text-txt-secondary transition hover:bg-accent/10 hover:text-txt"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={async () => { await logout(); navigate('/') }}
                className="flex items-center gap-1.5 rounded-lg p-2 text-sm font-medium text-txt-secondary transition hover:bg-accent/10 hover:text-txt"
              >
                <LogOut size={16} /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-[1400px] px-4 py-6 lg:px-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}
