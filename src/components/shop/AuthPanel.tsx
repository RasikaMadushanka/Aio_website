import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { errorText } from '../../services/api'
import * as auth from '../../services/auth'
import { useCustomerAuth } from '../../store/auth'
import { Spinner } from '../ui/controls'

export type AuthMode = 'login' | 'register'

/** Sign in / create account tabs. Used on /account and as the checkout gate. */
export function AuthPanel({
  mode,
  onModeChange,
  submitLabel,
}: {
  mode: AuthMode
  onModeChange: (m: AuthMode) => void
  /** Overrides the button text, e.g. "Sign in & continue". */
  submitLabel?: (m: AuthMode) => string
}) {
  const setUser = useCustomerAuth((s) => s.setUser)
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user =
        mode === 'login'
          ? await auth.login(form.email, form.password)
          : await auth.register(form.name, form.email, form.password, form.password_confirmation)
      setUser(user)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div className="mb-8 flex border-b border-line" role="tablist">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              onModeChange(m)
              setError('')
            }}
            className={`label relative flex-1 pb-3 ${mode === m ? 'text-bone' : 'text-mute'}`}
          >
            <span>{m === 'login' ? 'Sign in' : 'Create account'}</span>
            {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-x-0 -bottom-px h-px bg-bone" />}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <input className="input" placeholder="Full name" value={form.name} onChange={set('name')} required autoComplete="name" />
            </motion.div>
          )}
        </AnimatePresence>
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={set('email')} required autoComplete="email" />
        <input
          className="input"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={set('password')}
          required
          minLength={mode === 'register' ? 8 : undefined}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
        {mode === 'register' && (
          <input
            className="input"
            type="password"
            placeholder="Confirm password"
            value={form.password_confirmation}
            onChange={set('password_confirmation')}
            required
            autoComplete="new-password"
          />
        )}
        {error && <p className="text-xs text-signal">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="label flex w-full items-center justify-center gap-3 bg-bone py-4 text-ink transition-colors hover:bg-sand disabled:opacity-60"
        >
          {busy && <Spinner />}
          <span>{submitLabel ? submitLabel(mode) : mode === 'login' ? 'Sign in' : 'Create account'}</span>
        </button>
      </form>
      <p className="mt-6 text-xs text-mute">Demo customer: customer@aio.test / Customer@123</p>
    </div>
  )
}
