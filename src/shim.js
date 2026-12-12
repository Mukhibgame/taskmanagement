import { createClient } from '@supabase/supabase-js'
import { makeAdapter } from './adapter.js'
import { AUTH_DOMAIN } from './config.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
const ctx = { uid: null, viewOwner: null }
let sb, profile, adapter

function overlay(msg) { const o = el('div', 'login'), f = el('form'); f.append(el('h2', '', 'Rekap Kas & Bank'), el('p', '', msg)); o.append(f); document.body.append(o); return [o, f] }

function loginUI() {
  return new Promise(res => {
    const [o, f] = overlay('Masuk dengan username dan password Anda.')
    const u = el('input'), p = el('input'), err = el('div', 'err'), b = el('button', 'btn pri', 'Masuk')
    u.placeholder = 'Username'; u.autocomplete = 'username'; u.autocapitalize = 'none'
    p.type = 'password'; p.placeholder = 'Password'; p.autocomplete = 'current-password'
    f.append(u, p, err, b)
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = ''; b.disabled = true
      const id = u.value.trim().toLowerCase(), email = id.includes('@') ? id : id + '@' + AUTH_DOMAIN
      const { data, error } = await sb.auth.signInWithPassword({ email, password: p.value })
      b.disabled = false
      if (error || !data.session) {
        const m = ((error && error.message) || '').toLowerCase()
        err.textContent = m.includes('not confirmed') ? 'Akun belum dikonfirmasi. Di dashboard Supabase, buka Authentication > Users lalu klik Confirm user.'
          : m.includes('invalid login') ? 'Username atau password salah. Email yang dicoba: ' + email
          : m.includes('api key') || m.includes('apikey') ? 'Kunci Supabase (anon key) di .env tidak valid.'
          : 'Gagal masuk: ' + ((error && error.message) || 'tidak diketahui')
        return
      }
      o.remove(); res(data.session)
    }
  })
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
    const r = el('button', 'mrow', ''); r.append(el('span', '', (m.display_name || m.username) + ' \u2014 ' + t.length + ' rekening-bulan belum (' + d + ' tanggal), ' + k + ' tugas lain belum'))
    r.onclick = () => { sel.value = m.id; adapter.setOwner(m.id); o.remove() }
    s.append(r)
  })
  o.append(s); document.body.append(o)
}

async function bar() {
  const b = el('div', 'who'), out = el('button', 'wb', 'Keluar')
  b.append(el('span', '', (profile.display_name || profile.username) + ' \u00b7 ' + (profile.role === 'atasan' ? 'atasan (baca saja)' : 'staf')))
  if (profile.role === 'atasan') {
    const { data: staff } = await sb.from('profiles').select('id,username,display_name').eq('role', 'staf').order('username')
    const sel = el('select'); (staff || []).forEach(m => sel.append(new Option(m.display_name || m.username, m.id)))
    if (staff && staff.length) ctx.viewOwner = staff[0].id
    sel.onchange = () => adapter.setOwner(sel.value)
    const tm = el('button', 'wb', 'Ringkasan tim'); tm.onclick = () => team(staff || [], sel)
    b.append(sel, tm)
  }
  out.onclick = async () => { await sb.auth.signOut(); location.reload() }
  b.append(out); document.querySelector('.wrap header').after(b)
}

async function boot() {
  if (!URL_ || !KEY) { overlay('Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env, lalu jalankan ulang.'); throw new Error('env') }
  sb = createClient(URL_, KEY)
  let { data: { session } } = await sb.auth.getSession()
  while (!session) session = await loginUI()
  ctx.uid = ctx.viewOwner = session.user.id
  const { data: p } = await sb.from('profiles').select('*').eq('id', ctx.uid).maybeSingle()
  if (!p) { await sb.auth.signOut(); const [, f] = overlay('Akun belum memiliki profil. Hubungi admin.'); throw new Error('profile') }
  profile = p; adapter = makeAdapter(sb, ctx)
  await bar()
  ;['tasks', 'todos', 'log', 'settings'].forEach(t => sb.channel('rt-' + t).on('postgres_changes', { event: '*', schema: 'public', table: t }, () => adapter.refresh(t)).subscribe())
  document.addEventListener('visibilitychange', () => { if (!document.hidden) adapter.refreshAll() })
}
const ready = boot()
ready.catch(() => {})

const downloads = {
  save: async ({ filename, data }) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' })); a.download = filename
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  },
}
// Aplikasi memanggil claude.use('db' | 'user' | 'downloads'); di sini dipenuhi oleh Supabase.
window.claude = {
  use: async n => {
    if (n === 'downloads') return downloads
    await ready
    if (n === 'db') return adapter.db
    if (n === 'user') return { can: async () => profile.role !== 'atasan', me: async () => ({ name: profile.display_name || profile.username }) }
    return null
  },
}
