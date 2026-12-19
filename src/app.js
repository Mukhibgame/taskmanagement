
const MO=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const FM=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const DEF=['BCA 4748','DNM Rp','DNM USD','BCA 8595','BCA 9666','Kas 1','Kas 2'];
const SL={belum:'Belum diinput',proses:'Berjalan',selesai:'Selesai',kosong:'Belum dicatat'};
const $=id=>document.getElementById(id),now=new Date();
let db=null,tasks=new Map(),extra=[],year=now.getFullYear(),sel=now.getMonth(),view='month',fS='all',fA='all',q='',form={ds:{}},cc=false,first=true,mode='kas',docs=new Map(),openC=new Set(),openG=new Set(),pv='open',fI='',pSup='all',an=true,pf={},cfg={order:null,arch:[]},ro=false,loading=true,log=[],rf=null,me=null,uapi=null;
const IC={
wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
bank:'<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2 20 7H4z"/>',
dollar:'<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>',
list:'<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
circle:'<circle cx="12" cy="12" r="10"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
cal:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
undo:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
sliders:'<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/>',
doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
up:'<path d="m18 15-6-6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
arch:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
bulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'};
const svgs=(n,s=20)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';
const ib=(n,t,c)=>{const b=document.createElement('button');b.className=c;b.innerHTML=svgs(n,16);b.append(t);return b};
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=svgs(e.dataset.i,18));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const tid=(y,m,a)=>y+'-'+m+'-'+slug(a),dim=(y,m)=>new Date(y,m+1,0).getDate();
const icon=a=>/^kas/i.test(a)?'wallet':/usd|\$/i.test(a)?'dollar':'bank';
const hue=a=>{let h=0;for(const c of a)h=(h*31+c.charCodeAt(0))%360;return h};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const P=t=>t&&t.pending||[],D=t=>t&&t.done||[];
function toast(t,u){const e=$('toast');e.textContent=t;e.classList.toggle('u',!!u);if(u){const b=el('button','','Urungkan');b.onclick=()=>{u();e.classList.remove('show')};e.append(b)}e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),u?6000:1900)}
const allAcc=()=>{const s=[...(cfg.order||DEF)];[...tasks.values()].forEach(t=>{if(t.account&&!s.includes(t.account))s.push(t.account)});return s};
const accounts=()=>allAcc().filter(a=>!cfg.arch.includes(a));
const accsFor=m=>{const s=accounts();allAcc().forEach(a=>{if(!s.includes(a)&&tasks.has(tid(year,m,a)))s.push(a)});return s};
const inYear=()=>[...tasks.values()].filter(t=>t.year===year);
const inMonth=m=>inYear().filter(t=>t.month===m);
const agg=ts=>ts.reduce((r,t)=>(r.p+=P(t).length,r.d+=D(t).length,r),{p:0,d:0});
function count(e,to,suf=''){const from=+e.dataset.v||0;e.dataset.v=to;const t0=performance.now();(function f(n){const k=Math.min(1,(n-t0)/600);e.textContent=Math.round(from+(to-from)*k)+suf;if(k<1)requestAnimationFrame(f)})(t0)}
function ok(t,a){if(fA!=='all'&&a!==fA)return false;if(fS!=='all'&&(!t||t.status!==fS))return false;
  if(q&&!(a.toLowerCase().includes(q)||(t&&(t.note||'').toLowerCase().includes(q))))return false;return true}

