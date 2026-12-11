import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal, SplitText } from '../animations/Reveal'
import { ImageReveal } from '../components/ui/ImageReveal'
import { useAsync } from '../hooks/useAsync'
import { fetchCollections } from '../services/catalog'

export default function Collections() {
  const { data } = useAsync(fetchCollections, [])

  return (
    <div className="pt-28 md:pt-36">
      <header className="container-x pb-16">
        <p className="label mb-4 text-mute">{data?.length ?? '—'} Collections · SS26</p>
        <h1 className="display text-[18vw] md:text-[11vw]">
          <SplitText text="Collections" immediate />
        </h1>
      </header>

      <div className="container-x space-y-24 pb-24 md:space-y-40">
        {data?.map((c, i) => (
          <section key={c.id} className={`grid items-end gap-8 md:grid-cols-12 ${i % 2 ? 'md:[direction:rtl]' : ''}`}>
            <div className="md:col-span-7 md:[direction:ltr]">
              <Link to={`/shop?collection=${c.slug}`} data-cursor="view" className="block">
                <ImageReveal src={c.image ?? ''} alt={c.name} className="aspect-[4/3]" />
              </Link>
            </div>
            <div className="md:col-span-5 md:[direction:ltr]">
              <Reveal>
                <p className="label mb-4 text-mute">
                  Chapter 0{i + 1} · {c.products_count ?? 0} pieces
                </p>
                <h2 className="display text-6xl md:text-8xl">{c.name}</h2>
                <p className="mt-4 font-serif text-2xl italic text-sand">{c.tagline}</p>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">{c.description}</p>
                <motion.div whileHover={{ x: 6 }} className="mt-8 inline-block">
                  <Link to={`/shop?collection=${c.slug}`} className="label inline-flex items-center gap-2 border-b border-bone pb-1 hover:text-sand">
                    Shop the collection <ArrowUpRight size={13} />
                  </Link>
                </motion.div>
              </Reveal>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
