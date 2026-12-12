// Menjembatani kode aplikasi (gaya doc/collection) dengan tabel Supabase.
// ctx = { uid: id pengguna yang login, viewOwner: id pemilik data yang sedang dilihat }
export function makeAdapter(sb, ctx) {
  const subs = {}
  const reg = (t, run) => { (subs[t] ||= new Set()).add(run); run(); return () => subs[t].delete(run) }
  let timer = {}
  const refresh = t => { clearTimeout(timer[t]); timer[t] = setTimeout(() => (subs[t] || []).forEach(f => f()), 120) }
  const refreshAll = () => Object.keys(subs).forEach(refresh)
  const toRow = (t, id, d) => {
    if (t === 'log') { const { by, text, ...r } = d; return { ...r, by_name: by, body: text, id, owner: ctx.uid } }
    return { ...d, id, owner: ctx.uid }
  }
  const fromRow = (t, row) => {
    const { owner, id, ...d } = row
    if (t === 'log') { const { by_name, body, ...r } = d; return [id, { ...r, by: by_name, text: body }] }
    return [id, d]
  }
  const ok = ({ error }) => { if (error) throw error }
  const db = {
    collection(name) {
      let ord = null, lim = null
      const q = {
        orderBy: (f, d) => { ord = [f, d]; return q },
        limit: n => { lim = n; return q },
        onSnapshot(cb, err) {
          return reg(name, async () => {
            let r = sb.from(name).select('*').eq('owner', ctx.viewOwner)
            if (ord) r = r.order(ord[0], { ascending: ord[1] !== 'desc' })
            if (lim) r = r.limit(lim)
            const { data, error } = await r
            if (error) { err && err(error); return }
            cb({ docs: data.map(row => { const [id, d] = fromRow(name, row); return { id, data: () => d } }) })
          })
        },
      }
      return q
    },
    doc(path) {
      const [c, id] = path.split('/')
      if (c === 'settings') return {
        set: async d => { ok(await sb.from('settings').upsert({ owner: ctx.uid, key: id, value: d }, { onConflict: 'owner,key' })); refresh('settings') },
        delete: async () => { ok(await sb.from('settings').delete().eq('owner', ctx.uid).eq('key', id)); refresh('settings') },
        onSnapshot(cb, err) {
          return reg('settings', async () => {
            const { data, error } = await sb.from('settings').select('value').eq('owner', ctx.viewOwner).eq('key', id).maybeSingle()
            if (error) { err && err(error); return }
            cb({ exists: !!data, data: () => data && data.value })
          })
        },
      }
      return {
        set: async d => { ok(await sb.from(c).upsert(toRow(c, id, d), { onConflict: 'owner,id' })); refresh(c) },
        delete: async () => { ok(await sb.from(c).delete().eq('owner', ctx.uid).eq('id', id)); refresh(c) },
      }
    },
  }
  return { db, refresh, refreshAll, setOwner: id => { ctx.viewOwner = id; refreshAll() } }
}
