// Analytics for every page: Google Analytics, Clarity, and named click events.
// Counts only the live address, and never a browser that opened the site once with ?me=1 (?me=0 undoes it).
(function () {
  var GA = 'G-3B0C7GRZFZ', me = null, asked = /[?&]me=([01])/.exec(location.search)
  try {
    if (asked) localStorage.setItem('me', asked[1])
    me = localStorage.getItem('me')
  } catch (e) { me = asked && asked[1] }
  if (asked) {
    var note = document.createElement('div')
    note.textContent = me === '1' ? 'Your visits on this browser are no longer counted.' : 'Visits on this browser are counted again.'
    note.style.cssText = 'position:fixed;left:16px;right:16px;top:16px;z-index:99999;padding:14px;border-radius:12px;background:#7644ff;color:#fff;font:600 15px system-ui;text-align:center'
    var show = function () { document.body.appendChild(note); setTimeout(function () { note.remove() }, 8000) }
    if (document.body) show()
    else document.addEventListener('DOMContentLoaded', show)
  }
  if (me === '1' || location.hostname !== 'aboutsulthan.vercel.app') return

  function load(src) {
    var s = document.createElement('script')
    s.async = true
    s.src = src
    document.head.appendChild(s)
  }
  window.dataLayer = window.dataLayer || []
  window.gtag = function (type, name, data) {
    window.dataLayer.push(arguments)
    if (name === 'generate_lead') window.clarity('event', 'lead_' + data.method) // same leads in Clarity
  }
  window.gtag('js', new Date())
  window.gtag('config', GA)
  load('https://www.googletagmanager.com/gtag/js?id=' + GA)
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments) }
  load('https://www.clarity.ms/tag/z9dxc50y9x')

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href], button, summary')
    if (!el) return
    var name = (el.getAttribute('data-track') || el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
    var h = el.getAttribute('href') || ''
    var method = h.indexOf('wa.me') > -1 ? 'whatsapp' : h.indexOf('tel:') === 0 ? 'phone' : h.indexOf('mailto:') === 0 ? 'email' : ''
    window.gtag('event', 'button_click', { button: name })
    if (method) window.gtag('event', 'generate_lead', { method: method, button: name })
  })
})()
