// Google Business Profile post helper. Paste into the page at https://business.google.com/locations
// (signed in as Sulthan, NOT FirmBox) after clicking the "Create post" icon once.
// Per post i, in order: await __new() (skip for the first) ; wait 4s ; await __prep(i) ; await __mid(i) ;
// then with REAL key presses: type "10:00", wait 1s, Return ; await __lf() ; type the post url, Tab ; __go(i) ; wait 7s.
// The url and time must be typed: values set by script are rejected. __go submits only if every field matches posts.json.
// __mid picks the day in the month that is showing (the current month). For a later month click the calendar's next arrow first.
window.__R = 'https://raw.githubusercontent.com/sulthanks123-beep/sulthanks-portfolio/gbp-posts/'
window.__P = await (await fetch(__R + 'posts.json', { cache: 'no-store' })).json()
window.__s = ms => new Promise(r => setTimeout(r, ms))
window.__D = () => [...document.querySelectorAll('iframe')].find(f => /promote\/updates/.test(f.src)).contentDocument
window.__vis = q => [...__D().querySelectorAll(q)].filter(e => e.offsetParent)
window.__fill = async i => {
  const p = __P[i], d = __D(), w = d.defaultView, t = __vis('textarea')[0]
  t.focus()
  Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(t, p.text)
  t.dispatchEvent(new w.Event('input', { bubbles: true })); t.dispatchEvent(new w.Event('change', { bubbles: true }))
  const b = await (await fetch(__R + 'images/' + p.image)).blob(), dt = new w.DataTransfer(), fi = d.querySelector('input[type=file]')
  dt.items.add(new w.File([await b.arrayBuffer()], p.image, { type: 'image/jpeg' }))
  fi.files = dt.files; fi.dispatchEvent(new w.Event('change', { bubbles: true }))
}
window.__prep = async i => {
  for (let k = 0; k < 20; k++) { try { if (__vis('textarea').length) break } catch (e) {} await __s(500) }
  await __s(800); __vis('[role=switch]')[0].click(); await __s(900)
  __vis('button').find(b => b.getAttribute('aria-label') === 'Add link fields').click(); await __s(900)
  await __fill(i); await __s(3500)
  __vis('button').find(b => b.getAttribute('aria-label') === 'Open calendar').click(); await __s(1200)
  return __P[i].date
}
window.__mid = async i => {
  const day = String(+__P[i].date.slice(8)), td = __vis('td').filter(e => e.innerText.trim() === day)
  if (td.length !== 1) return 'day cells ' + td.length
  ;(td[0].querySelector('button') || td[0]).click(); await __s(500)
  __vis('button').filter(b => b.innerText.trim() === 'OK').pop().click(); await __s(900)
  __vis('button').find(b => b.innerText.trim() === 'None').click(); await __s(900)
  __vis('[role=menuitem]').find(e => e.innerText.trim() === 'Learn more').click(); await __s(1200)
  const t = __vis('input[role=combobox]')[0]
  t.scrollIntoView({ block: 'center' }); t.focus(); t.click(); await __s(600)
  return __vis('input[type=text]').map(x => x.value)
}
window.__lf = async () => { const v = __vis('input[type=text],input[type=url]'), e = v[v.length - 1]; e.scrollIntoView({ block: 'center' }); e.focus(); await __s(300); return v.length }
window.__chk = i => {
  const p = __P[i], v = __vis('input[type=text],input[type=url]').map(x => x.value)
  return { ok: v[0] === p.date.split('-').reverse().join('/') && v[1] === p.time && v[2] === p.url && __vis('textarea')[0].value === p.text && __vis('[role=switch]')[0].getAttribute('aria-checked') === 'true', v }
}
window.__go = i => { const c = __chk(i); if (!c.ok) throw new Error('check failed ' + JSON.stringify(c)); __vis('button').find(b => b.innerText.trim() === 'Post').click(); return 'submitted ' + __P[i].date }
window.__new = async () => { for (let k = 0; k < 30; k++) { const b = __vis('button').find(b => /Add post$/.test(b.innerText.trim()) && !__vis('textarea').length); if (b) { b.click(); return true } await __s(500) } return false }
