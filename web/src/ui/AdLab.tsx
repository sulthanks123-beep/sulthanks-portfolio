import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { CONTACT } from '../data/extras'
import { RevealText } from './Flair'

// Ad Lab: pick a business, watch an example click-to-WhatsApp ad build itself on a phone,
// get tapped, and turn into a WhatsApp chat. Plain DOM + CSS transforms (no canvas, no blur)
// so it stays smooth on phones. Ads are illustrative; the cost line is the real campaign figure.

type Biz = { id: string; label: string; brand: string; hook: string; caption: string; ask: string; reply: string; hue: number }

const BIZ: Biz[] = [
  { id: 'setup', label: 'Business setup', brand: 'Your Business Hub', hook: 'Start your Dubai company this month', caption: 'Talk to a setup advisor on WhatsApp. No forms.', ask: 'Hi! I saw your ad. How do I get a freelance licence?', reply: 'Happy to help! Can I ask 3 quick questions to find the right licence?', hue: 262 },
  { id: 'realestate', label: 'Real estate', brand: 'Your Realty', hook: 'Your new home in Dubai, ready in 2027', caption: 'Floor plans and payment plans, sent straight to your chat.', ask: 'Hi! I saw your ad. Is the 1-bedroom still available?', reply: 'Yes, it is! Shall I send the floor plan and payment plan here?', hue: 205 },
  { id: 'restaurant', label: 'Restaurant', brand: 'Your Kitchen', hook: 'Friday brunch for two, booked in one chat', caption: 'Message us, pick a time, done.', ask: 'Hi! Can I book a table for two this Friday?', reply: 'Of course! Would 12:30 or 2:00 work better?', hue: 18 },
  { id: 'clinic', label: 'Clinic', brand: 'Your Clinic', hook: 'Book a check-up this week', caption: 'Ask anything, book a slot, all on WhatsApp.', ask: 'Hi, I saw your ad. Any slot on Thursday evening?', reply: 'Yes, 6:30 pm is free. Shall I book it for you?', hue: 168 },
  { id: 'ecommerce', label: 'Online store', brand: 'Your Store', hook: 'The knife everyone keeps asking about', caption: 'Cash on delivery across the UAE.', ask: 'Hi! Is cash on delivery available in Sharjah?', reply: 'Yes! Delivery in 1–2 days. Which size would you like?', hue: 330 },
  { id: 'education', label: 'Training', brand: 'Your Academy', hook: 'Learn digital marketing in 8 weeks', caption: 'Ask about batches and fees on WhatsApp.', ask: 'Hi! When does the next batch start?', reply: 'Next Monday! Want me to send the course details?', hue: 45 },
]

// phase timeline after a business is picked (ms)
const T = { tap: 2600, chat: 3300, ask: 3800, typing: 4700, reply: 6200 }
type Phase = 'ad' | 'tap' | 'chat' | 'ask' | 'typing' | 'reply'
const ORDER: Phase[] = ['ad', 'tap', 'chat', 'ask', 'typing', 'reply']
const at = (p: Phase, min: Phase) => ORDER.indexOf(p) >= ORDER.indexOf(min)

const STEPS = [
  { from: 'ad' as Phase, title: 'The ad stops the scroll', body: 'A short hook and a clear offer, made for the feed.' },
  { from: 'tap' as Phase, title: 'One tap opens WhatsApp', body: 'No landing page, no form to fill.' },
  { from: 'ask' as Phase, title: 'Your team gets the chat', body: 'A real person asking a real question, ready to close.' },
]

