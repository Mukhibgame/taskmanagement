// Jendela login: latar beranimasi, kartu kaca, label melayang, animasi sukses & transisi keluar.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
const P = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.9 4.2A9.8 9.8 0 0 1 12 4c6.4 0 10 8 10 8a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 8 10 8c1.7 0 3.2-.4 4.5-1.1"/><path d="m2 2 20 20"/>',
  bank: '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2 20 7H4z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
}
const svg = (p, s = 20) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'
let current = null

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

// signIn(username, password) -> session atau null
export function loginUI(signIn) {
  return new Promise(res => {
    const [o, f] = shell(); current = o
    f.insertAdjacentHTML('beforeend',
      '<p>Masuk untuk melanjutkan</p>' +
      '<label class="lg-f"><span class="ic">' + svg(P.user) + '</span><input id="lg-u" placeholder=" " autocomplete="username" autocapitalize="none" spellcheck="false"><em>Username</em></label>' +
      '<label class="lg-f"><span class="ic">' + svg(P.lock) + '</span><input id="lg-p" type="password" placeholder=" " autocomplete="current-password"><em>Password</em><button type="button" class="eye" aria-label="Tampilkan password">' + svg(P.eye) + '</button></label>' +
      '<div class="err"></div>' +
      '<button class="lg-btn"><span class="t">Masuk</span><span class="sp"></span><span class="ck">' + svg(P.check, 24) + '</span></button>')
    f.append(credit())
    const u = f.querySelector('#lg-u'), p = f.querySelector('#lg-p'), err = f.querySelector('.err'), btn = f.querySelector('.lg-btn'), eye = f.querySelector('.eye')
    eye.onclick = () => { const show = p.type === 'password'; p.type = show ? 'text' : 'password'; eye.innerHTML = svg(show ? P.eyeoff : P.eye) }
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = ''; f.classList.add('busy'); btn.disabled = true
      let ok = null
      try { ok = await signIn(u.value.trim().toLowerCase(), p.value) } catch (x) { ok = null }
      f.classList.remove('busy')
      if (!ok) {
        btn.disabled = false; err.textContent = 'Username atau password salah.'
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); p.value = ''; p.focus(); return
      }
      f.classList.add('ok'); res(ok)
    }
    setTimeout(() => u.focus(), 600)
  })
}

// dipanggil setelah aplikasi siap: jendela login memudar dan membesar, halaman utama terungkap
export function leaveLogin() {
  const o = current; current = null
  if (o) setTimeout(() => { o.classList.add('leave'); setTimeout(() => o.remove(), 700) }, 500)
}