function render0(){
  $('ta').style.display=mode==='kas'?'':'none';
  $('mk').className=mode==='kas'?'on':'';$('mp').className=mode==='po'?'on':'';$('yrw').style.display=mode==='kas'?'':'none';
  if(mode==='po'){renderPo();an=false;return}
  $('sl1').textContent='Tgl belum';$('sl2').textContent='Tgl selesai';$('sl3').textContent='Rekening beres';$('q').placeholder='Cari catatan atau rekening…';
  $('yl').textContent=year;
  const ms=inMonth(sel),a=agg(ms),tot=a.p+a.d,pct=tot?Math.round(a.d/tot*100):0,yA=agg(inYear());
  $('hm').textContent=FM[sel]+' '+year;$('cmp').textContent=FM[sel]+' \u00b7 '+pct+'% selesai \u00b7 '+a.p+' tgl belum';
  const ap=[...tasks.values()].filter(t=>t.status!=='selesai').length;$('ab').textContent=ap;$('ab').className='bdg'+(ap?' s':'');
  count($('pc'),pct,'%');$('rp').style.strokeDashoffset=326.7*(1-pct/100);
  count($('nb'),a.p);count($('ns'),a.d);count($('nr'),ms.filter(t=>t.status==='selesai').length);
  $('msg').textContent=a.p?a.p+' tanggal masih belum diinput':a.d?'Semua tanggal sudah beres':'Belum ada catatan bulan ini';
  $('ysum').textContent=yA.p+yA.d?'Setahun: '+Math.round(yA.d/(yA.p+yA.d)*100)+'% selesai':'';
  $('sub').textContent=inYear().length+' catatan di tahun '+year;
  const pl=$('pills');pl.textContent='';pl.classList.remove('few');
  MO.forEach((n,i)=>{const g=agg(inMonth(i)),b=el('button','mp'+(i===sel&&view==='month'?' on':''),n);b.append(el('i',g.p?'p':g.d?'d':''));
    b.onclick=()=>{sel=i;view='month';an=true;render()};pl.append(b);if(i===sel&&first){first=false;setTimeout(()=>b.scrollIntoView({inline:'center',block:'nearest'}),50)}});
  $('tm').textContent='Bulanan';$('ty').textContent='Setahun';$('tm').className=view==='month'?'on':'';$('ta').className=view==='attn'?'on':'';$('ty').className=view==='year'?'on':'';
  $('tools').style.display=view==='month'?'':'none';$('hero').style.display=view==='month'?'':'none';pl.style.display=view==='month'?'':'none';
  const ch=$('chips');ch.textContent='';
  [['all','Semua'],['belum','Belum'],['proses','Berjalan'],['selesai','Selesai']].forEach(([k,l])=>{const b=el('button','chip'+(fS===k?' on':''),l);b.onclick=()=>{fS=k;render()};ch.append(b)});
  const ob=el('button','chip',openC.size?'Tutup semua':'Buka semua');ob.onclick=()=>openAll(openC,ob);ch.append(ob);
  const fa=$('fa'),cur=fA;fa.style.display='';fa.textContent='';fa.append(new Option('Semua rekening','all'));accounts().forEach(x=>fa.append(new Option(x,x)));fa.value=accounts().includes(cur)?cur:'all';fA=fa.value;
  view==='month'?cards():view==='attn'?attnView():yearView();an=false;
}
function cards(){
  if(loading){skel();return}
  const m=$('main');m.textContent='';let n=0;
  accsFor(sel).forEach((a,i)=>{const t=tasks.get(tid(year,sel,a));if(!ok(t,a))return;n++;
    const st=t?t.status:'kosong',p=P(t),d=D(t);
    const k=tid(year,sel,a),isO=openC.has(k),oc=el('div','card'+(t?'':' empty')+(isO?' o-h':'')),c=el('div'),sl=el('div','slide'+(isO?' o':''));oc.dataset.k=k;oc.style.animationDelay=Math.min(i,10)*40+'ms';if(!an)oc.classList.add('noan');
    const hd=el('button','hd'),ic=el('div','ico');ic.innerHTML=svgs(icon(a),22);ic.style.setProperty('--h',hue(a));
    const nm=el('div','nm');nm.append(el('b','',a),el('small','',!t?'Ketuk untuk mencatat':(p.length?p.length+' tanggal belum':d.length?'Semua tanggal beres':'Tanpa tanggal')+(t.note?' · ada catatan':'')));
    hd.append(ic,nm,el('span','pill '+st,SL[st]));if(t)hd.append(el('span','chev','›'));hd.onclick=()=>{if(!t)return openForm({account:a,month:sel,year,status:'belum',pending:[],done:[]});const o=!openC.has(k);o?openC.add(k):openC.delete(k);oc.classList.toggle('o-h',o);sl.classList.toggle('o',o)};oc.append(hd);if(!t){const b=ib('check','','qb');b.title='Tandai beres';b.setAttribute('aria-label','Tandai beres');b.onclick=e=>{e.stopPropagation();save({account:a,month:sel,year,status:'selesai',pending:[],done:[]},a+' ditandai beres')};oc.append(b)}
    if(p.length+d.length){const w=el('div','dates');[...p.map(x=>[x,'p']),...d.map(x=>[x,'d'])].forEach(([x,k],j)=>{const b=el('button','dt '+k,x);b.style.animationDelay=j*25+'ms';if(!an)b.classList.add('noan');
      b.onclick=()=>save(k==='p'?{...t,pending:p.filter(z=>z!==x),done:[...d,x]}:{...t,done:d.filter(z=>z!==x),pending:[...p,x]},k==='p'?'Tanggal '+x+' selesai':'Tanggal '+x+' dikembalikan');w.append(b)});c.append(w);
      c.append(el('div','hint','Ketuk tanggal untuk menandai selesai'));
      const bar=el('div','bar'),f=el('i');f.style.width='0';bar.append(f);c.append(bar);requestAnimationFrame(()=>f.style.width=Math.round(d.length/(p.length+d.length)*100)+'%')}
    const rl=[...docs.values()].filter(x=>x.acct===a&&x.mon===sel&&x.yr===year);if(t&&rl.length){const h=el('div','hint');h.append(el('b','','Tugas terkait: '),rl.map(x=>x.title).join(', '));c.append(h)}
    if(t&&t.note)c.append(el('div','note',t.note));if(t){const ac=el('div','acts'),eb=ib('pen','Edit / catatan','btn');eb.onclick=()=>openForm(t);ac.append(eb);c.append(ac)}
    if(t){c.classList.add('in');sl.append(c);oc.append(sl)}m.append(oc)});
  const done=inMonth(sel).filter(t=>t.status==='selesai');
  if(!n){const e=el('div','none');const bg=el('big');bg.innerHTML=svgs('inbox',46);e.append(bg,el('div','','Tidak ada yang cocok dengan filter'));m.append(e)}
  if(done.length){const r=el('div','row');r.style.justifyContent='center';const b=el('button','btn'+(cc?' bad':''),cc?'Yakin? Ketuk lagi untuk hapus '+done.length+' catatan':'Bersihkan yang selesai di '+FM[sel]);
    b.onclick=async()=>{if(!cc){cc=true;render();setTimeout(()=>{if(cc){cc=false;render()}},4000);return}cc=false;try{await Promise.all(done.map(t=>del(t.id,1)));logIt('Membersihkan '+done.length+' catatan selesai di '+FM[sel]+' '+year);toast(done.length+' catatan dihapus',()=>Promise.all(done.map(t=>kput(t.id,strip(t)))))}catch(e){toast('Gagal menghapus')}render()};r.append(b);m.append(r)}
}
function yearView(){
  const m=$('main');m.textContent='';
  const hmc=el('div','card wide'),g=el('div','hm');hmc.append(el('b','','Peta rekening \u00d7 bulan'));g.style.gridTemplateColumns='68px repeat(12,1fr)';g.append(el('span'));MO.forEach(n=>{const h=el('span','hh',n[0]);h.title=n;g.append(h)});
  accounts().forEach(a=>{g.append(el('span','hl',a));MO.forEach((_,i)=>{const t=tasks.get(tid(year,i,a)),c=el('button','hc '+(t?t.status:'n'));c.title=a+' \u00b7 '+FM[i];c.onclick=()=>goTo(year,i,a);g.append(c)})});
  hmc.append(g,el('div','hint','Oranye = belum, kuning = berjalan, hijau = selesai, kosong = belum dicatat. Ketuk kotak untuk membuka.'));m.append(hmc);
  MO.forEach((_,i)=>{const ts=inMonth(i),g=agg(ts),tot=g.p+g.d,b=el('button','card yrow');b.style.animationDelay=i*35+'ms';
    const l=el('div','l'),nm=el('b','',FM[i]);if(year===now.getFullYear()&&i===now.getMonth())nm.append(el('span','tag','Bulan ini'));
    l.append(nm,el('small','',tot?g.p+' belum · '+g.d+' selesai':'Belum ada catatan'));b.append(l);
    const sg=el('div','seg'),d=el('i','d'),p=el('i','p');d.style.width='0';p.style.width='0';sg.append(d,p);b.append(sg);
    requestAnimationFrame(()=>{d.style.width=tot?g.d/tot*100+'%':'0';p.style.width=tot?g.p/tot*100+'%':'0'});
    const mi=el('div','mini');ts.filter(t=>P(t).length).forEach(t=>mi.append(el('span','',t.account+' · '+P(t).length)));if(mi.children.length)b.append(mi);
    b.onclick=()=>{sel=i;view='month';an=true;scrollTo(0,0);render()};m.append(b)});
}
const kput=async(id,data)=>{const pv=tasks.get(id);tasks.set(id,{id,...data});render();if(db){try{await db.doc('tasks/'+id).set(data)}catch(e){pv?tasks.set(id,pv):tasks.delete(id);render();throw e}}};
async function save(t,msg,quiet){
  if(ro)return toast('Mode baca saja');
  const pending=[...new Set(P(t))].sort((a,b)=>a-b),done=[...new Set(D(t))].sort((a,b)=>a-b);let status=t.status||'belum';
  if(pending.length&&status==='selesai')status='belum';if(!pending.length&&done.length)status='selesai';
  const id=tid(t.year,t.month,t.account),data={account:t.account,month:t.month,year:t.year,status,note:t.note||'',pending,done,updated:Date.now()},prev=tasks.get(id),old=t.id&&t.id!==id?tasks.get(t.id):null;
  try{
    if(old)await del(t.id,1);
    await kput(id,data);logIt(t.account+' '+FM[t.month]+' '+t.year+': '+(msg||'disimpan'));
    if(!quiet)toast(msg||'Tersimpan',async()=>{if(prev)await kput(id,strip(prev));else await del(id,1);if(old)await kput(t.id,strip(old))})
  }catch(e){toast('Gagal menyimpan, coba lagi')}
}
async function del(id,quiet){if(ro)return;const t0=tasks.get(id);tasks.delete(id);render();if(db){try{await db.doc('tasks/'+id).delete()}catch(e){if(t0)tasks.set(id,t0);render();throw e}}if(!quiet&&t0)logIt('Menghapus '+t0.account+' '+FM[t0.month]+' '+t0.year)}
function openForm(t){
  form={id:t.id,status:t.status||'belum',ds:{}};P(t).forEach(x=>form.ds[x]='p');D(t).forEach(x=>form.ds[x]='d');
  $('sht').textContent=t.id?'Edit catatan':'Catatan baru';$('fy').value=t.year||year;$('fn').value=t.note||'';
  const fm=$('fm');fm.textContent='';FM.forEach((x,i)=>fm.append(new Option(x,i)));fm.value=t.month??sel;
  const fc=$('fc'),ac=accounts();fc.textContent='';if(t.account&&!ac.includes(t.account))ac.push(t.account);ac.forEach(x=>fc.append(new Option(x,x)));fc.value=t.account||ac[0]||'';$('fall').checked=false;$('qr').value='';
  setS(form.status);grid();$('fd').style.display=t.id?'':'none';$('fd').textContent='Hapus';$('fd').dataset.c='';$('ov').classList.add('show');
}
function grid(){const g=$('gr');g.textContent='';const n=dim(+$('fy').value||year,+$('fm').value);
  for(let d=1;d<=n;d++){const b=el('button',form.ds[d]||'',d);b.type='button';b.onclick=()=>{const s=form.ds[d];if(!s)form.ds[d]='p';else if(s==='p')form.ds[d]='d';else delete form.ds[d];b.className=form.ds[d]||''};g.append(b)}}
