import { motion } from 'framer-motion'
import { ArrowRight, Check, MapPin } from 'lucide-react'
import { useLocation, useParams } from 'react-router-dom'
import { SplitText } from '../animations/Reveal'
import { OrderTracker } from '../components/shop/OrderTracker'
import { MagneticButton } from '../components/ui/MagneticButton'
import type { Order } from '../types'

export default function OrderSuccess() {
  const { number } = useParams()
  const order = (useLocation().state as { order?: Order } | null)?.order
  const trackUrl = `/track?number=${encodeURIComponent(number ?? '')}${order ? `&email=${encodeURIComponent(order.customer_email)}` : ''}`

  return (
    <div className="container-x min-h-[80vh] pb-24 pt-32 md:pt-40">
      <div className="text-center">
        <motion.span
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.4 }}
          className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-bone text-ink"
        >
          <Check size={26} />
        </motion.span>
        <p className="label mt-8 text-mute">Order {number}</p>
        <h1 className="display mt-4 text-6xl md:text-9xl">
          <SplitText text="Thank you" immediate delay={0.5} />
        </h1>
        <p className="mx-auto mt-6 max-w-lg font-serif text-2xl italic text-bone/80">
          Your order is confirmed. Keep your order number <span className="not-italic text-sand">{number}</span> to track it any time.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <MagneticButton to={trackUrl}>
            <MapPin size={14} /> Track order
          </MagneticButton>
          <MagneticButton to="/shop" variant="outline">
            Continue shopping <ArrowRight size={14} />
          </MagneticButton>
        </div>
      </div>

      {order && (
        <div className="mt-16">
          <OrderTracker order={order} />
        </div>
      )}
    </div>
  )
}
