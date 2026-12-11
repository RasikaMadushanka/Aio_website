import { ArrowLeft, ImagePlus, Plus, Save, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PriceTag, Spinner } from '../../components/ui/controls'
import { discountPercent, img } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { ApiError, errorText } from '../../services/api'
import { adminApi, type ProductInput } from '../../services/admin'
import { clearCatalogCache } from '../../services/catalog'
import { useUi } from '../../store/ui'
import { btn, ErrorNote, PageHeader, Panel } from './shared'

const EMPTY: ProductInput = {
  collection_id: null,
  name: '',
  description: '',
  materials: '',
  category: 'tshirt',
  gender: 'unisex',
  price: 0,
  compare_price: null,
  rating: 4.5,
  reviews_count: 0,
  stock: 0,
  out_of_stock: false,
  badge: null,
  images: [],
  colors: [{ name: 'Black', hex: '#151515' }],
  sizes: ['S', 'M', 'L', 'XL'],
  model: 'shirt',
  is_featured: false,
  is_active: true,
}

const MODEL_OPTIONS = [
  { value: 'shirt', label: 'T-shirt GLB (recolourable)' },
  { value: '', label: 'None — photography ring only' },
  { value: 'custom', label: 'Custom .glb / .gltf URL' },
]

export default function ProductForm() {
  const { id } = useParams()
  const editing = !!id && id !== 'new'
  const navigate = useNavigate()
  const toast = useUi((s) => s.toast)
  const [form, setForm] = useState<ProductInput>(EMPTY)
  const [imageUrl, setImageUrl] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const { data: collections } = useAsync(adminApi.collections, [])
  const { data: categories } = useAsync(adminApi.categories, [])
  const { data: existing, loading, error } = useAsync(async () => (editing ? adminApi.product(Number(id)) : null), [id])

  useEffect(() => {
    if (existing) {
      const { id: _id, slug: _slug, collection: _c, ...rest } = existing
      setForm(rest)
    }
  }, [existing])

  // Unisex products live in both adult departments.
  const depts = form.gender === 'unisex' ? (['men', 'women'] as const) : ([form.gender] as const)
  const categoriesForDept = (categories ?? []).filter((c) => depts.some((d) => c.sections.includes(d)))
  const deptLabel = { men: 'Men', women: 'Women', kids: 'Kids', unisex: 'Men or Women' }[form.gender]

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const modelMode = form.model && form.model !== 'shirt' ? 'custom' : (form.model ?? '')

  const addImage = () => {
    if (!imageUrl.trim()) return
    set('images', [...form.images, imageUrl.trim()])
    setImageUrl('')
  }

  const upload = async (file: File) => {
    setUploading(true)
    try {
      const url = await adminApi.upload(file)
      set('images', [...form.images, url])
    } catch (e) {
      toast(errorText(e))
    } finally {
      setUploading(false)
    }
  }

  // Sale model: compare_price = regular price, price = what the customer pays.
  const onSale = form.compare_price !== null && form.compare_price !== undefined
  const regular = onSale ? form.compare_price! : form.price
  const saleError = onSale && !(form.price > 0 && form.price < regular) ? 'The sale price must be lower than the regular price.' : ''

  const setRegular = (v: number) => (onSale ? set('compare_price', v) : set('price', v))
  const setDiscount = (pct: number) => set('price', Math.round(regular * (1 - Math.min(95, Math.max(0, pct)) / 100) * 100) / 100)
  const toggleSale = (on: boolean) =>
    setForm((f) => {
      if (on) {
        // Start at 20% off; mark the product with the Sale badge unless it already has one.
        return { ...f, compare_price: f.price, price: Math.round(f.price * 0.8 * 100) / 100, badge: f.badge ?? 'sale' }
      }
      return { ...f, price: f.compare_price ?? f.price, compare_price: null, badge: f.badge === 'sale' ? null : f.badge }
    })

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saleError) {
      toast(saleError)
      return
    }
    setSaving(true)
    setErrors({})
    try {
      const payload = { ...form, model: form.model || null, compare_price: form.compare_price || null }
      if (editing) await adminApi.updateProduct(Number(id), payload)
      else await adminApi.createProduct(payload)
      clearCatalogCache()
      toast(editing ? 'Product updated' : 'Product created')
      navigate('/admin/products')
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.errors)
      toast(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  const err = (k: string) => errors[k]?.[0] ?? Object.entries(errors).find(([key]) => key.startsWith(`${k}.`))?.[1][0]

  if (editing && loading) return <Spinner />
  if (editing && error) return <ErrorNote message={errorText(error)} />

  return (
    <form onSubmit={save}>
      <PageHeader title={editing ? 'Edit product' : 'New product'} sub={editing ? form.name : 'Add a piece to the catalog'}>
        <Link to="/admin/products" className={btn.ghost}>
          <ArrowLeft size={14} /> Back
        </Link>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? <Spinner /> : <Save size={14} />} Save product
        </button>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Details">
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <Field label="Name" error={err('name')} className="md:col-span-2">
                <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
              </Field>
              <Field label="Description" className="md:col-span-2">
                <textarea className="input min-h-28" value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label="Materials" className="md:col-span-2">
                <input className="input" value={form.materials ?? ''} onChange={(e) => set('materials', e.target.value)} />
              </Field>
              <Field label="Department">
                <select className="input bg-ink" value={form.gender} onChange={(e) => set('gender', e.target.value as ProductInput['gender'])}>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  <option value="unisex">Unisex (Men + Women)</option>
                </select>
              </Field>
              <Field label="Category" error={err('category')}>
                <select className="input bg-ink" value={form.category} onChange={(e) => set('category', e.target.value)}>
                  {!categoriesForDept.some((c) => c.slug === form.category) && (
                    <option value={form.category}>{categories?.find((c) => c.slug === form.category)?.name ?? 'Choose a category'}</option>
                  )}
                  {categoriesForDept.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                      {c.is_active ? '' : ' (hidden)'}
                    </option>
                  ))}
                </select>
                {categories && !categoriesForDept.some((c) => c.slug === form.category) && (
                  <span className="mt-1.5 block text-xs text-sand">This category isn’t shown in {deptLabel}. Pick another, or add {deptLabel} to it in Categories.</span>
                )}
                <Link to="/admin/categories" className="mt-1.5 inline-block text-xs text-mute underline-offset-4 hover:text-bone hover:underline">
                  Manage categories →
                </Link>
              </Field>
              <Field label="Collection">
                <select
                  className="input bg-ink"
                  value={form.collection_id ?? ''}
                  onChange={(e) => set('collection_id', e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">— None —</option>
                  {collections?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Badge">
                <select className="input bg-ink" value={form.badge ?? ''} onChange={(e) => set('badge', (e.target.value || null) as ProductInput['badge'])}>
                  <option value="">— None —</option>
                  <option value="new">New arrival</option>
                  <option value="sale">Sale</option>
                  <option value="limited">Limited</option>
                </select>
              </Field>
            </div>
          </Panel>

          <Panel title="Images">
            <div className="p-5">
              {err('images') && <p className="mb-3 text-xs text-signal">{err('images')}</p>}
              <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
                {form.images.map((src, i) => (
                  <div key={`${src}-${i}`} className="group relative aspect-[4/5] overflow-hidden bg-char">
                    <img src={img(src, 300)} alt="" className="h-full w-full object-cover" />
                    {i === 0 && <span className="label absolute left-1 top-1 bg-bone px-1.5 py-0.5 text-[8px] text-ink">Cover</span>}
                    <button
                      type="button"
                      onClick={() => set('images', form.images.filter((_, j) => j !== i))}
                      aria-label="Remove image"
                      className="absolute right-1 top-1 grid h-6 w-6 place-items-center bg-ink/80 opacity-0 transition group-hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="grid aspect-[4/5] place-items-center border border-dashed border-line text-mute hover:border-bone hover:text-bone"
                >
                  {uploading ? <Spinner /> : <span className="flex flex-col items-center gap-2 text-xs"><ImagePlus size={18} /> Upload</span>}
                </button>
                <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
              </div>
              <div className="mt-4 flex gap-2">
                <input className="input" placeholder="…or paste an image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                <button type="button" onClick={addImage} className={btn.ghost}>
                  Add
                </button>
              </div>
            </div>
          </Panel>

          <Panel title="Variants">
            <div className="space-y-6 p-5">
              <div>
                <p className="label mb-3 text-[10px] text-mute">Colours</p>
                <div className="space-y-2">
                  {form.colors.map((c, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="color"
                        value={c.hex}
                        onChange={(e) => set('colors', form.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)))}
                        className="h-11 w-12 shrink-0 cursor-pointer border border-line bg-transparent"
                        aria-label="Colour value"
                      />
                      <input
                        className="input"
                        value={c.name}
                        placeholder="Colour name"
                        onChange={(e) => set('colors', form.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                      />
                      <button
                        type="button"
                        disabled={form.colors.length === 1}
                        onClick={() => set('colors', form.colors.filter((_, j) => j !== i))}
                        className="grid w-11 shrink-0 place-items-center border border-line text-mute hover:text-signal disabled:opacity-30"
                        aria-label="Remove colour"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => set('colors', [...form.colors, { name: '', hex: '#888888' }])} className={`${btn.ghost} mt-3`}>
                  <Plus size={13} /> Add colour
                </button>
                {err('colors') && <p className="mt-2 text-xs text-signal">{err('colors')}</p>}
              </div>
              <Field label="Sizes (comma separated)" error={err('sizes')}>
                <input
                  className="input"
                  value={form.sizes.join(', ')}
                  onChange={(e) => set('sizes', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Price & sale">
            <div className="space-y-4 p-5">
              <Field label={onSale ? 'Regular price ($)' : 'Price ($)'} error={err('price')}>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="0.01"
                  value={regular}
                  onChange={(e) => setRegular(Number(e.target.value))}
                  required
                />
              </Field>
              <Toggle label="Put this item on sale" checked={onSale} onChange={toggleSale} />
              {onSale && (
                <div className="grid grid-cols-2 gap-4 border-l-2 border-signal pl-4">
                  <Field label="Sale price ($)">
                    <input className="input" type="number" min={0} step="0.01" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
                  </Field>
                  <Field label="Discount (%)">
                    <input
                      className="input"
                      type="number"
                      min={1}
                      max={95}
                      value={discountPercent(form)}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                    />
                  </Field>
                  {saleError && <p className="col-span-2 text-xs text-signal">{saleError}</p>}
                </div>
              )}
              <div className="border border-dashed border-line p-3">
                <p className="label mb-2 text-[9px] text-mute">Shop shows</p>
                <PriceTag price={form.price} compare={form.compare_price} size="lg" />
              </div>
            </div>
          </Panel>

          <Panel title="Stock & rating">
            <div className="grid grid-cols-2 gap-4 p-5">
              <Field label="Stock" error={err('stock')}>
                <input className="input" type="number" min={0} value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} required />
              </Field>
              <Field label="Rating">
                <input className="input" type="number" min={0} max={5} step="0.1" value={form.rating} onChange={(e) => set('rating', Number(e.target.value))} />
              </Field>
            </div>
          </Panel>

          <Panel title="3D presentation">
            <div className="space-y-4 p-5">
              <Field label="Viewer model">
                <select
                  className="input bg-ink"
                  value={modelMode}
                  onChange={(e) => set('model', e.target.value === 'custom' ? '/models/' : e.target.value || null)}
                >
                  {MODEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              {modelMode === 'custom' && (
                <Field label="GLB / GLTF URL" error={err('model')}>
                  <input className="input" value={form.model ?? ''} onChange={(e) => set('model', e.target.value)} placeholder="/models/hoodie.glb" />
                </Field>
              )}
              <p className="text-xs leading-relaxed text-mute">
                Every product also gets a 360° “Lookbook” ring built from its photos. If a model fails to load, shoppers see the cover photo instead.
              </p>
            </div>
          </Panel>

          <Panel title="Visibility">
            <div className="space-y-3 p-5">
              <Toggle label="Mark as out of stock" checked={!!form.out_of_stock} onChange={(v) => set('out_of_stock', v)} />
              <Toggle label="Active in storefront" checked={!!form.is_active} onChange={(v) => set('is_active', v)} />
              <Toggle label="Featured on home page" checked={form.is_featured} onChange={(v) => set('is_featured', v)} />
            </div>
          </Panel>
        </div>
      </div>
    </form>
  )
}

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label mb-2 block text-[10px] text-mute">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-signal">{error}</span>}
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-bone' : 'bg-graphite'}`}
      >
        <span className={`absolute top-1 h-4 w-4 rounded-full transition-all ${checked ? 'left-6 bg-ink' : 'left-1 bg-mute'}`} />
      </button>
    </label>
  )
}
