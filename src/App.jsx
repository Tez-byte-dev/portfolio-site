import { useState, useRef, useEffect } from 'react'
import SideMenu from './SideMenu.jsx'
import { fetchOrNull, waLink } from './leadFallback'

/* ===========================================================================
   REPLACE BEFORE LAUNCH — these are the only values you need to change.
   =========================================================================== */
const CONTACT_EMAIL = 'hello@automationarchitecthq.com'
const WHATSAPP = '254717252826' // 0717 252 826 in international format
const CALENDAR = '' // Cal.com or Calendly link — leave empty to hide the button

const VIDEO_ID = 'ex356ENgQh0'

/* Live availability, served from n8n so you can change it without a deploy.
   n8n → AVAILABILITY workflow → Respond to Webhook → edit the JSON → Publish.

   Only ever put true numbers in here. Every claim on this page is checkable,
   and that is the entire reason the page works. */
const AVAILABILITY_URL = 'https://n8n.automationarchitecthq.com/webhook/availability'

/* --------------------------------------------------------------------------
   Scroll reveal — disabled entirely under prefers-reduced-motion.
-------------------------------------------------------------------------- */
function useReveal() {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true)
      return
    }
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.unobserve(e.target)
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, shown]
}

function Reveal({ children, delay = 0, className = '' }) {
  const [ref, shown] = useReveal()
  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={`transition-all duration-700 ease-out ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}

function AccentBar({ className = '' }) {
  return <div className={`cx-gradient h-[3px] w-20 rounded-full ${className}`} />
}

function SectionHead({ index, children }) {
  return (
    <div className="flex items-baseline gap-5">
      <span
        aria-hidden="true"
        className="font-display text-[14px] font-extrabold tracking-[0.16em] text-cx-accent"
      >
        {index}
      </span>
      <h2 className="text-[clamp(26px,4.4vw,40px)] leading-[1.12]">{children}</h2>
    </div>
  )
}

/* 19px/700 keeps white-on-gradient inside WCAG's large-text threshold.
   The gradient measures 3.10:1 at the orange end — fine for large text,
   not for normal. Don't shrink this. */
function CTA({ href, children, className = '' }) {
  return (
    <a
      href={href}
      className={`cx-gradient inline-flex items-center justify-center rounded-lg
                  px-8 py-4 text-[19px] font-bold whitespace-nowrap text-cx-text
                  transition duration-200 hover:brightness-110 ${className}`}
    >
      {children}
    </a>
  )
}

function Ghost({ href, children }) {
  return (
    <a
      href={href}
      className="inline-flex items-center justify-center rounded-lg border
                 border-white/15 px-8 py-4 text-[17px] font-semibold text-cx-text
                 transition duration-200 hover:border-white/30 hover:bg-white/5"
    >
      {children}
    </a>
  )
}

/* --------------------------------------------------------------------------
   Content
-------------------------------------------------------------------------- */


const PACKAGES = [
  {
    name: 'Website',
    price: '$1,200',
    period: 'fixed',
    lead: 'Built properly, on infrastructure you own.',
    items: [
      'Designed and built, not assembled from a template',
      'Deployed to your own domain, with HTTPS',
      'Fast on mobile — where most of your visitors are',
      'Enquiry form wired to a real backend, not a mailbox',
      'Hosting and domain handled for the first year',
    ],
    delivery: '5–7 days',
  },
  {
    name: 'Website + SEO Setup',
    price: '$1,650',
    period: 'fixed',
    lead: 'The site, plus everything that makes it findable.',
    items: [
      'Everything in the Website package',
      'Structured data so search engines can read the page',
      'Sitemap, robots.txt, canonical tags, meta descriptions',
      'Google Search Console and Business Profile set up',
      'A written note of what was done and what to do next',
    ],
    delivery: '7 days',
    featured: true,
  },
  {
    name: 'SEO Setup',
    price: '$650',
    period: 'fixed',
    lead: 'For a site that exists but cannot be found.',
    items: [
      'Technical audit — what is stopping search engines',
      'Structured data, sitemap, canonicals, meta tags',
      'Search Console verified and sitemap submitted',
      'Google Business Profile claimed and completed',
      'Written report of every change made',
    ],
    delivery: '2–3 days',
  },
  {
    name: 'Lead Capture System',
    price: '$1,500',
    period: 'fixed',
    lead: 'The exact system running on this domain.',
    items: [
      'Landing page, built and deployed',
      'Form → webhook → storage → automated email',
      'Alerts you when something needs a person',
      'Your domain, your infrastructure',
      'Handover documentation',
    ],
    delivery: '5 days',
  },
  {
    name: 'Content Engine',
    price: '$2,000',
    period: 'setup',
    lead: 'One video becomes ten pieces, automatically.',
    items: [
      'Long-form → 8–10 short-form cuts',
      'AI-assisted repurposing workflow',
      'Captions and publishing calendar',
      'Runs without you once configured',
    ],
    delivery: '7 days',
  },
]

/* What SEO Setup is, and is not. This sits on the page under the packages
   because the gap between "SEO" as sold and "SEO" as delivered is where this
   industry earns its reputation — and the whole position here is not doing
   that. */
const SEO_SCOPE = {
  does: [
    'Fixes what is technically stopping search engines reading the site',
    'Structured data, so results can show prices, hours and FAQs',
    'Search Console verified, sitemap submitted, indexing checked',
    'Google Business Profile claimed and filled in properly',
    'A written record of every change, so you can verify it',
  ],
  doesNot: [
    'Guarantee a position — nobody can, and anyone promising one is guessing',
    'Produce results in days. Local results take weeks, competitive terms take months',
    'Include ongoing content writing or link building',
    'Replace reviews, which matter more than anything technical for local search',
  ],
}

/* Availability strip. Renders nothing until the real numbers load — we never
   show a hardcoded fallback, because a stale "2 slots left" is exactly the kind
   of small untruth this page cannot afford. */
function AvailabilityBar({ data }) {
  if (!data) return null
  const { slots, nextStart, replyHours } = data
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 rounded-xl border border-white/10 bg-cx-surface px-6 py-4">
      {typeof slots === 'number' && (
        <span className="flex items-center gap-2.5 text-[14px] text-cx-text">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cx-accent opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cx-accent" />
          </span>
          <strong className="font-semibold">
            {slots === 1 ? '1 project slot' : `${slots} project slots`}
          </strong>
          <span className="text-cx-muted">left this month</span>
        </span>
      )}
      {nextStart && (
        <span className="text-[14px] text-cx-muted">
          Next start <span className="text-cx-text">{nextStart}</span>
        </span>
      )}
      {typeof replyHours === 'number' && (
        <span className="text-[14px] text-cx-muted">
          Replies within{' '}
          <span className="text-cx-text">{replyHours} hours</span>
        </span>
      )}
    </div>
  )
}


/* Website packages sit behind one button (Nov 2026): the studio now leads with
   its content and automation services; websites are still offered. */
function PackagesDrawer({ label, note, children }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div id="packages" className="mx-auto max-w-[1100px] scroll-mt-6 px-6 py-12 sm:px-8">
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-cx-border bg-cx-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-[22px] sm:text-[28px]">Need a website?</h2>
            <p className="mt-1 text-[16px] text-cx-muted">{note}</p>
          </div>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-cx-accent px-6 py-3 text-[16px] font-semibold text-cx-accent transition hover:bg-cx-accent hover:text-cx-bg"
          >
            {open ? 'Hide packages' : label}
          </button>
        </div>
      </div>
      {open && children}
    </>
  )
}

const HUB_URL = 'https://automationarchitecthq.com'
function StudioServices({ heading, intro, items }) {
  return (
    <section id="build" className="mx-auto max-w-[1100px] scroll-mt-6 px-6 py-20 sm:px-8" aria-label="Services">
      <h2 className="text-[clamp(28px,4.4vw,44px)]">{heading}</h2>
      <p className="mt-3 max-w-[60ch] text-[17px] text-cx-muted">{intro}</p>
      <ul className="mt-8 grid gap-x-12 border-t border-cx-border sm:grid-cols-2">
        {items.map(([name, line, price]) => (
          <li key={name} className="border-b border-cx-border py-5">
            <span className="block text-[17px] font-semibold text-cx-text">{name}</span>
            <span className="mt-1 block text-[16px] leading-relaxed text-cx-muted">{line}</span>
            <span className="mt-2 block font-semibold text-cx-text">{price}</span>
            <a href={waLink(`Hi, I'd like a quote for: ${name}. My business/channel is: `)} target="_blank" rel="noreferrer" className="mt-1 block w-fit font-semibold text-cx-accent hover:underline">Ask for a quote</a>
          </li>
        ))}
      </ul>
      <a href={HUB_URL + '#services'} className="mt-6 inline-block font-semibold text-cx-accent hover:underline">All services at automationarchitecthq.com</a>
    </section>
  )
}