export default function AdLab() {
  const [biz, setBiz] = useState(BIZ[0])
  const [phase, setPhase] = useState<Phase>('ad')
  const [run, setRun] = useState(0) // bump to replay
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-25% 0px' })

  useEffect(() => {
    if (!inView) return
    setPhase('ad')
    const ids = (Object.keys(T) as (keyof typeof T)[]).map((k) => window.setTimeout(() => setPhase(k), T[k]))
    return () => ids.forEach(clearTimeout)
  }, [biz, run, inView])

  const pick = (b: Biz) => {
    if (b.id === biz.id) setRun((r) => r + 1)
    else setBiz(b)
  }

  const start = () => {
    const text = [
      'Hi Sulthan, I tried the Ad Lab on your website.',
      `I run a ${biz.label.toLowerCase()} business and I want WhatsApp leads like this.`,
    ].join('\n')
    const url = `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
    window.gtag?.('event', 'generate_lead', { method: 'ad_lab' })
    const win = window.open(url, '_blank')
    if (win) win.opener = null
    else window.location.href = url
  }

  return (
    <section className="calc adlab" id="ad-lab" ref={ref} aria-label="Ad Lab: how an ad becomes a WhatsApp lead">
      <RevealText className="ex-title calc-title" text="Watch an ad become a lead" />
      <div className="al-grid">
        <div className="al-pick">
          <p className="al-q">Pick a business</p>
          <div className="al-chips" role="radiogroup" aria-label="Business type">
            {BIZ.map((b) => (
              <button
                key={b.id}
                type="button"
                role="radio"
                aria-checked={b.id === biz.id}
                className={`lead-chip${b.id === biz.id ? ' is-on' : ''}`}
                onClick={() => pick(b)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <div className="al-side">
          <ol className="al-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`al-step${at(phase, s.from) ? ' is-on' : ''}`}>
                <span className="al-step-no">{i + 1}</span>
                <span>
                  <strong>{s.title}</strong>
                  {s.body}
                </span>
              </li>
            ))}
          </ol>
          <p className="al-fact">
            In my 2026 campaigns for a Dubai business-setup company, each new WhatsApp chat like this cost{' '}
            <strong>AED 2.28–7.74</strong>.
          </p>
          <div className="al-actions">
            <button type="button" className="lead-btn al-cta" data-magnetic onClick={start}>
              Build this for my business
            </button>
            <button type="button" className="al-replay" onClick={() => setRun((r) => r + 1)}>
              Replay
            </button>
          </div>
        </div>

        <div className="al-stage">
          <div className="al-phone" style={{ ['--h' as string]: biz.hue }} data-phase={phase}>
            <div className="al-island" aria-hidden="true" />
            {/* the ad (remounts per business so its entrance plays again) */}
            <div className="al-screen al-feed" key={`${biz.id}-${run}`}>
              <div className="al-post-head">
                <span className="al-avatar" />
                <span className="al-brand">
                  {biz.brand}
                  <small>Sponsored · Example ad</small>
                </span>
              </div>
              <div className="al-creative">
                <span className="al-orb" />
                <span className="al-orb al-orb-2" />
                <p className="al-hook">{biz.hook}</p>
              </div>
              <button type="button" className="al-wa-bar" onClick={() => setPhase('chat')} tabIndex={-1}>
                Send WhatsApp message
                <span className="al-tap" aria-hidden="true" />
              </button>
              <p className="al-caption">
                <b>{biz.brand}</b> {biz.caption}
              </p>
              <span className="al-line" />
              <span className="al-line al-line-short" />
            </div>
            {/* the chat it opens */}
            <div className="al-screen al-chat" aria-live="polite">
              <div className="al-chat-head">
                <span className="al-avatar" />
                <span className="al-brand">
                  {biz.brand}
                  <small>{at(phase, 'typing') && !at(phase, 'reply') ? 'typing…' : 'online'}</small>
                </span>
              </div>
              <div className="al-msgs">
                <p className="al-ad-ref">
                  <span className="al-ad-ref-art" />
                  {biz.hook}
                </p>
                {at(phase, 'ask') && <p className="al-msg al-out">{biz.ask}</p>}
                {phase === 'typing' && (
                  <p className="al-msg al-in al-typing" aria-label="typing">
                    <i />
                    <i />
                    <i />
                  </p>
                )}
                {at(phase, 'reply') && <p className="al-msg al-in">{biz.reply}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