function setS(s){form.status=s;[...$('fs').children].forEach(b=>b.classList.toggle('on',b.dataset.s===s))}
const close=()=>$('ov').classList.remove('show');
$('fm').onchange=grid;$('fy').onchange=grid;
$('fs').onclick=e=>{if(e.target.dataset.s)setS(e.target.dataset.s)};
$('fx').onclick=close;$('ov').onclick=e=>{if(e.target===$('ov'))close()};
$('fd').onclick=async()=>{const b=$('fd');if(!b.dataset.c){b.dataset.c=1;b.textContent='Yakin hapus?';return}const pv0=tasks.get(form.id);try{await del(form.id);toast('Dihapus',pv0&&(()=>kput(pv0.id,strip(pv0))))}catch(e){toast('Gagal menghapus')}close()};
$('add').onclick=()=>mode==='po'?openPo():openForm({status:'belum',year,month:sel});
$('tm').onclick=()=>vt(()=>{an=true;scrollTo(0,0);if(mode==='po')pv='open';else view='month';render()},'r');$('ty').onclick=()=>vt(()=>{an=true;scrollTo(0,0);if(mode==='po')pv='done';else view='year';render()},'l');
$('fa').onchange=e=>{mode==='po'?pSup=e.target.value:fA=e.target.value;render()};$('q').oninput=e=>{q=e.target.value.trim().toLowerCase();render()};
$('py').onclick=()=>{year--;render()};$('ny').onclick=()=>{year++;render()};
$('mk').onclick=()=>{if(mode!=='kas')vt(()=>{mode='kas';q='';$('q').value='';an=true;scrollTo(0,0);render()},'r')};$('mp').onclick=()=>{if(mode!=='po')vt(()=>{mode='po';q='';$('q').value='';an=true;scrollTo(0,0);render()},'l')};
/* ===== Modul Tugas Lain (bebas, checklist kekurangan + catatan) ===== */
const TL={belum:'Belum',proses:'Berjalan',selesai:'Selesai'};
const tgl=d=>new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),strip=({id,s,...r})=>r;
const tst=t=>{const n=t.items.length,d=t.items.filter(i=>i.done).length;return n?(d===n?'selesai':d?'proses':'belum'):(t.done?'selesai':'belum')};
const dput=async(id,data)=>{if(ro)return toast('Mode baca saja');logIt('Tugas: '+(data.title||id));const pv=docs.get(id);docs.set(id,{id,...data});render();if(db){try{await db.doc('todos/'+id).set(data)}catch(e){pv?docs.set(id,pv):docs.delete(id);render();throw e}}},ddel=async id=>{if(ro)return;logIt('Menghapus tugas');const pv=docs.get(id);docs.delete(id);render();if(db){try{await db.doc('todos/'+id).delete()}catch(e){if(pv)docs.set(id,pv);render();throw e}}};
const openAll=(set,ob)=>{const o=!set.size;set.clear();document.querySelectorAll('#main .card[data-k]').forEach(c=>{if(o)set.add(c.dataset.k);c.classList.toggle('o-h',o);c.querySelector('.slide')?.classList.toggle('o',o)});ob.textContent=o?'Tutup semua':'Buka semua'};
function renderPo(){
  const all=[...docs.values()].map(t=>{const it=t.items||[];return {...t,items:it,s:tst({items:it,done:t.done})}}),cnt=s=>all.filter(t=>t.s===s).length,n=cnt('selesai'),op=all.length-n,pct=all.length?Math.round(n/all.length*100):0;
  $('hm').textContent='Tugas Lain';$('cmp').textContent='Tugas Lain \u00b7 '+pct+'% selesai \u00b7 '+op+' belum';$('msg').textContent=op?op+' tugas belum selesai':all.length?'Semua tugas selesai':'Belum ada tugas. Tekan + untuk menambah';$('ysum').textContent='';
  count($('pc'),pct,'%');$('rp').style.strokeDashoffset=326.7*(1-pct/100);
  $('sl1').textContent='Belum';$('sl2').textContent='Berjalan';$('sl3').textContent='Selesai';count($('nb'),cnt('belum'));count($('ns'),cnt('proses'));count($('nr'),n);
  $('sub').textContent=all.length+' tugas, '+op+' belum selesai';$('q').placeholder='Cari tugas, kategori, atau catatan';
  $('hero').style.display='';$('tools').style.display='';$('fa').style.display='none';
  $('tm').textContent='Belum selesai';$('ty').textContent='Selesai';$('tm').className=pv==='open'?'on':'';$('ty').className=pv==='done'?'on':'';
  const ch=$('chips');ch.textContent='';
  if(pv==='open')[['','Semua'],['belum','Belum'],['proses','Berjalan']].forEach(([k,l])=>{const b=el('button','chip'+(fI===k?' on':''),l);b.onclick=()=>{fI=k;render()};ch.append(b)});
  const ob=el('button','chip',openG.size?'Tutup semua':'Buka semua');ob.onclick=()=>openAll(openG,ob);ch.append(ob);
  const cats=[...new Set(all.map(t=>t.cat).filter(Boolean))].sort((a,b)=>a.localeCompare(b));if(!cats.includes(pSup))pSup='all';
  const pl=$('pills');pl.textContent='';pl.style.display='';pl.classList.add('few');
  ['all',...cats].forEach(c=>{const n=all.filter(t=>t.s!=='selesai'&&(c==='all'||t.cat===c)).length,b=el('button','mp'+(pSup===c?' on':''),c==='all'?'Semua':c);b.append(el('i',n?'p':''));b.onclick=()=>{pSup=c;an=true;render()};pl.append(b)});
  if(!ro){const ad=el('button','mp','+ Kategori');ad.onclick=()=>openPo();pl.append(ad)}
  const hay=t=>(t.title+' '+(t.cat||'')+' '+(t.note||'')+' '+t.items.map(i=>i.t).join(' ')).toLowerCase(),dk=t=>t.due||'9';
  const list=all.filter(t=>(pv==='open'?t.s!=='selesai':t.s==='selesai')&&(pSup==='all'||t.cat===pSup)&&(!q||hay(t).includes(q))&&(pv==='done'||!fI||t.s===fI)).sort((a,b)=>dk(a)<dk(b)?-1:dk(a)>dk(b)?1:(a.created||0)-(b.created||0));
  if(loading){skel();return}
  const m=$('main');m.textContent='';
  list.forEach((t,ix)=>{
    const isO=!!q||openG.has(t.id),c=el('div','card'+(isO?' o-h':'')),sl=el('div','slide'+(isO?' o':'')),inn=el('div','in'),hd=el('button','hd'),ic=el('div','ico'),nm=el('div','nm'),put=o=>dput(t.id,{...strip(t),...o});
    const od=t.due?Math.round((new Date(t.due)-new Date(new Date().toDateString()))/864e5):null,late=od!==null&&od<0&&t.s!=='selesai',miss=t.items.filter(i=>!i.done).length;
    c.dataset.k=t.id;c.style.animationDelay=Math.min(ix,10)*40+'ms';if(!an)c.classList.add('noan');ic.innerHTML=svgs(t.s==='selesai'?'check':t.s==='proses'?'clock':'alert',22);ic.style.setProperty('--h',hue(t.cat||t.title));
    nm.append(el('b','',t.title),el('small','',(t.items.length?(miss?miss+' dari '+t.items.length+' masih kurang':'Semua terpenuhi'):'Tanpa daftar kekurangan')+(late?' \u00b7 lewat '+(-od)+' hari':'')+(t.note?' \u00b7 ada catatan':'')));
    hd.append(ic,nm,el('span','pill '+t.s,TL[t.s]),el('span','chev','\u203a'));
    hd.onclick=()=>{const o=!c.classList.contains('o-h');o?openG.add(t.id):openG.delete(t.id);c.classList.toggle('o-h',o);sl.classList.toggle('o',o)};
    if(t.cat||t.due||t.acct){const h=el('div','hint');[[t.cat&&'tag',t.cat],[t.due&&'cal',t.due&&tgl(t.due)],[t.acct&&'wallet',t.acct+(t.mon>=0?' \u00b7 '+MO[t.mon]:'')]].forEach(([n,x])=>{if(!n)return;const sp=el('span','mi');sp.innerHTML=svgs(n,14);sp.append(x);h.append(sp)});inn.append(h)}
    t.items.forEach((i,k)=>{const b=ib(i.done?'check':'circle',i.t,'iss'+(i.done?' d':''));b.style.cssText='display:flex;width:100%;text-align:left;margin:8px 0 0';
      b.onclick=()=>{put({items:t.items.map((x,j)=>j===k?{...x,done:!x.done}:x)});toast(i.done?'Dibuka lagi':'Terpenuhi',()=>dput(t.id,strip(t)))};inn.append(b)});
    if(pv==='open'){const ai=el('input');ai.className='qa';ai.placeholder='+ Tambah yang kurang, lalu Enter';ai.style.cssText='width:100%;margin-top:10px';ai.onkeydown=e=>{if(e.key==='Enter'&&ai.value.trim()){rf=t.id;put({items:[...t.items,{t:ai.value.trim(),done:false}]})}};inn.append(ai)}
    if(t.note)inn.append(el('div','note',t.note));
    const dn=pv==='open',ac=el('div','acts'),b1=ib(dn?'check':'undo',dn?'Tandai selesai':'Buka lagi','btn'),e=ib('pen','Edit','btn'),x=ib('trash','Hapus','btn');
    b1.onclick=()=>{put({done:dn,items:t.items.map(i=>({...i,done:dn}))});toast(dn?'Tugas selesai':'Tugas dibuka lagi',()=>dput(t.id,strip(t)))};
    e.onclick=()=>openPo(t);x.onclick=()=>{ddel(t.id);toast('Tugas dihapus',()=>dput(t.id,strip(t)))};
    ac.append(b1,e,x);inn.append(ac);sl.append(inn);c.append(hd,sl);m.append(c)});
  if(!list.length){const e=el('div','none');const bg=el('big');bg.innerHTML=svgs('list',46);e.append(bg,el('div','',all.length?'Tidak ada tugas yang cocok':'Belum ada tugas. Tekan + untuk menambah.'));m.append(e)}
  if(rf){const i=document.querySelector('#main .card[data-k="'+rf+'"] input');rf=null;i&&i.focus()}
}
function openPo(t){
  pf={id:t&&t.id,done:t&&t.done,created:t&&t.created,items:t?t.items.map(i=>({...i})):[{t:'',done:false}]};
  $('pht').textContent=t?'Edit tugas':'Tugas baru';$('pn').value=t?t.title:'';$('ps').value=t&&t.cat||'';$('pd').value=t&&t.due||'';$('pc2').value=t&&t.note||'';
  const dl=$('dl');dl.textContent='';[...new Set([...docs.values()].map(x=>x.cat).filter(Boolean))].forEach(s=>dl.append(new Option(s)));const pr=$('pr'),pm=$('pm');pr.textContent='';pr.append(new Option('Tidak ada',''));accounts().forEach(x=>pr.append(new Option(x,x)));pr.value=t&&t.acct||'';pm.textContent='';pm.append(new Option('Tidak ada',''));FM.forEach((x,i)=>pm.append(new Option(x,i)));pm.value=t&&t.mon>=0?t.mon:'';
  rows();$('ov2').classList.add('show');
}
function rows(){const w=$('pi');w.textContent='';pf.items.forEach((it,i)=>{const r=el('div','ir'),m=el('input'),x=el('button','btn','\u2715');r.style.gridTemplateColumns='1fr auto';m.placeholder='mis. bukti transfer belum ada';m.value=it.t;m.oninput=()=>it.t=m.value;x.type='button';x.onclick=()=>{pf.items.splice(i,1);if(!pf.items.length)pf.items.push({t:'',done:false});rows()};r.append(m,x);w.append(r)})}
$('pa').onclick=()=>{pf.items.push({t:'',done:false});rows()};
$('px').onclick=()=>$('ov2').classList.remove('show');$('ov2').onclick=e=>{if(e.target===$('ov2'))$('ov2').classList.remove('show')};
$('pv2').onclick=async()=>{
  const title=$('pn').value.trim();if(!title)return toast('Isi judul tugas dulu');
  const items=pf.items.filter(i=>i.t.trim()).map(i=>({t:i.t.trim(),done:!!i.done}));
  try{await dput(pf.id||'t'+Date.now().toString(36),{title,cat:$('ps').value.trim(),due:$('pd').value,acct:$('pr').value,mon:$('pm').value===''?-1:+$('pm').value,yr:year,items,note:$('pc2').value.trim(),done:!!pf.done,created:pf.created||Date.now()});$('ov2').classList.remove('show');toast('Tugas tersimpan')}catch(e){toast('Gagal menyimpan')}
};
/* ===== v3: perhatian, rekening, riwayat, laporan, pengaturan ===== */
let noAn=false,swBusy=false;
function render(){if(noAn)an=false;render0();lay();ttl()}
function ttl(){const t=mode==='kas'?'Rekap Kas & Bank':'Tugas Lain',e=$('ttl');$('hero').classList.toggle('alt',mode==='po');if(e.textContent!==t){e.textContent=t;e.classList.remove('ttl-in');void e.offsetWidth;e.classList.add('ttl-in');document.title=t}}
function vt(fn,dir){
  const mm=q=>window.matchMedia&&matchMedia(q).matches,w=document.querySelector('.wrap');
  if(mm('(prefers-reduced-motion: reduce)')||!w){fn();return}
  // pudar-geser ringan (HP dan PC) pada satu wadah (tanpa animasi per kartu) agar mulus
  if(swBusy){noAn=true;fn();noAn=false;return}
  swBusy=true;const mn=$('main'),h1=mn.offsetHeight,far=scrollY>40;
  w.style.setProperty('--sx',(dir==='l'?-14:dir==='r'?14:0)+'px');w.classList.add('sw-out');if(far)scrollTo({top:0,behavior:'smooth'});
  setTimeout(()=>{
    noAn=true;fn();noAn=false;const h2=mn.offsetHeight;
    if(h1&&h2!==h1){   // tinggi daftar kartu berubah: animasikan agar bagian bawah tidak melompat
      mn.style.overflow='hidden';mn.style.height=h1+'px';void mn.offsetHeight;
      mn.style.transition='height .42s cubic-bezier(.2,.8,.2,1),opacity .24s ease,transform .32s cubic-bezier(.2,.8,.2,1)';mn.style.height=h2+'px';
      setTimeout(()=>{mn.style.height='';mn.style.transition='';mn.style.overflow=''},470)
    }
    w.classList.add('sw-pre');w.classList.remove('sw-out');void w.offsetWidth;w.classList.remove('sw-pre');
    setTimeout(()=>{swBusy=false},490)
  },far?260:150)
}
const wideMq=window.matchMedia?matchMedia('(min-width:900px)'):null;
const wide3Mq=window.matchMedia?matchMedia('(min-width:1180px)'):null;
if(wideMq&&wideMq.addEventListener)wideMq.addEventListener('change',()=>{placeNav();render()});
if(wide3Mq&&wide3Mq.addEventListener)wide3Mq.addEventListener('change',()=>render());
function lay(){
  const c=wide3Mq&&wide3Mq.matches?3:wideMq&&wideMq.matches?2:1;if(c<2)return;
  const m=$('main'),ks=[...m.children].filter(k=>k.classList.contains('card')&&!k.classList.contains('wide')&&!k.classList.contains('sk'));
  if(!ks.length)return;
  const full=ks.length<c?ks.length:Math.floor(ks.length/c)*c,head=ks.slice(0,full),rest=ks.slice(full);let anchor=null;
  if(head.length){const cols=el('div','cols'),cs=Array.from({length:c},()=>el('div','col'));cols.style.setProperty('--c',c);cols.append(...cs);m.insertBefore(cols,ks[0]);head.forEach((k,i)=>cs[i%c].append(k));anchor=cols}
  if(rest.length){const t=el('div','tail');t.style.setProperty('--r',rest.length);m.insertBefore(t,anchor?anchor.nextSibling:rest[0]);rest.forEach(k=>t.append(k))}
}
const navEl=document.querySelector('.nav'),hdrEl=document.querySelector('header');
function placeNav(){if(wideMq&&wideMq.matches){if(navEl.parentElement!==hdrEl)hdrEl.insertBefore(navEl,hdrEl.querySelector('.hbtn'))}else if(navEl.parentElement!==document.body)document.body.append(navEl)}
placeNav();
const cj=v=>Array.isArray(v)?'['+v.map(cj)+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+cj(v[k])).join(',')+'}':JSON.stringify(v);
const swap=(a,i,j)=>{const o=[...a];[o[i],o[j]]=[o[j],o[i]];return o};
const skel=()=>{const m=$('main');m.textContent='';for(let i=0;i<4;i++)m.append(el('div','card sk'))};
async function logIt(text){if(!db||ro)return;try{const at=Date.now();await db.doc('log/'+at+'-'+Math.random().toString(36).slice(2,6)).set({at,by:me&&me.name||'Seseorang',text})}catch(e){}}
const goTo=(y,m,a)=>{year=y;sel=m;view='month';mode='kas';if(a)openC.add(tid(y,m,a));an=true;scrollTo(0,0);render()};
function attnView(){
  const m=$('main');m.textContent='';
  const ts=[...tasks.values()].filter(t=>t.status!=='selesai').sort((a,b)=>a.year*12+a.month-(b.year*12+b.month)),tot=ts.reduce((s,t)=>s+P(t).length,0);
  const h=el('div','card wide');h.append(el('b','',ts.length?tot+' tanggal belum diinput di '+ts.length+' rekening-bulan':'Semua beres'),el('div','hint',ts.length?'Tertua: '+FM[ts[0].month]+' '+ts[0].year+'. Ketuk untuk membuka bulannya.':'Tidak ada yang tertunggak di bulan mana pun.'));m.append(h);
  ts.forEach((t,i)=>{const b=el('button','card yrow'),l=el('div','l'),ag=now.getFullYear()*12+now.getMonth()-(t.year*12+t.month);
    l.append(el('b','',t.account),el('small','',FM[t.month]+' '+t.year+(ag>0?' \u00b7 '+ag+' bulan lalu':' \u00b7 bulan ini')));b.append(l);
    if(P(t).length){const w=el('div','dates');w.style.marginTop='0';P(t).forEach(x=>w.append(el('span','dt p s',x)));b.append(w)}
    if(t.note)b.append(el('div','note',t.note));b.style.animationDelay=Math.min(i,12)*30+'ms';b.onclick=()=>goTo(t.year,t.month,t.account);m.append(b)});
}
const s3=(title,...nodes)=>{const s=$('s3');s.textContent='';s.append(el('h3','',title),...nodes);$('ov3').classList.add('show')};
const mrow=(ic,t,f)=>{const b=ib(ic,t,'mrow');b.onclick=f;return b};
const back=()=>{const b=el('button','btn','Kembali');b.onclick=menu;return b};
const setTh=v=>{v?document.documentElement.dataset.theme=v:delete document.documentElement.dataset.theme;try{v?localStorage.setItem('th',v):localStorage.removeItem('th')}catch(e){}};
try{const v=localStorage.getItem('th');if(v)document.documentElement.dataset.theme=v}catch(e){}
const mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null,eff=()=>document.documentElement.dataset.theme||(mq&&mq.matches?'dark':'light'),thmUI=()=>{$('thm').classList.toggle('on',eff()==='light');const tc=document.getElementById('tc');if(tc)tc.content=eff()==='dark'?'#0e121b':'#f3f5fb'};
$('thm').onclick=()=>{const b=$('thm'),h=document.documentElement;h.classList.add('tr');setTh(eff()==='light'?'dark':'light');thmUI();b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');setTimeout(()=>h.classList.remove('tr'),450)};
if(mq&&mq.addEventListener)mq.addEventListener('change',thmUI);thmUI();
const standalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
function install(){
  if(window.__bip){const p=window.__bip;window.__bip=null;p.prompt();return}
  const li=t=>{const d=el('div','hint',t);d.style.fontSize='14px';return d};
  s3('Pasang aplikasi',li('Android / Chrome / Edge: buka menu \u22ee (titik tiga) lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".'),li('iPhone / iPad (Safari): ketuk tombol Bagikan, lalu "Tambah ke Layar Utama".'),li('Setelah terpasang, aplikasi terbuka layar penuh dari ikon di layar utama.'),back());
}
const pwRows=()=>uapi&&uapi.changePassword?[mrow('lock','Ganti sandi',pwForm)]:[];
function pwForm(){
  const mk=(ph,ac)=>{const i=el('input');i.type='password';i.placeholder=ph;i.autocomplete=ac;i.style.width='100%';return i};
  const o=mk('Sandi lama','current-password'),n1=mk('Sandi baru (minimal 8 karakter)','new-password'),n2=mk('Ulangi sandi baru','new-password');
  const sh=el('label','ck'),cb=el('input');cb.type='checkbox';cb.onchange=()=>[o,n1,n2].forEach(i=>i.type=cb.checked?'text':'password');sh.append(cb,' Tampilkan sandi');
  const err=el('div','hint');err.style.cssText='color:var(--belum);font-weight:700;min-height:18px';
  const go=ib('check','Simpan sandi baru','btn pri');
  go.onclick=async()=>{
    err.textContent='';
    if(!o.value)return err.textContent='Isi sandi lama dulu.';
    if(n1.value.length<8)return err.textContent='Sandi baru minimal 8 karakter.';
    if(n1.value===o.value)return err.textContent='Sandi baru harus berbeda dari sandi lama.';
    if(n1.value!==n2.value)return err.textContent='Ulangi sandi baru dengan sama persis.';
    go.disabled=true;const r=await uapi.changePassword(o.value,n1.value);go.disabled=false;
    if(r.error)return err.textContent=r.error;
    toast('Sandi berhasil diganti');menu();
  };
  s3('Ganti sandi',o,n1,n2,sh,err,go,el('div','hint','Setelah diganti, perangkat lain akan diminta login ulang dengan sandi baru.'),back());
}
const instRows=()=>standalone()?[]:[mrow('dl','Pasang aplikasi',install)];
function menu(){
  s3('Pengaturan',mrow('sliders','Kelola rekening',accMgr),mrow('clock','Riwayat perubahan',hist),mrow('doc','Laporan & unduh',report),...pwRows(),mrow('bulb','Tema ikuti perangkat',()=>{setTh('');thmUI();toast('Tema mengikuti perangkat')}),...instRows(),el('div','hint',ro?'Anda dalam mode baca saja.':'Untuk PDF: tekan Ctrl+P (atau menu Cetak), lalu pilih Simpan sebagai PDF.'));
}
function accMgr(){
  const list=allAcc(),w=el('div');
  const sv=(o,a)=>{if(ro)return toast('Mode baca saja');cfg={order:o,arch:a};(db?db.doc('settings/acc2').set({order:o,arch:a}):Promise.resolve()).then(()=>logIt('Mengatur daftar rekening')).catch(()=>toast('Gagal menyimpan'));render();accMgr()};
  list.forEach((a,i)=>{const r=el('div','arow'),ar=cfg.arch.includes(a);r.append(el('span','an'+(ar?' ar':''),a+(ar?' (arsip)':'')));
    [['up',()=>i>0&&sv(swap(list,i,i-1),cfg.arch)],['down',()=>i<list.length-1&&sv(swap(list,i,i+1),cfg.arch)],[ar?'undo':'arch',()=>sv(list,ar?cfg.arch.filter(x=>x!==a):[...cfg.arch,a])]].forEach(([n,f])=>{const b=ib(n,'','sm');b.onclick=f;r.append(b)});w.append(r)});
  const inp=el('input'),add=ib('check','Tambah','btn'),row=el('div','row');inp.placeholder='Nama rekening baru';inp.style.flex='1';
  add.onclick=()=>{const v=inp.value.trim();if(v&&!list.includes(v))sv([...list,v],cfg.arch)};row.append(inp,add);
  s3('Kelola rekening',w,row,el('div','hint','Rekening yang diarsipkan tidak muncul di kartu bulan baru, tetapi datanya tetap tersimpan.'),back());
}
function hist(){
  const w=el('div');if(!log.length)w.append(el('div','hint','Belum ada riwayat.'));
  log.forEach(e=>{const r=el('div','hrow');r.append(el('b','',e.by),el('span','',' '+e.text),el('small','',new Date(e.at).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})));w.append(r)});
  s3('Riwayat perubahan',w,back());
}
// ===== Laporan & unduh (Excel siap cetak, bisa difilter rekening / kategori) =====
const rp={type:'kas',scope:'month',status:'all',accs:new Set(),cats:new Set()};
const rg=a=>{const s=[...new Set(a)].sort((x,y)=>x-y),o=[];for(let i=0;i<s.length;){let j=i;while(j+1<s.length&&s[j+1]===s[j]+1)j++;o.push(j-i>=2?s[i]+'-'+s[j]:s.slice(i,j+1).join(', '));i=j+1}return o.join(', ')};
const STN={all:'semua',belum:'belum selesai',selesai:'selesai'},stOk=s=>rp.status==='all'||(rp.status==='belum'?s!=='selesai':s==='selesai'),who=()=>me&&me.name||'';
function kasPayload(){
  const m=rp.scope==='month',pick=rp.accs.size>0;
  const has=a=>[...tasks.values()].some(t=>t.account===a&&t.year===year&&(!m||t.month===sel));
  const accs=allAcc().filter(a=>!cfg.arch.includes(a)||has(a)),list=pick?accs.filter(a=>rp.accs.has(a)):accs,rows=[];
  if(m)list.forEach(a=>{const t=tasks.get(tid(year,sel,a)),s=t?t.status:'kosong';if(stOk(s))rows.push({month:sel,account:a,status:s,pending:P(t),done:D(t),note:t&&t.note||''})});
  else[...tasks.values()].filter(t=>t.year===year&&list.includes(t.account)&&stOk(t.status)).forEach(t=>rows.push({month:t.month,account:t.account,status:t.status,pending:P(t),done:D(t),note:t.note||''}));
  return{who:who(),scope:m?'month':'year',year,month:sel,accounts:list,rows,filtered:pick||rp.status!=='all',filterText:'Rekening: '+(pick?list.join(', '):'semua')+'  \u00b7  Status: '+STN[rp.status]};
}
function todoPayload(){
  const pick=rp.cats.size>0,items=[...docs.values()].map(t=>{const it=t.items||[];return{...t,items:it,s:tst({items:it,done:t.done})}})
    .filter(t=>(!pick||rp.cats.has(t.cat||''))&&stOk(t.s))
    .map(t=>({title:t.title,cat:t.cat||'',acct:t.acct||'',mon:t.mon,yr:t.yr,due:t.due||'',status:t.s,missing:t.items.filter(i=>!i.done).map(i=>i.t),fulfilled:t.items.filter(i=>i.done).map(i=>i.t),note:t.note||''}));
  return{who:who(),status:rp.status,cats:[...rp.cats],filterText:'Kategori: '+(pick?[...rp.cats].map(c=>c||'Tanpa kategori').join(', '):'semua')+'  \u00b7  Status: '+STN[rp.status],items};
}
function repText(){
  if(rp.type==='kas'){const p=kasPayload(),L=['Rekap Kas & Bank \u2014 '+(p.scope==='month'?FM[sel]+' '+year:'Tahun '+year)];let cm=-1;
    [...p.rows].sort((a,b)=>a.month-b.month).forEach(r=>{if(p.scope==='year'&&r.month!==cm){cm=r.month;L.push('',FM[cm])}L.push('- '+r.account+': '+(r.status==='kosong'?'belum dicatat':r.pending.length?'belum tgl '+rg(r.pending):'beres')+(r.note?' ('+r.note.replace(/\s+/g,' ')+')':''))});return L.join('\n')}
  const p=todoPayload(),L=['Tugas Lain \u2014 '+p.filterText];
  p.items.forEach(t=>L.push('- '+t.title+' ['+({belum:'belum',proses:'berjalan',selesai:'selesai'}[t.status])+']'+(t.cat?' ('+t.cat+')':'')+(t.missing.length?' \u2014 kurang: '+t.missing.join(', '):'')));return L.join('\n')
}
function report(){
  const w=el('div');w.style.cssText='display:grid;gap:14px';
  const grp=(label,node)=>{const l=el('div');l.append(el('div','rl',label),node);return l};
  const chips=(opts,on,tap)=>{const r=el('div','rchips');opts.forEach(([v,t])=>{const b=el('button','chip'+(on(v)?' on':''),t);b.type='button';b.onclick=()=>{tap(v);report()};r.append(b)});return r};
  const multi=(set,vals)=>chips([['*','Semua'],...vals],v=>v==='*'?!set.size:set.has(v),v=>{if(v==='*')set.clear();else set.has(v)?set.delete(v):set.add(v)});
  w.append(grp('Jenis laporan',chips([['kas','Kas & Bank'],['todo','Tugas Lain']],v=>rp.type===v,v=>{rp.type=v})));
  if(rp.type==='kas'){
    w.append(grp('Periode',chips([['month',FM[sel]+' '+year],['year','Setahun '+year]],v=>rp.scope===v,v=>{rp.scope=v})));
    w.append(grp('Rekening (pilih satu atau lebih)',multi(rp.accs,allAcc().filter(a=>!cfg.arch.includes(a)).map(a=>[a,a]))));
  }else{
    const cs=[...new Set([...docs.values()].map(t=>t.cat||''))].sort((a,b)=>(a||'\uffff').localeCompare(b||'\uffff'));
    for(const c of [...rp.cats])if(!cs.includes(c))rp.cats.delete(c);
    w.append(grp('Kategori (pilih satu atau lebih)',multi(rp.cats,cs.map(c=>[c,c||'Tanpa kategori']))));
  }
  w.append(grp('Status',chips([['all','Semua'],['belum','Belum selesai'],['selesai','Selesai']],v=>rp.status===v,v=>{rp.status=v})));
  const n=rp.type==='kas'?kasPayload().rows.length:todoPayload().items.length;
  const info=el('div','hint',n+(rp.type==='kas'?' baris rekening':' tugas')+' akan masuk ke laporan.');
  const r=el('div','row'),dx=ib('dl','Unduh Excel','btn pri'),cp=ib('doc','Salin teks','btn');
  dx.onclick=async()=>{
    if(!n)return toast('Tidak ada data untuk pilihan ini');
    try{toast('Menyiapkan Excel\u2026');const ex=await import('./export.js'),x=rp.type==='kas'?await ex.kasXlsx(kasPayload()):await ex.todoXlsx(todoPayload());
      const d=await claude.use('downloads');if(!d)return toast('Unduhan belum tersedia');await d.save({filename:x.filename,data:x.data});toast('Excel diunduh')}catch(e){toast('Gagal membuat Excel')}};
  cp.onclick=()=>{const t=repText();Promise.resolve(navigator.clipboard&&navigator.clipboard.writeText(t)).then(()=>{if(!navigator.clipboard)throw 0;toast('Teks laporan tersalin')}).catch(()=>{if(!w.querySelector('textarea')){const ta=el('textarea');ta.readOnly=true;ta.value=t;ta.style.minHeight='150px';w.append(ta);ta.select()}toast('Salin manual dari kotak teks')})};
  r.append(dx,cp);
  s3('Laporan & unduh',w,info,r,el('div','hint','File Excel siap cetak: kertas A4 landscape, judul tabel berulang di tiap halaman.'),back());
}
$('gear').onclick=menu;$('ov3').onclick=e=>{if(e.target===$('ov3'))$('ov3').classList.remove('show')};
$('ta').onclick=()=>vt(()=>{an=true;scrollTo(0,0);view='attn';render()},'l');
$('qa').onclick=()=>{const n=dim(+$('fy').value||year,+$('fm').value);for(let d=1;d<=n;d++)form.ds[d]='p';grid()};
$('qc').onclick=()=>{form.ds={};grid()};
$('qg').onclick=()=>{const n=dim(+$('fy').value||year,+$('fm').value);String($('qr').value).split(',').forEach(p=>{const m=p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)return;const a=+m[1],b=+(m[2]||m[1]);for(let d=Math.max(1,Math.min(a,b));d<=Math.min(n,Math.max(a,b));d++)form.ds[d]='p'});$('qr').value='';grid()};
$('fv').onclick=async()=>{
  const a=$('fc').value;if(!a){toast('Pilih rekening dulu');return}
  const mo=+$('fm').value,yr=+$('fy').value||year,n=dim(yr,mo),k=Object.keys(form.ds).map(Number).filter(d=>d<=n),pend=k.filter(d=>form.ds[d]==='p'),dn=k.filter(d=>form.ds[d]==='d');
  close();await save({id:form.id,account:a,month:mo,year:yr,status:form.status,note:$('fn').value.trim(),pending:pend,done:dn});
  if($('fall').checked&&pend.length){const ot=accounts().filter(x=>x!==a);for(const x of ot){const e=tasks.get(tid(yr,mo,x));await save({id:e&&e.id,account:x,month:mo,year:yr,status:e?e.status:'belum',note:e?e.note:'',pending:[...new Set([...P(e),...pend.filter(d=>!D(e).includes(d))])],done:D(e)},null,true)}toast('Diterapkan ke '+(ot.length+1)+' rekening')}
};
addEventListener('scroll',()=>$('cmp').classList.toggle('s',scrollY>190&&(mode==='po'||view==='month')),{passive:true});
if(window.matchMedia&&matchMedia('(hover:hover)').matches)document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}},{passive:true});
render();
(async()=>{
  try{db=window.claude?await claude.use('db'):null}catch(e){db=null}
  if(!db){loading=false;$('banner').textContent='Penyimpanan online belum tersedia. Data hanya sementara di halaman ini.';render();return}
  try{const u=await claude.use('user');if(u){uapi=u;ro=(await u.can('data.write'))===false;me=await u.me()}}catch(e){}
  document.body.classList.toggle('ro',ro);
  if(ro)$('banner').textContent='Mode baca saja: Anda bisa melihat progres, tetapi tidak mengubah data.';else $('banner').remove();
  const t10=setTimeout(()=>{loading=false;render()},10000);
  db.collection('tasks').onSnapshot(s=>{clearTimeout(t10);const was=loading;loading=false;const nt=new Map(s.docs.map(d=>[d.id,{id:d.id,...d.data()}]));if(!was&&cj([...nt])===cj([...tasks]))return;tasks=nt;render()},()=>{loading=false;toast('Gagal memuat data');render()});
  db.doc('settings/acc2').onSnapshot(s=>{const d=s.exists?s.data():{};cfg={order:d.order||null,arch:d.arch||[]};render()},()=>{});
  db.collection('todos').onSnapshot(s=>{const nd=new Map(s.docs.map(d=>[d.id,{id:d.id,...d.data()}]));if(cj([...nd])===cj([...docs]))return;docs=nd;render()},()=>{});
  db.collection('log').orderBy('at','desc').limit(80).onSnapshot(s=>{log=s.docs.map(d=>d.data())},()=>{});
})();
