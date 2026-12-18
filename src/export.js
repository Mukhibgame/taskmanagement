// Pembuat laporan Excel (.xlsx) siap cetak. Dimuat hanya saat tombol unduh ditekan.
const FONT = 'Arial'
const C = {
  head: 'FF3F4FD8', ink: 'FF1B2236', mute: 'FF626C84', line: 'FFD5DAE8', zebra: 'FFF7F8FC',
  belumBg: 'FFFFE4D6', belumFg: 'FFB3400A', prosesBg: 'FFFFF1C2', prosesFg: 'FF7A5A00', okBg: 'FFD6F5E6', okFg: 'FF0B7D55', kosongBg: 'FFF1F3F9', kosongFg: 'FF626C84',
}
const ST = {
  belum: { t: 'Belum diinput', bg: C.belumBg, fg: C.belumFg }, proses: { t: 'Berjalan', bg: C.prosesBg, fg: C.prosesFg },
  selesai: { t: 'Selesai', bg: C.okBg, fg: C.okFg }, kosong: { t: 'Belum dicatat', bg: C.kosongBg, fg: C.kosongFg },
}
const FM = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const thin = { style: 'thin', color: { argb: C.line } }, box = { top: thin, left: thin, bottom: thin, right: thin }
const fill = argb => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } })
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '')
const tglPanjang = d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

// [1,2,3,5,28] -> "1-3, 5, 28"
export function rng(a) {
  const s = [...new Set(a)].sort((x, y) => x - y), out = []
  for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; out.push(j - i >= 2 ? s[i] + '\u2013' + s[j] : s.slice(i, j + 1).join(', ')); i = j + 1 }
  return out.join(', ')
}

async function newBook(who, title) {
  const mod = await import('exceljs'), ExcelJS = mod.default || mod
  const wb = new ExcelJS.Workbook()
  wb.creator = who || 'Rekap Kas & Bank'; wb.created = new Date(); wb.title = title
  return wb
}

// judul + keterangan di atas tabel; mengembalikan nomor baris header tabel
function topBlock(ws, nCols, title, lines) {
  ws.mergeCells(1, 1, 1, nCols)
  const t = ws.getCell(1, 1); t.value = title; t.font = { name: FONT, size: 16, bold: true, color: { argb: C.ink } }; t.alignment = { vertical: 'middle' }
  ws.getRow(1).height = 26
  lines.forEach((ln, i) => {
    ws.mergeCells(2 + i, 1, 2 + i, nCols)
    const c = ws.getCell(2 + i, 1); c.value = ln; c.font = { name: FONT, size: 10, color: { argb: C.mute } }; c.alignment = { vertical: 'middle', wrapText: true }
  })
  return 2 + lines.length + 1   // satu baris kosong sebelum header
}

