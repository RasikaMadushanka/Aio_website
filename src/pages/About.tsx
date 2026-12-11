import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Reveal, SplitText } from '../animations/Reveal'
import { ImageReveal } from '../components/ui/ImageReveal'
import { useSettings } from '../store/settings'

const SECTIONS = [
  {
    id: 'support',
    title: 'Customer Support',
    body: 'Our care team is available Monday to Saturday, 9am – 7pm (GMT+5:30). Email care@aio-atelier.com or call +94 11 234 5678 and a real person will answer.',
  },
  {
    id: 'shipping',
    title: 'Shipping',
    body: 'We deliver to all 25 districts of Sri Lanka. The delivery charge depends on your district and is shown at checkout, along with the estimated delivery time. Orders above the free-delivery threshold ship free island-wide. Track every step — processing, packing, delivery and hand-over — from the Track Order page.',
  },
  {
    id: 'returns',
    title: 'Returns & Exchanges',
    body: 'Return or exchange any unworn piece within 30 days. Start a return from your account, print the prepaid label, and we refund to your original payment method within 5 days of receipt.',
  },
  {
    id: 'sizes',
    title: 'Size Guide',
    body: 'Tops: XS 86–90cm chest · S 90–96 · M 97–103 · L 104–112 · XL 113–120. Trousers are labelled by waist in inches. When between sizes, size up for a relaxed fit.',
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    body: 'We collect only what we need to fulfil your order and never sell your data. Payment details are processed by our PCI-compliant provider and are never stored on our servers.',
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    body: 'By placing an order you agree to our terms of sale. Prices include VAT where applicable. We reserve the right to cancel orders affected by pricing errors, with a full refund.',
  },
]

export default function About() {
  const { hash } = useLocation()
  const st = useSettings()
  // Support copy follows the contact details set in Admin → Settings.
  const sections = SECTIONS.map((s) =>
    s.id === 'support'
      ? {
          ...s,
          body: [
            st.support_hours,
            st.contact_email && `Email ${st.contact_email}`,
            st.contact_phone && `call ${st.contact_phone}`,
            st.contact_whatsapp && `or WhatsApp ${st.contact_whatsapp}`,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      : s,
  )

  useEffect(() => {
    if (!hash) return
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 600)
    return () => clearTimeout(id)
  }, [hash])

  return (
    <div className="pt-28 md:pt-36">
      <header className="container-x grid gap-10 pb-20 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="label mb-4 text-mute">About Rasika <span className="normal-case">{st.store_name}</span></p>
          <h1 className="display text-[17vw] md:text-[9vw]">
            <SplitText text={'Made slowly.\nWorn loudly.'} immediate />
          </h1>
        </div>
        <Reveal className="self-end md:col-span-4 md:col-start-9">
          <p className="font-serif text-2xl italic leading-snug text-bone/85">
            An independent label designing luxury streetwear in Colombo since 2014 — patterned in-house, cut from traceable fabric, finished by hand.
          </p>
        </Reveal>
      </header>

      <div className="container-x grid gap-4 md:grid-cols-3 md:gap-6">
        <ImageReveal src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80" alt="The aio studio rail" className="aspect-[3/4]" />
        <ImageReveal src="https://images.unsplash.com/photo-1506634572416-48cdfe530110?auto=format&fit=crop&w=1200&q=80" alt="Merino crew knit campaign" className="aspect-[3/4] md:mt-24" />
        <ImageReveal src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80" alt="The aio store" className="aspect-[3/4]" />
      </div>

      <section className="container-x grid gap-16 py-24 md:grid-cols-12 md:py-36">
        <div className="md:col-span-4">
          <p className="label sticky top-28 text-mute">Customer Care & Policies</p>
        </div>
        <div className="divide-y divide-line border-y border-line md:col-span-8">
          {sections.map((s, i) => (
            <Reveal key={s.id}>
              <article id={s.id} className="scroll-mt-28 grid gap-4 py-10 md:grid-cols-8">
                <p className="label text-mute md:col-span-1">0{i + 1}</p>
                <h2 className="display text-4xl md:col-span-3">{s.title}</h2>
                <p className="text-sm leading-relaxed text-mute md:col-span-4">{s.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
