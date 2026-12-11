import { AnimatePresence, motion } from 'framer-motion'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SplitText } from '../animations/Reveal'
import { ProductCard, ProductCardSkeleton } from '../components/shop/ProductCard'
import { useAsync } from '../hooks/useAsync'
import { fetchCollections, fetchProducts } from '../services/catalog'
import { categoryName, useSettings } from '../store/settings'
import type { Category, Gender, ProductFilters } from '../types'

const SORTS: { value: NonNullable<ProductFilters['sort']>; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
]

const TITLES: Record<string, { title: string; sub: string }> = {
  all: { title: 'The Shop', sub: 'Every piece in the current collection.' },
  men: { title: 'Men', sub: 'Tailoring, outerwear and essentials, cut for movement.' },
  women: { title: 'Women', sub: 'Fluid silhouettes and considered layers.' },
  kids: { title: 'Kids', sub: 'Grown-up craft in soft organic fabrics, made for play. Baby to 12 years.' },
}

export default function Shop({ gender }: { gender?: Gender }) {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const category = (params.get('category') ?? '') as Category | ''
  const search = params.get('search') ?? ''
  const badge = params.get('badge') ?? ''
  const collection = params.get('collection') ?? ''
  const sort = (params.get('sort') ?? 'newest') as ProductFilters['sort']
  const [searchInput, setSearchInput] = useState(search)

  useEffect(() => setSearchInput(search), [search])

  // Category chips: only the categories the admin assigned to this department.
  const allCategories = useSettings((s) => s.categories)
  const categories = allCategories.filter((c) => c.is_active && (!gender || gender === 'unisex' || c.sections.includes(gender)))

  const { data: products, loading } = useAsync(
    () => fetchProducts({ gender: gender ?? '', category, search, badge, collection, sort }),
    [gender, category, search, badge, collection, sort],
  )
  const { data: collections } = useAsync(fetchCollections, [])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const clearAll = () => setParams({}, { replace: true })
  const activeCount = [category, search, badge, collection].filter(Boolean).length
  const head = TITLES[gender ?? 'all']

  return (
    <div className="pt-28 md:pt-36">
      <header className="container-x border-b border-line pb-10">
        <p className="label mb-4 text-mute">
          {products ? `${products.length} pieces` : 'Loading'} {category && `· ${categoryName(category)}`}
        </p>
        <h1 className="display text-[20vw] md:text-[12vw]">
          <SplitText key={head.title} text={head.title} immediate />
        </h1>
        <p className="mt-4 max-w-md font-serif text-xl italic text-mute">{head.sub}</p>
      </header>

      {/* Filter bar */}
      <div className="sticky top-16 z-30 border-b border-line bg-ink/90 backdrop-blur-xl md:top-20">
        <div className="container-x flex items-center gap-3 py-3">
          <div className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            <Chip active={!category} onClick={() => update('category', '')}>
              All
            </Chip>
            {categories.map((c) => (
              <Chip key={c.slug} active={category === c.slug} onClick={() => update('category', c.slug)}>
                {c.name}
              </Chip>
            ))}
          </div>
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="label flex shrink-0 items-center gap-2 border border-line px-3 py-2 hover:border-bone"
          >
            <SlidersHorizontal size={13} /> Filter {activeCount > 0 && `(${activeCount})`}
          </button>
          <select
            value={sort}
            onChange={(e) => update('sort', e.target.value === 'newest' ? '' : e.target.value)}
            aria-label="Sort products"
            className="label hidden shrink-0 border border-line bg-ink px-3 py-2 outline-none hover:border-bone md:block"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-line"
            >
              <div className="container-x grid gap-8 py-6 md:grid-cols-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    update('search', searchInput.trim())
                  }}
                >
                  <p className="label mb-3 text-mute">Search</p>
                  <div className="flex items-center border border-line focus-within:border-bone">
                    <Search size={14} className="ml-3 text-mute" />
                    <input
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search pieces"
                      className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                    />
                  </div>
                </form>
                <div>
                  <p className="label mb-3 text-mute">Collection</p>
                  <div className="flex flex-wrap gap-1">
                    {collections?.map((c) => (
                      <Chip key={c.slug} active={collection === c.slug} onClick={() => update('collection', collection === c.slug ? '' : c.slug)}>
                        {c.name}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label mb-3 text-mute">Status</p>
                  <div className="flex flex-wrap gap-1">
                    {[
                      ['new', 'New Arrivals'],
                      ['sale', 'On Sale'],
                      ['limited', 'Limited'],
                    ].map(([v, l]) => (
                      <Chip key={v} active={badge === v} onClick={() => update('badge', badge === v ? '' : v)}>
                        {l}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="md:hidden">
                  <p className="label mb-3 text-mute">Sort</p>
                  <div className="flex flex-wrap gap-1">
                    {SORTS.map((s) => (
                      <Chip key={s.value} active={sort === s.value} onClick={() => update('sort', s.value === 'newest' ? '' : s.value)}>
                        {s.label}
                      </Chip>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {activeCount > 0 && (
        <div className="container-x flex flex-wrap items-center gap-2 pt-6">
          {search && <ActiveTag label={`“${search}”`} onClear={() => update('search', '')} />}
          {collection && <ActiveTag label={collections?.find((c) => c.slug === collection)?.name ?? collection} onClear={() => update('collection', '')} />}
          {badge && <ActiveTag label={badge} onClear={() => update('badge', '')} />}
          {category && <ActiveTag label={categoryName(category)} onClear={() => update('category', '')} />}
          <button onClick={clearAll} className="label ml-2 text-mute underline-offset-4 hover:text-bone hover:underline">
            Clear all
          </button>
        </div>
      )}

      <section className="container-x py-12 md:py-16">
        {loading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={p} priority={i < 4} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="py-24 text-center">
            <p className="font-serif text-4xl italic">Nothing here — yet.</p>
            <p className="mt-3 text-sm text-mute">Try a different filter or clear your search.</p>
            <button onClick={clearAll} className="label mt-8 border border-bone px-6 py-3 hover:bg-bone hover:text-ink">
              Reset filters
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`label shrink-0 whitespace-nowrap px-3 py-2 transition-colors ${
        active ? 'bg-bone text-ink' : 'text-bone/60 hover:text-bone'
      }`}
    >
      {children}
    </button>
  )
}

function ActiveTag({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="label inline-flex items-center gap-2 border border-line py-1.5 pl-3 pr-1.5 text-[10px]">
      {label}
      <button onClick={onClear} aria-label={`Remove filter ${label}`} className="grid h-5 w-5 place-items-center hover:bg-white/10">
        <X size={11} />
      </button>
    </span>
  )
}
