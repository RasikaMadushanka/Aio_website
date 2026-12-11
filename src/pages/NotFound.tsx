import { ArrowRight } from 'lucide-react'
import { MagneticButton } from '../components/ui/MagneticButton'

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[80vh] place-items-center pt-24 text-center">
      <div>
        <p className="display text-[40vw] leading-none text-char md:text-[22vw]">404</p>
        <p className="-mt-[6vw] font-serif text-3xl italic md:text-5xl">This piece has left the rail.</p>
        <div className="mt-10">
          <MagneticButton to="/shop">
            Back to the shop <ArrowRight size={14} />
          </MagneticButton>
        </div>
      </div>
    </div>
  )
}
