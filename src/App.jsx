import { useState, useRef, useEffect } from 'react'
import proofImage from '/proof-error-workflow.png'
import { fetchOrNull } from './leadFallback'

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

const BUILT = [
  {
    n: '01',
    title: 'Self-hosted n8n, production',
    body: 'Ubuntu VPS, Docker Compose, UFW firewall. Caddy in front for automatic HTTPS and certificate renewal. Not n8n Cloud — infrastructure I run and maintain.',
    tags: ['Docker', 'Caddy', 'Ubuntu', 'UFW'],
  },
  {
    n: '02',
    title: 'Lead capture, end to end',
    body: 'Webhook receives, responds in under a second, writes to storage, sends a templated email. CORS locked to origin. Every stage verified in production.',
    tags: ['Webhooks', 'CORS', 'Gmail API', 'Data tables'],
  },
  {
    n: '03',
    title: 'Error handling that fires',
    body: 'One error workflow underneath every other workflow. Retries on transient failures only. Idempotency so a re-run cannot double-charge. Alerts carry the failed payload.',
    tags: ['Retries', 'Idempotency', 'Alerting'],
  },
  {
    n: '04',
    title: 'DNS, mail and delivery',
    body: 'Cloudflare DNS and Email Routing, SPF and DKIM configured. Vercel deployment on a custom domain. Six of six emails delivered, zero dropped.',
    tags: ['Cloudflare', 'SPF/DKIM', 'Vercel'],
  },
]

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
    name: 'Silent Failure Audit',
    price: '$750',
    period: 'fixed',
    lead: 'Your automations are probably failing without telling you.',
    items: [
      'Full review of your n8n, Make or Zapier setup',
      'Every point it can fail silently, identified',
      'Error workflow installed and tested',
      'Retries and idempotency configured',
      'Written report you keep',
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
      'Error handling and alerting included',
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

      <main className="relative z-10 mx-auto w-full max-w-[1100px] px-6 sm:px-8">
        {/* ---------------- HERO ---------------- */}
        <section className="pt-20 pb-24 sm:pt-32 sm:pb-32">
          <Reveal>
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-accent sm:text-[14px]">
              Automation engineer · available now
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 max-w-[940px] text-[clamp(34px,6.4vw,58px)] leading-[1.06]">
              Anyone can build the workflow.{' '}
              <span className="cx-gradient-text">Keeping it running</span> is the
              job.
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-7 max-w-[660px] text-[clamp(16px,2.2vw,20px)] leading-relaxed text-cx-muted">
              I build automation systems on infrastructure I host and maintain —
              Docker, HTTPS, retries, idempotency, and alerting that tells you
              before your client does.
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

        {/* ---------------- PROOF ---------------- */}
        <section className="pb-24 sm:pb-32">
          <Reveal>
            <AccentBar className="mb-8" />
            <SectionHead index="01">Built this month, in production</SectionHead>
            <p className="mt-6 max-w-[680px] text-[clamp(16px,2vw,18px)] leading-relaxed text-cx-muted">
              Not a portfolio of screenshots. A running system you can visit —
              the page you are on is served by it.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {BUILT.map((b, i) => (
              <Reveal key={b.n} delay={i * 70}>
                <div className="group h-full rounded-xl border border-white/8 bg-cx-surface p-7 transition-colors duration-300 hover:border-white/20 sm:p-8">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-[14px] font-extrabold tracking-[0.16em] text-cx-accent">
                      {b.n}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-white/8 transition-colors duration-300 group-hover:bg-cx-accent/40"
                    />
                  </div>
                  <h3 className="mt-5 text-[20px] font-semibold text-cx-text">
                    {b.title}
                  </h3>
                  <p className="mt-3 text-[clamp(15px,2vw,17px)] leading-relaxed text-cx-muted">
                    {b.body}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {b.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/8 px-2.5 py-1 text-[12px] text-cx-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={140} className="mt-6">
            <div className="overflow-hidden rounded-xl border border-cx-border bg-white/4">
              <div className="border-b border-cx-border px-6 py-4 sm:px-8">
                <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-cx-muted">
                  Error handler — live instance
                </p>
              </div>
              <img
                src={proofImage}
                alt="An n8n error handler workflow: Error Trigger connected to a Gmail send node."
                width="1360"
                height="408"
                loading="lazy"
                decoding="async"
                className="w-full"
              />
            </div>
          </Reveal>
        </section>

        {/* ---------------- THE DIFFERENTIATOR ---------------- */}
        <section className="pb-24 sm:pb-32">
          <Reveal>
            <AccentBar className="mb-8" />
            <SectionHead index="02">I keep a log of what broke</SectionHead>
          </Reveal>

          <Reveal delay={80}>
            <div className="mt-8 max-w-[720px] space-y-6 text-[clamp(16px,2vw,18px)] leading-relaxed text-cx-muted">
              <p>
                Thirty-nine failures, documented with cause and fix, from nine
                days of building one system. Expired credentials, silent
                webhooks, a lock file that installed locally and failed on
                deploy, an error handler that was itself switched off.
              </p>
              <p className="border-l-2 border-cx-accent pl-6 text-cx-text">
                Every automation you ship is a promise that something keeps
                happening without anyone watching. What you are hiring is not the
                workflow. It is whether someone notices when it stops.
              </p>
            </div>
          </Reveal>
        </section>

        {/* ---------------- VIDEO ---------------- */}
        <section className="pb-24 sm:pb-32">
          <Reveal>
            <AccentBar className="mb-8" />
            <SectionHead index="03">See how I think</SectionHead>
            <p className="mt-6 max-w-[680px] text-[clamp(16px,2vw,18px)] leading-relaxed text-cx-muted">
              Eleven minutes. I break four workflows on purpose and build the
              system that catches them.
            </p>
          </Reveal>

          <Reveal delay={80} className="mt-10">
            {playing ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-cx-border">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
                  title="Your n8n Workflows Are Failing Silently Right Now"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label="Play the video"
                className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-cx-border bg-cx-surface"
              >
                <img
                  src={`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`}
                  alt=""
                  width="1280"
                  height="720"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute inset-0 bg-cx-bg/35 transition-colors duration-300 group-hover:bg-cx-bg/20" />
                <span className="cx-gradient absolute left-1/2 top-1/2 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 fill-cx-text" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </button>
            )}
          </Reveal>
        </section>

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

        {/* ---------------- CONTACT ---------------- */}
        <section className="flex flex-col items-center pb-32 text-center sm:pb-40">
          <Reveal>
            <div className="flex flex-col items-center">
              <AccentBar className="mb-8" />
              <h2 className="text-[clamp(26px,4.4vw,40px)]">
                Tell me what keeps breaking
              </h2>
              <p className="mt-5 max-w-[540px] text-[clamp(16px,2vw,18px)] text-cx-muted">
                Describe the problem in a couple of lines. I'll tell you whether
                it's worth automating and roughly what it costs — before you
                commit to anything.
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
