import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { staggerChild, staggerParent } from '../../animations/Reveal'
import { img } from '../../data/format'
import { useSettings } from '../../store/settings'
import { SectionHeading } from '../ui/controls'

const DEPARTMENTS = [
  { to: '/men', label: 'Men', section: 'men', image: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=1200&q=80' },
  { to: '/women', label: 'Women', section: 'women', image: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?auto=format&fit=crop&w=1200&q=80' },
  { to: '/kids', label: 'Kids', section: 'kids', image: 'https://images.unsplash.com/photo-1607453998774-d533f65dac99?auto=format&fit=crop&w=1200&q=80' },
] as const

/** Shop by department: Men / Women / Kids, each listing its admin-managed categories. */
export function Departments() {
  const categories = useSettings((s) => s.categories)

  return (
    <section className="container-x py-24 md:py-32">
      <SectionHeading eyebrow="Shop by department" title="Men · Women · Kids" />
      <motion.div
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10%' }}
        className="grid gap-4 md:grid-cols-3 md:gap-6"
      >
        {DEPARTMENTS.map((d) => {
          const cats = categories.filter((c) => c.is_active && c.sections.includes(d.section))
          return (
            <motion.div key={d.to} variants={staggerChild}>
              <Link to={d.to} className="group relative block aspect-[3/4] overflow-hidden bg-char" data-cursor="view">
                <img
                  src={img(d.image, 900)}
                  alt={`${d.label} collection`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <div className="flex items-end justify-between">
                    <h3 className="display text-6xl md:text-7xl">{d.label}</h3>
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-bone/40 transition-colors group-hover:bg-bone group-hover:text-ink">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <p className="label mt-3 text-[10px] text-bone/70">{cats.map((c) => c.name).join(' · ')}</p>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </motion.div>
    </section>
  )
}
