import { useState } from 'react'
import { AlertTriangle, Database, RefreshCcw, Trash2 } from 'lucide-react'
import { useApp } from '@/lib/store'
import { SCENARIOS } from '@/lib/demoData'
import type { DemoScenario } from '@/lib/types'
import { Button, Card, CardHeader, Modal } from '@/components/ui'

export default function DemoData() {
  const { user, demo, loadDemo, reloadDemo, deleteDemo } = useApp()
  const [scenario, setScenario] = useState<DemoScenario>('medium')
  const [confirmLoad, setConfirmLoad] = useState(false)
  const [confirmReload, setConfirmReload] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (user?.role !== 'super_admin') {
    return (
      <Card className="p-8 text-center">
        <AlertTriangle className="mx-auto mb-3 text-accent-light" size={28} />
        <h1 className="font-display text-lg font-bold text-white">Super Admin access required</h1>
        <p className="mt-1 text-sm text-txt-secondary">
          Demo Data Management is restricted to the Super Admin role. Sign in as a Super Admin to load, regenerate or delete demonstration data.
        </p>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">Demo Data Management</h1>
        <p className="text-sm text-txt-secondary">
          For product demonstrations, training, evaluation, testing and sales presentations. Demo records are kept separate from real business data.
        </p>
      </div>

      <Card>
        <CardHeader title="Demo Scenario Library" subtitle="Choose the scale and complexity of the generated dataset" />
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => setScenario(s.id)}
              className={`rounded-xl border p-4 text-left transition ${
                scenario === s.id
                  ? 'border-accent bg-accent/10 ring-2 ring-accent/40'
                  : 'border-line hover:border-line'
              }`}
            >
              <p className="font-display text-sm font-bold text-white">{s.name}</p>
              <p className="mt-0.5 text-xs text-txt-secondary">{s.blurb}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line px-4 py-4">
          <Button onClick={() => setConfirmLoad(true)}><Database size={15} /> Load demo data</Button>
          <Button variant="secondary" disabled={!demo} onClick={() => setConfirmReload(true)}><RefreshCcw size={15} /> Reload demo data</Button>
          <Button variant="danger" disabled={!demo} onClick={() => setConfirmDelete(true)}><Trash2 size={15} /> Delete demo data</Button>
        </div>
      </Card>

      {demo && (
        <Card className="p-4 text-sm">
          <p className="text-txt-secondary">
            <span className="font-bold">Currently loaded:</span> {demo.organization} —{' '}
            {SCENARIOS.find((s) => s.id === demo.scenario)?.name}. Every module, dashboard, chart, AI insight,
            notification and report is populated. All demo actions are recorded in the audit trail.
          </p>
        </Card>
      )}

      {/* Load confirmation */}
      <Modal open={confirmLoad} title="Load demo data?" onClose={() => setConfirmLoad(false)}>
        <p className="text-sm text-txt-secondary">
          Realistic demonstration data will be inserted across all modules: a fictional mining organization with
          branches, employees, suppliers, production orders, blasts, assays, stockpiles, financial transactions,
          reports, notifications, AI insights and dashboards. A persistent “Demo Mode” banner will be shown while
          demo data is loaded.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmLoad(false)}>Cancel</Button>
          <Button onClick={() => { loadDemo(scenario); setConfirmLoad(false) }}><Database size={14} /> Load demo data</Button>
        </div>
      </Modal>

      {/* Reload confirmation */}
      <Modal open={confirmReload} title="Regenerate demo data?" onClose={() => setConfirmReload(false)}>
        <p className="text-sm text-txt-secondary">
          A completely new demo dataset will be generated — different organization name, people, suppliers,
          production figures, charts and reports. The current demo records will be replaced.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReload(false)}>Cancel</Button>
          <Button onClick={() => { reloadDemo(); setConfirmReload(false) }}><RefreshCcw size={14} /> Regenerate</Button>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={confirmDelete} title="Delete all demo data?" onClose={() => setConfirmDelete(false)}>
        <p className="text-sm text-txt-secondary">
          All demo data will be permanently removed. Real business data will remain untouched. This action cannot
          be undone. The workspace will return to a clean, production-ready state and the demo banner will disappear.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { deleteDemo(); setConfirmDelete(false) }}><Trash2 size={14} /> Delete demo data</Button>
        </div>
      </Modal>
    </div>
  )
}
