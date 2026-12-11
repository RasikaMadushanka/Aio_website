import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo, Spinner } from '../../components/ui/controls'
import { errorText } from '../../services/api'
import { adminLogin } from '../../services/auth'
import { useAdminAuth } from '../../store/auth'
import { useSettings } from '../../store/settings'

/** Hidden admin entrance — only reachable by typing /loginadmin. */
export default function AdminLogin() {
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin'
  const { user, ready, bootstrap, setUser } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const loadSettings = useSettings((s) => s.load)
  useEffect(() => {
    if (!ready) bootstrap()
    loadSettings()
  }, [ready, bootstrap, loadSettings])
  useEffect(() => {
    if (user) navigate(from, { replace: true })
  }, [user, from, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      setUser(await adminLogin(email, password))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-4 text-bone">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_40%,rgba(200,184,160,0.12),transparent_70%)]" />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#f2f0eb_1px,transparent_1px),linear-gradient(90deg,#f2f0eb_1px,transparent_1px)] [background-size:56px_56px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="mb-10 flex items-center justify-between">
          <Logo className="text-lg" />
          <span className="label inline-flex items-center gap-1.5 text-[10px] text-sand">
            <ShieldCheck size={12} /> Restricted
          </span>
        </div>

        <div className="frame bg-char/70 p-8 backdrop-blur">
          <p className="label mb-3 text-mute">Admin Console</p>
          <h1 className="display text-5xl">Sign in</h1>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block">
              <span className="label mb-2 block text-[10px] text-mute">Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
            </label>
            <label className="block">
              <span className="label mb-2 block text-[10px] text-mute">Password</span>
              <div className="relative">
                <input
                  className="input pr-11"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-mute hover:text-bone"
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>
            {error && <p className="border border-signal/40 bg-signal/10 p-3 text-xs text-signal">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="label flex w-full items-center justify-between bg-bone px-5 py-4 text-ink transition-colors hover:bg-sand disabled:opacity-60"
            >
              {busy ? <Spinner /> : 'Enter console'} <ArrowRight size={14} />
            </button>
          </form>
        </div>

        <div className="mt-6 flex justify-between text-xs text-mute">
          <span>Demo: admin@aio.test / Admin@12345</span>
          <Link to="/" className="hover:text-bone">
            ← Storefront
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
