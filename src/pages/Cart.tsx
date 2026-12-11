import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SplitText } from '../animations/Reveal'
import { QuantityControl } from '../components/ui/controls'
import { MagneticButton } from '../components/ui/MagneticButton'
import { img, money } from '../data/format'
import { cartCount, cartSubtotal, useCart } from '../store/cart'
import { useSettings } from '../store/settings'

export default function Cart() {
  const { items, setQuantity, remove } = useCart()
  const subtotal = cartSubtotal(items)
  const freeFrom = useSettings((s) => s.free_shipping_from)
  const freeUnlocked = freeFrom > 0 && subtotal >= freeFrom

  return (
    <div className="container-x min-h-[70vh] pb-24 pt-28 md:pt-36">
      <p className="label mb-4 text-mute">{cartCount(items)} items</p>
      <h1 className="display mb-14 text-[18vw] md:text-[10vw]">
        <SplitText text="Your Bag" immediate />
      </h1>

      {items.length === 0 ? (
        <div className="border-t border-line py-20 text-center">
          <p className="font-serif text-4xl italic">Your bag is empty.</p>
          <div className="mt-10">
            <MagneticButton to="/shop">
              Continue shopping <ArrowRight size={14} />
            </MagneticButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-12 lg:grid-cols-12">
          <ul className="divide-y divide-line border-y border-line lg:col-span-8">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.li
                  key={item.key}
                  layout
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-[96px_1fr] gap-5 py-6 md:grid-cols-[120px_1fr_auto]"
                >
                  <Link to={`/product/${item.slug}`} className="aspect-[4/5] overflow-hidden bg-char">
                    <img src={img(item.image, 300)} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-col">
                    <Link to={`/product/${item.slug}`} className="text-lg hover:text-sand">
                      {item.name}
                    </Link>
                    <p className="label mt-2 text-[10px] text-mute">
                      Colour: {item.color} · Size: {item.size}
                    </p>
                    <p className="mt-2 text-sm text-mute">{money(item.price)} each</p>
                    <div className="mt-auto flex items-center gap-4 pt-4">
                      <QuantityControl value={item.quantity} max={item.stock} onChange={(n) => setQuantity(item.key, n)} small />
                      <button onClick={() => remove(item.key)} className="label inline-flex items-center gap-1 text-[10px] text-mute hover:text-signal">
                        <X size={12} /> Remove
                      </button>
                    </div>
                  </div>
                  <p className="col-start-2 text-lg md:col-start-3 md:text-right">{money(item.price * item.quantity)}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <aside className="lg:col-span-4">
            <div className="frame sticky top-28 space-y-4 p-6">
              <p className="label text-mute">Order summary</p>
              <div className="flex justify-between text-sm">
                <span className="text-mute">Shipping</span>
                <span>{freeUnlocked ? 'Free' : 'By district at checkout'}</span>
              </div>
              {freeFrom > 0 && !freeUnlocked && (
                <p className="text-xs text-sand">Add {money(freeFrom - subtotal)} more for free delivery anywhere in Sri Lanka.</p>
              )}
              <div className="flex justify-between border-t border-line pt-4 text-lg">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <Link to="/checkout" className="label flex items-center justify-between bg-bone px-5 py-4 text-ink transition-colors hover:bg-sand">
                Proceed to checkout <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
