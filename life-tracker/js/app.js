const K='lifetracker_v1',TZ='Asia/Jakarta';
const DC=['Ibadah','Pekerjaan','Pendidikan dan Belajar','Olahraga dan Kesehatan','Keluarga dan Sosial','Hiburan','Media Sosial','Istirahat dan Tidur','Aktivitas Pribadi','Tidak Produktif','Lainnya'];
const INC=['Gaji','Bisnis','Freelance','Penjualan','Bonus','Lainnya'];
const EXP=['Makanan','Transportasi','Pendidikan','Kebutuhan pribadi','Keluarga','Hiburan','Ibadah dan Sosial','Tabungan','Lainnya'];
const PAY=['Tunai','Transfer bank','E-wallet','QRIS','Kartu'];
const PROD=['Ibadah','Pekerjaan','Pendidikan dan Belajar','Olahraga dan Kesehatan'],ENT=['Hiburan','Media Sosial'],REST=['Istirahat dan Tidur'];
const fresh=()=>({acts:[],trx:[],ac:[...DC],ic:[...INC],ec:[...EXP],theme:null,n:1});
let S=load(),cur='dash',CH={};
function load(){try{const d=JSON.parse(localStorage.getItem(K));if(d&&Array.isArray(d.acts)&&Array.isArray(d.trx))return{...fresh(),...d}}catch(e){}return fresh()}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Gagal menyimpan ke penyimpanan browser',1)}}
const $=s=>document.querySelector(s),esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayStr=()=>new Date().toLocaleDateString('sv-SE',{timeZone:TZ});
const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const idr=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
const fdt=d=>new Date(d+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const hm=m=>{m=Math.round(m);return Math.floor(m/60)+'j '+String(m%60).padStart(2,'0')+'m'};
const tm=t=>{const p=t.split(':');return +p[0]*60+ +p[1]};
const dur=a=>{let d=tm(a.end)-tm(a.start);return d<=0?d+1440:d};
const absS=a=>Date.parse(a.date+'T00:00:00Z')/60000+tm(a.start);
const clash=(a,b)=>{const s=absS(a),e=s+dur(a),s2=absS(b),e2=s2+dur(b);return s<e2&&s2<e};
const col=c=>`hsl(${(Math.max(0,S.ac.indexOf(c))*47)%360} 65% 50%)`;
const opt=(l,s)=>l.map(x=>`<option${x===s?' selected':''}>${esc(x)}</option>`).join('');
const sumT=(L,t)=>L.filter(x=>x.type===t).reduce((s,x)=>s+x.amt,0);
function toast(m,err){const t=$('#ts');t.textContent=m;t.style.background=err?'#b91c1c':'';t.classList.add('on');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('on'),2400)}
function ask(m,fn){$('#cm').textContent=m;$('#cy').onclick=()=>{$('#cf').close();fn()};$('#cf').showModal()}
function eff(){const L=S.acts.filter(a=>a.st==='Selesai').map(a=>({a,s:absS(a),e:absS(a)+dur(a)})).sort((x,y)=>x.s-y.s);let m=-1e15;const r={};L.forEach(o=>{r[o.a.id]=Math.max(0,o.e-Math.max(o.s,m));m=Math.max(m,o.e)});return r}
function mk(id,c){if(typeof Chart==='undefined'||!$('#'+id))return;if(CH[id])CH[id].destroy();const st=getComputedStyle(document.documentElement);Chart.defaults.color=st.getPropertyValue('--mu').trim();Chart.defaults.borderColor=st.getPropertyValue('--bd').trim();c.options=Object.assign({responsive:true},c.options||{});CH[id]=new Chart($('#'+id),c)}
function applyTheme(){S.theme?document.documentElement.dataset.theme=S.theme:document.documentElement.removeAttribute('data-theme')}
const V=[['dash','📊','Dashboard'],['act','📝','Aktivitas'],['fin','💰','Keuangan'],['set','⚙️','Pengaturan']];
function go(v){cur=v;render()}
function render(){
  $('#nav').innerHTML='<h1>🧭 Life Tracker</h1>'+V.map(v=>`<button class="${v[0]===cur?'on':''}" onclick="go('${v[0]}')"><span>${v[1]}</span>${v[2]}</button>`).join('');
  const m=$('#main');m.className='view';({dash:vDash,act:vAct,fin:vFin,set:vSet})[cur]();window.scrollTo(0,0)}

