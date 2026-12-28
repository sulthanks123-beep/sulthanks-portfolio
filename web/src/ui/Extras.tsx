import type React from 'react'
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { CASES, SERVICES, STEPS, CREATIVES, TESTIMONIALS, CONTACT, FAQS } from '../data/extras'
import { Star, TiltedBands, ScrollBanner } from './Banners'
import { RevealText } from './Flair'
import Footer from './Footer'
import Silk from './Silk'

// Sections below Works: numbers, services, process, creatives, testimonials, contact.
// Content lives in data/extras.ts.

const EASE = [0.22, 1, 0.36, 1]
// Where the browser can tie animations to scroll (CSS view timelines), styles.css moves the
// cards with the scroll and these one-shot reveals switch off; elsewhere they play once.
const SCROLL_TL = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()')
const reveal = SCROLL_TL
  ? { transition: {} }
  : {
      initial: { opacity: 0, y: 56, scale: 0.96 },
      whileInView: { opacity: 1, y: 0, scale: 1 },
      viewport: { once: true, margin: '-10% 0px' },
      transition: { duration: 0.9, ease: EASE },
    }

// Counts a stat like "₹6.5M" or "20+" up from zero the first time it scrolls into view
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const m = value.match(/^(\D*)([\d.]+)(.*)$/)
  useEffect(() => {
    const el = ref.current
    if (!el || !m || !inView) return
    const [, pre, num, post] = m
    const end = parseFloat(num)
    const dec = (num.split('.')[1] || '').length
    const c = animate(0 as number, end, { duration: 1.6, ease: EASE as [number, number, number, number], onUpdate: (v: number) => (el.textContent = pre + v.toFixed(dec) + post) })
    return () => c.stop()
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span ref={ref} className="ex-stat-value">
      {value}
    </span>
  )
}
const BASE = import.meta.env.BASE_URL

