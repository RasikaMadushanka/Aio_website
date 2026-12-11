import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { SplitText } from '../animations/Reveal'
import { OrderTracker } from '../components/shop/OrderTracker'
import { Spinner } from '../components/ui/controls'
import { useAsync } from '../hooks/useAsync'
import { errorText } from '../services/api'
import { myOrder, trackOrder } from '../services/orders'
import { useCustomerAuth } from '../store/auth'
import type { Order } from '../types'

/** Public tracking: order number + checkout email. Prefilled from ?number=&email= links. */
export default function TrackOrder() {
  const [params] = useSearchParams()
  const [number, setNumber] = useState(params.get('number') ?? '')
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const lookup = async (n = number, em = email) => {
    setError('')
    setBusy(true)
    try {
      setOrder(await trackOrder(n.trim(), em.trim()))
    } catch (err) {
      setOrder(null)
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const n = params.get('number')
    const em = params.get('email')
    if (n && em) lookup(n, em)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="container-x min-h-[80vh] pb-24 pt-28 md:pt-36">
      <p className="label mb-4 text-mute">Order tracking</p>
      <h1 className="display mb-10 text-[16vw] md:text-[8vw]">
        <SplitText text="Track your order" immediate />
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          lookup()
        }}
        className="frame grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto] md:p-5"
      >
        <input className="input" placeholder="Order number e.g. AIO-7K2M9QXA" value={number} onChange={(e) => setNumber(e.target.value)} required />
        <input className="input" type="email" placeholder="Email used at checkout" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit" disabled={busy} className="label flex items-center justify-center gap-2 bg-bone px-6 py-3 text-ink hover:bg-sand disabled:opacity-60">
          {busy ? <Spinner /> : <Search size={14} />} Track
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-signal">{error}</p>}
      <p className="mt-3 text-xs text-mute">
        Signed in? See all your orders in <Link to="/account" className="text-bone underline">My account</Link>.
      </p>

      <AnimatePresence mode="wait">
        {order && (
          <motion.div key={order.number} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-12">
            <OrderTracker order={order} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Signed-in customer's order detail at /account/orders/:number. */
export function AccountOrder() {
  const { number = '' } = useParams()
  const { user, ready } = useCustomerAuth()
  const { data: order, loading, error } = useAsync(async () => (user ? myOrder(number) : null), [number, user?.id])

  return (
    <div className="container-x min-h-[80vh] pb-24 pt-28 md:pt-36">
      <Link to="/account" className="label mb-8 inline-flex items-center gap-2 text-mute hover:text-bone">
        <ArrowLeft size={13} /> My orders
      </Link>
      {!ready || loading ? (
        <Spinner />
      ) : !user ? (
        <p className="text-mute">
          Please <Link to="/account" className="text-bone underline">sign in</Link> to view this order, or use{' '}
          <Link to="/track" className="text-bone underline">guest tracking</Link>.
        </p>
      ) : error || !order ? (
        <p className="text-signal">{error ? errorText(error) : 'Order not found.'}</p>
      ) : (
        <OrderTracker order={order} />
      )}
    </div>
  )
}
