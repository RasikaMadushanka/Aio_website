import { ImagePlus, Save, Search, ShieldCheck, Trash2, UserPlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Logo, Spinner } from '../../components/ui/controls'
import { useAsync } from '../../hooks/useAsync'
import { ApiError, errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import { useAdminAuth } from '../../store/auth'
import { useSettings } from '../../store/settings'
import { useUi } from '../../store/ui'
import type { District } from '../../types'
import { btn, ErrorNote, PageHeader, Panel, td, th } from './shared'

/* ----------------------------- Shipping ------------------------------ */

export function Shipping() {
  const { data, loading, error, reload } = useAsync(adminApi.districts, [])
  const [rows, setRows] = useState<District[]>([])
  const [bulk, setBulk] = useState('')
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const settings = useSettings()
  const [freeFrom, setFreeFrom] = useState(settings.free_shipping_from)
  const toast = useUi((s) => s.toast)

  useEffect(() => {
    if (data) setRows(data)
  }, [data])
  useEffect(() => setFreeFrom(settings.free_shipping_from), [settings.free_shipping_from])

  const update = (id: number, patch: Partial<District>) => setRows((r) => r.map((d) => (d.id === id ? { ...d, ...patch } : d)))

  const save = async () => {
    setSaving(true)
    try {
      const [districts, s] = await Promise.all([
        adminApi.updateDistricts(rows),
        adminApi.updateSettings({ store_name: settings.store_name, free_shipping_from: freeFrom }),
      ])
      setRows(districts)
      settings.apply(s)
      useSettings.setState({ districts: districts.filter((d) => d.is_active) })
      toast('Shipping rates saved')
    } catch (e) {
      toast(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  const isChanged = (d: District) => {
    const o = data?.find((x) => x.id === d.id)
    return !!o && (o.shipping_fee !== d.shipping_fee || o.delivery_days !== d.delivery_days || o.is_active !== d.is_active)
  }
  const changedCount = rows.filter(isChanged).length
  const q = query.toLowerCase().trim()
  const visible = rows.filter((d) => !q || d.name.toLowerCase().includes(q) || d.province.toLowerCase().includes(q))
  const provinces = [...new Set(visible.map((d) => d.province))]

  return (
    <>
      <PageHeader title="Delivery fees" sub="Set the delivery fee customers pay for each district. Changes apply to checkout immediately after saving.">
        {changedCount > 0 && <span className="label self-center text-[10px] text-sand">{changedCount} unsaved change{changedCount > 1 ? 's' : ''}</span>}
        <button onClick={save} disabled={saving || loading} className={btn.primary}>
          {saving ? <Spinner /> : <Save size={14} />} Save fees
        </button>
      </PageHeader>
      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <Panel title="Free delivery">
          <div className="flex items-end gap-3 p-5">
            <label className="flex-1">
              <span className="label mb-2 block text-[10px] text-mute">Free delivery when the order subtotal reaches ($)</span>
              <input className="input" type="number" min={0} value={freeFrom} onChange={(e) => setFreeFrom(Number(e.target.value))} />
            </label>
          </div>
          <p className="px-5 pb-5 text-xs text-mute">Set to 0 to always charge the district rate.</p>
        </Panel>
        <Panel title="Set all at once">
          <div className="flex items-end gap-3 p-5">
            <label className="flex-1">
              <span className="label mb-2 block text-[10px] text-mute">Fee for every district ($)</span>
              <input className="input" type="number" min={0} step="0.5" value={bulk} onChange={(e) => setBulk(e.target.value)} />
            </label>
            <button
              className={btn.ghost}
              disabled={bulk === ''}
              onClick={() => setRows((r) => r.map((d) => ({ ...d, shipping_fee: Number(bulk) })))}
            >
              Apply
            </button>
          </div>
          <p className="px-5 pb-5 text-xs text-mute">Then fine-tune individual districts below and save.</p>
        </Panel>
      </div>

      <div className="mb-4 flex max-w-sm items-center border border-line focus-within:border-bone">
        <Search size={14} className="ml-3 text-mute" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a district or province" className="w-full bg-transparent px-3 py-2.5 text-sm outline-none" />
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-6">
          {provinces.map((province) => (
            <Panel key={province} title={`${province} Province`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px]">
                  <thead className="border-b border-line">
                    <tr>
                      <th className={th}>District</th>
                      <th className={th}>Delivery fee ($)</th>
                      <th className={th}>Delivery days</th>
                      <th className={th}>Deliver here</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {visible
                      .filter((d) => d.province === province)
                      .map((d) => (
                        <tr key={d.id} className={`${d.is_active ? '' : 'opacity-50'} ${isChanged(d) ? 'bg-sand/5' : ''}`}>
                          <td className={td}>
                            {d.name}
                            {isChanged(d) && <span className="label ml-2 text-[9px] text-sand">edited</span>}
                          </td>
                          <td className={td}>
                            <input
                              type="number"
                              min={0}
                              step="0.5"
                              value={d.shipping_fee}
                              onChange={(e) => update(d.id, { shipping_fee: Number(e.target.value) })}
                              className="input w-28 py-2"
                              aria-label={`Delivery fee for ${d.name}`}
                            />
                          </td>
                          <td className={td}>
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={d.delivery_days}
                              onChange={(e) => update(d.id, { delivery_days: Number(e.target.value) })}
                              className="input w-20 py-2"
                              aria-label={`Delivery days for ${d.name}`}
                            />
                          </td>
                          <td className={td}>
                            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                              <input type="checkbox" className="accent-bone" checked={!!d.is_active} onChange={(e) => update(d.id, { is_active: e.target.checked })} />
                              {d.is_active ? 'Yes' : 'Paused'}
                            </label>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  )
}

/* ----------------------------- Admin team ---------------------------- */

const EMPTY_ADMIN = { name: '', email: '', password: '', password_confirmation: '' }

export function AdminTeam() {
  const { data, loading, error, reload } = useAsync(adminApi.admins, [])
  const me = useAdminAuth((s) => s.user)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_ADMIN)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const toast = useUi((s) => s.toast)

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      await adminApi.createAdmin(form)
      toast(`${form.name} can now sign in at /loginadmin`)
      setForm(EMPTY_ADMIN)
      setOpen(false)
      reload()
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.errors)
      toast(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: number, name: string) => {
    if (!confirm(`Remove ${name}'s admin access? Their account will be deleted.`)) return
    try {
      await adminApi.deleteAdmin(id)
      toast('Admin removed')
      reload()
    } catch (e) {
      toast(errorText(e))
    }
  }

  return (
    <>
      <PageHeader title="Admin Team" sub="People who can sign in at /loginadmin and manage the store">
        <button onClick={() => setOpen(true)} className={btn.primary}>
          <UserPlus size={14} /> New admin
        </button>
      </PageHeader>
      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <ul className="divide-y divide-line">
            {data?.map((a) => (
              <li key={a.id} className="flex items-center gap-4 px-5 py-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-graphite text-sm">
                  {a.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    {a.name} {a.id === me?.id && <span className="label ml-2 text-[9px] text-sand">You</span>}
                  </p>
                  <p className="text-xs text-mute">{a.email}</p>
                </div>
                <span className="label hidden items-center gap-1 text-[10px] text-mute md:inline-flex">
                  <ShieldCheck size={12} /> Admin since {a.created_at ? new Date(a.created_at).toLocaleDateString() : '—'}
                </span>
                {a.id !== me?.id && (
                  <button
                    onClick={() => remove(a.id, a.name)}
                    aria-label={`Remove ${a.name}`}
                    className="grid h-8 w-8 place-items-center border border-line text-mute hover:border-signal hover:text-signal"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={create} onClick={(e) => e.stopPropagation()} className="frame w-full max-w-md space-y-4 bg-ink p-6">
            <div className="flex items-center justify-between">
              <h2 className="display text-3xl">New admin</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {(
              [
                ['name', 'Full name', 'text'],
                ['email', 'Email', 'email'],
                ['password', 'Password (min 8, letters + numbers)', 'password'],
                ['password_confirmation', 'Confirm password', 'password'],
              ] as const
            ).map(([key, label, type]) => (
              <label key={key} className="block">
                <span className="label mb-2 block text-[10px] text-mute">{label}</span>
                <input
                  className="input"
                  type={type}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  required
                  autoComplete={type === 'password' ? 'new-password' : 'off'}
                />
                {errors[key] && <span className="mt-1 block text-xs text-signal">{errors[key][0]}</span>}
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className={btn.ghost}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btn.primary}>
                {saving && <Spinner />} Create admin
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

/* ------------------------------ Settings ----------------------------- */

type ContactKey =
  | 'footer_tagline'
  | 'support_hours'
  | 'contact_email'
  | 'contact_phone'
  | 'contact_whatsapp'
  | 'contact_address'
  | 'social_instagram'
  | 'social_facebook'
  | 'social_tiktok'
  | 'social_youtube'

const CONTACT_FIELDS: { key: ContactKey; label: string; placeholder: string; wide?: boolean; multiline?: boolean; type?: string }[] = [
  { key: 'footer_tagline', label: 'Footer headline (Enter = new line)', placeholder: 'Garments made slowly,\nfor lives lived fully.', wide: true, multiline: true },
  { key: 'support_hours', label: 'Support hours', placeholder: 'Customer support is open Monday to Saturday, 9am – 7pm.', wide: true },
  { key: 'contact_email', label: 'Support email', placeholder: 'care@yourstore.com', type: 'email' },
  { key: 'contact_phone', label: 'Contact number', placeholder: '+94 11 234 5678', type: 'tel' },
  { key: 'contact_whatsapp', label: 'WhatsApp number (optional)', placeholder: '+94 77 123 4567', type: 'tel' },
  { key: 'contact_address', label: 'Address / city', placeholder: 'Colombo, Sri Lanka' },
  { key: 'social_instagram', label: 'Instagram link', placeholder: 'https://instagram.com/yourstore', type: 'url' },
  { key: 'social_facebook', label: 'Facebook link', placeholder: 'https://facebook.com/yourstore', type: 'url' },
  { key: 'social_tiktok', label: 'TikTok link', placeholder: 'https://tiktok.com/@yourstore', type: 'url' },
  { key: 'social_youtube', label: 'YouTube link', placeholder: 'https://youtube.com/@yourstore', type: 'url' },
]

export function StoreSettingsPage() {
  const settings = useSettings()
  const [name, setName] = useState(settings.store_name)
  const pickContact = () => Object.fromEntries(CONTACT_FIELDS.map((f) => [f.key, settings[f.key] ?? ''])) as Record<ContactKey, string>
  const [contact, setContact] = useState(pickContact)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const toast = useUi((s) => s.toast)

  useEffect(() => setName(settings.store_name), [settings.store_name])
  // Refill the contact form once settings arrive from the API.
  useEffect(() => setContact(pickContact()), [settings.loaded]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const save = async (removeLogo = false) => {
    setSaving(true)
    try {
      const s = await adminApi.updateSettings({
        store_name: name.trim() || 'aio clothing',
        ...Object.fromEntries(Object.entries(contact).map(([k, v]) => [k, v.trim() || null])),
        logo: removeLogo ? null : file,
        remove_logo: removeLogo,
      })
      settings.apply(s)
      setFile(null)
      setErrors({})
      toast(removeLogo ? 'Logo removed' : 'Settings saved')
    } catch (e) {
      if (e instanceof ApiError) setErrors(e.errors)
      toast(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  const current = preview ?? settings.logo_url

  return (
    <>
      <PageHeader title="Settings" sub="Logo, store name and the contact details shown in the footer and on the About page">
        <button onClick={() => save()} disabled={saving} className={btn.primary}>
          {saving ? <Spinner /> : <Save size={14} />} Save
        </button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Brand">
          <div className="space-y-6 p-5">
            <label className="block">
              <span className="label mb-2 block text-[10px] text-mute">Store name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </label>

            <div>
              <span className="label mb-2 block text-[10px] text-mute">Logo (PNG, SVG, JPG or WebP · max 2MB)</span>
              <button
                type="button"
                onClick={() => input.current?.click()}
                className="grid h-36 w-full place-items-center border border-dashed border-line text-mute transition-colors hover:border-bone hover:text-bone"
              >
                {current ? (
                  <img src={current} alt="Logo preview" className="max-h-24 max-w-[80%] object-contain" />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-xs">
                    <ImagePlus size={20} /> Click to upload your logo
                  </span>
                )}
              </button>
              <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <div className="mt-3 flex gap-2">
                {file && <span className="text-xs text-sand">New logo selected — press Save to publish it.</span>}
                {settings.logo_url && !file && (
                  <button type="button" onClick={() => save(true)} className="label text-[10px] text-mute hover:text-signal">
                    Remove logo
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-mute">Tip: a light-coloured logo on a transparent background looks best on the dark theme.</p>
            </div>
          </div>
        </Panel>

        <Panel title="Preview">
          <div className="space-y-4 p-5">
            <div className="flex h-20 items-center justify-between border border-line bg-ink px-5">
              {preview ? <img src={preview} alt="" className="h-9 w-auto object-contain" /> : <Logo className="text-lg" />}
              <span className="label text-[10px] text-mute">Navbar</span>
            </div>
            <div className="flex h-20 items-center justify-between border border-line bg-char px-5">
              {preview ? <img src={preview} alt="" className="h-8 w-auto object-contain" /> : <Logo className="text-base" />}
              <span className="label text-[10px] text-mute">Admin sidebar</span>
            </div>
            <p className="text-xs text-mute">The logo is also used as the browser-tab icon.</p>
          </div>
        </Panel>

        <Panel title="Contact details & footer" className="lg:col-span-2">
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {CONTACT_FIELDS.map((f) => (
              <label key={f.key} className={`block ${f.wide ? 'md:col-span-2' : ''}`}>
                <span className="label mb-2 block text-[10px] text-mute">{f.label}</span>
                {f.multiline ? (
                  <textarea
                    className="input min-h-20"
                    value={contact[f.key]}
                    placeholder={f.placeholder}
                    onChange={(e) => setContact({ ...contact, [f.key]: e.target.value })}
                  />
                ) : (
                  <input
                    className="input"
                    type={f.type ?? 'text'}
                    value={contact[f.key]}
                    placeholder={f.placeholder}
                    onChange={(e) => setContact({ ...contact, [f.key]: e.target.value })}
                  />
                )}
                {errors[f.key] && <span className="mt-1 block text-xs text-signal">{errors[f.key][0]}</span>}
              </label>
            ))}
            <p className="text-xs text-mute md:col-span-2">
              Leave a field empty to hide it. Social links appear in the footer only when filled in. Press <span className="text-bone">Save</span> at the top to publish.
            </p>
          </div>
        </Panel>
      </div>
    </>
  )
}
