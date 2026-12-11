import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Spinner } from '../../components/ui/controls'
import { img } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { ApiError, errorText } from '../../services/api'
import { adminApi, type CategoryInput } from '../../services/admin'
import { clearCatalogCache } from '../../services/catalog'
import { useSettings } from '../../store/settings'
import { useUi } from '../../store/ui'
import type { CategoryInfo, Section } from '../../types'
import { btn, ErrorNote, PageHeader, Panel, td, th } from './shared'

const SECTIONS: { value: Section; label: string }[] = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'kids', label: 'Kids' },
]

const EMPTY: CategoryInput = { name: '', slug: '', sections: ['men', 'women'], image: '', sort_order: 0, is_active: true }

/** Admin → Categories: create categories and choose which departments (Men / Women / Kids) show them. */
export default function Categories() {
  const { data, loading, error, reload } = useAsync(adminApi.categories, [])
  const [editing, setEditing] = useState<CategoryInfo | 'new' | null>(null)
  const toast = useUi((s) => s.toast)

  const refreshShop = () => {
    clearCatalogCache()
    useSettings.getState().reloadCategories()
  }

  const remove = async (c: CategoryInfo) => {
    if (!confirm(`Delete category “${c.name}”?`)) return
    try {
      await adminApi.deleteCategory(c.id)
      toast('Category deleted')
      refreshShop()
      reload()
    } catch (e) {
      toast(errorText(e))
    }
  }

  return (
    <>
      <PageHeader title="Categories" sub="Create categories and choose where they appear: Men, Women and/or Kids">
        <button onClick={() => setEditing('new')} className={btn.primary}>
          <Plus size={14} /> New category
        </button>
      </PageHeader>

      {/* Department overview */}
      {data && (
        <div className="mb-6 grid gap-3 md:grid-cols-3">
          {SECTIONS.map((s) => {
            const list = data.filter((c) => c.is_active && c.sections.includes(s.value))
            return (
              <div key={s.value} className="frame bg-char/40 p-4">
                <p className="label mb-3 text-[10px] text-mute">
                  {s.label} · {list.length} categories
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {list.map((c) => (
                    <span key={c.id} className="border border-line px-2 py-1 text-xs">
                      {c.name}
                    </span>
                  ))}
                  {list.length === 0 && <span className="text-xs text-mute">None yet</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Category</th>
                  <th className={th}>Departments</th>
                  <th className={th}>Products</th>
                  <th className={th}>Order</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden bg-graphite text-xs text-mute">
                          {c.image ? <img src={img(c.image, 100)} alt="" className="h-full w-full object-cover" /> : c.name[0]}
                        </span>
                        <div>
                          <p>{c.name}</p>
                          <p className="text-xs text-mute">/{c.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className={td}>
                      <div className="flex gap-1">
                        {SECTIONS.map((s) => (
                          <span
                            key={s.value}
                            className={`label px-2 py-1 text-[9px] ${c.sections.includes(s.value) ? 'bg-bone text-ink' : 'border border-line text-graphite line-through'}`}
                          >
                            {s.label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className={`${td} tabular-nums`}>{c.products_count ?? 0}</td>
                    <td className={`${td} tabular-nums text-mute`}>{c.sort_order}</td>
                    <td className={td}>
                      <span className={`text-xs ${c.is_active ? 'text-emerald-200' : 'text-mute'}`}>{c.is_active ? 'Visible' : 'Hidden'}</span>
                    </td>
                    <td className={`${td} text-right`}>
                      <div className="inline-flex gap-1">
                        <button onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`} className="grid h-8 w-8 place-items-center border border-line hover:border-bone">
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => remove(c)}
                          aria-label={`Delete ${c.name}`}
                          className="grid h-8 w-8 place-items-center border border-line text-mute hover:border-signal hover:text-signal"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {editing && (
        <CategoryModal
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            refreshShop()
            reload()
          }}
        />
      )}
    </>
  )
}

function CategoryModal({ category, onClose, onSaved }: { category: CategoryInfo | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<CategoryInput>(
    category
      ? { name: category.name, slug: category.slug, sections: category.sections, image: category.image ?? '', sort_order: category.sort_order, is_active: category.is_active }
      : EMPTY,
  )
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const toast = useUi((s) => s.toast)

  const toggleSection = (s: Section) =>
    setForm((f) => ({ ...f, sections: f.sections.includes(s) ? f.sections.filter((x) => x !== s) : [...f.sections, s] }))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const body = { ...form, image: form.image || null }
      if (category) await adminApi.updateCategory(category.id, body)
      else await adminApi.createCategory(body)
      toast(category ? 'Category updated' : 'Category created')
      onSaved()
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.errors)
      toast(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="frame w-full max-w-lg space-y-5 bg-ink p-6">
        <div className="flex items-center justify-between">
          <h2 className="display text-3xl">{category ? 'Edit category' : 'New category'}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <label className="block">
          <span className="label mb-2 block text-[10px] text-mute">Name</span>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. School Uniforms" required />
          {(errors.name || errors.slug) && <span className="mt-1 block text-xs text-signal">{(errors.name ?? errors.slug)[0]}</span>}
        </label>

        <fieldset>
          <legend className="label mb-2 text-[10px] text-mute">Show this category in</legend>
          <div className="grid grid-cols-3 gap-2">
            {SECTIONS.map((s) => {
              const on = form.sections.includes(s.value)
              return (
                <button
                  key={s.value}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleSection(s.value)}
                  className={`label py-3 transition-colors ${on ? 'bg-bone text-ink' : 'border border-line text-mute hover:border-bone/60'}`}
                >
                  {on ? '✓ ' : ''}
                  {s.label}
                </button>
              )
            })}
          </div>
          {errors.sections && <span className="mt-1 block text-xs text-signal">{errors.sections[0]}</span>}
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label mb-2 block text-[10px] text-mute">URL slug (optional)</span>
            <input className="input" value={form.slug ?? ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto from name" />
          </label>
          <label className="block">
            <span className="label mb-2 block text-[10px] text-mute">Display order</span>
            <input className="input" type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
          </label>
        </div>

        <label className="block">
          <span className="label mb-2 block text-[10px] text-mute">Image URL (optional)</span>
          <input className="input" value={form.image ?? ''} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-bone" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
          Visible in the shop
        </label>

        {category && category.slug !== (form.slug || category.slug) && (
          <p className="text-xs text-sand">Changing the slug also moves its {category.products_count ?? 0} product(s) to the new slug.</p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.ghost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btn.primary}>
            {saving && <Spinner />} Save category
          </button>
        </div>
      </form>
    </div>
  )
}
