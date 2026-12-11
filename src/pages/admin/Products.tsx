import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PriceTag, Spinner } from '../../components/ui/controls'
import { img } from '../../data/format'
import { categoryName } from '../../store/settings'
import { useAsync } from '../../hooks/useAsync'
import { errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import { clearCatalogCache } from '../../services/catalog'
import { useUi } from '../../store/ui'
import type { Product } from '../../types'
import { btn, ErrorNote, PageHeader, Panel, td, th } from './shared'

export default function Products() {
  const { data, loading, error, reload, setData } = useAsync(() => adminApi.products(), [])
  const [query, setQuery] = useState('')
  const toast = useUi((s) => s.toast)

  const list = useMemo(() => {
    const q = query.toLowerCase().trim()
    return (data ?? []).filter((p) => !q || `${p.name} ${p.category}`.toLowerCase().includes(q))
  }, [data, query])

  const toggleStock = async (p: Product) => {
    const next = !p.out_of_stock
    setData((d) => d?.map((x) => (x.id === p.id ? { ...x, out_of_stock: next } : x)) ?? null) // optimistic
    try {
      await adminApi.setStockStatus(p.id, next)
      clearCatalogCache()
      toast(`${p.name} marked ${next ? 'out of stock' : 'in stock'}`)
    } catch (e) {
      setData((d) => d?.map((x) => (x.id === p.id ? { ...x, out_of_stock: !next } : x)) ?? null)
      toast(errorText(e))
    }
  }

  const remove = async (id: number, name: string) => {
    if (!confirm(`Delete “${name}”? This cannot be undone.`)) return
    try {
      await adminApi.deleteProduct(id)
      setData((d) => d?.filter((p) => p.id !== id) ?? null)
      clearCatalogCache()
      toast('Product deleted')
    } catch (e) {
      toast(errorText(e))
    }
  }

  return (
    <>
      <PageHeader title="Products" sub={`${data?.length ?? 0} products in the catalog`}>
        <Link to="/admin/products/new" className={btn.primary}>
          <Plus size={14} /> New product
        </Link>
      </PageHeader>

      <div className="mb-4 flex max-w-sm items-center border border-line focus-within:border-bone">
        <Search size={14} className="ml-3 text-mute" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full bg-transparent px-3 py-2.5 text-sm outline-none" />
      </div>

      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px]">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Product</th>
                  <th className={th}>Category</th>
                  <th className={th}>Price</th>
                  <th className={th}>Stock</th>
                  <th className={th}>Availability</th>
                  <th className={th}>3D model</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <img src={img(p.images[0], 100)} alt="" className="h-12 w-10 object-cover" />
                        <div>
                          <p>{p.name}</p>
                          <div className="mt-1 flex gap-1">
                            {p.colors.map((c) => (
                              <span key={c.name} title={c.name} className="h-2.5 w-2.5 rounded-full" style={{ background: c.hex }} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={`${td} text-mute`}>
                      {categoryName(p.category)} · <span className="capitalize">{p.gender}</span>
                    </td>
                    <td className={`${td} tabular-nums`}>
                      <PriceTag price={p.price} compare={p.compare_price} />
                    </td>
                    <td className={`${td} tabular-nums ${p.stock < 10 ? 'text-amber-200' : ''}`}>
                      {p.stock}
                      {p.stock < 10 && <span className="ml-1 text-xs">low</span>}
                    </td>
                    <td className={td}>
                      <button
                        onClick={() => toggleStock(p)}
                        role="switch"
                        aria-checked={!p.out_of_stock}
                        aria-label={`${p.name}: ${p.out_of_stock ? 'out of stock' : 'in stock'}. Click to change.`}
                        className={`inline-flex items-center gap-2 border px-2.5 py-1.5 text-xs transition-colors ${
                          p.out_of_stock ? 'border-red-400/40 text-red-200 hover:bg-red-400/10' : 'border-emerald-400/30 text-emerald-200 hover:bg-emerald-400/10'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${p.out_of_stock ? 'bg-red-400' : 'bg-emerald-400'}`} />
                        {p.out_of_stock ? 'Out of stock' : 'In stock'}
                      </button>
                    </td>
                    <td className={`${td} text-xs text-mute`}>{p.model ?? 'Photo ring'}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${p.is_active ? 'text-emerald-200' : 'text-mute'}`}>{p.is_active ? 'Active' : 'Hidden'}</span>
                        <Badge badge={p.badge} />
                      </div>
                    </td>
                    <td className={`${td} text-right`}>
                      <div className="inline-flex gap-1">
                        <Link to={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} className="grid h-8 w-8 place-items-center border border-line hover:border-bone">
                          <Pencil size={13} />
                        </Link>
                        <button
                          onClick={() => remove(p.id, p.name)}
                          aria-label={`Delete ${p.name}`}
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
    </>
  )
}