const INT_SERVICES = [
  ["Done-for-you faceless channel", "Research, script, voice, edit and weekly posting, with the Shorts cut for you.", "From $750/month"],
  ["Video production", "Explainers, news and animated videos with real images, subtitles and sound design.", "From $500 for a 60-second video"],
  ["Shorts and repurposing", "One long video becomes Shorts, TikToks, LinkedIn posts and an X thread.", "From $300/month (20 clips)"],
  ["AI spokesperson", "Your photo and your own voice become a presenter for ads, updates and courses.", "From $150 per video"],
  ["AI automations", "Lead capture, follow-ups and reporting that run on their own, with a person stepping in only when needed.", "From $300 per workflow"],
  ["Command-centre app", "A private dashboard for your numbers and tasks, on your phone.", "From $1,500"],
]

export default function App() {
  const [playing, setPlaying] = useState(false)
  const [avail, setAvail] = useState(null)

  useEffect(() => {
    let cancelled = false
    // Times out instead of hanging on an unreachable server. Resolves to null,
    // and the strip then simply does not render — we never assert a number we
    // could not confirm.
    fetchOrNull(AVAILABILITY_URL).then((d) => {
      if (cancelled) return
      if (d) setAvail(d)
      else console.error('Availability unreachable:', AVAILABILITY_URL)
    })
    return () => {
      cancelled = true
    }
  }, [])
  const mailto = `mailto:${CONTACT_EMAIL}?subject=Automation%20project`
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "Hi — I saw your site. I'd like to talk about an automation project.",
  )}`

  return (
    <div className="relative min-h-screen bg-cx-bg">
      <div className="cx-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <div className="cx-vignette pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      <SideMenu here={[["What we build","#build"],["Website packages","#packages"],["Contact","#contact"]]} />
      <main className="relative z-10 mx-auto w-full max-w-[1100px] px-6 sm:px-8">
        {/* ---------------- HERO ---------------- */}
        <section className="pt-20 pb-24 sm:pt-32 sm:pb-32">
          <Reveal>
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-accent sm:text-[14px]">
              Content and automation studio, available now
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 max-w-[940px] text-[clamp(34px,6.4vw,58px)] leading-[1.06]">
              Your channel and your business, run by systems we build.
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-7 max-w-[660px] text-[clamp(16px,2.2vw,20px)] leading-relaxed text-cx-muted">
              AI video production, faceless YouTube channels, Shorts and
              automations for teams in the UK, Europe and the US. We run the same
              system on our own channels first.
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-10 flex flex-wrap gap-4">
              <CTA href={mailto}>Start a project</CTA>
              <Ghost href={wa}>WhatsApp me</Ghost>
            </div>
            <p className="mt-5 text-[14px] text-cx-muted">
              Fixed scope. Fixed price. 50% to start.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <AvailabilityBar data={avail} />
          </Reveal>
        </section>

        </main>
      <StudioServices heading="What we build" intro="Fixed scope and price agreed up front. Every project starts with a free audit." items={INT_SERVICES} />
      <PackagesDrawer label="See website packages" note="Fast, fixed-price websites with lead capture and automation built in.">
        <div className="relative z-10 mx-auto w-full max-w-[1100px] px-6 sm:px-8">
        {/* ---------------- PACKAGES ---------------- */}
        <section className="pb-24 sm:pb-32">
          <Reveal>
            <AccentBar className="mb-8" />
            <SectionHead index="04">What I build</SectionHead>
            <p className="mt-6 max-w-[680px] text-[clamp(16px,2vw,18px)] leading-relaxed text-cx-muted">
              Fixed scope, fixed price, agreed before anything starts. No hourly
              billing, no scope creep.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PACKAGES.map((p, i) => (
              <Reveal key={p.name} delay={i * 80}>
                <div
                  className={`flex h-full flex-col rounded-xl border bg-cx-surface p-7 sm:p-8 ${
                    p.featured ? 'border-cx-accent/50' : 'border-white/8'
                  }`}
                >
                  {p.featured && (
                    <span className="mb-4 self-start rounded-md bg-cx-accent/15 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-cx-accent">
                      Most requested
                    </span>
                  )}
                  <h3 className="text-[20px] font-semibold text-cx-text">
                    {p.name}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-cx-muted">
                    {p.lead}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-[34px] font-extrabold tracking-[-0.03em] text-cx-text">
                      {p.price}
                    </span>
                    <span className="text-[14px] text-cx-muted">{p.period}</span>
                  </div>

                  <ul className="mt-6 flex-1 space-y-3 text-[15px] leading-relaxed text-cx-muted">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 20 20"
                          className="mt-[3px] h-4 w-4 shrink-0 text-cx-accent"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M4 10.5 8 14.5 16 5.5" />
                        </svg>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-6 border-t border-white/8 pt-5 text-[14px] text-cx-muted">
                    Delivery: <span className="text-cx-text">{p.delivery}</span>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-6 rounded-xl border border-white/8 bg-cx-surface p-7 sm:p-8">
              <h3 className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-cx-text sm:text-[24px]">
                What &ldquo;SEO Setup&rdquo; actually means
              </h3>
              <p className="mt-4 max-w-[680px] text-[16px] leading-relaxed text-cx-muted">
                The distance between SEO as sold and SEO as delivered is where this
                industry earned its reputation. So here is the scope, in full.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-accent">
                    What it does
                  </p>
                  <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-cx-muted">
                    {SEO_SCOPE.does.map((d) => (
                      <li key={d} className="flex gap-3">
                        <span className="mt-[2px] shrink-0 text-cx-accent">+</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-muted">
                    What it does not
                  </p>
                  <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-cx-muted">
                    {SEO_SCOPE.doesNot.map((d) => (
                      <li key={d} className="flex gap-3">
                        <span className="mt-[2px] shrink-0 text-cx-muted">&minus;</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-8 border-t border-white/8 pt-5 text-[15px] leading-relaxed text-cx-muted">
                Bought with a website it is <span className="text-cx-text">$450</span>{' '}
                rather than $650 — the technical work overlaps, so you should not pay
                for it twice.
              </p>
            </div>
          </Reveal>

          {avail && typeof avail.freeAudits === 'number' && avail.freeAudits > 0 && (
            <Reveal delay={180}>
              <div className="mt-6 rounded-xl border border-cx-accent/40 bg-cx-surface p-7 sm:p-8">
                <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-accent">
                  {avail.freeAudits === 1
                    ? '1 free audit left'
                    : `${avail.freeAudits} free audits left`}
                </span>
                <h3 className="mt-4 font-display text-[22px] font-extrabold tracking-[-0.03em] text-cx-text sm:text-[24px]">
                  I&rsquo;m doing the first three audits free
                </h3>
                <p className="mt-4 max-w-[620px] text-[16px] leading-relaxed text-cx-muted">
                  I&rsquo;ll go through your setup and tell you exactly where it can fail
                  without telling you. Written report. No call, no pitch.
                </p>
                <p className="mt-4 text-[16px] font-semibold text-cx-text">
                  After these three, the same audit is $750.
                </p>
                <CTA href={mailto} className="mt-7">
                  Claim an audit
                </CTA>
              </div>
            </Reveal>
          )}

          <Reveal delay={200}>
            <p className="mt-8 text-[15px] text-cx-muted">
              Kenyan businesses — local pricing available in KES. Just ask.
            </p>
          </Reveal>
        </section>

        </div>
      </PackagesDrawer>
      <main className="relative z-10 mx-auto w-full max-w-[1100px] px-6 sm:px-8">
        {/* ---------------- CONTACT ---------------- */}
        <section id="contact" className="flex flex-col items-center pb-32 text-center sm:pb-40">
          <Reveal>
            <div className="flex flex-col items-center">
              <AccentBar className="mb-8" />
              <h2 className="text-[clamp(26px,4.4vw,40px)]">
                Tell us what you are working on
              </h2>
              <p className="mt-5 max-w-[540px] text-[clamp(16px,2vw,18px)] text-cx-muted">
                Describe it in a couple of lines. We'll tell you what we would
                build first and roughly what it costs, before you commit to
                anything.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <CTA href={mailto}>Email me</CTA>
              <Ghost href={wa}>WhatsApp</Ghost>
              {CALENDAR && <Ghost href={CALENDAR}>Book a call</Ghost>}
            </div>
            <p className="mt-6 text-[14px] text-cx-muted">{CONTACT_EMAIL}</p>
          </Reveal>
        </section>
      </main>
    </div>
  )
}
