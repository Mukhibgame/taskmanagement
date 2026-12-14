// Jendela login: latar aurora berparalaks, kartu yang "membuka" dari tengah, tombol yang berubah (morph)
// menjadi lingkaran saat memproses, lalu halaman utama terungkap lewat lingkaran yang membesar.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
const P = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.9 4.2A9.8 9.8 0 0 1 12 4c6.4 0 10 8 10 8a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 8 10 8c1.7 0 3.2-.4 4.5-1.1"/><path d="m2 2 20 20"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
}
const svg = (p, s = 20) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam' }
let cur = null

function shell() {
  const o = el('div', 'login')
  o.innerHTML = '<div class="lg-bg"><i></i><i></i><i></i></div>'
  const f = el('form', 'lg-card')
  f.innerHTML = '<div class="lg-logo"><img src="/icons/logo.png" alt="" width="84" height="84"></div><h2>Rekap Kas &amp; Bank</h2>'
  o.append(f); document.body.append(o)
  return [o, f]
}
const credit = () => { const d = el('div', 'lg-credit'); d.innerHTML = 'Crafted by <b>@mukhibcan</b>'; return d }

export function overlay(msg) { const [o, f] = shell(); f.append(el('p', '', msg), credit()); return [o, f] }

// signIn(username, password) -> session atau null;  note = pesan info (mis. sesi berakhir)
export function loginUI(signIn, note) {
  return new Promise(res => {
    const [o, f] = shell()
    f.append(el('p', '', greet() + '. Masuk untuk melanjutkan.'))
    if (note) f.append(el('div', 'lg-note', note))
    f.insertAdjacentHTML('beforeend',
      '<label class="lg-f"><span class="ic">' + svg(P.user) + '</span><input id="lg-u" placeholder=" " autocomplete="username" autocapitalize="none" spellcheck="false"><em>Username</em></label>' +
      '<label class="lg-f"><span class="ic">' + svg(P.lock) + '</span><input id="lg-p" type="password" placeholder=" " autocomplete="current-password"><em>Password</em><button type="button" class="eye" aria-label="Tampilkan password">' + svg(P.eye) + '</button></label>' +
      '<div class="err soft"></div>' +
      '<button class="lg-btn"><span class="t">Masuk</span><span class="sp"></span><span class="ck">' + svg(P.check, 24) + '</span></button>')
    f.append(credit())
    const u = f.querySelector('#lg-u'), p = f.querySelector('#lg-p'), err = f.querySelector('.err'), btn = f.querySelector('.lg-btn'), eye = f.querySelector('.eye')
    cur = { o, btn, okAt: 0 }
    let bad = false

    // parallax latar + kemiringan kartu mengikuti kursor
    o.addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5
      f.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg'); f.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg')
      o.style.setProperty('--px', (x * -36).toFixed(1) + 'px'); o.style.setProperty('--py', (y * -36).toFixed(1) + 'px')
    })
    // tombol "magnetik" + kilau mengikuti kursor
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect()
      btn.style.setProperty('--mx', (e.clientX - r.left) + 'px'); btn.style.setProperty('--my', (e.clientY - r.top) + 'px')
      btn.style.setProperty('--bx', (((e.clientX - r.left) / r.width - .5) * 8).toFixed(1) + 'px'); btn.style.setProperty('--by', (((e.clientY - r.top) / r.height - .5) * 6).toFixed(1) + 'px')
    })
    btn.addEventListener('pointerleave', () => { btn.style.setProperty('--bx', '0px'); btn.style.setProperty('--by', '0px') })

    eye.onclick = () => { const show = p.type === 'password'; p.type = show ? 'text' : 'password'; eye.innerHTML = svg(show ? P.eyeoff : P.eye) }
    const clearBad = () => { bad = false; err.textContent = ''; err.classList.add('soft'); u.classList.remove('bad'); p.classList.remove('bad') }
    u.addEventListener('input', clearBad); p.addEventListener('input', clearBad)
    const caps = e => { if (!bad) { err.classList.add('soft'); err.textContent = e.getModifierState && e.getModifierState('CapsLock') ? 'Caps Lock sedang aktif' : '' } }
    p.addEventListener('keydown', caps); p.addEventListener('keyup', caps)

    f.onsubmit = async e => {
      e.preventDefault()
      if (f.classList.contains('busy') || f.classList.contains('ok')) return
      clearBad(); f.classList.add('busy'); btn.disabled = true
      const t0 = Date.now(); let ok = null
      try { ok = await signIn(u.value.trim().toLowerCase(), p.value) } catch (x) { ok = null }
      const left = 650 - (Date.now() - t0); if (left > 0) await new Promise(r => setTimeout(r, left))   // beri waktu morph terlihat
      if (!ok) {
        f.classList.remove('busy'); btn.disabled = false; bad = true
        err.classList.remove('soft'); err.textContent = 'Username atau password salah.'
        u.classList.add('bad'); p.classList.add('bad')
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); p.value = ''; p.focus(); return
      }
      f.classList.add('ok'); f.classList.remove('busy'); o.classList.add('fin'); cur.okAt = Date.now(); res(ok)
    }
    setTimeout(() => u.focus(), 900)
  })
}

// dipanggil setelah aplikasi siap. unlock() menampilkan aplikasi; baru dipanggil tepat saat pengungkapan dimulai,
// jadi selama animasi centang tidak ada aplikasi di belakang jendela login (menghindari kedipan).
export function leaveLogin(unlock) {
  const c = cur; cur = null
  if (!c) { unlock(); return }
  const wait = Math.max(0, 850 - (Date.now() - c.okAt))
  setTimeout(() => {
    const r = c.btn.getBoundingClientRect(), ox = (r.left + r.width / 2) + 'px', oy = (r.top + r.height / 2) + 'px'
    const ring = el('div', 'lg-ring')
    for (const n of [c.o, ring]) { n.style.setProperty('--ox', ox); n.style.setProperty('--oy', oy) }
    unlock(); document.body.append(ring); c.o.classList.add('leave')
    setTimeout(() => { c.o.remove(); ring.remove() }, 1200)
  }, wait)
}