/* DASHBOARD */
function vDash(){
  const t=todayStr(),E=eff(),act=S.acts.filter(a=>a.st==='Selesai'),td=act.filter(a=>a.date===t);
  const sm=f=>td.filter(f).reduce((s,a)=>s+E[a.id],0);
  const h=(+new Date().toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:TZ}))%24;
  const sp=h<11?'pagi':h<15?'siang':h<18?'sore':'malam';
  const inc=sumT(S.trx,'in'),out=sumT(S.trx,'out');
  const rec=[...S.acts].sort((a,b)=>absS(b)-absS(a)).slice(0,5);
  $('#main').innerHTML=`<h2>Selamat ${sp} 👋</h2><div class="k" style="margin:-8px 0 14px">${new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:TZ})}</div>
  <div class="grid">${[['Total durasi hari ini',hm(sm(()=>1))],['Waktu produktif',hm(sm(a=>PROD.includes(a.cat)))],['Waktu hiburan',hm(sm(a=>ENT.includes(a.cat)))],['Waktu istirahat',hm(sm(a=>REST.includes(a.cat)))]].map(c=>`<div class="card"><div class="k">${c[0]}</div><div class="v">${c[1]}</div></div>`).join('')}</div>
  <div class="grid"><div class="card"><div class="k">Total pemasukan</div><div class="v gr">${idr(inc)}</div></div><div class="card"><div class="k">Total pengeluaran</div><div class="v rd">${idr(out)}</div></div><div class="card"><div class="k">Saldo</div><div class="v">${idr(inc-out)}</div></div></div>
  <div class="g2"><div class="card"><b>Aktivitas 7 hari terakhir</b><canvas id="c1"></canvas></div><div class="card"><b>Pemasukan vs pengeluaran (6 bulan)</b><canvas id="c2"></canvas></div></div>
  <div class="card"><div class="top"><b>Aktivitas terakhir</b><button class="b" onclick="go('act');openAct()">+ Catat aktivitas</button></div>${rec.length?rec.map(a=>`<div class="row"><div class="k" style="width:92px">${fdt(a.date)}<br>${a.start}–${a.end}</div><div class="m"><b>${esc(a.name)}</b> <span class="chip" style="color:${col(a.cat)}">${esc(a.cat)}</span></div><b>${hm(dur(a))}</b></div>`).join(''):'<div class="emp">Belum ada aktivitas. Mulai catat kegiatan pertama Anda.</div>'}</div>`;
  const days=[...Array(7)].map((_,i)=>addD(t,i-6)),O=[...PROD,...ENT,...REST];
  const G=[['Produktif','#2f6fed',c=>PROD.includes(c)],['Hiburan','#f59e0b',c=>ENT.includes(c)],['Istirahat','#94a3b8',c=>REST.includes(c)],['Lainnya','#a78bfa',c=>!O.includes(c)]];
  mk('c1',{type:'bar',data:{labels:days.map(d=>d.slice(8)+'/'+d.slice(5,7)),datasets:G.map(g=>({label:g[0],backgroundColor:g[1],data:days.map(d=>+(act.filter(a=>a.date===d&&g[2](a.cat)).reduce((s,a)=>s+E[a.id],0)/60).toFixed(1))}))},options:{scales:{x:{stacked:true},y:{stacked:true,title:{display:true,text:'Jam'}}}}});
  const ms=[...Array(6)].map((_,i)=>{const d=new Date(t+'T00:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-5+i);return d.toISOString().slice(0,7)});
  mk('c2',{type:'bar',data:{labels:ms,datasets:[{label:'Pemasukan',backgroundColor:'#16a34a',data:ms.map(m=>sumT(S.trx.filter(x=>x.date.slice(0,7)===m),'in'))},{label:'Pengeluaran',backgroundColor:'#dc2626',data:ms.map(m=>sumT(S.trx.filter(x=>x.date.slice(0,7)===m),'out'))}]}})}

/* ACTIVITY */
let F={d:todayStr(),c:'',q:''};
function vAct(){
  $('#main').innerHTML=`<div class="top"><h2>Aktivitas</h2><button class="b" onclick="openAct()">+ Tambah</button></div>
  <div class="bar"><label>Tanggal<input type="date" value="${F.d}" oninput="F.d=this.value;lst()"></label><label>Kategori<select onchange="F.c=this.value;lst()"><option value="">Semua</option>${opt(S.ac,F.c)}</select></label><label>Cari<input value="${esc(F.q)}" oninput="F.q=this.value;lst()" placeholder="Nama atau deskripsi"></label></div>
  <div id="xt"></div><div class="card" id="xl"></div>`;lst()}
function lst(){
  const E=eff(),q=F.q.toLowerCase();
  const L=S.acts.filter(a=>(!F.d||a.date===F.d)&&(!F.c||a.cat===F.c)&&(!q||(a.name+' '+a.desc).toLowerCase().includes(q))).sort((a,b)=>F.d?absS(a)-absS(b):absS(b)-absS(a));
  $('#xt').innerHTML=F.d?`<div class="k" style="margin-bottom:4px">Timeline 24 jam · ${fdt(F.d)}</div><div class="tl">${S.acts.filter(a=>a.date===F.d&&a.st==='Selesai').map(a=>`<i title="${esc(a.name)}" style="left:${tm(a.start)/1440*100}%;width:${Math.min(dur(a),1440-tm(a.start))/1440*100}%;background:${col(a.cat)}"></i>`).join('')}</div>`:'';
  $('#xl').innerHTML=L.length?L.map(a=>{const d=dur(a),e=E[a.id],ov=S.acts.some(x=>x.id!==a.id&&clash(x,a));
    return `<div class="row"><div class="k" style="width:92px">${fdt(a.date)}<br>${a.start}–${a.end}</div><div class="m"><b>${esc(a.name)}</b> <span class="chip" style="color:${col(a.cat)}">${esc(a.cat)}</span>${a.st!=='Selesai'?' <span class="chip">Rencana</span>':''}${ov?' <span class="rd" title="Bertabrakan dengan aktivitas lain">⚠</span>':''}<div class="k">${esc(a.desc)}</div></div><div style="text-align:right"><b>${hm(d)}</b>${a.st==='Selesai'&&e<d?`<div class="k">dihitung ${hm(e)}</div>`:''}</div><button class="b s" onclick="openAct('${a.id}')">✎</button><button class="b d" onclick="delAct('${a.id}')">🗑</button></div>`}).join(''):`<div class="emp">${S.acts.length?'Tidak ada aktivitas yang cocok dengan filter.':'Belum ada aktivitas. Klik “+ Tambah” untuk mulai mencatat.'}</div>`}
function openAct(id){
  const a=S.acts.find(x=>x.id===id)||{date:F.d||todayStr(),start:'',end:'',cat:S.ac[0],st:'Selesai',name:'',desc:''};
  $('#dl').innerHTML=`<h3 style="margin-top:0">${id?'Edit':'Tambah'} aktivitas</h3><form onsubmit="saveAct(event,'${id||''}')">
  <label>Nama kegiatan<input name="name" required value="${esc(a.name)}"></label>
  <div class="bar" style="margin:0"><label>Kategori<select name="cat">${opt(S.ac,a.cat)}</select></label><label>Status<select name="st">${opt(['Selesai','Rencana'],a.st)}</select></label></div>
  <label>Tanggal<input type="date" name="date" required value="${a.date}"></label>
  <div class="bar" style="margin:0"><label>Jam mulai<input type="time" name="start" required value="${a.start}"></label><label>Jam selesai<input type="time" name="end" required value="${a.end}"></label></div>
  <div class="k" style="margin:-4px 0 10px">Jika jam selesai lebih awal dari jam mulai, kegiatan dihitung melewati tengah malam.</div>
  <label>Deskripsi<textarea name="desc" rows="2">${esc(a.desc)}</textarea></label>
  <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="b s" onclick="$('#dl').close()">Batal</button><button class="b">Simpan</button></div></form>`;$('#dl').showModal()}
function saveAct(e,id){
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  if(f.start===f.end)return toast('Jam mulai dan selesai tidak boleh sama',1);
  const o={id:id||'A'+(S.n++),name:f.name.trim(),cat:f.cat,st:f.st,date:f.date,start:f.start,end:f.end,desc:f.desc.trim()};
  const c=S.acts.find(x=>x.id!==o.id&&clash(x,o));
  const done=()=>{const i=S.acts.findIndex(x=>x.id===o.id);i<0?S.acts.push(o):S.acts[i]=o;save();$('#dl').close();toast('Aktivitas tersimpan');F.d=o.date;render()};
  c?ask(`Jadwal bertabrakan dengan “${c.name}” (${c.start}–${c.end}). Tetap simpan? Waktu yang tumpang tindih hanya dihitung sekali.`,done):done()}
function delAct(id){ask('Hapus aktivitas ini?',()=>{S.acts=S.acts.filter(x=>x.id!==id);save();toast('Aktivitas dihapus');render()})}

/* FINANCE */
let P={p:'bulan',d:todayStr(),t:''};
const cats=t=>t==='in'?S.ic:S.ec;
function inR(d){if(P.p==='hari')return d===P.d;if(P.p==='bulan')return d.slice(0,7)===P.d.slice(0,7);const w=new Date(P.d+'T00:00:00Z').getUTCDay(),m=addD(P.d,-((w+6)%7));return d>=m&&d<=addD(m,6)}
function vFin(){
  $('#main').innerHTML=`<div class="top"><h2>Keuangan</h2><button class="b" onclick="openTrx()">+ Transaksi</button></div>
  <div class="bar"><label>Rekap<select onchange="P.p=this.value;fin()"><option value="hari"${P.p==='hari'?' selected':''}>Harian</option><option value="minggu"${P.p==='minggu'?' selected':''}>Mingguan</option><option value="bulan"${P.p==='bulan'?' selected':''}>Bulanan</option></select></label><label>Tanggal acuan<input type="date" value="${P.d}" oninput="P.d=this.value||todayStr();fin()"></label><label>Jenis<select onchange="P.t=this.value;fin()"><option value="">Semua</option><option value="in"${P.t==='in'?' selected':''}>Pemasukan</option><option value="out"${P.t==='out'?' selected':''}>Pengeluaran</option></select></label></div>
  <div class="grid" id="xs"></div><div class="g2"><div class="card"><b>Pengeluaran per kategori</b><div id="xk" class="k" style="margin:4px 0"></div><canvas id="c3"></canvas></div><div class="card"><b>Riwayat transaksi</b><div id="xr"></div></div></div>`;fin()}
function fin(){
  const L=S.trx.filter(x=>inR(x.date)),i=sumT(L,'in'),o=sumT(L,'out'),tot=sumT(S.trx,'in')-sumT(S.trx,'out');
  $('#xs').innerHTML=[['Pemasukan','gr',i],['Pengeluaran','rd',o],['Selisih periode','',i-o],['Saldo total','',tot]].map(c=>`<div class="card"><div class="k">${c[0]}</div><div class="v ${c[1]}">${idr(c[2])}</div></div>`).join('');
  const by={};L.filter(x=>x.type==='out').forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);const ks=Object.keys(by).sort((a,b)=>by[b]-by[a]);
  $('#xk').textContent=ks.length?`Terbesar: ${ks[0]} (${idr(by[ks[0]])}, ${Math.round(by[ks[0]]/o*100)}% dari pengeluaran periode ini)`:'Belum ada pengeluaran pada periode ini.';
  if(ks.length)mk('c3',{type:'doughnut',data:{labels:ks,datasets:[{data:ks.map(k=>by[k]),backgroundColor:ks.map((_,j)=>`hsl(${j*43} 65% 52%)`)}]}});else if(CH.c3){CH.c3.destroy();delete CH.c3}
  const R=L.filter(x=>!P.t||x.type===P.t).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  $('#xr').innerHTML=R.length?R.map(x=>`<div class="row"><div class="m"><b>${esc(x.name)}</b><div class="k">${fdt(x.date)} · ${esc(x.cat)} · ${esc(x.pay)}${x.note?' · '+esc(x.note):''}</div></div><b class="${x.type==='in'?'gr':'rd'}">${x.type==='in'?'+':'−'}${idr(x.amt)}</b><button class="b s" onclick="openTrx('${x.id}')">✎</button><button class="b d" onclick="delTrx('${x.id}')">🗑</button></div>`).join(''):'<div class="emp">Belum ada transaksi pada periode ini.</div>'}
function openTrx(id){
  const x=S.trx.find(y=>y.id===id)||{type:'out',name:'',cat:S.ec[0],amt:'',date:P.d,pay:PAY[0],note:''};
  $('#dl').innerHTML=`<h3 style="margin-top:0">${id?'Edit':'Tambah'} transaksi</h3><form onsubmit="saveTrx(event,'${id||''}')">
  <label>Nama transaksi<input name="name" required value="${esc(x.name)}"></label>
  <div class="bar" style="margin:0"><label>Jenis<select name="type" onchange="$('#tc').innerHTML=opt(cats(this.value))"><option value="out"${x.type==='out'?' selected':''}>Pengeluaran</option><option value="in"${x.type==='in'?' selected':''}>Pemasukan</option></select></label><label>Kategori<select name="cat" id="tc">${opt(cats(x.type),x.cat)}</select></label></div>
  <div class="bar" style="margin:0"><label>Nominal (Rp)<input type="number" name="amt" min="1" step="1" required value="${x.amt}"></label><label>Tanggal<input type="date" name="date" required value="${x.date}"></label></div>
  <label>Metode pembayaran<select name="pay">${opt(PAY,x.pay)}</select></label>
  <label>Catatan<input name="note" value="${esc(x.note)}"></label>
  <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="b s" onclick="$('#dl').close()">Batal</button><button class="b">Simpan</button></div></form>`;$('#dl').showModal()}
function saveTrx(e,id){
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),amt=Math.round(+f.amt);
  if(!(amt>0))return toast('Nominal harus lebih dari 0',1);
  const o={id:id||'T'+(S.n++),name:f.name.trim(),type:f.type,cat:f.cat,amt,date:f.date,pay:f.pay,note:f.note.trim()};
  const i=S.trx.findIndex(x=>x.id===o.id);i<0?S.trx.push(o):S.trx[i]=o;save();$('#dl').close();toast('Transaksi tersimpan');P.d=o.date;render()}