function headerRow(ws, row, labels) {
  const r = ws.getRow(row)
  labels.forEach((l, i) => {
    const c = r.getCell(i + 1); c.value = l
    c.font = { name: FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill(C.head); c.border = box
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
  })
  r.height = 24
}

function body(c, opts = {}) {
  c.font = { name: FONT, size: 10, color: { argb: opts.fg || C.ink }, bold: !!opts.bold }
  c.border = box
  c.alignment = { vertical: 'top', horizontal: opts.h || 'left', wrapText: opts.wrap !== false }
  if (opts.bg) c.fill = fill(opts.bg)
}

function statusCell(c, st) { const s = ST[st] || ST.kosong; c.value = s.t; body(c, { bg: s.bg, fg: s.fg, bold: true, h: 'center' }) }

function printSetup(ws, headerRowNo, lastRow, nCols, lastColLetter) {
  ws.pageSetup = {
    paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true,
    margins: { left: 0.4, right: 0.4, top: 0.55, bottom: 0.65, header: 0.25, footer: 0.3 },
    printTitlesRow: headerRowNo + ':' + headerRowNo, printArea: 'A1:' + lastColLetter + lastRow,
  }
  ws.headerFooter = { oddFooter: '&L&8Rekap Kas && Bank&C&8Halaman &P dari &N&R&8Dicetak &D' }
  ws.views = [{ state: 'frozen', ySplit: headerRowNo, showGridLines: false }]
  ws.autoFilter = { from: { row: headerRowNo, column: 1 }, to: { row: headerRowNo, column: nCols } }
}
const L = n => String.fromCharCode(64 + n)

function totalRow(ws, row, nCols, label, sums) {   // sums: {kolom: [mulai, akhir, hasil]}
  for (let i = 1; i <= nCols; i++) { const c = ws.getCell(row, i); body(c, { bold: true, bg: C.kosongBg, h: i === 1 ? 'left' : 'center' }) }
  ws.getCell(row, 1).value = label
  for (const [col, [r1, r2, val]] of Object.entries(sums)) ws.getCell(row, +col).value = { formula: `SUM(${L(+col)}${r1}:${L(+col)}${r2})`, result: val }
}

// ===================== Kas & Bank =====================
// p: { who, scope:'month'|'year', year, month, accounts:[], filterText, rows:[{month,account,status,pending,done,note}] }
export async function kasXlsx(p) {
  const wb = await newBook(p.who, 'Rekap Kas & Bank')
  const now = new Date(), printed = 'Dicetak: ' + tglPanjang(now) + (p.who ? ' \u00b7 oleh ' + p.who : '')
  const period = p.scope === 'month' ? FM[p.month] + ' ' + p.year : 'Tahun ' + p.year
  const sumP = p.rows.reduce((n, r) => n + r.pending.length, 0), sumD = p.rows.reduce((n, r) => n + r.done.length, 0)
  const beres = p.rows.filter(r => r.status === 'selesai').length
  const head = ['No', ...(p.scope === 'year' ? ['Bulan'] : []), 'Rekening / Kas', 'Status', 'Tanggal belum diinput', 'Jml belum', 'Tanggal selesai', 'Jml selesai', 'Catatan']
  const widths = [5, ...(p.scope === 'year' ? [12] : []), 18, 15, 32, 9, 24, 9, 42]

  if (p.scope === 'year') {   // ---- matriks rekening x bulan
    const ws = wb.addWorksheet('Matriks', { properties: { tabColor: { argb: C.head } } })
    const n = 14
    ws.columns = [{ width: 20 }, ...Array(12).fill({ width: 8.5 }), { width: 12 }]
    const hr = topBlock(ws, n, 'Rekap Input Kas & Bank \u2014 Matriks ' + period, [p.filterText, printed])
    headerRow(ws, hr, ['Rekening / Kas', ...MO, 'Total tgl belum'])
    const accs = p.accounts.length ? p.accounts : [...new Set(p.rows.map(r => r.account))]
    const by = new Map(p.rows.map(r => [r.month + '|' + r.account, r]))
    accs.forEach((a, i) => {
      const row = hr + 1 + i, c0 = ws.getCell(row, 1); c0.value = a; body(c0, { bold: true })
      let tot = 0
      for (let m = 0; m < 12; m++) {
        const c = ws.getCell(row, 2 + m), r = by.get(m + '|' + a)
        if (!r) { c.value = null; body(c, { bg: C.kosongBg, h: 'center' }) }
        else if (r.status === 'selesai') { c.value = '\u2713'; body(c, { bg: C.okBg, fg: C.okFg, bold: true, h: 'center' }) }
        else if (r.pending.length) { c.value = r.pending.length; tot += r.pending.length; body(c, { bg: C.belumBg, fg: C.belumFg, bold: true, h: 'center' }) }
        else { c.value = '\u2026'; body(c, { bg: C.prosesBg, fg: C.prosesFg, bold: true, h: 'center' }) }
      }
      const ct = ws.getCell(row, 14); ct.value = { formula: `SUM(B${row}:M${row})`, result: tot }; body(ct, { bold: true, h: 'center' })
    })
    const first = hr + 1, last = hr + accs.length, tr = last + 1
    const colTot = m => accs.reduce((s, a) => { const r = by.get(m + '|' + a); return s + (r && r.status !== 'selesai' ? r.pending.length : 0) }, 0)
    for (let i = 1; i <= n; i++) body(ws.getCell(tr, i), { bold: true, bg: C.kosongBg, h: i === 1 ? 'left' : 'center' })
    ws.getCell(tr, 1).value = 'Total tgl belum'
    for (let m = 0; m < 12; m++) ws.getCell(tr, 2 + m).value = { formula: `SUM(${L(2 + m)}${first}:${L(2 + m)}${last})`, result: colTot(m) }
    ws.getCell(tr, 14).value = { formula: `SUM(N${first}:N${last})`, result: sumP }
    ws.mergeCells(tr + 2, 1, tr + 2, n)
    const lg = ws.getCell(tr + 2, 1); lg.value = 'Keterangan:  \u2713 = selesai  \u00b7  angka = jumlah tanggal yang belum diinput  \u00b7  \u2026 = berjalan  \u00b7  kosong = belum dicatat'
    lg.font = { name: FONT, size: 9, italic: true, color: { argb: C.mute } }
    printSetup(ws, hr, tr + 2, n, 'N')
  }

  // ---- tabel detail (satu-satunya lembar untuk laporan bulanan)
  const ws = wb.addWorksheet(p.scope === 'year' ? 'Detail' : FM[p.month].slice(0, 20) + ' ' + p.year, { properties: { tabColor: { argb: C.head } } })
  const n = head.length
  ws.columns = widths.map(w => ({ width: w }))
  const lines = [p.filterText, `Rekening beres: ${beres} dari ${p.rows.length}  \u00b7  Tanggal belum diinput: ${sumP}  \u00b7  Tanggal selesai: ${sumD}`, printed]
  const hr = topBlock(ws, n, 'Rekap Input Kas & Bank \u2014 ' + (p.scope === 'year' ? 'Detail ' : '') + period, lines)
  headerRow(ws, hr, head)
  const order = new Map(p.accounts.map((a, i) => [a, i]))
  const rows = [...p.rows].sort((a, b) => a.month - b.month || (order.get(a.account) ?? 99) - (order.get(b.account) ?? 99))
  let col
  rows.forEach((r, i) => {
    const row = hr + 1 + i; col = 1
    const put = (v, o) => { const c = ws.getCell(row, col++); c.value = v; body(c, o); return c }
    put(i + 1, { h: 'center' })
    if (p.scope === 'year') put(FM[r.month])
    put(r.account, { bold: true })
    statusCell(ws.getCell(row, col++), r.status)
    put(rng(r.pending) || '\u2013')
    put(r.pending.length, { h: 'center' })
    put(rng(r.done) || '\u2013')
    put(r.done.length, { h: 'center' })
    put(r.note || '')
  })
  const first = hr + 1, last = hr + rows.length
  if (!rows.length) { ws.mergeCells(first, 1, first, n); const c = ws.getCell(first, 1); c.value = 'Tidak ada data untuk pilihan ini.'; body(c, { fg: C.mute }) }
  const tr = Math.max(last, first) + 1, cp = p.scope === 'year' ? 6 : 5, cj = cp + 2
  totalRow(ws, tr, n, 'Total', { [cp]: [first, last, sumP], [cj]: [first, last, sumD] })
  printSetup(ws, hr, tr, n, L(n))
  const fname = 'Rekap-Kas-Bank_' + (p.scope === 'month' ? FM[p.month] + '-' : '') + p.year + (p.filtered ? '_terpilih' : '') + '.xlsx'
  return { filename: fname, data: await wb.xlsx.writeBuffer() }
}

// ===================== Tugas Lain =====================
// p: { who, filterText, status:'all'|'belum'|'selesai', cats:[], items:[{title,cat,acct,mon,yr,due,status,missing,fulfilled,note}] }
export async function todoXlsx(p) {
  const wb = await newBook(p.who, 'Tugas Lain')
  const printed = 'Dicetak: ' + tglPanjang(new Date()) + (p.who ? ' \u00b7 oleh ' + p.who : '')
  const head = ['No', 'Tugas', 'Kategori', 'Terkait', 'Batas waktu', 'Status', 'Masih kurang', 'Sudah terpenuhi', 'Catatan'], widths = [5, 28, 14, 17, 13, 14, 30, 26, 28], n = head.length
  const open = p.items.filter(t => t.status !== 'selesai'), done = p.items.filter(t => t.status === 'selesai')
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const sheets = []
  if (p.status !== 'selesai') sheets.push(['Belum selesai', open])
  if (p.status !== 'belum') sheets.push(['Selesai', done])
  for (const [name, list] of sheets) {
    const ws = wb.addWorksheet(name, { properties: { tabColor: { argb: name === 'Selesai' ? C.okFg : C.belumFg } } })
    ws.columns = widths.map(w => ({ width: w }))
    const hr = topBlock(ws, n, 'Laporan Tugas Lain \u2014 ' + name, [p.filterText, `Jumlah tugas: ${list.length}  \u00b7  Belum selesai (semua pilihan): ${open.length}  \u00b7  Selesai: ${done.length}`, printed])
    headerRow(ws, hr, head)
    const sorted = [...list].sort((a, b) => (a.cat || '\uffff').localeCompare(b.cat || '\uffff') || (a.due || '9').localeCompare(b.due || '9'))
    sorted.forEach((t, i) => {
      const row = hr + 1 + i; let col = 1
      const put = (v, o) => { const c = ws.getCell(row, col++); c.value = v; body(c, o); return c }
      put(i + 1, { h: 'center' }); put(t.title, { bold: true }); put(t.cat || 'Tanpa kategori', { fg: t.cat ? C.ink : C.mute })
      put([t.acct, t.mon >= 0 ? MO[t.mon] + (t.yr ? ' ' + t.yr : '') : ''].filter(Boolean).join(' \u00b7 ') || '\u2013')
      let d = null; if (t.due) { const [y, m, dd] = t.due.split('-').map(Number); d = new Date(Date.UTC(y, m - 1, dd)) }
      const late = d && t.status !== 'selesai' && new Date(y2(t.due)) < today
      const cd = put(d || '\u2013', { h: 'center', fg: late ? C.belumFg : C.ink, bold: !!late }); if (d) cd.numFmt = 'dd mmm yyyy'
      statusCell(ws.getCell(row, col++), t.status)
      put(t.missing.length ? t.missing.map(x => '\u2022 ' + x).join('\n') : '\u2013')
      put(t.fulfilled.length ? t.fulfilled.map(x => '\u2713 ' + x).join('\n') : '\u2013')
      put(t.note || '')
    })
    const first = hr + 1, last = hr + sorted.length
    if (!sorted.length) { ws.mergeCells(first, 1, first, n); const c = ws.getCell(first, 1); c.value = 'Tidak ada tugas untuk pilihan ini.'; body(c, { fg: C.mute }) }
    printSetup(ws, hr, Math.max(last, first), n, L(n))
  }
  const cat = p.cats.length === 0 ? 'semua' : slug(p.cats[0] || 'tanpa-kategori') + (p.cats.length > 1 ? '-dan-' + (p.cats.length - 1) + '-lainnya' : '')
  const ymd = new Date().toISOString().slice(0, 10)
  return { filename: 'Tugas-Lain_' + cat + '_' + (p.status === 'all' ? '' : p.status + '_') + ymd + '.xlsx', data: await wb.xlsx.writeBuffer() }
}
const y2 = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime() }
