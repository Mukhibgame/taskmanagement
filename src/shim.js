import { createClient } from '@supabase/supabase-js'
import { makeAdapter } from './adapter.js'
import { AUTH_DOMAIN, SESSION_HOURS } from './config.js'
import { overlay, loginUI, leaveLogin } from './login.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const nm = m => cap(m.display_name || m.username)
const ctx = { uid: null, viewOwner: null }
// Batas sesi: 24 jam sejak login, setelah itu wajib login lagi (dicek saat dibuka dan tiap menit).
const LKEY = 'kb_login_at', MAXMS = SESSION_HOURS * 3600e3
const stamp = () => { try { localStorage.setItem(LKEY, String(Date.now())) } catch (e) {} }
const expired = () => { try { const t = +localStorage.getItem(LKEY); return !t || Date.now() - t > MAXMS } catch (e) { return false } }
const NOTE = 'Sesi ' + SESSION_HOURS + ' jam berakhir. Masuk lagi untuk menjaga keamanan data.'
async function endSession(flag) {
  try { if (flag) sessionStorage.setItem('kb_expired', '1') } catch (e) {}
  try { localStorage.removeItem(LKEY) } catch (e) {}
  try { await sb.auth.signOut({ scope: 'local' }) } catch (e) {}
  location.reload()
}
let sb, profile, adapter

const signIn = async (id, pw) => {
  const email = id.includes('@') ? id : id + '@' + AUTH_DOMAIN
  const { data, error } = await sb.auth.signInWithPassword({ email, password: pw })
  if (error || !data.session) return null
  stamp(); return data.session
}

async function team(staff, sel) {
  const [a, b] = await Promise.all([sb.from('tasks').select('owner,status,pending'), sb.from('todos').select('owner,items,done')])
  const o = el('div', 'ov show'), s = el('div', 'sheet')
  o.onclick = e => { if (e.target === o) o.remove() }
  s.append(el('h3', '', 'Ringkasan tim'))
  staff.forEach(m => {
    const t = (a.data || []).filter(x => x.owner === m.id && x.status !== 'selesai')
    const d = t.reduce((n, x) => n + (x.pending || []).length, 0)
    const k = (b.data || []).filter(x => x.owner === m.id && !(x.items.length ? x.items.every(i => i.done) : x.done)).length
    const r = el('button', 'mrow', ''); r.append(el('span', '', nm(m) + ' \u2014 ' + t.length + ' rekening-bulan belum (' + d + ' tanggal), ' + k + ' tugas lain belum'))
    r.onclick = () => { sel.value = m.id; adapter.setOwner(m.id); o.remove() }
    s.append(r)
  })
  o.append(s); document.body.append(o)
}

async function bar() {
  const b = el('div', 'who'), out = el('button', 'wb', 'Keluar')
  b.append(el('span', '', 'Halo, ' + nm(profile) + (profile.role === 'atasan' ? ' \u00b7 mode pantau (baca saja)' : '')))
  if (profile.role === 'atasan') {
    const { data: staff } = await sb.from('profiles').select('id,username,display_name').eq('role', 'staf').order('username')
    const sel = el('select'); (staff || []).forEach(m => sel.append(new Option(nm(m), m.id)))
    if (staff && staff.length) ctx.viewOwner = staff[0].id
    sel.onchange = () => adapter.setOwner(sel.value)
    const tm = el('button', 'wb', 'Ringkasan tim'); tm.onclick = () => team(staff || [], sel)
    b.append(sel, tm)
  }
  out.onclick = async () => { try { localStorage.removeItem(LKEY) } catch (e) {} await sb.auth.signOut({ scope: 'local' }); location.reload() }
  b.append(out); document.querySelector('.wrap header').after(b)
}

async function boot() {
  if (!URL_ || !KEY) { overlay('Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env, lalu jalankan ulang.'); throw new Error('env') }
  sb = createClient(URL_, KEY)
  let { data: { session } } = await sb.auth.getSession()
  let note = null
  if (session && expired()) { try { await sb.auth.signOut({ scope: 'local' }) } catch (e) {} try { localStorage.removeItem(LKEY) } catch (e) {} session = null; note = NOTE }
  try { if (sessionStorage.getItem('kb_expired')) { sessionStorage.removeItem('kb_expired'); note = NOTE } } catch (e) {}
  while (!session) session = await loginUI(signIn, note)
  ctx.uid = ctx.viewOwner = session.user.id
  const { data: p } = await sb.from('profiles').select('*').eq('id', ctx.uid).maybeSingle()
  if (!p) { await sb.auth.signOut(); const [, f] = overlay('Akun belum memiliki profil. Hubungi admin.'); throw new Error('profile') }
  profile = p; adapter = makeAdapter(sb, ctx)
  await bar()
  leaveLogin(() => document.body.classList.remove('locked'))
  ;['tasks', 'todos', 'log', 'settings'].forEach(t => sb.channel('rt-' + t).on('postgres_changes', { event: '*', schema: 'public', table: t }, () => adapter.refresh(t)).subscribe())
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (expired()) endSession(true); else adapter.refreshAll() } })
  setInterval(() => { if (expired()) endSession(true) }, 60000)
}
const ready = boot()
ready.catch(() => {})

// Ganti sandi sendiri: sandi lama diverifikasi lewat klien terpisah (tidak mengganggu sesi saat ini)
const pwError = m => {
  m = (m || '').toLowerCase()
  return m.includes('different') ? 'Sandi baru harus berbeda dari sandi lama.'
    : m.includes('weak') || m.includes('pwned') || m.includes('known') ? 'Sandi terlalu mudah ditebak. Pilih yang lain.'
    : m.includes('at least') || m.includes('short') ? 'Sandi terlalu pendek.'
    : m.includes('rate') || m.includes('too many') ? 'Terlalu sering mencoba. Tunggu sebentar lalu ulangi.'
    : 'Gagal mengganti sandi. Coba lagi.'
}
async function changePassword(oldPw, newPw) {
  try {
    const { data: u } = await sb.auth.getUser()
    const email = u && u.user && u.user.email
    if (!email) return { error: 'Sesi tidak valid. Keluar lalu masuk lagi.' }
    const tmp = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
    const chk = await tmp.auth.signInWithPassword({ email, password: oldPw })
    if (chk.error) return { error: 'Sandi lama salah.' }
    const up = await sb.auth.updateUser({ password: newPw })
    if (up.error) return { error: pwError(up.error.message) }
    try { await sb.auth.signOut({ scope: 'others' }) } catch (e) {}   // perangkat lain wajib login ulang dengan sandi baru
    return { ok: true }
  } catch (e) { return { error: 'Tidak ada koneksi. Coba lagi.' } }
}

const downloads = {
  save: async ({ filename, data }) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: /\.xlsx$/i.test(filename) ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv;charset=utf-8' })); a.download = filename
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  },
}
// Aplikasi memanggil claude.use('db' | 'user' | 'downloads'); di sini dipenuhi oleh Supabase.
window.claude = {
  use: async n => {
    if (n === 'downloads') return downloads
    await ready
    if (n === 'db') return adapter.db
    if (n === 'user') return { can: async () => profile.role !== 'atasan', me: async () => ({ name: nm(profile) }), changePassword }
    return null
  },
}
