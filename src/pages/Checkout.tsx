import { CreditCard, Lock, Truck, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Spinner } from '../components/ui/controls'
import { img, money } from '../data/format'
import { ApiError, errorText } from '../services/api'
import { placeOrder, shippingFor } from '../services/orders'
import { cartSubtotal, useCart } from '../store/cart'
import { useCustomerAuth } from '../store/auth'
import { useSettings } from '../store/settings'
import { AuthPanel, type AuthMode } from '../components/shop/AuthPanel'
import type { CheckoutPayload } from '../types'

type Form = Omit<CheckoutPayload, 'items'>

export default function Checkout() {
  const { items, clear } = useCart()
  const user = useCustomerAuth((s) => s.user)
  const authReady = useCustomerAuth((s) => s.ready)
  const { districts, free_shipping_from: freeFrom, load: loadSettings } = useSettings()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    district_id: '',
    payment_method: 'cod',
    notes: '',
  })

  useEffect(() => {
    loadSettings()
  }, [loadSettings])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, customer_name: f.customer_name || user.name, customer_email: f.customer_email || user.email }))
  }, [user])

  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />
  if (!authReady)
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <Spinner />
      </div>
    )
  // Orders belong to an account so customers can always find and track them.
  if (!user) return <CheckoutGate />

  const subtotal = cartSubtotal(items)
  const district = districts.find((d) => d.id === form.district_id)
  const shipping = shippingFor(subtotal, district, freeFrom)
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  // Group the district dropdown by province.
  const byProvince = districts.reduce<Record<string, typeof districts>>((acc, d) => {
    ;(acc[d.province] ??= []).push(d)
    return acc
  }, {})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.customer_name.trim()) e.customer_name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.customer_email)) e.customer_email = 'Enter a valid email.'
    if (form.customer_phone.replace(/\D/g, '').length < 9) e.customer_phone = 'Enter a phone number the courier can call.'
    if (!form.shipping_address.trim()) e.shipping_address = 'Enter your street address.'
    if (!form.city.trim()) e.city = 'Enter your city or town.'
    if (!form.district_id) e.district_id = 'Choose your district.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const order = await placeOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
      })
      clear()
      navigate(`/order/${order.number}`, { state: { order } })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // Session expired: send the shopper back through the sign-in step.
        useCustomerAuth.getState().setUser(null)
      } else if (err instanceof ApiError && err.isNetwork) {
        setServerError('Our store server is offline right now, so the order could not be placed. Please try again shortly.')
      } else {
        setServerError(errorText(err))
        if (err instanceof ApiError) {
          setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v[0]])))
        }
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="container-x pb-24 pt-28 md:pt-36">
      <h1 className="display mb-12 text-6xl md:text-8xl">Checkout</h1>
      <form onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          <fieldset className="space-y-4">
            <legend className="label mb-4 text-mute">01 — Contact</legend>
            <Field label="Full name" error={errors.customer_name}>
              <input className="input" value={form.customer_name} onChange={set('customer_name')} autoComplete="name" />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Email" error={errors.customer_email}>
                <input className="input" type="email" value={form.customer_email} onChange={set('customer_email')} autoComplete="email" />
              </Field>
              <Field label="Phone" error={errors.customer_phone}>
                <input className="input" value={form.customer_phone} onChange={set('customer_phone')} autoComplete="tel" placeholder="07X XXX XXXX" />
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="label mb-4 text-mute">02 — Delivery</legend>
            <Field label="Street address" error={errors.shipping_address}>
              <input className="input" value={form.shipping_address} onChange={set('shipping_address')} autoComplete="street-address" />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="City / town" error={errors.city}>
                <input className="input" value={form.city} onChange={set('city')} autoComplete="address-level2" />
              </Field>
              <Field label="District" error={errors.district_id}>
                <select
                  className="input bg-ink"
                  value={form.district_id}
                  onChange={(e) => setForm((f) => ({ ...f, district_id: e.target.value ? Number(e.target.value) : '' }))}
                >
                  <option value="">Select district</option>
                  {Object.entries(byProvince).map(([province, list]) => (
                    <optgroup key={province} label={`${province} Province`}>
                      {list.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} — {money(d.shipping_fee)}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>
            </div>
            {district && (
              <p className="flex items-center gap-2 border border-line px-4 py-3 text-sm text-mute">
                <Truck size={15} className="text-sand" />
                Delivery to {district.name}: <span className="text-bone">{shipping === 0 ? 'Free' : money(shipping)}</span> · arrives in about{' '}
                {district.delivery_days} {district.delivery_days === 1 ? 'day' : 'days'}
              </p>
            )}
            <Field label="Order notes (optional)">
              <textarea className="input min-h-24" value={form.notes} onChange={set('notes')} />
            </Field>
          </fieldset>

          <fieldset>
            <legend className="label mb-4 text-mute">03 — Payment</legend>
            <div className="grid gap-3 md:grid-cols-2">
              {[
                { v: 'cod' as const, label: 'Cash on delivery', icon: Wallet },
                { v: 'card' as const, label: 'Card on delivery', icon: CreditCard },
              ].map(({ v, label, icon: Icon }) => (
                <label
                  key={v}
                  className={`flex cursor-pointer items-center gap-3 border p-4 transition-colors ${
                    form.payment_method === v ? 'border-bone' : 'border-line hover:border-bone/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    className="accent-bone"
                    checked={form.payment_method === v}
                    onChange={() => setForm((f) => ({ ...f, payment_method: v }))}
                  />
                  <Icon size={16} strokeWidth={1.5} />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="lg:col-span-5">
          <div className="frame sticky top-28 p-6">
            <p className="label mb-5 text-mute">Your order</p>
            <ul className="max-h-72 space-y-4 overflow-y-auto pr-1" data-lenis-prevent>
              {items.map((i) => (
                <li key={i.key} className="flex gap-4">
                  <div className="relative h-20 w-16 shrink-0 bg-char">
                    <img src={img(i.image, 200)} alt="" className="h-full w-full object-cover" />
                    <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-bone text-[10px] text-ink">
                      {i.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{i.name}</p>
                    <p className="label mt-1 text-[10px] text-mute">
                      {i.color} · {i.size}
                    </p>
                  </div>
                  <p className="text-sm">{money(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between text-mute">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-mute">
                <span>Delivery{district ? ` · ${district.name}` : ''}</span>
                <span>{!district ? 'Select district' : shipping === 0 ? 'Free' : money(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg">
                <span>Total</span>
                <span>{money(subtotal + shipping)}</span>
              </div>
            </div>
            {serverError && <p className="mt-4 border border-signal/40 bg-signal/10 p-3 text-xs text-signal">{serverError}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="label mt-6 flex w-full items-center justify-center gap-3 bg-bone px-5 py-4 text-ink transition-colors hover:bg-sand disabled:opacity-60"
            >
              {submitting ? <Spinner /> : <Lock size={13} />} Place order · {money(subtotal + shipping)}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}

function CheckoutGate() {
  const [mode, setMode] = useState<AuthMode>('login')
  const items = useCart((s) => s.items)
  const subtotal = cartSubtotal(items)

  return (
    <div className="container-x pb-24 pt-28 md:pt-36">
      <p className="label mb-4 text-mute">Step 1 of 2 · Account</p>
      <h1 className="display mb-4 text-6xl md:text-8xl">Sign in to check out</h1>
      <p className="mb-12 max-w-xl text-sm text-mute">
        Sign in or create a free account to place your order. Your bag is saved, and you can track every order — processing, packing,
        delivery and hand-over — from your account.
      </p>
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="frame p-6 md:p-8 lg:col-span-7">
          <AuthPanel mode={mode} onModeChange={setMode} submitLabel={(m) => (m === 'login' ? 'Sign in & continue' : 'Create account & continue')} />
        </div>
        <aside className="lg:col-span-5">
          <div className="frame p-6">
            <p className="label mb-5 text-mute">Your bag · {items.length} {items.length === 1 ? 'item' : 'items'}</p>
            <ul className="space-y-4">
              {items.map((i) => (
                <li key={i.key} className="flex items-center gap-4">
                  <img src={img(i.image, 160)} alt="" className="h-16 w-12 shrink-0 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{i.name}</p>
                    <p className="label text-[10px] text-mute">
                      {i.color} · {i.size} · ×{i.quantity}
                    </p>
                  </div>
                  <p className="text-sm">{money(i.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-between border-t border-line pt-4">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-mute">Delivery is calculated by district in the next step.</p>
            <Link to="/cart" className="label mt-5 inline-block text-[10px] text-mute hover:text-bone">← Edit bag</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label mb-2 block text-[10px] text-mute">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-signal">{error}</span>}
    </label>
  )
}
