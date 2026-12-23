// Content for the sections below Works (Extras.tsx). Pure data: edit here, not in the component.

export interface Service {
  title: string
  body: string
  points: string[]
  links?: { label: string; href: string }[] // static service pages under public/
}

export interface Step {
  title: string
  body: string
}

export interface Creative {
  src: string // path under public/, e.g. 'works/al-aseel/ad-creatives.webp'
  alt: string
  caption: string
  video?: boolean // true for .mp4 files (plays muted on loop)
}

export interface Testimonial {
  quote: string
  name: string
  role: string
}

// Home-page case studies. Every figure matches public/results/index.html; keep them in sync.
export interface Case {
  id: string // anchor on the results page
  client: string
  meta: string
  value: string
  valueLabel: string
  story: string
  facts: string[]
}

export const CASES: Case[] = [
  {
    id: 'al-aseel',
    client: 'Al Aseel Business Hub',
    meta: 'Business setup, Dubai · Meta Ads · 2026',
    value: 'AED 2.28',
    valueLabel: 'per new WhatsApp conversation, at best',
    story: 'Click-to-WhatsApp ads send interested people straight into a chat with the sales team, so there is no form to abandon.',
    facts: ['AED 2.28–7.74 per chat', 'English and Malayalam ads', 'Run in-house'],
  },
  {
    id: 'wayhomes',
    client: 'WayHomes',
    meta: 'Shopify store, India · Meta Ads · Apr 2025–Oct 2026',
    value: '₹6.5M',
    valueLabel: 'in store sales from 13,362 orders',
    story: 'For a knife launch I split the budget into six campaigns by region and language, each with its own creative.',
    facts: ['293 launch purchases', '₹45–75 per purchase', '772 checkouts'],
  },
  {
    id: 'dotin',
    client: 'Dotin Digital Academy',
    meta: 'Education, Kerala · Meta and Google · Aug 2023–Jul 2025',
    value: '35.9M',
    valueLabel: 'ad impressions across 88 Meta campaigns',
    story: 'Admission campaigns on Meta for reach, and Google Search ads that held the very top position 59% of the time.',
    facts: ['8.66M people reached', '14.39% Search click-through', '1,393 Search clicks'],
  },
  {
    id: 'offenso',
    client: 'Offenso Hackers Academy',
    meta: 'Training academy · Snapchat Ads',
    value: '979K',
    valueLabel: 'Snapchat impressions across 8 campaigns',
    story: "Video ads featuring the academy's own students and trainers instead of stock footage.",
    facts: ['₹0.13–0.31 per 15-second view', '8 campaigns'],
  },
]

export const SERVICES: Service[] = [
  {
    title: 'Meta & Google Ads',
    body: 'Campaigns built around leads and sales, not likes.',
    points: ['Campaign strategy and setup', 'Audience and regional targeting', 'Daily optimisation and reporting'],
    links: [
      { label: 'Meta Ads in Dubai', href: 'meta-ads-dubai/' },
      { label: 'Google Ads in Dubai', href: 'google-ads-dubai/' },
    ],
  },
  {
    title: 'WhatsApp lead generation',
    body: 'Ads that start real conversations with your sales team.',
    points: ['Click-to-WhatsApp campaigns', 'Influencer-led video creatives', 'Malayalam, English and regional ads'],
    links: [{ label: 'WhatsApp leads in UAE', href: 'whatsapp-lead-generation-uae/' }],
  },
  {
    title: 'E-commerce growth',
    body: 'Paid social for D2C and Shopify stores.',
    points: ['Purchase and checkout campaigns', 'Creative testing by region and language', 'Scaling what converts'],
  },
  {
    title: 'Brand & content',
    body: 'A brand people remember and content that sells it.',
    points: ['Brand identity', 'Social media content', 'Ad creative direction'],
  },
]

export const STEPS: Step[] = [
  { title: 'Audit', body: 'I look at your current ads, funnel and numbers to find what is working and what is wasting money.' },
  { title: 'Strategy', body: 'We agree on goals, budget and the channels and offers most likely to hit them.' },
  { title: 'Launch', body: 'Creatives, targeting and tracking go live, starting small so we learn fast.' },
  { title: 'Optimise', body: 'Weekly tuning and clear reports: cut what does not perform, scale what does.' },
]

// FAQ shown on the page. Keep in sync with the FAQPage JSON-LD and static copy in index.html.
export const FAQS: { q: string; a: string }[] = [
  { q: "What does a performance marketer do?", a: "I plan, launch and optimise paid campaigns on Meta (Facebook and Instagram) and Google so that ad spend turns into leads and sales, not just likes and views." },
  { q: "How much should I spend on Meta Ads in Dubai?", a: "Most small businesses can start learning with AED 2,000–5,000 a month. Bigger budgets scale results once we know what converts." },
  { q: "What's a good cost per lead for WhatsApp ads in the UAE?", a: "In my recent business-setup campaigns in Dubai, WhatsApp conversations cost about AED 2.28–7.74 each. Your costs depend on your offer, audience and creative." },
  { q: "Do you work with businesses outside the UAE?", a: "Yes. I've run campaigns for brands in the UAE and India across e-commerce, education, real estate, automotive, media and fitness." },
  { q: "Which platforms do you run ads on?", a: "Meta (Facebook and Instagram), Google Search, Snapchat, plus SEO and organic social content." },
  { q: "How do we start working together?", a: "Message me on WhatsApp or use the form on this page. I'll reply within a day with a few questions, then we plan your first campaign." },
]

// Ad creatives gallery: the section stays hidden while this list is empty.
export const CREATIVES: Creative[] = []

// Only real client quotes. The section stays hidden while this list is empty.
export const TESTIMONIALS: Testimonial[] = [
  { quote: 'We received quality leads through his Meta Ads campaigns. Thank you for your great support.', name: 'Koottan Hotel', role: 'Google review' },
  { quote: 'Sulthan K S was very helpful and provided excellent guidance with our campaigns.', name: 'Nima Paravin', role: 'Google review' },
  { quote: 'He was helpful, explained everything clearly, and guided us in the right direction.', name: 'Shahir Ak Shahir', role: 'Google review' },
]

export const CONTACT = {
  email: 'sulthansalavudeen@gmail.com',
  whatsapp: 'https://wa.me/971503922605',
  whatsappLabel: 'WhatsApp +971 50 392 2605',
  phone: 'tel:+971503922605',
  phoneLabel: 'Call (UAE) +971 50 392 2605',
  linkedin: 'https://www.linkedin.com/in/sulthan-ks/',
  instagram: 'https://www.instagram.com/_.sulth4n._/',
  google: 'https://share.google/tU1VPpkIisabcFRtt', // Google Business Profile
  needs: ['Meta Ads', 'Google Ads', 'WhatsApp leads', 'E-commerce growth', 'Brand & content', 'Full strategy'],
  budgets: ['Under AED 2k', 'AED 2–5k', 'AED 5–15k', 'AED 15k+', 'Not sure yet'],
}