// Glass cards get a soft light that follows the pointer (CSS vars read by .glass::before)
function spot(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Heading({ title }: { title: string }) {
  return (
    <motion.header className="ex-head">
      <RevealText className="ex-title" text={title} />
    </motion.header>
  )
}

// Case studies: one row per client, a big number that counts up, a short story, then the facts
function Cases() {
  return (
    <section className="ex-section ex-cases" id="case-studies">
      <Heading title="Case studies" />
      <div className="cs-list">
        {CASES.map((c, i) => (
          <motion.a
            key={c.id}
            className="cs-row"
            href={`results/#${c.id}`}
            {...reveal}
            transition={{ ...reveal.transition, delay: (i % 2) * 0.06 }}
          >
            <div className="cs-num">
              <CountUp value={c.value} />
              <span className="cs-num-label">{c.valueLabel}</span>
            </div>
            <div className="cs-body">
              <p className="cs-meta">{c.meta}</p>
              <h3 className="cs-client">{c.client}</h3>
              <p className="cs-story">{c.story}</p>
              <ul className="cs-facts">
                {c.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <span className="cs-more">Read the case study</span>
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

// Stacking cards: each service card pins as you scroll and the next slides over it. --cover
// (0 to 1) is how much of a card the next one hides; the CSS sinks and darkens it by that.
function useStack() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const tick = () => {
      raf = 0
      const cards = Array.from(el.children) as HTMLElement[]
      cards.forEach((c, i) => {
        const next = cards[i + 1]
        if (!next) return c.style.setProperty('--cover', '0')
        const a = c.getBoundingClientRect()
        const b = next.getBoundingClientRect()
        const cover = Math.max(0, Math.min(1, (a.bottom - b.top) / a.height))
        c.style.setProperty('--cover', cover.toFixed(3))
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return ref
}

function Services() {
  const stackRef = useStack()
  return (
    <section className="ex-section" id="services">
      <Heading title="How I can help" />
      <div className="ex-grid ex-grid-services" ref={stackRef}>
        {SERVICES.map((s, i) => (
          <article key={s.title} className="ex-card glass" onPointerMove={spot} style={{ '--n': i } as React.CSSProperties}>
            <Star className="ex-card-icon" />
            <h3 className="ex-card-title">{s.title}</h3>
            <p className="ex-card-body">{s.body}</p>
            <ul className="ex-card-points">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {s.links && (
              <p className="ex-card-links">
                {s.links.map((l) => (
                  <a key={l.href} href={`${import.meta.env.BASE_URL}${l.href}`}>
                    {l.label} →
                  </a>
                ))}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

function Process() {
  return (
    <section className="ex-section" id="process">
      <Heading title="How I work" />
      <ol className="ex-steps">
        {STEPS.map((s, i) => (
          <motion.li key={s.title} className="ex-step glass" onPointerMove={spot} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
            <motion.span
              className="ex-step-no"
              initial={SCROLL_TL ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.25 + i * 0.08 }}
            >
              {i + 1}
            </motion.span>
            <h3 className="ex-step-title">{s.title}</h3>
            <p className="ex-step-body">{s.body}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

// FAQ: native <details> accordion (keyboard + screen-reader friendly, no JS)
function Faq() {
  return (
    <section className="ex-section" id="faq">
      <Heading title="Questions, answered" />
      <div className="faq-list">
        {FAQS.map((f, i) => (
          <details className="faq-item glass" key={f.q} open={i === 0}>
            <summary>
              <h3>{f.q}</h3>
              <span className="faq-icon" aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Creatives() {
  if (CREATIVES.length === 0) return null
  return (
    <section className="ex-section" id="creatives">
      <Heading title="Ads I've made" />
      <div className={`ex-grid ex-grid-creatives${CREATIVES.length === 1 ? ' is-single' : ''}`}>
        {CREATIVES.map((c) => (
          <motion.figure
            key={c.src}
            className="ex-creative"
            initial={SCROLL_TL ? false : { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            {c.video ? (
              <video src={BASE + c.src} autoPlay muted loop playsInline aria-label={c.alt} />
            ) : (
              <img src={BASE + c.src} alt={c.alt} loading="lazy" />
            )}
            <figcaption>{c.caption}</figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}

function Testimonials() {
  if (TESTIMONIALS.length === 0) return null
  return (
    <section className="ex-section" id="testimonials">
      <Heading title="What clients say" />
      <div className="ex-grid ex-grid-quotes">
        {TESTIMONIALS.map((t) => (
          <motion.blockquote key={t.name} className="ex-quote glass" onPointerMove={spot} {...reveal}>
            <p>“{t.quote}”</p>
            <footer>
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  )
}

// The form doesn't post anywhere: it opens WhatsApp with the visitor's details typed in,
// addressed to CONTACT.whatsapp, and the visitor presses send there.
interface Lead {
  name: string
  business: string
  contact: string
  needs: string[]
  budget: string
  message: string
}

function whatsappText(l: Lead) {
  const lines = [
    `Hi Sulthan, I'm ${l.name}${l.business ? ` from ${l.business}` : ''}. I found you through your portfolio.`,
    '',
    l.needs.length ? `I need help with: ${l.needs.join(', ')}` : null,
    l.budget ? `Monthly ad budget: ${l.budget}` : null,
    `Reach me at: ${l.contact}`,
    l.message ? ['', l.message].join('\n') : null,
  ]
  return lines.filter((x) => x !== null).join('\n')
}

// Inline text field that sits inside the sentence and grows with what's typed
function Blank({
  value,
  onChange,
  placeholder,
  label,
  required,
  type = 'text',
  autoComplete,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  label: string
  required?: boolean
  type?: string
  autoComplete?: string
}) {
  return (
    <span className="lead-blank" data-value={value || placeholder}>
      <input
        aria-label={label}
        size={1}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
    </span>
  )
}

function Chip({ on, children, onClick }: { on: boolean; children: string; onClick: () => void }) {
  return (
    <button type="button" className={`lead-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      {on && <Star className="lead-chip-star" />}
      {children}
    </button>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="lead-wa">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"
      />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ct-svg">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
      />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ct-svg">
      <rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ct-act-svg">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ct-act-svg">
      <rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

// Contact tiles: tap the tile to open WhatsApp / dial / email; the button on the right
// chats (WhatsApp) or copies the number/address and confirms with a check mark.
function ContactTiles() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (key: string, value: string, fallback: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000)
    } catch {
      window.location.href = fallback
    }
  }
  const phone = CONTACT.phone.replace('tel:', '')
  return (
    <ul className="ct-list">
      <li className="ct-tile is-wa">
        <a className="ct-main" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
          <span className="ct-icon">
            <WhatsAppIcon />
          </span>
          <span className="ct-text">
            <span className="ct-label">
              WhatsApp <span className="ct-tag">Fastest reply</span>
            </span>
            <span className="ct-value">+971 50 392 2605</span>
          </span>
        </a>
        <a className="ct-act" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          Chat
        </a>
      </li>
      <li className="ct-tile">
        <a className="ct-main" href={CONTACT.phone}>
          <span className="ct-icon">
            <PhoneIcon />
          </span>
          <span className="ct-text">
            <span className="ct-label">Call (UAE)</span>
            <span className="ct-value">+971 50 392 2605</span>
          </span>
        </a>
        <button type="button" className="ct-act" onClick={() => copy('phone', phone, CONTACT.phone)} aria-label="Copy phone number">
          {copied === 'phone' ? <CheckIcon /> : <CopyIcon />}
          <span>{copied === 'phone' ? 'Copied' : 'Copy'}</span>
        </button>
      </li>
      <li className="ct-tile">
        <a className="ct-main" href={`mailto:${CONTACT.email}`}>
          <span className="ct-icon">
            <MailIcon />
          </span>
          <span className="ct-text">
            <span className="ct-label">Email</span>
            <span className="ct-value is-email">{CONTACT.email.replace("@", "@\u200b")}</span>
          </span>
        </a>
        <button
          type="button"
          className="ct-act"
          onClick={() => copy('email', CONTACT.email, `mailto:${CONTACT.email}`)}
          aria-label="Copy email address"
        >
          {copied === 'email' ? <CheckIcon /> : <CopyIcon />}
          <span>{copied === 'email' ? 'Copied' : 'Copy'}</span>
        </button>
      </li>
    </ul>
  )
}

function Contact() {
  const [lead, setLead] = useState<Lead>({ name: '', business: '', contact: '', needs: [], budget: '', message: '' })
  const [sent, setSent] = useState(false)
  const set = (k: keyof Lead) => (v: string) => setLead((l) => ({ ...l, [k]: v }))
  const toggleNeed = (n: string) =>
    setLead((l) => ({ ...l, needs: l.needs.includes(n) ? l.needs.filter((x) => x !== n) : [...l.needs, n] }))

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const url = `${CONTACT.whatsapp}?text=${encodeURIComponent(whatsappText(lead))}`
    // open straight from the click so browsers don't block it; fall back to same-tab
    window.gtag?.('event', 'generate_lead', { method: 'contact_form', button: 'Send on WhatsApp' })
    const win = window.open(url, '_blank')
    if (win) win.opener = null
    else window.location.href = url
    setSent(true)
  }

  return (
    <section className="ex-section ex-contact" id="contact">
      <Heading title="Start a project" />
      <div className="ex-contact-grid">
        <motion.div className="ex-contact-side glass" onPointerMove={spot} {...reveal}>
          <span className="lead-status">
            <span className="lead-dot" aria-hidden="true" />
            Taking new projects
          </span>
          <p className="ex-contact-lead">
            Fill in the message, pick what you need, and it lands straight in my WhatsApp. I usually reply within a day.
          </p>
          <ol className="lead-next" aria-label="What happens next">
            <li>
              <span>1</span>You send the message on WhatsApp
            </li>
            <li>
              <span>2</span>I reply within a day with a few questions
            </li>
            <li>
              <span>3</span>We plan your first campaign together
            </li>
          </ol>
          <ContactTiles />
        </motion.div>

        <motion.form className="lead glass" name="contact" onSubmit={onSubmit} onPointerMove={spot} {...reveal}>
          <p className="lead-line">
            Hey Sulthan, I'm{' '}
            <Blank value={lead.name} onChange={set('name')} placeholder="your name" label="Your name" required autoComplete="name" />{' '}
            from{' '}
            <Blank value={lead.business} onChange={set('business')} placeholder="brand or website" label="Business" autoComplete="organization" />.
          </p>

          <div className="lead-group">
            <span className="lead-q">I need help with</span>
            <div className="lead-chips">
              {CONTACT.needs.map((n) => (
                <Chip key={n} on={lead.needs.includes(n)} onClick={() => toggleNeed(n)}>
                  {n}
                </Chip>
              ))}
            </div>
          </div>

          <div className="lead-group">
            <span className="lead-q">My monthly ad budget is</span>
            <div className="lead-chips">
              {CONTACT.budgets.map((b) => (
                <Chip key={b} on={lead.budget === b} onClick={() => set('budget')(lead.budget === b ? '' : b)}>
                  {b}
                </Chip>
              ))}
            </div>
          </div>

          <p className="lead-line">
            Reach me at{' '}
            <Blank value={lead.contact} onChange={set('contact')} placeholder="email or WhatsApp" label="Email or WhatsApp" required autoComplete="email" />
          </p>

          <label className="lead-note">
            <span className="lead-q">Anything else?</span>
            <textarea
              rows={3}
              value={lead.message}
              placeholder="Goals, timeline, links… (optional)"
              onChange={(e) => set('message')(e.target.value)}
            />
          </label>

          <div className="lead-send">
            <button className="lead-btn" type="submit" data-magnetic>
              <WhatsAppIcon />
              Send on WhatsApp
            </button>
            <p className={`lead-hint${sent ? ' is-ok' : ''}`} role="status">
              {sent ? 'WhatsApp opened with your message. Press send there and I’ll reply soon.' : 'Opens WhatsApp with your message ready to send.'}
            </p>
          </div>
        </motion.form>
      </div>
    </section>
  )
}

export default function Extras() {
  return (
    <div className="extras">
      <Silk />
      <TiltedBands />
      <Cases />
      <Faq />
      <Services />
      <Process />
      <Creatives />
      <Testimonials />
      <ScrollBanner text="Let's grow your brand" />
      <Contact />
      <Footer />
    </div>
  )
}
