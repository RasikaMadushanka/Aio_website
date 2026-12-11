import { ArrowRight } from 'lucide-react'
import { SplitText } from '../animations/Reveal'
import { ProductCard } from '../components/shop/ProductCard'
import { MagneticButton } from '../components/ui/MagneticButton'
import { useWishlist } from '../store/wishlist'

export default function Wishlist() {
  const items = useWishlist((s) => s.items)

  return (
    <div className="container-x min-h-[70vh] pb-24 pt-28 md:pt-36">
      <p className="label mb-4 text-mute">{items.length} saved pieces</p>
      <h1 className="display mb-14 text-[18vw] md:text-[10vw]">
        <SplitText text="Wishlist" immediate />
      </h1>
      {items.length === 0 ? (
        <div className="border-t border-line py-20 text-center">
          <p className="font-serif text-4xl italic">Nothing saved yet.</p>
          <p className="mt-3 text-sm text-mute">Tap the heart on any piece to keep it here.</p>
          <div className="mt-10">
            <MagneticButton to="/shop">
              Discover the shop <ArrowRight size={14} />
            </MagneticButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
