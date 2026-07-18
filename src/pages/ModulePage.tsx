import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Database, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { getModule } from '@/modules/registry'
import { useApp } from '@/lib/store'
import { compact, fullMoney } from '@/lib/format'
import type { FieldDef, Record_ } from '@/lib/types'
import { Badge, Button, Card, EmptyState, Input, Modal, Select, Stat } from '@/components/ui'

function cellValue(f: FieldDef, v: unknown, sym: string): React.ReactNode {
  if (v === undefined || v === null || v === '') return <span className="text-ink-300">—</span>
  if (f.type === 'badge') return <Badge value={String(v)} />
  if (f.type === 'currency') return <span className="font-mono text-[13px]">{fullMoney(sym, Number(v))}</span>
  if (f.type === 'number') return <span className="font-mono text-[13px]">{Number(v).toLocaleString()}</span>
  return String(v)
}

export default function ModulePage() {
  const { moduleId = '' } = useParams()
  const mod = getModule(moduleId)
  const { demo, user, addRecord, updateRecord, deleteRecord, org } = useApp()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<Record_ | null>(null)
  const [creating, setCreating] = useState(false)
  const [draft, setDraft] = useState<Record_>({ id: '' })
  const [confirmDelete, setConfirmDelete] = useState<Record_ | null>(null)

  const rows = useMemo(() => {
    const all = demo?.dataset[moduleId] ?? []
    if (!q.trim()) return all
    const needle = q.toLowerCase()
    return all.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(needle)))
  }, [demo, moduleId, q])

  if (!mod) return <p className="text-sm text-ink-500">Module not found.</p>

  const tableFields = mod.fields.filter((f) => f.inTable)
  const canWrite = user?.role !== 'viewer'

  const startCreate = () => {
    const base: Record_ = { id: `rec-${Date.now().toString(36)}` }
    for (const f of mod.fields) base[f.key] = f.type === 'select' || f.type === 'badge' ? (f.options?.[0] ?? '') : f.type === 'number' || f.type === 'currency' ? 0 : ''
    setDraft(base)
    setCreating(true)
  }
  const startEdit = (r: Record_) => { setDraft({ ...r }); setEditing(r) }
  const save = () => {
    if (creating) addRecord(moduleId, draft)
    if (editing) updateRecord(moduleId, draft)
    setCreating(false); setEditing(null)
  }

  const stats = (mod.statKeys ?? []).map((s) => {
    const vals = rows.map((r) => Number(r[s.key])).filter((n) => !Number.isNaN(n))
    let v = 0
    if (s.agg === 'count') v = rows.length
    else if (s.agg === 'sum') v = vals.reduce((a, b) => a + b, 0)
    else v = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
    const display = s.currency ? fullMoney(org.currencySymbol, Math.round(v)) : s.agg === 'avg' ? v.toFixed(1) : compact(v)
    return { label: s.label, value: display }
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-ink-50">{mod.name}</h1>
          <p className="text-sm text-ink-500 dark:text-ink-400">{mod.description}</p>
        </div>
        {canWrite && demo && (
          <Button onClick={startCreate}><Plus size={15} /> New record</Button>
        )}
      </div>

      {!demo ? (
        <EmptyState
          title={`No ${mod.name.toLowerCase()} records yet`}
          body="This module is production-ready. Load a demo scenario to explore it with realistic sample data, or create your first record."
          action={user?.role === 'super_admin' ? (
            <Link to="/app/demo-data"><Button variant="secondary"><Database size={15} /> Load demo data</Button></Link>
          ) : undefined}
        />
      ) : (
        <>
          {stats.length > 0 && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => <Stat key={s.label} label={s.label} value={s.value} />)}
            </div>
          )}

          <Card>
            <div className="flex items-center gap-2 border-b border-ink-100 px-4 py-3 dark:border-ink-800">
              <Search size={15} className="text-ink-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${mod.name.toLowerCase()}…`}
                className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
              />
              <span className="whitespace-nowrap text-xs text-ink-400">{rows.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 text-xs uppercase tracking-wide text-ink-500 dark:border-ink-800 dark:text-ink-400">
                    {tableFields.map((f) => <th key={f.key} className="px-4 py-2.5 font-semibold">{f.label}</th>)}
                    {canWrite && <th className="px-4 py-2.5" />}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/70 dark:border-ink-800/60 dark:hover:bg-ink-800/40">
                      {tableFields.map((f) => (
                        <td key={f.key} className="px-4 py-2.5 text-ink-800 dark:text-ink-100">{cellValue(f, r[f.key], org.currencySymbol)}</td>
                      ))}
                      {canWrite && (
                        <td className="px-4 py-2.5">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => startEdit(r)} aria-label="Edit" className="rounded-md p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-800 dark:hover:bg-ink-700"><Pencil size={14} /></button>
                            <button onClick={() => setConfirmDelete(r)} aria-label="Delete" className="rounded-md p-1.5 text-ink-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={tableFields.length + 1} className="px-4 py-8 text-center text-sm text-ink-400">No records match your search.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Create / edit modal */}
      <Modal open={creating || !!editing} title={creating ? `New ${mod.name} record` : `Edit record`} onClose={() => { setCreating(false); setEditing(null) }} wide>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save() }}>
          {mod.fields.map((f) =>
            f.type === 'select' || f.type === 'badge' ? (
              <Select
                key={f.key}
                label={f.label}
                value={String(draft[f.key] ?? '')}
                onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))}
                options={(f.options ?? []).map((o) => ({ value: o, label: o }))}
              />
            ) : (
              <Input
                key={f.key}
                label={f.label}
                type={f.type === 'number' || f.type === 'currency' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                value={String(draft[f.key] ?? '')}
                onChange={(v) => setDraft((d) => ({ ...d, [f.key]: f.type === 'number' || f.type === 'currency' ? Number(v) : v }))}
              />
            ),
          )}
          <div className="col-span-full mt-1 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setCreating(false); setEditing(null) }}>Cancel</Button>
            <Button type="submit">{creating ? 'Create record' : 'Save changes'}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!confirmDelete} title="Delete record" onClose={() => setConfirmDelete(null)}>
        <p className="text-sm text-ink-600 dark:text-ink-300">
          This record will be removed from {mod.name}. This is a soft-delete in production — the audit trail keeps a full history.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={() => { if (confirmDelete) deleteRecord(moduleId, confirmDelete.id); setConfirmDelete(null) }}
          >
            <Trash2 size={14} /> Delete record
          </Button>
        </div>
      </Modal>
    </div>
  )
}
