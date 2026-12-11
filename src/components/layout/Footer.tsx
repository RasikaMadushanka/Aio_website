import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { scrollToTop } from '../../animations/SmoothScroll'
import { useSettings } from '../../store/settings'
import { BrandMark } from '../ui/BrandMark'
import { Logo } from '../ui/controls'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'New Arrivals', to: '/shop?badge=new' },
      { label: 'Men', to: '/men' },
      { label: 'Women', to: '/women' },
      { label: 'Kids', to: '/kids' },
      { label: 'Collections', to: '/collections' },
      { label: 'Sale', to: '/shop?badge=sale' },
    ],
  },
  {
    title: 'Customer Care',
    links: [
      { label: 'Contact Support', to: '/about#support' },
      { label: 'Shipping & Delivery', to: '/about#shipping' },
      { label: 'Returns & Exchanges', to: '/about#returns' },
      { label: 'Size Guide', to: '/about#sizes' },
      { label: 'Track Order', to: '/track' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/about#privacy' },
      { label: 'Terms & Conditions', to: '/about#terms' },
      { label: 'Cookie Settings', to: '/about#privacy' },
    ],
  },
]

export function Footer() {
  const st = useSettings()
  const socials = [
    ['Instagram', st.social_instagram],
    ['Facebook', st.social_facebook],
    ['TikTok', st.social_tiktok],
    ['YouTube', st.social_youtube],
  ].filter((x): x is [string, string] => !!x[1])
  const whatsapp = st.contact_whatsapp?.replace(/[^0-9]/g, '')

  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink pt-20">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo className="mb-8 text-xl" />
            {st.footer_tagline && (
              <p className="whitespace-pre-line font-serif text-4xl italic leading-tight md:text-5xl">{st.footer_tagline}</p>
            )}
            <div className="mt-6 max-w-sm space-y-1.5 text-sm leading-relaxed text-mute">
              {st.support_hours && <p>{st.support_hours}</p>}
              <p className="flex flex-wrap gap-x-2">
                {st.contact_email && (
                  <a href={`mailto:${st.contact_email}`} className="text-bone hover:text-sand">
                    {st.contact_email}
                  </a>
                )}
                {st.contact_email && st.contact_phone && <span aria-hidden>·</span>}
                {st.contact_phone && (
                  <a href={`tel:${st.contact_phone.replace(/\s/g, '')}`} className="hover:text-bone">
                    {st.contact_phone}
                  </a>
                )}
              </p>
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="inline-block hover:text-bone">
                  WhatsApp {st.contact_whatsapp}
                </a>
              )}
              {st.contact_address && <p>{st.contact_address}</p>}
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <p className="label mb-5 text-mute">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-bone/80 transition-colors hover:text-bone">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {socials.length > 0 && (
          <div className="md:col-span-2">
            <p className="label mb-5 text-mute">Follow</p>
            <ul className="space-y-3">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1 text-sm text-bone/80 hover:text-bone">
                    {name}
                    <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          )}
        </div>

        <div className="label mt-20 flex flex-col justify-between gap-4 border-t border-line py-6 text-mute md:flex-row">
          <span>© {new Date().getFullYear()} <span className="normal-case">{st.store_name}</span>. All rights reserved.</span>
          <span>{st.contact_address}</span>
          <button onClick={() => scrollToTop(false)} className="text-left hover:text-bone md:text-right">
            Back to top ↑
          </button>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none flex select-none justify-center px-4 pt-6 text-char">
        <BrandMark className="w-[78vw] max-w-[1200px] translate-y-[12%]" title="" />
      </div>
    </footer>
  )
}