function delTrx(id){ask('Hapus transaksi ini?',()=>{S.trx=S.trx.filter(x=>x.id!==id);save();toast('Transaksi dihapus');render()})}

/* SETTINGS */
function vSet(){
  $('#main').innerHTML=`<h2>Pengaturan</h2>
  <div class="card"><b>Tema</b><label style="margin-top:8px"><select onchange="S.theme=this.value||null;save();applyTheme();render()"><option value="">Otomatis (ikuti perangkat)</option><option value="light"${S.theme==='light'?' selected':''}>Terang</option><option value="dark"${S.theme==='dark'?' selected':''}>Gelap</option></select></label></div>
  <div class="card"><b>Tambah kategori sendiri</b><div class="bar" style="margin-top:8px"><select id="kt"><option value="ac">Aktivitas</option><option value="ic">Pemasukan</option><option value="ec">Pengeluaran</option></select><input id="kn" placeholder="Nama kategori"><button class="b" style="flex:0 0 auto" onclick="addCat()">Tambah</button></div></div>
  <div class="card"><b>Backup, restore, dan ekspor</b><div class="k" style="margin:4px 0 8px">Data tersimpan di browser ini. Salin teks backup ke tempat aman (catatan atau berkas); menghapus data situs browser akan menghapus data aplikasi.</div>
  <textarea id="bx" rows="6" placeholder="Hasil backup/CSV tampil di sini. Untuk restore, tempel teks backup di sini."></textarea>
  <div class="bar" style="margin:8px 0 0"><button class="b" onclick="bk()">Buat backup</button><button class="b s" onclick="csv('a')">CSV aktivitas</button><button class="b s" onclick="csv('t')">CSV transaksi</button><button class="b d" onclick="rs()">Pulihkan dari teks</button></div>
  <label style="margin-top:10px">Atau pilih berkas backup (.json)<input type="file" accept=".json,application/json" onchange="rf(this)"></label></div>`}
