import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Spinner } from '../../components/ui/controls'
import { img } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { errorText } from '../../services/api'
import { adminApi, type CollectionInput } from '../../services/admin'
import { clearCatalogCache } from '../../services/catalog'
import { useUi } from '../../store/ui'
import type { Collection } from '../../types'
import { btn, ErrorNote, PageHeader } from './shared'

const EMPTY: CollectionInput = { name: '', tagline: '', description: '', image: '', is_active: true }

export default function CollectionsAdmin() {
  const { data, loading, error, reload } = useAsync(adminApi.collections, [])
  const [editing, setEditing] = useState<Collection | 'new' | null>(null)
  const toast = useUi((s) => s.toast)

  const remove = async (c: Collection) => {
    if (!confirm(`Delete collection “${c.name}”? Its products stay in the catalog.`)) return
    try {
      await adminApi.deleteCollection(c.id)
      clearCatalogCache()
      toast('Collection deleted')
      reload()
    } catch (e) {
      toast(errorText(e))
    }
  }

  return (
    <>
      <PageHeader title="Collections" sub="Group products into editorial stories">
        <button onClick={() => setEditing('new')} className={btn.primary}>
          <Plus size={14} /> New collection
        </button>
      </PageHeader>
      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data?.map((c) => (
            <article key={c.id} className="frame overflow-hidden bg-char/40">
              <div className="relative aspect-[16/9] bg-char">
                {c.image && <img src={img(c.image, 600)} alt="" className="h-full w-full object-cover" />}
                {!c.is_active && <span className="label absolute left-3 top-3 bg-ink px-2 py-1 text-[9px] text-mute">Hidden</span>}
              </div>
              <div className="flex items-start justify-between gap-3 p-5">
                <div>
                  <h2 className="display text-2xl">{c.name}</h2>
                  <p className="mt-1 text-sm text-mute">{c.tagline}</p>
                  <p className="label mt-3 text-[10px] text-mute">{c.products_count ?? 0} products</p>
                </div>
                <div className="flex gap-1">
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
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <CollectionModal
          collection={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            clearCatalogCache()
            reload()
          }}
        />
      )}
    </>
  )
}

function CollectionModal({ collection, onClose, onSaved }: { collection: Collection | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<CollectionInput>(
    collection
      ? { name: collection.name, tagline: collection.tagline, description: collection.description, image: collection.image, is_active: collection.is_active ?? true }
      : EMPTY,
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const toast = useUi((s) => s.toast)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (collection) await adminApi.updateCollection(collection.id, form)
      else await adminApi.createCollection(form)
      toast(collection ? 'Collection updated' : 'Collection created')
      onSaved()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="frame w-full max-w-lg space-y-4 bg-ink p-6">
        <div className="flex items-center justify-between">
          <h2 className="display text-3xl">{collection ? 'Edit collection' : 'New collection'}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" placeholder="Tagline" value={form.tagline ?? ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        <textarea
          className="input min-h-24"
          placeholder="Description"
          value={form.description ?? ''}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <input className="input" placeholder="Cover image URL" value={form.image ?? ''} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-bone" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
          Visible in storefront
        </label>
        {error && <p className="text-xs text-signal">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.ghost}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btn.primary}>
            {saving && <Spinner />} Save
          </button>
        </div>
      </form>
    </div>
  )
}
