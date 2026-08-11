import { useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useApp } from '@/lib/store'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import ModulePage from '@/pages/ModulePage'
import DemoData from '@/pages/DemoData'
import { Splash } from '@/components/Brand'
import { AIPlatform, AuditTrail, CommunicationCenter, OrganizationSettings, Reports } from '@/pages/Platform'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useApp((s) => s.user)
  if (!user) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const restoreSession = useApp((s) => s.restoreSession)
  const theme = useApp((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
  }, [theme])

  useEffect(() => {
    // Validate any persisted session against Supabase while the splash shows.
    const minimum = new Promise((r) => setTimeout(r, 2000))
    Promise.all([restoreSession(), minimum]).finally(() => setBooting(false))
  }, [restoreSession])

  if (booting) return <Splash />

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/app" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="m/:moduleId" element={<ModulePage />} />
          <Route path="demo-data" element={<DemoData />} />
          <Route path="settings" element={<OrganizationSettings />} />
          <Route path="ai" element={<AIPlatform />} />
          <Route path="audit" element={<AuditTrail />} />
          <Route path="reports" element={<Reports />} />
          <Route path="communication" element={<CommunicationCenter />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