function addCat(){const n=$('#kn').value.trim(),t=$('#kt').value;if(!n)return toast('Isi nama kategori',1);if(S[t].some(x=>x.toLowerCase()===n.toLowerCase()))return toast('Kategori sudah ada',1);S[t].push(n);save();$('#kn').value='';toast('Kategori ditambahkan')}
function bk(){const t=$('#bx');t.value=JSON.stringify(S);t.select();try{navigator.clipboard.writeText(t.value)}catch(e){}toast('Backup dibuat. Salin dan simpan teksnya.')}
function csv(k){const R=k==='a'?[['ID','Nama','Kategori','Tanggal','Mulai','Selesai','Durasi (menit)','Status','Deskripsi'],...S.acts.map(a=>[a.id,a.name,a.cat,a.date,a.start,a.end,dur(a),a.st,a.desc])]:[['ID','Nama','Jenis','Kategori','Nominal','Tanggal','Metode','Catatan'],...S.trx.map(x=>[x.id,x.name,x.type==='in'?'Pemasukan':'Pengeluaran',x.cat,x.amt,x.date,x.pay,x.note])];
  const t=$('#bx');t.value=R.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n');t.select();toast('CSV dibuat. Salin dan tempel ke Excel/Sheets.')}
function rs(){let d;try{d=JSON.parse($('#bx').value);if(!Array.isArray(d.acts)||!Array.isArray(d.trx))throw 0}catch(e){return toast('Format backup tidak valid',1)}
  ask('Pulihkan data? Data saat ini akan diganti.',()=>{S={...fresh(),...d};save();applyTheme();toast('Data dipulihkan');render()})}
function rf(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#bx').value=r.result;toast('Berkas dibaca. Klik “Pulihkan dari teks”.')};r.readAsText(f)}
applyTheme();render();
