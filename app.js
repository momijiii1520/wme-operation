
"use strict";
{
/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const qn=v=>{const n=parseInt(v,10);return n>0?n:0};
const pad=n=>String(n).padStart(2,'0'),pad3=n=>String(n).padStart(3,'0');
const dayOf=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const today=()=>dayOf(Date.now());
const BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
const HR=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
const fDate=ts=>{const d=new Date(ts);return d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear()};
const fTime=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const fDay=s=>{const [y,m,d]=s.split('-').map(Number);const x=new Date(y,m-1,d);return HR[x.getDay()]+', '+d+' '+BL[m-1]};
const r2=n=>Math.round(n*100)/100;
function normPhone(p){let d=String(p||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('60'))d='0'+d.slice(2);else if(!d.startsWith('0'))d='0'+d;return d}
const fPhone=p=>{const n=normPhone(p);return n.length===10?n.slice(0,3)+'-'+n.slice(3,6)+' '+n.slice(6):n.length===11?n.slice(0,3)+'-'+n.slice(3,7)+' '+n.slice(7):n};
const waNum=p=>{const n=normPhone(p);return n.startsWith('0')?'6'+n:n};
function cleanTrk(raw){const s=String(raw||'').trim();if(!s)return'';
 let m=s.match(/track\?(?:[a-z_]+=)?([A-Za-z0-9]{6,})/i)||s.match(/https?:\/\/\S*?[\/=]([A-Za-z0-9]{8,})\b/i);if(m)return m[1].toUpperCase();
 const t=s.split(/[\s,;:]+/).filter(x=>/^[A-Za-z0-9\-]{8,}$/.test(x)&&/\d/.test(x));if(t.length)return t[t.length-1].toUpperCase();
 return s.replace(/\s+/g,'').toUpperCase()}
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={
 kerja:ic('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
 order:ic('<path d="M9 4h6v3H9z"/><path d="M15 5h3v16H6V5h3"/><path d="M9 12h6M9 16h4"/>'),
 tracking:ic('<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
 tour:ic('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
 jualan:ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
 stok:ic('<path d="M12 3 3 7.5l9 4.5 9-4.5z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/>'),
 tetapan:ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
 masuk:ic('<path d="M12 4v12M6 10l6 6 6-6"/><path d="M4 20h16"/>'),
 tiktok:ic('<path d="M14 3v11a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>'),
 retail:ic('<path d="M4 9h16l-1.5 11h-13z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>'),
 pulang:ic('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
 cam:ic('<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>'),
 borang:ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3"/><path d="M8.5 11h7M8.5 15h4.5"/>'),
 customer:ic('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>'),
 wa:ic('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.5l1.2-1.3 2 .9-.4 1.6c-3.8.4-8.2-4-7.8-7.8l1.6-.4.9 2z"/>'),
 copy:ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
 laras:ic('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>')};
const MARK='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="var(--gold)" stroke-width="1.4"/><circle cx="20" cy="20" r="15" fill="none" stroke="var(--gold)" stroke-width=".6" stroke-dasharray="1.5 2"/><path d="M10 14l4 12 3-8 3 8 3-8 3 8 4-12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';

/* ================= state & store ================= */
const DEF={bizName:'Warisan Maktok Empire',bizPhone:'',portalUrl:'',prefix:'WME',low:20,phoneFmt:'bare',
 items:{m:{name:'Minyak aura saraf',price:30,weight:0.1},h:{name:'Habbatus sauda',price:25,weight:0.01}}};
/* TikTok leader names live in the stok collection (doc cfg-leaders) so Aimy can read them */
const DEF_LEADERS=['Wahidah','Nadiah','Ain','Qusairi','Aliya','Shauqi','Atiq'];
const leaderNames=()=>{const d=S.stok['cfg-leaders'];return d&&Array.isArray(d.names)&&d.names.length?d.names:DEF_LEADERS};
const tkNames=()=>['HQ',...leaderNames()];
/* one person can arrive under a shorter or older name (borang link "Shauqi" = team "Shauqi & Isya"): count it under the name set in Tetapan.
   Stored records are not rewritten. LALIAS covers names that are not simply one half of a team name. */
const LALIAS={'hafiz':'Hafiz&Wahidah','nadiah':'Hafiz & Nadiah','hafiz samsudin':'Hafiz & Nadiah','qusairi':'Qusairy & Aimy'};
const nkey=n=>String(n||'').toLowerCase().replace(/\s*&\s*/g,'&').replace(/\s+/g,' ').trim();
function canon(n){const k=nkey(n),L=leaderNames();if(!k)return n;const same=L.find(x=>nkey(x)===k);if(same)return same;
 const al=LALIAS[k]&&L.find(x=>nkey(x)===nkey(LALIAS[k]));if(al)return al;
 const part=L.filter(x=>nkey(x).split('&').includes(k));return part.length===1?part[0]:n}
/* total bottles typed by Aimy for one leader: whole number 0..9999, anything else counts as 0 */
const botol=v=>{const n=parseInt(String(v??'').replace(/[^\d]/g,''),10);return Number.isFinite(n)&&n>0&&n<10000?n:0};
/* reads what leaders write under the waybill PDF: "1" · "1,1" · "2,1,1,2,4" (bottles per waybill) · "1 x 22 2 x 1" (bottles x waybills) */
function smartCount(str){let s=String(str||'').toLowerCase(),b=0,w=0;
 s=s.replace(/(\d+)\s*(?:botol|btl|b)?\s*[x×*]\s*(\d+)/g,(_,a,c)=>{b+=(+a)*(+c);w+=+c;return ' '});
 (s.match(/\d+/g)||[]).forEach(n=>{b+=+n;w+=1});return{b,w}}
const ITEM={m:'Minyak',h:'Habbatus'};
let S={orders:{},stok:{},masuk:{},config:{},borang:{}},db=null,user=null,assets=null,dl,role='loading',asStaff=false,view='kerja';
const loaded={},errs={};
const cfg=()=>{const c=S.config.main||{},it=c.items||{};return{...DEF,...c,items:{m:{...DEF.items.m,...(it.m||{})},h:{...DEF.items.h,...(it.h||{})}}}};
const orders=()=>Object.entries(S.orders).map(([id,o])=>({id,...o})).sort((a,b)=>(b.ts||0)-(a.ts||0));
const qtyOf=o=>o.qty!=null?N(o.qty):(o.items||[]).reduce((a,i)=>a+N(i.qty),0);
const isOwnerView=()=>role==='owner'||role==='local';
const staffView=()=>role==='staff'||asStaff;
async function setDoc(col,id,d){if(db)await db.collection(col).doc(id).set(d);else{S[col][id]=d;draw()}}
async function upd(col,id,d){if(db)await db.collection(col).doc(id).update(d);else{S[col][id]={...(S[col][id]||{}),...d};draw()}}
async function delDoc(col,id){if(db)await db.collection(col).doc(id).delete();else{delete S[col][id];draw()}}
async function setCfg(d){const cur=S.config.main;if(db){if(cur)await db.collection('config').doc('main').update(d);else await db.collection('config').doc('main').set({...DEF,...d})}else{S.config.main={...(cur||DEF),...d};draw()}}
function fail(e){console.error(e);toast(e&&e.code==='quota_exceeded'?'Storan penuh. Hubungi owner.':role==='staff'?'Tak dapat simpan. Semak internet, atau minta owner semak akses akaun ini.':'Tak dapat simpan. Semak internet dan cuba lagi.')}
async function pool(list,fn,n=8,onStep){let i=0,done=0,bad=0;const run=async()=>{while(i<list.length){const x=list[i++];try{await fn(x)}catch(e){bad++;console.error(e)}done++;onStep&&onStep(done)}};await Promise.all(Array.from({length:Math.min(n,list.length)},run));return bad}

function sub(col){db.collection(col).onSnapshot(snap=>{const o={};snap.docs.forEach(d=>o[d.id]=d.data());S[col]=o;if(!(snap.metadata&&snap.metadata.fromCache))loaded[col]=true;draw()},err=>{console.error(err);errs[col]=err;draw()})}
/* ================= Supabase connection =================
   Same shape as the old claude.ai db: collection(col).doc(id).set/update/delete + onSnapshot,
   backed by table public.docs (col,id,data). Row Level Security decides who may read/write what. */
const SB=window.supabase.createClient(window.WME_CONFIG.supabaseUrl,window.WME_CONFIG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const PORTAL='https://wme-semak-tracking.github.io/';
let ME=null,NOPROF=false,LG={email:'',err:'',busy:false};
function makeDb(){
 const cache={},subs={};let chan=null;
 const emit=col=>{const m=cache[col]||{};const snap={docs:Object.entries(m).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}};(subs[col]||[]).forEach(f=>f(snap))};
 async function loadAll(col){const out={};for(let from=0;;from+=1000){const {data,error}=await SB.from('docs').select('id,data').eq('col',col).order('id').range(from,from+999);if(error)throw error;data.forEach(r=>out[r.id]=r.data);if(data.length<1000)break}return out}
 function live(){if(chan)return;chan=SB.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
   const r=p.eventType==='DELETE'?p.old:p.new;const col=r&&r.col;if(!col||!cache[col])return;
   if(p.eventType==='DELETE')delete cache[col][r.id];else cache[col][r.id]=r.data;emit(col)}).subscribe()}
 const put=async(col,id,d)=>{const {error}=await SB.from('docs').upsert({col,id,data:d});if(error)throw error;(cache[col]=cache[col]||{})[id]=d;emit(col)};
 return{
  collection(col){return{
   doc(id){return{
    set:d=>put(col,id,d),
    update:d=>put(col,id,{...((cache[col]||{})[id]||{}),...d}),
    async delete(){const {error}=await SB.from('docs').delete().eq('col',col).eq('id',id);if(error)throw error;if(cache[col])delete cache[col][id];emit(col)}}},
   onSnapshot(cb,err){(subs[col]=subs[col]||[]).push(cb);live();loadAll(col).then(m=>{cache[col]=m;emit(col)}).catch(e=>err&&err(e))}}},
  /* phones sleep and miss live events: reload everything when the app comes back */
  async reload(){for(const col of Object.keys(subs)){try{cache[col]=await loadAll(col);emit(col)}catch(e){console.error(e)}}}}}
async function boot(){
 route();
 let session=null;try{({data:{session}}=await SB.auth.getSession())}catch(e){}
 if(!session){role='none';draw();return}
 await startSession();
}
async function startSession(){
 const {data}=await SB.auth.getUser();user=data&&data.user;
 if(!user){role='none';draw();return}
 const {data:p,error}=await SB.from('profiles').select('role,name').eq('user_id',user.id).maybeSingle();
 if(error||!p){NOPROF=true;role='none';draw();return}
 ME=p;NOPROF=false;db=makeDb();role=p.role==='owner'?'owner':p.role==='order'?'order':'staff';assets=role==='owner';
 if(role==='owner'||role==='order'){sub('orders');sub('config');sub('borang')}
 if(role!=='order'){sub('stok');sub('masuk')}
 if(role==='order'&&!ORDER_VIEWS.includes(view))location.hash='order';
 draw();
}
async function doLogin(){const e=($('#lgEmail')||{}).value||'',pw=($('#lgPass')||{}).value||'';LG.email=e.trim();
 if(!LG.email||!pw){LG.err='Isi email dan password.';paint();return}
 LG.busy=true;LG.err='';paint();
 const {error}=await SB.auth.signInWithPassword({email:LG.email,password:pw});
 LG.busy=false;if(error){LG.err=/invalid/i.test(error.message)?'Email atau password salah.':'Tak dapat log masuk. Semak internet dan cuba lagi.';paint();return}
 role='loading';paint();await startSession()}
async function doLogout(){try{await SB.auth.signOut()}catch(e){}location.hash='';location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&db)db.reload()});
addEventListener('online',()=>{if(db)db.reload()});

/* ================= stock ledger =================
   t: masuk(+) spx(-) retail(-) tiktok(-) pulangan(+) reject(0, record only) batal(+) laras(signed qty) */
const EFF={masuk:1,spx:-1,spxl:-1,retail:-1,leader:-1,agent:-1,tiktok:-1,shopee:-1,pulangan:1,keluar:-1,reject:0,batal:1,tourout:-1,tourjual:0,tourambil:0,tourback:1};
const TL={masuk:'Stok masuk',spx:'Retail WhatsApp HQ',spxl:'Leader SPX',retail:'HQ',leader:'Leader',agent:'Agent',tiktok:'TikTok',shopee:'Shopee',pulangan:'Masuk balik',keluar:'Keluar stok',reject:'Reject (pecah)',batal:'Order batal',tourout:'Kuliah: bawa keluar',tourjual:'Kuliah: habis',tourback:'Kuliah: bawa balik',tourambil:'Kuliah: diambil',laras:'Laras stok'};
/* Pulangan Stok reasons: the first two put bottles back on the shelf, the rest take them out */
const SEBAB_IN=['Return','Cancel yg dh pos keluar'],SEBAB_OUT=['Free','Pecah','Hilang','Ganti','Infaq'];
/* report group of an entry: retail = WhatsApp HQ + pickup/depan; leader = leader SPX + leader ambil sendiri */
const cat=e=>e.t==='tourambil'?(e.jenis==='free'?'keluar':e.jenis):e.t==='spx'?'retail':e.t==='spxl'?'leader':e.t==='retail'&&/leader/i.test(e.jenis||'')?'leader':e.t;
const viaSpx=e=>e.t==='spx'||e.t==='spxl';
/* stock-in and count corrections live in "masuk" (only the owner can write it); everything Aimy records lives in "stok" */
const OWNER_T=['masuk','laras'];
const stokList=()=>[...Object.entries(S.stok).map(([id,e])=>({id,col:'stok',...e})),...Object.entries(S.masuk||{}).map(([id,e])=>({id,col:'masuk',...e}))].sort((a,b)=>(b.ts||0)-(a.ts||0));
const effOf=e=>e.t==='laras'?N(e.qty):(EFF[e.t]||0)*N(e.qty);
const baki=k=>stokList().filter(e=>e.item===k).reduce((a,e)=>a+effOf(e),0);
/* totals by report group for entries whose date starts with prefix ('2026-11' = month, '2026-11-23' = day) */
const isPost=e=>viaSpx(e)||e.cara==='postage';
function tot(prefix,k){const o={masuk:0,retail:0,leader:0,agent:0,tiktok:0,shopee:0,pulangan:0,keluar:0,reject:0,tourout:0,tourjual:0,tourback:0,retailPost:0,leaderPost:0,agentPost:0,wb:0,why:{},people:{}};
 const P=n=>o.people[n]=o.people[n]||{tiktok:0,shopee:0,manual:0};
 stokList().filter(e=>String(e.d||'').startsWith(prefix)&&(!k||e.item===k)).forEach(e=>{const c=cat(e),q=N(e.qty);if(!(c in o)||typeof o[c]!=='number')return;o[c]+=q;
  if(c==='retail'&&isPost(e))o.retailPost+=q;if(c==='leader'&&isPost(e))o.leaderPost+=q;if(c==='agent'&&isPost(e))o.agentPost+=q;
  if(c==='tiktok'||c==='shopee'){P(canon(e.leader)||'Lain-lain')[c]+=q;o.wb+=N(e.wb)}
  if(c==='leader'&&e.leader)P(canon(e.leader)).manual+=q;
  if(c==='pulangan'||c==='keluar'){const w=e.sebab||(c==='pulangan'?'Return':'Lain-lain');o.why[w]=(o.why[w]||0)+q}});return o}
const bakiAt=(k,lastDay)=>stokList().filter(e=>e.item===k&&String(e.d||'')<=lastDay).reduce((a,e)=>a+effOf(e),0);
async function addStok(e){await setDoc(OWNER_T.includes(e.t)?'masuk':'stok',newId('s'),{...e,ts:Date.now(),d:e.d||today()})}
async function addSpx(d,k,q,sign=1,t='spx'){if(!q)return;const id=`${t}-${d}-${k}`,cur=S.stok[id];const nq=Math.max(0,N(cur&&cur.qty)+sign*q);await setDoc('stok',id,{t,item:k,qty:nq,d,ts:Date.now()})}

/* ================= render loop ================= */
let rq=false,later=false;
const typing=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='file'};
function draw(){if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;if(typing()){later=true;return}paint()})}
document.addEventListener('focusout',()=>setTimeout(()=>{if(later&&!typing()){later=false;paint()}},150));
const VIEWS=[['kerja','Hari Ni'],['order','Order'],['borang','Borang'],['tracking','Tracking'],['customer','Customer'],['stok','Stok'],['jualan','Jualan'],['tour','Kuliah'],['tetapan','Tetapan']];
/* Admin Order (role 'order') sees only the Order and Tracking pages */
const ORDER_VIEWS=['order','borang','tracking'];
const myViews=()=>role==='order'?VIEWS.filter(v=>ORDER_VIEWS.includes(v[0])):VIEWS;
function route(){const h=location.hash.slice(1);view=myViews().some(v=>v[0]===h)?h:(role==='order'?'order':'kerja');paint();scrollTo(0,0)}
addEventListener('hashchange',route);
/* ---------- drawer menu: logo header + grouped items with coloured icon tiles ---------- */
const DGROUPS=[['Utama',['kerja','order','borang','tracking']],['Analisis',['jualan','customer']],['Stok',['stok','tour']],['Tetapan',['tetapan']]];
function drawerHTML(){const mine=myViews().map(v=>v[0]),lab=Object.fromEntries(VIEWS);
 const d='M0 24V12C26 4 52 18 90 11C128 4 156 16 196 9C236 2 266 15 300 8V24Z';
 return `<div class="dh"><button class="dx" data-act="menuclose" aria-label="Tutup menu">${ic('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
  <span class="dsp1" aria-hidden="true">✦</span><span class="dsp2" aria-hidden="true">✦</span><span class="dsp3" aria-hidden="true">★</span>
  <div class="dlogo"><img src="icons/icon-192.png" alt=""></div><b>Warisan Maktok Empire</b><small>Operation Hub</small>
  <svg class="dwave" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg></div>
 <div class="dbody">${DGROUPS.map(([g,ks])=>{const L=ks.filter(k=>mine.includes(k));return L.length?`<div class="dg">${g}</div>`+L.map(k=>`<button class="di-${k} ${view===k?'on':''}" data-go="${k}" ${view===k?'aria-current="page"':''}><span class="dic">${I[k]}</span>${lab[k]}${k==='borang'&&EO.count()?`<span class="dbadge">${EO.count()}</span>`:''}</button>`).join(''):''}).join('')}
 <div class="dsp"></div><div class="dme small muted">${esc(user&&user.email||'')}</div><button class="dout" data-act="logout"><span class="dic">${ic('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>')}</span>Log keluar</button>
 <a class="dcred" href="https://aleeyaa-studio.github.io/" target="_blank" rel="noopener"><span>Dibangunkan oleh</span><img src="icons/aleeyaa-studio.png" alt="Aleeyaa Studio" width="120" height="53"></a></div>`}
function chrome(){const c=cfg(),st=staffView();
 document.body.classList.toggle('staff',st);
 const menu=!st&&role!=='none';if(!menu)document.body.classList.remove('mopen');
 const T=$('#top');if(!T._parts){T.innerHTML=`<span id="t-pre" class="tslot"></span><div class="brand"><img class="blogo" src="icons/icon-192.png" alt="Warisan Maktok Empire"><div><b>WARISAN MAKTOK EMPIRE</b><small>WME Operation Hub</small></div></div><span id="t-post" class="tslot"></span>`;T._parts=true}
 setHTML($('#t-pre'),`${menu?`<button class="mbtn" data-act="menu" aria-label="Buka menu" aria-controls="tabs">${ic('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>`:''}`);
 setHTML($('#t-post'),`${st?(asStaff?`<button class="back" data-act="unstaff" aria-label="Kembali ke skrin owner">Kembali</button>`:`<button class="back" data-act="logout">Log keluar</button>`):role==='none'?'':`<nav>${myViews().map(([k,l])=>`<button class="${view===k?'on':''}" data-go="${k}">${l}</button>`).join('')}</nav>`}
  <span class="dot ${((role==='owner'||role==='order')&&loaded.orders)||(role==='staff'&&loaded.stok)?'ok':''}" title="${role==='local'?'Pratonton':'Sambungan'}"></span>`);
 setHTML($('#tabs'),menu?drawerHTML():'');const mb=$('.mbtn');if(mb)mb.setAttribute('aria-expanded',document.body.classList.contains('mopen'))}
/* only touch the DOM when it changed: stops the logo reloading and flickering on every repaint */
function setHTML(el,h){if(el._h!==h){el.innerHTML=h;el._h=h}}
const setMenu=o=>{document.body.classList.toggle('mopen',o);const b=$('.mbtn');if(b)b.setAttribute('aria-expanded',o);if(o){const f=$('#tabs .on')||$('#tabs button');f&&f.focus()}else if(b&&document.activeElement&&$('#tabs').contains(document.activeElement))b.focus()};
function paint(){chrome();const v=$('#view');
 if(role==='loading'){v.innerHTML=`<div class="empty"><b>Memuatkan…</b></div>`;return}
 if(role==='none'){v.innerHTML=vNone();renderModal();return}
 let cur=staffView()?'aimy':view;if(role==='order'&&!ORDER_VIEWS.includes(cur))cur='order';
 v.classList.toggle('wide',cur==='order');
 if(cur==='order'){if(!$('#eo-root')){v.innerHTML=EO.view();EO.mount()}else EO.tally()}
 else if(cur==='borang'){v.innerHTML=EO.page();EO.inbox()}
 else v.innerHTML=({kerja:vKerja,tracking:vTracking,stok:()=>vStok(true),jualan:vJualan,tour:vTour,customer:vCustomer,tetapan:vTetapan,aimy:vStaff}[cur]||vKerja)();
 renderModal()}

function vNone(){if(NOPROF)return `<section class="card band login"><h1>Belum ada akses</h1><p class="muted" style="margin:0">Akaun ${esc(user&&user.email||'')} belum diberi akses. Minta owner tambah akaun ini.</p><button class="btn" data-act="logout">Log keluar</button></section>`;
 return `<section class="card band login"><h1>Log masuk</h1><p class="muted" style="margin:0">Guna email dan password yang owner beri.</p>
  <label class="f">Email<input class="i" id="lgEmail" type="email" autocomplete="username" inputmode="email" value="${esc(LG.email)}"></label>
  <label class="f">Password<input class="i" id="lgPass" type="password" autocomplete="current-password"></label>
  ${LG.err?`<div class="hint warn">${esc(LG.err)}</div>`:''}
  <button class="btn pri wide" data-act="login" ${LG.busy?'disabled':''}>${LG.busy?'Sedang log masuk…':'Log masuk'}</button>
  <p class="small muted" style="margin:0">Lupa password? Minta owner set semula.</p></section>`}
const localHint=()=>'';

/* ================= HARI NI (owner) ================= */
/* ---------- dashboard helpers ---------- */
const outOf=T=>T.retail+T.agent+T.leader+T.tiktok+T.shopee+T.tourjual+T.keluar;
const dayBack2=n=>{const d=new Date();d.setDate(d.getDate()-n);return dayOf(d.getTime())};
/* bottles out per day for the last n days, oldest first */
const lastDays=n=>Array.from({length:n},(_,i)=>{const d=dayBack2(n-1-i);return{d,v:outOf(tot(d,'m'))}});
/* bottles out per week of this month: Minggu 1 = 1-7, Minggu 2 = 8-14, and so on; weeks not reached yet have v = null */
const monthWeeks=td=>{const [y,m,day]=td.split('-').map(Number),end=new Date(y,m,0).getDate();return Array.from({length:Math.ceil(end/7)},(_,i)=>{const a=i*7+1,b=Math.min(a+6,end);let v=null;if(a<=day){v=0;for(let d=a;d<=b;d++)v+=outOf(tot(td.slice(0,8)+pad(d),'m'))}return{a,b,v,now:day>=a&&day<=b}})};
/* how long the stock lasts at the last 14 days' pace */
function forecast(bk){const v=lastDays(14).reduce((a,x)=>a+x.v,0)/14;if(!(v>0)||bk<=0)return null;const days=Math.floor(bk/v),end=new Date();end.setDate(end.getDate()+days);return{days,avg:v,end:end.getTime()}}
let CONF=false;
function confetti(){if(CONF)return;CONF=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=document.createElement('div');box.className='confetti';box.setAttribute('aria-hidden','true');
 const C=['#7A1F35','#D9B36A','#E8A0B0','#6FA8DC','#7CC99A','#F2C94C'];
 for(let i=0;i<90;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=C[i%C.length];e.style.animationDelay=(Math.random()*.8)+'s';e.style.animationDuration=(2.2+Math.random()*1.6)+'s';e.style.transform='rotate('+Math.random()*360+'deg)';box.appendChild(e)}
 document.body.appendChild(box);setTimeout(()=>box.remove(),4500)}
function vKerja(){
 const os=orders(),td=today(),c=cfg(),now=new Date();
 const savedToday=os.filter(o=>o.src==='wa'&&dayOf(o.ts)===td).length;
 const noTrk=os.filter(o=>!o.tracking&&o.status!=='cancelled'&&o.status!=='delivered');
 const late=noTrk.filter(o=>Date.now()-o.ts>3*864e5);
 const old=oldInfo(),bk=baki('m'),low=bk<=(c.low||0);
 const hTd=outOf(tot(td,'m')),hMon=outOf(tot(td.slice(0,7),'m')),fc=forecast(bk),WK=monthWeeks(td);
 const tgt=N(c.target),pct=tgt?Math.min(100,Math.round(hMon/tgt*100)):0,dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),left=dim-now.getDate()+1;
 if(tgt&&hMon>=tgt){const k='wme-conf-'+td.slice(0,7);let seen=false;try{seen=localStorage.getItem(k)==='1';localStorage.setItem(k,'1')}catch(e){}if(!seen)setTimeout(confetti,400)}
 const hr=now.getHours(),salam=hr<12?'Selamat Pagi':hr<14?'Selamat Tengah Hari':hr<19?'Selamat Petang':'Selamat Malam';
 const portal=PORTAL;
 const tile=(cls,icon,lab,val,sub)=>`<div class="dt ${cls}"><span class="di">${icon}</span><span class="dl">${lab}</span><b>${val}</b>${sub?`<span class="ds">${sub}</span>`:''}</div>`;
 const act=(attr,icon,t,sub,badge)=>`<${attr.startsWith('href')?'a':'button'} class="da" ${attr}><span class="di">${icon}</span><span class="dw"><b>${t}</b><span>${sub}</span></span>${badge||''}<span class="dar" aria-hidden="true">›</span></${attr.startsWith('href')?'a':'button'}>`;
 const bxN=(isOwnerView()?EO.count():0);
 return `${old&&old.real&&!c.lamaAt?`<div class="hint warn">Data lama Order Hub dijumpai dalam browser ini (${old.real} order). <a href="#tetapan" style="color:inherit;font-weight:700">Pindah ke database</a> supaya selamat.</div>`:''}
 <section class="hero"><span class="hd">${fDay(td)} ${now.getFullYear()}</span><h1>${salam} Admin &amp; Team ✨</h1><p>Jom tengok jualan hari ni.</p></section>
 ${bxN?`<a class="bxban" href="#borang">📝 <b>${bxN} order baru dari borang</b><span>Lihat →</span></a>`:''}

 <section class="card dcard goal">${tgt?(()=>{const R=46,Cc=2*Math.PI*R;return `<svg viewBox="0 0 120 120" class="ring" role="img" aria-label="${pct}% sasaran"><circle cx="60" cy="60" r="${R}" class="rb"/><circle cx="60" cy="60" r="${R}" class="rf" style="stroke-dasharray:${Cc};stroke-dashoffset:${Cc*(1-pct/100)}"/><text x="60" y="58" class="rp">${pct}%</text><text x="60" y="76" class="rs">sasaran</text></svg>
  <div class="gt"><span class="dl">Sasaran ${BLF[now.getMonth()]}</span><b>${hMon.toLocaleString()} <small>/ ${tgt.toLocaleString()} botol</small></b>
  <span class="ds">${hMon>=tgt?'Tahniah! Sasaran bulan ni dah tercapai 🎉':'Lagi '+(tgt-hMon).toLocaleString()+' botol · ±'+Math.ceil((tgt-hMon)/left)+' sehari untuk '+left+' hari lagi'}</span></div>`})()
  :`<div class="gt"><span class="dl">Sasaran bulanan</span><b style="font-size:1.1rem">Belum ditetapkan</b><span class="ds">Tetapkan sasaran botol sebulan supaya team nampak progres.</span><a class="dlink" href="#tetapan" style="align-self:flex-start;margin-top:6px;text-decoration:none">Tetapkan sasaran →</a></div>`}</section>
 <section class="card dcard"><div class="ch"><h2 class="dh2">Order aktif</h2><button class="dlink" data-go="tracking">Semua order →</button></div>
  ${noTrk.length?`<p class="small muted" style="margin:0"><b style="color:var(--fg)">${noTrk.length}</b> order belum ada tracking${late.length?` · <b style="color:var(--bad)">${late.length} lebih 3 hari</b>`:''}</p>
  <div class="list">${(late.length?late:noTrk).slice(0,3).map(o=>`<button class="it" data-open="${esc(o.id)}"><b>${esc((o.cust&&o.cust.name)||fPhone(o.cust&&o.cust.phone))}</b><span class="chip ${Date.now()-o.ts>3*864e5?'bad':'warn'}">${fDate(o.ts)}</span><span class="t"><span class="mono">${esc(o.no||'')}</span><span>${esc(itemsTxt(o))}</span></span></button>`).join('')}</div>`
  :`<p class="small muted" style="margin:0">Semua order dah ada tracking 👍</p>`}</section>
 <div class="dtiles">
  ${tile('t1',I.kerja,'Jualan hari ini',hTd,'botol keluar')}
  ${tile('t2',I.retail,'Jualan bulan ini',hMon,'botol keluar')}
  ${tile('t3',I.stok,'Baki stok',bk,low?'stok rendah!':fc?'cukup ±'+fc.days+' hari':'botol di tangan')}
  ${tile('t4',I.order,'Order hari ini',savedToday,'order WhatsApp')}
 </div>
 <section class="card dcard"><div class="ch"><h2 class="dh2">Jualan mingguan</h2><span class="chip">${BLF[now.getMonth()]}</span></div>
  ${(()=>{const mx=Math.max(1,...WK.map(x=>x.v||0));return `<div class="w7" style="grid-template-columns:repeat(${WK.length},minmax(0,1fr))">${WK.map((x,i)=>`<div class="w7c ${x.now?'on':''}"><span class="w7v">${x.v===null?'–':x.v}</span><span class="w7b" style="height:${Math.max(4,Math.round((x.v||0)/mx*100))}%"></span><span class="w7d">Minggu ${i+1}</span></div>`).join('')}</div>
  <p class="small muted" style="margin:0">${WK.map((x,i)=>`M${i+1}: ${x.a===x.b?x.a:x.a+'–'+x.b} hb`).join(' · ')}</p>`})()}
 </section>
 <section class="card dcard"><h2 class="dh2">Nak buat apa hari ni?</h2><div class="dacts">
  ${act('data-go="order"',I.order,'Order WhatsApp → SPX','Key in order, jana fail SPX','')}
  ${act('data-go="tracking"',I.tracking,'Import tracking dari SPX',noTrk.length?noTrk.length+' order belum ada tracking':'Semua order ada tracking',noTrk.length?`<span class="chip warn">${noTrk.length}</span>`:'')}
  ${act('data-go="stok"',I.stok,'Rekod stok & jualan','Stok masuk, retail, TikTok, pulangan','')}
  ${act(`href="${esc(portal)}" target="_blank" rel="noopener"`,I.copy,'Portal Semak Tracking','Link untuk customer · auto terkini','')}
 </div></section>`}
/* HQ = HQ retail + HQ's own TikTok/Shopee; Leader = leader retail + named leaders' TikTok/Shopee */
const split=T=>{const hq=T.people.HQ||{tiktok:0,shopee:0},plat=T.tiktok+T.shopee,hqPlat=hq.tiktok+hq.shopee;return {hq:T.retail+hqPlat,agent:T.agent,leader:T.leader+plat-hqPlat}};
function todayBoxes(T,lab='hari ni'){const p=split(T);
 const V=[['HQ',p.hq],['Agent',p.agent],['Leader',p.leader],['Keluar stok',T.keluar]];
 return `<div class="g3 small">${V.map(([l,v])=>`<div><span class="muted">${l} ${/^\D+$/.test(lab)&&lab.length<10?lab:''}</span><br><b class="mono">${v}</b></div>`).join('')}</div>`}
function balCards(b,c){const low=c.low||0;return `<div class="bal" style="grid-template-columns:minmax(0,1fr)">${['m'].map(k=>`<div class="${b[k]<=low?'low':''}"><span>${ITEM[k]}${b[k]<=low?' · stok rendah':''}</span><b>${b[k]}</b><span>botol di tangan</span>${(()=>{const f=forecast(b[k]);return f?`<span class="fc">Cukup ±${f.days} hari · sampai ${fDate(f.end)} (purata ${Math.round(f.avg)} botol sehari)</span>`:''})()}</div>`).join('')}</div>`}
const itemsTxt=o=>(o.items&&o.items.length?o.items.map(i=>i.qty+' '+(i.k==='h'||/habbat/i.test(i.name||'')?'habbatus':'botol')).join(' + '):qtyOf(o)+' botol');

/* ================= STOK (owner + Aimy) ================= */
function vStok(owner){
 const b={m:baki('m')},td=today(),c=cfg();
 if(RDAY&&RDAY>=td)RDAY=null;
 const rd=RDAY||td,d1=dayBack(1),d2=dayBack(2),rl=rd===td?'hari ni':rd===d1?'semalam':rd===d2?'kelmarin':fDay(rd);
 const ents=stokList().filter(e=>e.d===rd&&e.item==='m');
 const noAccess=role==='staff'&&errs.stok;
 if(noAccess)return `<section class="card band"><h1>Belum ada akses</h1><p class="muted" style="margin:0">Akaun ini belum dibenarkan menulis rekod stok. Minta owner semak akaun ini dalam Supabase.</p></section>`;
 const spx=ents.filter(viaSpx),rest=ents.filter(e=>!viaSpx(e));
 return `${owner?localHint():''}
 <div class="head"><div><h1>${owner?'Stok':'Kerja Hari Ni'}</h1><p>${fDay(td)}</p></div>${owner?`<button class="btn sm" data-act="staff">Lihat skrin Aimy</button>`:''}</div>
 ${owner?balCards(b,c):`<section class="card"><h2>Stok</h2>${balCards(b,c)}${todayBoxes(tot(td,'m'))}</section>`}
 <div class="acts">
  ${owner?`<button class="act" data-sheet="masuk">${I.masuk}<b>Stok Masuk</b><span>Botol baru siap diisi atau sampai</span></button>`:''}
  <button class="act" data-sheet="tiktok">${I.tiktok}<b>Jualan TikTok & Shopee</b><span>Jumlah botol keluar setiap leader</span></button>
  <button class="act" data-sheet="retail">${I.retail}<b>Jualan Retail</b><span>HQ, agent atau leader · pickup atau postage</span></button>
  <button class="act" data-sheet="pulangan">${I.pulang}<b>Pulangan Stok</b><span>Return, cancel, free, pecah, hilang, ganti, infaq</span></button>
 </div>
 <section class="card" id="rekod"><div class="ch"><div><h2>Rekod${rd===td||rd===d1||rd===d2?' '+rl:''}</h2>${rd===td?'':`<span class="muted small">${fDay(rd)}</span>`}</div>${rest.some(e=>delBtn(e))?`<button class="btn sm ${REDIT?'pri':''}" data-act="redit">${REDIT?'Siap':'Betulkan'}</button>`:''}</div>
  <div class="rdays"><div class="seg rseg">${[[td,'Hari ni'],[d1,'Semalam'],[d2,'Kelmarin']].map(([v,l])=>`<button data-act="rday" data-v="${v}" class="${rd===v?'on':''}" aria-pressed="${rd===v}">${l}</button>`).join('')}</div>
   <label class="rdate"><span class="muted small">Tarikh lain</span><input type="date" class="i" id="rdayPick" max="${td}" value="${rd}"></label></div>
  ${(()=>{const D=tot(rd,'m'),n=D.retail+D.agent+D.leader+D.tiktok+D.shopee+D.tourjual+D.keluar;return `<div class="tot1"><span>Total Keseluruhan ${rd===td?'Hari Ini':rd===d1?'Semalam':rd===d2?'Kelmarin':fDay(rd)}</span><b>${n} botol</b></div>`})()}
  ${spx.length?`<div class="hint">Auto dari order SPX ${rl}:${spx.map(e=>(e.t==='spxl'?'Leader ':'Retail ')+N(e.qty)+' '+ITEM[e.item].toLowerCase()).join(' · ')}</div>`:''}
  ${rest.length?recGroups(rest):`<div class="empty"><b>${rd===td?'Belum ada rekod hari ni':'Tiada rekod '+(rd===d1||rd===d2?rl:'pada tarikh ni')}</b>${rd===td?'Tekan salah satu butang di atas untuk mula.':'Tiada jualan atau stok dicatat pada '+fDay(rd)+'.'}</div>`}
 </section>
 ${owner?`<div class="row"><button class="btn sm" data-sheet="laras">${I.laras}Laras baki stok</button><span class="small muted" style="flex:1 1 180px">Guna bila kira stok sebenar di rak.</span></div>`:''}`}
let DEL=null,RDAY=null,REDIT=false;
/* day records grouped by type: one header per group with its total, one short line per record; delete only in Betulkan mode */
const RG=[['masuk','Stok masuk',''],['retail','HQ','var(--leaf)'],['agent','Agent','var(--gold)'],['leader','Leader','var(--info)'],['tiktok','TikTok',''],['shopee','Shopee',''],['pulangan','Masuk balik','var(--ok)'],['keluar','Keluar stok','var(--bad)'],['reject','Reject (pecah)','var(--bad)'],['batal','Order batal',''],['tourout','Kuliah: bawa keluar','var(--gold)'],['tourjual','Kuliah: habis','var(--leaf)'],['tourambil','Kuliah: diambil','var(--info)'],['tourback','Kuliah: bawa balik','var(--ok)'],['laras','Laras stok','']];
/* each group of the daily record is a drawer: header with the total, tap to read the rows; all open while correcting */
const ROPEN=new Set();
function recGroups(L){const key=e=>e.col==='masuk'?'masuk':e.t,known=RG.map(g=>g[0]);
 const G=[...RG,...[...new Set(L.map(key))].filter(k=>!known.includes(k)).map(k=>[k,TL[k]||k,''])];
 return `<div class="rgs">${G.map(([k,lab,c])=>{const R=L.filter(e=>key(e)===k);if(!R.length)return'';const sum=R.reduce((s,e)=>s+N(e.qty),0);
  return `<div class="rg" style="--gc:${c||'var(--line)'}"><button type="button" class="rgh ld" data-act="rgo" data-v="${esc(k)}" aria-expanded="${REDIT||ROPEN.has(k)}"><b>${esc(lab)}</b><span>${k==='laras'&&sum>0?'+':''}${sum} botol <i aria-hidden="true">${REDIT||ROPEN.has(k)?'▴':'▾'}</i></span></button>${(REDIT||ROPEN.has(k)?R:[]).map(e=>{
   const who=e.leader||e.nama||'',bits=[e.cara?(e.cara==='pickup'?'Pickup':'Postage'):'',(k==='pulangan'||k==='keluar')&&e.sebab?e.sebab:'',e.note||'',fTime(e.ts)].filter(Boolean);
   return `<div class="rr"><span class="rw">${who?`<b>${esc(who)}</b>`:''}<small>${esc(bits.join(' · '))}</small></span><span class="rq">${k==='laras'&&N(e.qty)>0?'+':''}${N(e.qty)}</span>${REDIT?`<span class="rd">${delBtn(e)}</span>`:''}</div>`}).join('')}</div>`}).join('')}</div>`}
const dayBack=n=>{const d=new Date();d.setDate(d.getDate()-n);return dayOf(d.getTime())};
const delBtn=e=>String(e.t).startsWith('tour')||viaSpx(e)||(e.col==='masuk'&&staffView())?'':DEL===e.id?`<span><button class="btn sm danger" data-del="${esc(e.id)}" data-col="${e.col||'stok'}">Ya, padam</button> <button class="btn sm" data-nodel="1">Tidak</button></span>`:`<button class="btn sm" data-askdel="${esc(e.id)}" style="min-height:28px;padding:2px 9px">Padam</button>`;
/* monthly summary, bottles only: one card for owner and Aimy */
let MON=today().slice(0,7);
const BLF=['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
function monShift(n){const [y,m]=MON.split('-').map(Number);const d=new Date(y,m-1+n,1);MON=d.getFullYear()+'-'+pad(d.getMonth()+1)}
/* ---------- kuliah: bottles taken out of the rack, counted every night after closing, leftovers returned. Records live in "stok" so staff can write them.
   "tourambil" = bottles a leader/agent takes from the kuliah stock (or free/tester); "tourjual" = what was sold at the table that night. ---------- */
const HARGA={meja:30,leader:18,agent:23,free:0},SIAPA={leader:'Leader',agent:'Ejen',free:'Free / tester'};
let TR={},TCONF=false,TOPEN=null,TDEL=null;
const tourList=()=>{const E=Object.entries(S.stok).map(([id,e])=>({id,...e}));return E.filter(e=>e.t==='tourout').sort((a,b)=>(b.ts||0)-(a.ts||0)).map(o=>{
 const mine=t=>E.filter(e=>e.t===t&&e.tid===o.id).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.ts||0)-(b.ts||0)),nights=mine('tourjual'),takes=mine('tourambil'),back=E.find(e=>e.t==='tourback'&&e.tid===o.id);
 const sum=L=>L.reduce((a,e)=>a+N(e.qty),0),meja=sum(nights),ambil=sum(takes),rm=meja*HARGA.meja+takes.reduce((a,e)=>a+N(e.qty)*HARGA[e.jenis],0),hutang=takes.reduce((a,e)=>a+(e.paid?0:N(e.qty)*HARGA[e.jenis]),0);
 return{...o,nights,takes,back,meja,ambil,sold:meja+ambil,rm,hutang,baki:N(o.qty)-meja-ambil}})};
const tourQty=()=>qn(TR.botol);
const RM=v=>'RM'+Number(v).toLocaleString('en-MY');
/* each night's table sales = previous count − what was taken since then − tonight's count; null when that goes below zero */
function tourNights(bawa,nights,takes){let prev=bawa,last='';const out=[];for(const x of [...nights].sort((a,b)=>a.d<b.d?-1:1)){
 const got=takes.filter(e=>e.d>last&&e.d<=x.d).reduce((a,e)=>a+N(e.qty),0),q=prev-got-x.baki;if(q<0)return null;out.push({...x,qty:q});prev=x.baki;last=x.d}return out}
/* write back the nights whose table sales changed */
async function tourSave(o,all,force){for(const n of all){const old=o.nights.find(x=>x.d===n.d);if(n.d!==force&&old&&N(old.qty)===n.qty)continue;const {id,...rec}=n;await setDoc('stok',o.id+'-'+n.d,{...rec,t:'tourjual',item:'m',tid:o.id})}}
function vTour(){const L=tourList(),o=L.find(t=>!t.back),td=today();
 const inp=(k,lab,val,attr)=>`<label class="f">${lab}<input class="i" id="tr-${k}" value="${esc(val)}" ${attr||''}></label>`;
 const sel=(k,lab,val,opts)=>`<label class="f">${lab}<select class="i" id="tr-${k}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
 const row=(name,q,sub)=>`<div class="rr"><span class="rw"><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span><span class="rq">${q}</span></div>`;
 const nights=t=>{let last='';return t.nights.map(n=>{const got=t.takes.filter(e=>e.d>last&&e.d<=n.d);last=n.d;const q=got.reduce((a,e)=>a+N(e.qty),0),rm=N(n.qty)*HARGA.meja+got.reduce((a,e)=>a+N(e.qty)*HARGA[e.jenis],0);
  return row(fDay(n.d),`${N(n.qty)+q} habis`,`Meja ${N(n.qty)}${q?` · diambil ${q}`:''} · ${RM(rm)} · baki ${N(n.baki)} · dikira ${n.nama||''}`)}).join('')};
 const takes=(t,canDel)=>t.takes.map(e=>`<div class="rr"><span class="rw"><b>${esc(e.leader||e.nama||SIAPA[e.jenis])}</b><small>${esc(`${SIAPA[e.jenis]} · ${fDay(e.d)} · ${N(e.qty)} botol · ${RM(N(e.qty)*HARGA[e.jenis])}`)}</small></span>${e.jenis==='free'?'':`<button type="button" class="chip ${e.paid?'':'warn'}" data-act="tpay" data-v="${esc(e.id)}" style="border:0;cursor:pointer;min-height:34px">${e.paid?'Dah bayar':'Belum bayar'}</button>`}${canDel?(TDEL===e.id?`<button class="btn sm danger" data-act="tdel" data-v="${esc(e.id)}">Ya, padam</button>`:`<button class="btn sm" data-act="task2" data-v="${esc(e.id)}">Padam</button>`):''}</div>`).join('');
 const box=(title,body)=>body?`<section class="card"><h2>${title}</h2><div class="rg" style="--gc:var(--leaf)">${body}</div></section>`:'';
 const jenis=TR.jenis||'leader';
 const open=o?`<section class="card band"><div class="ch"><div><h2>${esc(o.tempat||'Kuliah')}</h2><span class="muted small">Mula ${fDay(o.d)}</span></div></div>
   <div class="tot1"><span>Baki kuliah sekarang</span><b>${o.baki} botol</b></div>
   <div class="g3 small"><div><span class="muted">Dibawa</span><br><b class="mono">${N(o.qty)}</b></div><div><span class="muted">Jualan meja</span><br><b class="mono">${o.meja}</b></div><div><span class="muted">Diambil</span><br><b class="mono">${o.ambil}</b></div></div>
   <div class="g3 small"><div><span class="muted">Jumlah duit</span><br><b class="mono">${RM(o.rm)}</b></div><div><span class="muted">Belum bayar</span><br><b class="mono">${RM(o.hutang)}</b></div></div></section>
  <section class="card"><h2>Leader / ejen ambil stok</h2>
   ${sel('jenis','Siapa',jenis,[['leader','Leader (RM18)'],['agent','Ejen (RM23)'],['free','Free / tester (RM0)']])}
   ${jenis==='leader'?sel('leader','Nama leader',TR.leader||'',[['','Pilih leader…'],...leaderNames().map(n=>[n,n])]):inp('anama',jenis==='agent'?'Nama ejen':'Nota (pilihan)',TR.anama||'','maxlength="40"')}
   ${inp('ambil','Berapa botol',TR.ambil||'','inputmode="numeric" placeholder="cth: 30"')}
   ${inp('ad','Tarikh ambil',TR.ad||td,`type="date" min="${o.d}" max="${td}"`)}
   ${jenis==='free'?'':sel('paid','Bayaran',TR.paid||'0',[['0','Belum bayar'],['1','Dah bayar']])}
   <button class="btn pri wide" data-act="ttake">Simpan</button></section>
  ${box('Senarai ambil',takes(o,true))}
  <section class="card"><h2>Kira lepas tutup meja</h2>
   ${inp('d','Tarikh',TR.d||td,`type="date" min="${o.d}" max="${td}"`)}
   ${inp('baki','Baki botol yang dikira',TR.baki||'','inputmode="numeric" placeholder="cth: 570"')}
   ${inp('nama','Nama yang kira',TR.nama||'','maxlength="40" placeholder="cth: Aimy"')}
   <button class="btn pri wide" data-act="tnight">Simpan kiraan malam</button></section>
  ${box('Rekod setiap malam',nights(o))}
  <section class="card">${TCONF?`<p style="margin:0">${o.nights.length||o.takes.length?`Tutup kuliah dan masukkan <b>${o.baki} botol</b> balik ke stok rak?`:'Batalkan kuliah ni? Stok yang dibawa masuk balik ke rak.'}</p><div class="row"><button class="btn pri" data-act="tclose">Ya</button><button class="btn" data-act="tno">Tidak</button></div>`
   :`<button class="btn wide" data-act="task">${o.nights.length||o.takes.length?'Tutup kuliah (bawa balik stok)':'Batal kuliah'}</button>`}</section>`
  :`<section class="card band"><h2>Buka kuliah baru</h2>
   ${inp('d','Tarikh pergi',TR.d||td,'type="date"')}
   ${inp('tempat','Tempat (pilihan)',TR.tempat||'','maxlength="60" placeholder="cth: Kuala Terengganu"')}
   ${inp('botol','Bilangan botol',TR.botol||'','inputmode="numeric" placeholder="cth: 690"')}
   <div class="tot1"><span>Dibawa</span><b id="tr-tot">${tourQty()} botol</b></div>
   <p class="small muted" style="margin:0">Stok di rak sekarang: ${baki('m')} botol</p>
   <button class="btn pri wide" data-act="topen">Buka kuliah</button></section>`;
 const past=L.filter(t=>t.back).map(t=>{const s=TOPEN===t.id;return `<div class="rg" style="--gc:var(--line)"><button type="button" class="rgh ld" data-act="tpast" data-v="${esc(t.id)}" aria-expanded="${s}"><b>${esc(t.tempat||'Kuliah')} · ${fDay(t.d)}</b><span>${t.sold} habis${t.hutang?` · ${RM(t.hutang)} belum bayar`:''} <i aria-hidden="true">${s?'▴':'▾'}</i></span></button>${s?row('Dibawa',N(t.qty))+row('Habis keseluruhan',t.sold,`Jualan meja ${t.meja} · diambil ${t.ambil}`)+row('Bawa balik ke rak',N(t.back.qty))+row('Jumlah duit',RM(t.rm),t.hutang?`Belum bayar ${RM(t.hutang)}`:'')+nights(t)+takes(t,false)+(staffView()?'':`<div class="rr">${TDEL==='k:'+t.id?`<span class="rw">Padam terus? Stok masuk balik ke rak, rekod jualan kuliah ni hilang.</span><button class="btn sm danger" data-act="tkdel" data-v="${esc(t.id)}">Ya, padam</button><button class="btn sm" data-act="tkno">Tidak</button>`:`<button class="btn sm" data-act="tkask" data-v="${esc(t.id)}">Padam kuliah ni</button>`}</div>`):''}</div>`}).join('');
 return `<div class="stack"><div class="head"><div><h1>Kuliah</h1><p>Bawa stok, kira setiap malam (botol)</p></div></div>${open}${past?`<section class="card"><h2>Kuliah lepas</h2><div class="rgs">${past}</div></section>`:''}</div>`}
async function tourOpen(){const q=tourQty(),d=TR.d||today();if(!q)return toast('Isi bilangan botol.');if(tourList().some(t=>!t.back))return toast('Ada kuliah yang belum ditutup.');
 try{await setDoc('stok',newId('t'),{t:'tourout',item:'m',qty:q,d,tempat:(TR.tempat||'').trim(),ts:Date.now()});TR={};toast(`Kuliah dibuka · ${q} botol dibawa`);paint()}catch(e){fail(e)}}
async function tourTake(){const o=tourList().find(t=>!t.back);if(!o)return;const jenis=TR.jenis||'leader',q=qn(TR.ambil),d=TR.ad||today(),nama=(TR.anama||'').trim();
 if(jenis==='leader'&&!TR.leader)return toast('Pilih nama leader.');if(jenis==='agent'&&!nama)return toast('Isi nama ejen.');if(!q)return toast('Isi berapa botol.');if(d<o.d)return toast('Tarikh sebelum kuliah bermula.');if(q>o.baki)return toast(`Baki kuliah tinggal ${o.baki} botol.`);
 const rec={t:'tourambil',item:'m',jenis,qty:q,d,tid:o.id,ts:Date.now(),paid:jenis==='free'||TR.paid==='1',...(jenis==='leader'?{leader:TR.leader}:jenis==='agent'?{nama}:{sebab:'Free',note:nama})};
 const all=tourNights(N(o.qty),o.nights,[...o.takes,rec]);if(!all)return toast('Tak ngam dengan kiraan malam tarikh tu. Semak tarikh atau bilangan.');
 try{await setDoc('stok',newId('a'),rec);await tourSave(o,all);TR={};toast(`Disimpan · ${q} botol diambil`);paint()}catch(e){fail(e)}}
async function tourPay(id){const e=S.stok[id];if(!e)return;try{await setDoc('stok',id,{...e,paid:!e.paid});toast(e.paid?'Ditanda belum bayar':'Ditanda dah bayar');paint()}catch(x){fail(x)}}
async function tourDel(id){TDEL=null;const o=tourList().find(t=>!t.back);if(!o||!o.takes.some(e=>e.id===id))return paint();
 const all=tourNights(N(o.qty),o.nights,o.takes.filter(e=>e.id!==id));try{await delDoc('stok',id);if(all)await tourSave(o,all);toast('Dipadam');paint()}catch(e){fail(e)}}
/* remove a whole closed kuliah (e.g. a test): every record that belongs to it */
async function tourRemove(id){TDEL=null;const ids=Object.entries(S.stok).filter(([k,e])=>e.tid===id).map(([k])=>k);try{for(const k of [...ids,id])await delDoc('stok',k);toast('Kuliah dipadam · stok masuk balik');paint()}catch(e){fail(e)}}
async function tourNight(){const o=tourList().find(t=>!t.back);if(!o)return;const d=TR.d||today(),raw=String(TR.baki||'').trim(),nama=(TR.nama||'').trim();
 if(!/^\d+$/.test(raw))return toast('Isi baki botol yang dikira (nombor).');if(!nama)return toast('Isi nama yang kira.');if(d<o.d)return toast('Tarikh sebelum kuliah bermula.');
 const all=tourNights(N(o.qty),[...o.nights.filter(n=>n.d!==d),{d,baki:Number(raw),nama,ts:Date.now()}],o.takes);if(!all)return toast('Baki lebih banyak daripada yang sepatutnya. Semak semula.');
 try{await tourSave(o,all,d);TR={};toast(`Disimpan · ${all.find(n=>n.d===d).qty} botol jualan meja`);paint()}catch(e){fail(e)}}
async function tourClose(){const o=tourList().find(t=>!t.back);TCONF=false;if(!o)return paint();
 try{if(!o.nights.length&&!o.takes.length){await delDoc('stok',o.id);toast('Kuliah dibatalkan')}else{await setDoc('stok',o.id+'-back',{t:'tourback',item:'m',qty:o.baki,d:today(),tid:o.id,ts:Date.now()});TOPEN=o.id;toast(`Kuliah ditutup · ${o.baki} botol masuk balik`)}TR={};paint()}catch(e){fail(e)}}

/* Jualan page (owner): monthly totals with HQ / Leader / Agent tabs, each split into retail, TikTok and Shopee; the three add up to the table's sales */
let LTAB='hq',STJ='',LOPEN=null;
/* staff (Aimy) has no menu: two buttons switch between her stock screen and the same Jualan page */
const vStaff=()=>`<div class="seg" role="group" aria-label="Skrin" style="background:var(--surface);margin-bottom:12px;grid-template-columns:repeat(3,minmax(0,1fr))">${[['','Rekod stok'],['jualan','Jualan'],['tour','Kuliah']].map(([v,l])=>`<button type="button" class="${STJ===v?'on':''}" aria-pressed="${STJ===v}" data-act="stj" data-v="${v}">${l}</button>`).join('')}</div>${STJ==='tour'?vTour():STJ?vJualan():vStok(false)}`;
function vJualan(){const [y,mo]=MON.split('-').map(Number),cur=MON===today().slice(0,7);const T=tot(MON,'m'),Z=()=>({tiktok:0,shopee:0,manual:0}),hq=T.people.HQ||Z(),m={};leaderNames().forEach(n=>{m[n]=Z()});let manual=0;
 for(const [n,v] of Object.entries(T.people)){if(n==='HQ')continue;manual+=v.manual;m[n]=v}
 if(T.leader>manual){const x=m['Tiada nama']=m['Tiada nama']||Z();x.manual+=T.leader-manual}
 const sum=v=>v.manual+v.tiktok+v.shopee,L=Object.entries(m).sort((a,b)=>sum(b[1])-sum(a[1]));
 const ag={};stokList().filter(e=>e.item==='m'&&cat(e)==='agent'&&String(e.d||'').startsWith(MON)).forEach(e=>{const n=String(e.nama||'').trim()||'Tiada nama';ag[n]=(ag[n]||0)+N(e.qty)});
 const n={hq:T.retail+hq.tiktok+hq.shopee,leader:L.reduce((a,x)=>a+sum(x[1]),0),agent:T.agent},tt=n.hq+n.leader+n.agent+T.tourjual;n.tour=T.tourjual;if(LTAB==='tour'&&!T.tourjual)LTAB='hq';
 /* same grouped card as the daily record list: coloured header with the total, one row per line */
 const row=(name,q,sub)=>`<div class="rr"><span class="rw"><b>${esc(name)}</b>${sub?`<small>${sub}</small>`:''}</span><span class="rq">${q}</span></div>`;
 const pp=(q,pos)=>q?`Postage ${pos} · pickup ${q-pos}`:'';
 /* leader tab shows one leader at a time, starting from the highest sales; step through with the two buttons or pick a name */
 const at=Math.max(0,L.findIndex(x=>x[0]===LOPEN)),pick=L[at];
 const picker=`<label class="f">Pilih leader (ikut jualan tertinggi)<select class="i" id="ldPick">${L.map(([name],i)=>`<option value="${esc(name)}" ${i===at?'selected':''}>${i+1}. ${esc(name)}</option>`).join('')}</select></label>`;
 const step=(j,l)=>`<button type="button" class="btn" style="flex:1" ${L[j]?`data-act="ldn" data-v="${esc(L[j][0])}"`:'disabled'}>${l}</button>`;
 const one=pick?`<div class="rg" style="--gc:var(--info)"><div class="rgh"><b>${esc(pick[0])}</b><span>${sum(pick[1])} botol</span></div>${row('Retail',pick[1].manual)+row('TikTok',pick[1].tiktok)+row('Shopee',pick[1].shopee)}</div><div class="row" style="flex-wrap:nowrap">${step(at-1,'‹ Sebelum')}${step(at+1,'Seterusnya ›')}</div>`:'';
 const rows=LTAB==='leader'?''
  :LTAB==='agent'?Object.entries(ag).sort((a,b)=>b[1]-a[1]).map(([name,v])=>row(name,v)).join('')
  :row('Retail',T.retail,pp(T.retail,T.retailPost))+row('TikTok',hq.tiktok)+row('Shopee',hq.shopee);
 const [lab,col]={tour:['Kuliah','var(--leaf)'],hq:['HQ','var(--leaf)'],leader:['Leader','var(--info)'],agent:['Agent','var(--gold)']}[LTAB];
 const trows=LTAB==='tour'?stokList().filter(e=>e.t==='tourjual'&&String(e.d||'').startsWith(MON)).sort((a,b)=>a.d<b.d?-1:1).map(e=>row(fDay(e.d),N(e.qty),'Dikira '+esc(e.nama||''))).join(''):'';
 const card=LTAB==='leader'?picker+one:`<div class="rg" style="--gc:${col}"><div class="rgh"><b>${lab}</b><span>${n[LTAB]} botol</span></div>${(LTAB==='tour'?trows:rows)||row('Belum ada jualan',0)}</div>`;
 const note=LTAB==='leader'?[]:LTAB==='agent'?[pp(T.agent,T.agentPost)]:[];
 const tabs=[['hq','HQ'],['leader','Leader'],['agent','Agent'],...(T.tourjual?[['tour','Kuliah']]:[])];
 return `<div class="stack"><div class="head"><div><h1>Jualan</h1><p>Jualan HQ, leader & agent (botol)</p></div></div>
 <section class="card band"><div class="ch"><h2>${BLF[mo-1]} ${y}</h2><div class="row"><button class="btn sm" data-act="mprev" aria-label="Bulan sebelum">‹</button><button class="btn sm" data-act="mnext" aria-label="Bulan seterusnya" ${cur?'disabled':''}>›</button></div></div>
 <div class="tot1"><span>Jumlah jualan</span><b>${tt} botol</b></div>
 <div class="seg" role="group" aria-label="Pecahan jualan" style="grid-template-columns:repeat(${tabs.length},minmax(0,1fr))">${tabs.map(([k,l])=>`<button type="button" class="${LTAB===k?'on':''}" aria-pressed="${LTAB===k}" data-act="ldt" data-v="${k}">${l} · ${n[k]}</button>`).join('')}</div>
 ${card}${note.filter(Boolean).map(x=>`<p class="small muted" style="margin:0">${x}</p>`).join('')}</section>
 ${monthCard()}</div>`}
/* monthly summary at the bottom of Jualan: closed until tapped */
let MOPEN=false;
function monthCard(){const [y,m]=MON.split('-').map(Number),last=MON+'-'+pad(new Date(y,m,0).getDate()),cur=MON===today().slice(0,7);
 const T=tot(MON,'m'),B=bakiAt('m',last);
 const why=list=>list.filter(w=>T.why[w]).map(w=>`${esc(w)} ${T.why[w]}`).join(' · ');
 const row=(l,v,note)=>`<tr><td>${l}${note?`<br><span class="small muted">${note}</span>`:''}</td><td>${v}</td></tr>`;
 return `<section class="card band"><button type="button" class="ldh" data-act="mgo" aria-expanded="${MOPEN}"><span>Ringkasan stok ${BLF[m-1]} ${y}</span><i aria-hidden="true">${MOPEN?'▴':'▾'}</i></button>
 ${MOPEN?`<div class="tw"><table class="days" style="min-width:0"><thead><tr><th>Minyak (botol)</th><th>Jumlah</th></tr></thead><tbody>
${(()=>{const awal=bakiAt('m',MON+'-00'),L=stokList().filter(e=>e.t==='laras'&&e.item==='m'&&String(e.d||'').startsWith(MON)).reverse(),lq=L.reduce((a,e)=>a+N(e.qty),0),sg=q=>(q>0?'+':'')+q;
  return (awal?row('Baki awal bulan',awal):'')+(L.length?row('Laras stok',sg(lq),L.map(e=>`${fDay(e.d)}: ${sg(N(e.qty))}`).join(' · ')):'')+row('Stok masuk',T.masuk)+row('<b>Jumlah stok</b>',`<b>${awal+lq+T.masuk}</b>`,'Baki awal + laras + stok masuk')})()}
 ${[row('HQ (RM30)',T.retail,`Postage ${T.retailPost} · pickup ${T.retail-T.retailPost}`),row('Agent (RM23)',T.agent,`Postage ${T.agentPost} · pickup ${T.agent-T.agentPost}`),row('Leader (RM18)',T.leader,`Postage ${T.leaderPost} · pickup ${T.leader-T.leaderPost}`),row('TikTok',T.tiktok),row('Shopee',T.shopee)].join('')}
 ${T.tourout||T.tourback||T.tourjual?row('Kuliah: bawa keluar',T.tourout)+row('Kuliah: bawa balik',T.tourback)+row('Kuliah: jualan meja',T.tourjual):''}
 ${row('Masuk balik',T.pulangan,why(SEBAB_IN))}
 ${row('Keluar stok',T.keluar,why([...SEBAB_OUT,'Lain-lain']))}
 ${(()=>{const jl=T.retail+T.agent+T.leader+T.tiktok+T.shopee+T.tourjual;return row(`<b>Total Keseluruhan ${cur?'Bulan Ini':BLF[m-1]}</b>`,`<b>${jl+T.keluar}</b>`,`Jualan ${jl} · keluar stok ${T.keluar}`)})()}
 ${row(`<b>Baki ${cur?'sekarang':'akhir bulan'}</b>`,`<b>${B}</b>`)}
 </tbody></table></div>`:''}
</section>`}

/* ---------- stock sheets ---------- */
let SH=null;
const segX=(name,val,opts,lab)=>`<div class="f" style="display:flex;flex-direction:column;gap:5px"><span class="small muted" style="font-weight:600">${lab}</span><div class="seg" role="group" aria-label="${lab}" style="grid-template-columns:repeat(${opts.length},minmax(0,1fr))">${opts.map(([v,l])=>`<button type="button" class="${val===v?'on':''}" data-seg="${name}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
const segH=(name,val)=>segX(name,val,[['m','Minyak'],['h','Habbatus']],'Produk');
const stepH=(id,val,lab)=>`<label class="f">${lab}<div class="step-in"><button type="button" data-qd="-1" data-for="${id}" aria-label="Kurang">−</button><input id="${id}" inputmode="numeric" value="${esc(val)}" aria-label="${lab}"><button type="button" data-qd="1" data-for="${id}" aria-label="Tambah">+</button></div></label>`;
const dateH=v=>`<label class="f">Tarikh<input class="i" type="date" id="sh-d" value="${esc(v||today())}"></label>`;
function sheetBody(){const s=SH,t=s.t;
 if(t==='masuk')return `<h2>Stok masuk</h2>${stepH('sh-q',s.q,'Bilangan botol')}${dateH(s.d)}<label class="f">Nota (pilihan)<input class="i" id="sh-note" placeholder="cth: batch isian pagi" value="${esc(s.note||'')}"></label><button class="btn pri wide" data-act="save-masuk">Simpan stok masuk</button>`;
 if(t==='retail')return `<h2>Jualan retail</h2>
  <div class="hint">⚠️ Order dari <b>borang</b> (customer, leader atau agent yang hantar sendiri) <b>dah ditolak stok automatik</b> bila disimpan di Order. <b>Jangan taip semula di sini.</b> Di sini hanya untuk order lain (WhatsApp atau tangan).</div>
  ${segX('jenis',s.jenis,[['retail','HQ RM30'],['agent','Agent RM23'],['leader','Leader RM18']],'Jenis')}
  ${s.jenis==='leader'?`<label class="f">Leader<select class="i" id="sh-leader"><option value="">Pilih leader…</option>${leaderNames().map(n=>`<option ${s.leader===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`:''}
  ${segX('cara',s.cara,[['pickup','Pickup'],['postage','Postage']],'Cara')}
  ${stepH('sh-q',s.q,'Bilangan botol')}${dateH(s.d)}
  <button class="btn pri wide" data-act="save-retail">Simpan jualan</button>`;
 if(t==='pulangan'){const inn=SEBAB_IN.includes(s.sebab);return `<h2>Pulangan stok</h2>
  <div class="f" style="display:flex;flex-direction:column;gap:5px"><span class="small muted" style="font-weight:600">Sebab</span>
   <div class="g2">${[...SEBAB_IN,...SEBAB_OUT].map(x=>`<button type="button" class="btn ${s.sebab===x?'pri':''}" data-seg="sebab" data-v="${esc(x)}" style="white-space:normal">${esc(x)}</button>`).join('')}</div></div>
  <div class="hint ${inn?'ok':'warn'}">${inn?'Botol ini masuk balik ke stok (+)':'Botol ini keluar dari stok (−)'}</div>
  ${stepH('sh-q',s.q,'Bilangan botol')}
  <label class="f">Nota / no order (pilihan)<input class="i" id="sh-note" value="${esc(s.note||'')}"></label>${dateH(s.d)}<button class="btn pri wide" data-act="save-pulangan">Simpan</button>`}
 if(t==='laras'){const b={m:baki('m')};return `<h2>Laras baki stok</h2><p class="small muted" style="margin:0">Masukkan bilangan sebenar yang dikira di rak. Sistem rekod beza dengan baki sekarang.</p>
  <label class="f">Minyak sebenar (sistem: ${b.m})<input class="i big" id="sh-m" inputmode="numeric" value="${esc(s.m??'')}"></label>
  <label class="f">Nota<input class="i" id="sh-note" placeholder="cth: kira stok hujung bulan" value="${esc(s.note||'')}"></label><button class="btn pri wide" data-act="save-laras">Simpan laras</button>`}
 if(t==='tiktok'){const L=tkNames(),d=s.d||today(),V=s.L||{};
  const done={};stokList().filter(e=>e.t===s.plat&&e.d===d).forEach(e=>{const n=canon(e.leader);done[n]=(done[n]||0)+N(e.qty)});
  const T=L.reduce((a,_,i)=>a+botol(V[i]),0);
  return `<h2>Jualan TikTok & Shopee</h2><p class="small muted" style="margin:0">Taip jumlah botol keluar untuk setiap leader. Biar kosong kalau tiada.</p>
  ${segX('plat',s.plat,[['tiktok','TikTok'],['shopee','Shopee']],'Platform')}
  <div class="list">${L.map((n,i)=>`<div class="it" style="grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);align-items:center"><b>${esc(n)}${i===0?`<br><span class="small muted" style="font-weight:500">${s.plat==='shopee'?'Shopee':'TikTok'} sendiri</span>`:''}${done[n]?`<br><span class="chip warn" style="margin-top:3px">Dah ada ${done[n]} botol</span>`:''}</b>
   <input class="i big" id="sh-L${i}" inputmode="numeric" placeholder="0" value="${esc(V[i]||'')}" aria-label="Jumlah botol ${esc(n)}" autocomplete="off"></div>`).join('')}</div>
  <div class="hint ok">Jumlah: <b id="sh-tot">${T} botol</b></div>
  ${dateH(s.d)}<button class="btn pri wide" data-act="save-tiktok">Simpan jualan ${s.plat==='shopee'?'Shopee':'TikTok'}</button>`}
 return ''}
function openSheet(t){SH={t,item:'m',q:1,d:today(),jenis:'retail',cara:'postage',plat:'tiktok',sebab:'Return',L:{}};renderModal()}
let M=null; // order edit sheet (owner)
function renderModal(){const el=$('#modal');
 if(SH){el.innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="ch"><span class="small muted">${fDay(today())}</span><button class="btn sm" data-act="close">Tutup</button></div>${sheetBody()}</div></div>`;return}
 if(M){el.innerHTML=orderSheet();return}
 if(!el.dataset.keep)el.innerHTML=''}
function readSheet(){const g=id=>{const e=$('#'+id);return e?e.value:undefined};const s=SH;if(!s)return;
 ['q'].forEach(k=>{const v=g('sh-'+k);if(v!==undefined)s[k]=v});
 const d=g('sh-d');if(d)s.d=d;['note','m','leader'].forEach(k=>{const v=g('sh-'+k);if(v!==undefined)s[k]=v});
 if(s.t==='tiktok'){s.L=s.L||{};tkNames().forEach((_,i)=>{const v=g('sh-L'+i);if(v!==undefined)s.L[i]=v})}}
let busy=false;
async function saveSheet(kind){if(busy)return;readSheet();const s=SH;const d=s.d||today();
 try{busy=true;
  if(kind==='masuk'){const q=qn(s.q);if(!q)return toast('Masukkan bilangan botol.');await addStok({t:'masuk',item:'m',qty:q,d,note:(s.note||'').trim()});toast(`+${q} botol disimpan`)}
  if(kind==='retail'){const q=qn(s.q);if(!q)return toast('Masukkan bilangan botol.');const jt=['retail','agent','leader'].includes(s.jenis)?s.jenis:'retail',ld=jt==='leader';if(ld&&!s.leader)return toast('Pilih nama leader dahulu.');await addStok({t:jt,item:'m',qty:q,d,cara:s.cara,...(ld?{leader:s.leader}:{})});toast(`${TL[jt]} ${s.cara==='pickup'?'pickup':'postage'}: ${q} botol disimpan`)}
  if(kind==='pulangan'){const q=qn(s.q);if(!q)return toast('Masukkan bilangan botol.');const inn=SEBAB_IN.includes(s.sebab);
   await addStok({t:inn?'pulangan':'keluar',item:'m',qty:q,d,sebab:s.sebab,note:(s.note||'').trim()});toast(`${s.sebab}: ${inn?'+':'−'}${q} botol disimpan`)}
  if(kind==='tiktok'){const L=tkNames(),R=L.map((n,i)=>[n,botol((s.L||{})[i])]).filter(x=>x[1]>0);if(!R.length)return toast('Isi jumlah botol untuk sekurang-kurangnya satu leader.');
   const pl=s.plat==='shopee'?'shopee':'tiktok';for(const [n,q] of R)await addStok({t:pl,item:'m',qty:q,leader:n,d});toast(`${TL[pl]} ${R.reduce((a,x)=>a+x[1],0)} botol disimpan`)}
  if(kind==='laras'){let n=0;for(const k of ['m']){const v=s[k];if(v===undefined||String(v).trim()==='')continue;const diff=Math.round(N(v))-baki(k);if(diff){await addStok({t:'laras',item:k,qty:diff,d,note:(s.note||'').trim()});n++}}toast(n?'Baki stok dilaraskan':'Tiada perubahan')}
  SH=null;renderModal();paint()}
 catch(e){fail(e)}finally{busy=false}}

/* ================= TRACKING (owner) ================= */
const SL={packing:'Belum tracking',pending:'Belum tracking',paid:'Belum tracking',shipped:'Dipos',delivered:'Diterima',cancelled:'Batal'};
const stTone=s=>s==='delivered'?'ok':s==='shipped'?'info':s==='cancelled'?'':'warn';
let Q='',FL='all';
function vTracking(){
 const all=orders(),q=Q.trim().toUpperCase(),qd=q.replace(/\D/g,'');
 const cnt={no:all.filter(o=>!o.tracking&&o.status!=='cancelled').length};
 const list=all.filter(o=>{if(FL==='no'&&(o.tracking||o.status==='cancelled'))return false;if(FL==='shipped'&&o.status!=='shipped')return false;if(FL==='delivered'&&o.status!=='delivered')return false;
  if(!q)return true;return((o.cust&&o.cust.name)||'').toUpperCase().includes(q)||String(o.tracking||'').includes(q)||String(o.no||'').toUpperCase().includes(q)||(qd.length>=4&&normPhone(o.cust&&o.cust.phone).includes(qd))});
 return `${localHint()}<div class="head"><div><h1>Tracking</h1><p>${all.length} order dalam sistem</p></div></div>
 <p class="hint" style="margin:0">🚚 Order yang dah dipos akan ditanda <b>diterima</b> secara automatik selepas 7 hari.</p>
 ${impCard()}
 <section class="card"><div class="ch"><h2>Semua order</h2></div>
  <input class="i" id="q" placeholder="Cari no telefon, nama atau tracking" value="${esc(Q)}">
  <div class="filters">${[['all','Semua'],['no','Belum tracking'+(cnt.no?' ('+cnt.no+')':'')],['shipped','Dipos'],['delivered','Diterima']].map(([k,l])=>`<button class="btn sm ${FL===k?'pri':''}" data-fl="${k}">${l}</button>`).join('')}</div>
  ${list.length?`<div class="list">${list.slice(0,200).map(o=>`<button class="it" data-open="${esc(o.id)}"><b>${esc((o.cust&&o.cust.name)||fPhone(o.cust&&o.cust.phone))}</b><span class="chip ${stTone(o.status)}">${SL[o.status]||o.status}</span>
   <span class="t"><span class="mono">${esc(fPhone(o.cust&&o.cust.phone))}</span>${o.tracking?`<span class="mono">${esc(o.tracking)}</span>`:''}<span>${esc(itemsTxt(o))}</span><span>${fDate(o.ts)}</span></span></button>`).join('')}</div>${list.length>200?`<p class="small muted" style="margin:0">Papar 200 terbaru. Guna carian untuk yang lain.</p>`:''}`
  :`<div class="empty"><b>${all.length?'Tiada padanan':'Belum ada order'}</b>${all.length?'Cuba carian lain.':'Order dari tab Order dan import SPX akan muncul di sini.'}</div>`}
  <details class="more"><summary>Tambah satu tracking secara manual (imbas barcode)</summary>${quickForm()}</details>
 </section>`}

/* quick add (scan) */
let F={phone:'',name:'',qty:1,trk:''},MSG='',SCANNING=false;
function quickForm(){return `<form id="addf" class="stack" autocomplete="off" style="margin-top:12px">
 <div class="g2"><label class="f">No telefon customer<input class="i big" id="f-phone" inputmode="tel" placeholder="012-345 6789" value="${esc(F.phone)}"></label><label class="f">Botol<input class="i big" id="f-qty" inputmode="numeric" value="${esc(F.qty)}"></label></div>
 <label class="f">Nama (pilihan)<input class="i" id="f-name" value="${esc(F.name)}"></label>
 <label class="f">No tracking SPX<div class="trkrow"><input class="i big" id="f-trk" placeholder="MY0…" value="${esc(F.trk)}" autocapitalize="characters"><label class="btn cam">${I.cam}${SCANNING?'…':'Imbas'}<input type="file" id="f-cam" accept="image/*" capture="environment"></label></div></label>
 ${MSG}<button class="btn pri wide" type="submit">Simpan tracking</button></form>`}
const usedNo=new Set();
function genNo(t){const c=cfg(),d=new Date(t||Date.now());const pre=(c.prefix||'WME').replace(/[^A-Za-z0-9]/g,'').toUpperCase()+String(d.getFullYear()).slice(2)+pad(d.getMonth()+1)+pad(d.getDate());let n=1;while(S.orders[pre+'-'+pad3(n)]||usedNo.has(pre+'-'+pad3(n)))n++;const no=pre+'-'+pad3(n);usedNo.add(no);return no}
async function saveQuick(){if(busy)return;const ph=normPhone(F.phone),t=cleanTrk(F.trk),q=Math.max(0,Math.round(N(F.qty)));
 if(ph.length<10||ph.length>11||t.length<6){MSG=`<div class="hint warn">Isi no telefon yang sah dan no tracking dahulu.</div>`;paint();return}
 if(orders().some(o=>o.tracking===t)&&!F.dupOk){F.dupOk=true;MSG=`<div class="hint warn">Tracking ini sudah ada. Tekan Simpan sekali lagi kalau memang betul.</div>`;paint();return}
 busy=true;const ts=Date.now(),no=genNo();
 try{await setDoc('orders',no,{no,ts,src:'scan',cust:{name:F.name.trim(),phone:ph},qty:q,items:[{k:'m',name:cfg().items.m.name,qty:q}],status:'shipped',courier:'SPX Express',tracking:t,shippedAt:ts,hist:[{s:'shipped',ts}],updated:ts});
  F={phone:'',name:'',qty:1,trk:''};MSG='';toast('Disimpan · '+t);paint()}catch(e){fail(e)}finally{busy=false}}
let zx=null;
function loadZX(){return zx||(zx=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/zxing.min.js';s.onload=()=>ok(window.ZXing);s.onerror=()=>{zx=null;no(new Error('lib'))};document.head.appendChild(s)}))}
async function shrink(file,max){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
const pickTrk=vals=>{const v=vals.map(cleanTrk).filter(Boolean);return v.find(x=>/^MY[A-Z0-9]{8,}$/.test(x))||v.find(x=>/\d/.test(x)&&x.length>=8&&x.length<=30)||''};
async function scan(file){SCANNING=true;paint();let got='';
 try{const cv=await shrink(file,1600);
  if('BarcodeDetector' in window){try{const r=await new BarcodeDetector().detect(cv);got=pickTrk(r.map(x=>x.rawValue))}catch(e){}}
  if(!got){const Z=await loadZX();const rd=new Z.BrowserMultiFormatReader();for(const sz of [1600,1000]){try{const c=sz===1600?cv:await shrink(file,sz);const res=await rd.decodeFromImageUrl(c.toDataURL('image/jpeg',.9));got=pickTrk([res.getText()]);if(got)break}catch(e){}}}}catch(e){console.error(e)}
 SCANNING=false;if(got){F.trk=got;MSG=`<div class="hint ok">Barcode dibaca: <span class="mono">${esc(got)}</span>. Semak dengan waybill.</div>`}else MSG=`<div class="hint warn">Barcode tak dapat dibaca. Ambil gambar lebih dekat dan terang.</div>`;paint()}

/* import SPX export */
let IMP=null,xl=null;
function loadXLSX(){return xl||(xl=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/xlsx.full.min.js';s.onload=()=>ok(window.XLSX);s.onerror=()=>{xl=null;no(new Error('lib'))};document.head.appendChild(s)}))}
const parseT=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}):(\d{2}))?/);return m?new Date(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)).getTime():0};
function spxStatus(s){s=String(s||'').toLowerCase();if(/deliver/.test(s)&&!/fail|undeliver/.test(s))return'delivered';if(/cancel/.test(s))return'cancelled';return'shipped'}
function parseItems(list,name,n){const out=[];String(list||'').split(/\n/).map(x=>x.trim()).filter(Boolean).forEach(l=>{const p=l.split(',');if(p.length>=4){const q=parseInt(p[p.length-1],10);if(q>0){const nm=p.slice(0,-3).join(',').trim();out.push({k:/habbat/i.test(nm)?'h':'m',name:nm,qty:q})}}});
 return out.length?out:[{k:'m',name:String(name||'Item').trim()||'Item',qty:Math.max(1,parseInt(n,10)||1)}]}
async function readSpx(file){IMP={busy:'Membaca fail…'};paint();
 try{const X=await loadXLSX();const wb=X.read(await file.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];
  const aoa=X.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});
  const hi=aoa.findIndex((r,i)=>i<10&&r.some(c=>String(c).trim()==='Tracking No.'));if(hi<0)throw new Error('nohead');
  const H=aoa[hi].map(c=>String(c).trim()),col=n=>H.indexOf(n);
  const c={t:col('Tracking No.'),st:col('Tracking Status'),ct:col('Create Time'),dt:col('Delivered Time'),nm:col('Recipient Name'),ph:col('Recipient Phone Number'),it:col('Item List'),ip:col('Item in Parcel'),n:col('No. of item in Parcel')};
  if(c.t<0||c.ph<0)throw new Error('nohead');
  const all=orders(),byTrk={};all.forEach(o=>{if(o.tracking)byTrk[o.tracking]=o});
  const waiting=all.filter(o=>!o.tracking&&o.status!=='cancelled'),claimed=new Set();
  const rows=[],seen=new Set();let bad=0;
  for(const r of aoa.slice(hi+1)){const t=cleanTrk(r[c.t]);if(!t)continue;const ph=normPhone(r[c.ph]);
   if(ph.length<9||ph.length>11||seen.has(t)){bad++;continue}seen.add(t);
   const items=parseItems(r[c.it],r[c.ip],r[c.n]),st=spxStatus(r[c.st]),ts=parseT(r[c.ct])||Date.now(),ex=byTrk[t];
   let kind,id=ex&&ex.id;
   if(ex)kind=(st!=='shipped'&&ex.status!==st)?'upd':'same';
   else{const w=waiting.filter(o=>!claimed.has(o.id)&&normPhone(o.cust&&o.cust.phone)===ph&&Math.abs(ts-o.ts)<10*864e5).sort((a,b)=>Math.abs(ts-a.ts)-Math.abs(ts-b.ts))[0];
    if(w){kind='link';id=w.id;claimed.add(w.id)}else kind='new'}
   rows.push({t,ph,name:String(r[c.nm]||'').trim(),items,qty:items.reduce((a,i)=>a+i.qty,0),st,ts,dts:parseT(r[c.dt]),kind,id})}
  IMP={rows,bad,file:file.name}}
 catch(e){console.error(e);IMP={err:e&&e.message==='nohead'?'Fail ini bukan export order SPX. Kolum "Tracking No." tak dijumpai.':'Fail tak dapat dibaca. Export semula dari web SPX dan cuba lagi.'}}
 paint()}
function impCard(){
 if(!IMP)return `<section class="card band"><div class="ch"><h2>Import tracking dari SPX</h2></div>
  <ol class="how"><li>Web SPX: senarai order, tekan <b>Export</b>.</li><li>Pilih fail .xlsx tu di sini.</li><li>Semak, tekan <b>Simpan</b>.</li></ol>
  <div class="row"><label class="btn pri cam">Pilih fail export SPX<input type="file" id="spxFile" accept=".xlsx,.xls"></label></div></section>`;
 if(IMP.busy)return `<section class="card"><div class="hint">${esc(IMP.busy)}</div></section>`;
 if(IMP.err)return `<section class="card"><div class="hint warn">${esc(IMP.err)}</div><div class="row"><button class="btn" data-act="impcancel">Tutup</button></div></section>`;
 const R=IMP.rows,n=k=>R.filter(r=>r.kind===k).length,todo=R.length-n('same');
 const lab={new:['Baru',''],link:['Tracking dipadankan','info'],upd:['Status dikemas kini','ok']};
 const show=R.filter(r=>r.kind!=='same').slice(0,8);
 return `<section class="card band"><div class="ch"><h2>Import dari SPX</h2><span class="small muted">${esc(IMP.file)}</span></div>
  <div class="row"><span class="chip info">${n('link')} dipadankan dengan order</span><span class="chip">${n('new')} baru</span><span class="chip ok">${n('upd')} status dikemas kini</span><span class="chip">${n('same')} dah ada</span>${IMP.bad?`<span class="chip warn">${IMP.bad} dilangkau</span>`:''}</div>
  ${show.length?`<div class="list">${show.map(r=>`<div class="it"><b>${esc(r.name||fPhone(r.ph))}</b><span class="chip ${lab[r.kind][1]}">${r.kind==='upd'?SL[r.st]:lab[r.kind][0]}</span><span class="t"><span class="mono">${esc(fPhone(r.ph))}</span><span class="mono">${esc(r.t)}</span><span>${esc(itemsTxt(r))}</span></span></div>`).join('')}</div>${todo>show.length?`<p class="small muted" style="margin:0">+ ${todo-show.length} lagi</p>`:''}`:`<div class="hint ok">Semua tracking dalam fail ni dah ada dan terkini.</div>`}
  <div class="row">${todo?`<button class="btn pri" data-act="impsave">Simpan ${todo} rekod</button>`:''}<button class="btn" data-act="impcancel">${todo?'Batal':'Tutup'}</button></div></section>`}
async function impSave(){if(!IMP||!IMP.rows)return;const list=IMP.rows.filter(r=>r.kind!=='same');IMP={busy:`Menyimpan 0/${list.length}…`};paint();
 const bad=await pool(list,async r=>{const now=Date.now(),o=r.id?S.orders[r.id]||{}:{};
  if(r.kind==='new'){const no=genNo();const hist=[{s:'shipped',ts:r.ts}];if(r.st!=='shipped')hist.push({s:r.st,ts:r.dts||now});
   await setDoc('orders',no,{no,ts:r.ts,src:'spx',cust:{name:r.name,phone:r.ph},qty:r.qty,items:r.items,status:r.st,courier:'SPX Express',tracking:r.t,shippedAt:r.ts,hist,updated:now})}
  else if(r.kind==='link'){const hist=[...(o.hist||[]),{s:'shipped',ts:r.ts}];if(r.st!=='shipped')hist.push({s:r.st,ts:r.dts||now});
   await upd('orders',r.id,{tracking:r.t,status:r.st,courier:'SPX Express',shippedAt:r.ts,hist:hist.slice(-30),updated:now});if(r.st==='cancelled')await returnStock(o)}
  else{await upd('orders',r.id,{status:r.st,updated:now,hist:[...(o.hist||[]),{s:r.st,ts:r.dts||now}].slice(-30)});if(r.st==='cancelled'&&o.src==='wa')await returnStock(o)}
 },8,d=>{if(d%10===0){IMP.busy=`Menyimpan ${d}/${list.length}…`;paint()}});
 IMP=null;toast(bad?`${list.length-bad} disimpan, ${bad} gagal. Import fail sama sekali lagi.`:`${list.length} rekod dari SPX disimpan`);paint()}
/* stock is counted by staff in the Stok screen, so cancelling an order no longer touches stock */
async function returnStock(){}

/* order edit sheet */
function orderSheet(){const o=S.orders[M.id];if(!o){M=null;return''}
 const E=M.e||(M.e={phone:(o.cust&&o.cust.phone)||'',name:(o.cust&&o.cust.name)||'',trk:o.tracking||''});
 return `<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true" aria-label="Order"><div class="ch"><div><h2>${esc(o.cust&&o.cust.name||'Order')}</h2><span class="small muted mono">${esc(o.no||M.id)} · ${fDate(o.ts)}</span></div><button class="btn sm" data-act="close">Tutup</button></div>
 <div class="row"><span class="chip ${stTone(o.status)}">${SL[o.status]||o.status}</span><span class="chip">${esc(itemsTxt(o))}</span>${o.src?`<span class="chip">${o.borang?'📝 Dari borang':{wa:'Dari WhatsApp',spx:'Dari import SPX',scan:'Imbas manual',lama:'Data lama'}[o.src]||o.src}</span>`:''}${o.borang&&o.by?`<span class="chip info">${o.via==='agent'?'Agent':'Leader'}: ${esc(o.by)}</span>`:''}</div>
 <div class="g2"><label class="f">No telefon<input class="i big" data-e="phone" inputmode="tel" value="${esc(E.phone)}"></label><label class="f">Nama<input class="i" data-e="name" value="${esc(E.name)}"></label></div>
 <label class="f">No tracking SPX<input class="i big" data-e="trk" value="${esc(E.trk)}"></label>
 ${o.cust&&o.cust.addr?`<p class="small muted" style="margin:0">Alamat: ${esc(o.cust.addr)}</p>`:''}
 <button class="btn pri wide" data-act="saveedit">Simpan</button>
 <div class="row">${o.status==='shipped'?`<button class="btn sm" data-act="delivered">Tanda diterima</button>`:''}${o.status!=='cancelled'?(M.cx?`<span class="small">Batalkan order? Stok dikembalikan.</span><button class="btn sm danger" data-act="cancel">Ya, batal</button><button class="btn sm" data-act="nocx">Tidak</button>`:`<button class="btn sm" data-act="askcx">Batal order</button>`):''}
 <span style="flex:1"></span>${M.del?`<span class="small">Padam rekod?</span><button class="btn sm danger" data-act="delorder">Ya, padam</button><button class="btn sm" data-act="nodelo">Tidak</button>`:isOwnerView()?`<button class="btn sm danger" data-act="askdelo">Padam</button>`:''}</div></div></div>`}
async function saveEdit(){const o=S.orders[M.id],E=M.e,ph=normPhone(E.phone),t=cleanTrk(E.trk),ts=Date.now();if(ph.length<10)return toast('No telefon tak sah');
 const d={cust:{...(o.cust||{}),phone:ph,name:E.name.trim()},tracking:t,updated:ts};
 if(t&&!o.tracking){d.status='shipped';d.shippedAt=ts;d.hist=[...(o.hist||[]),{s:'shipped',ts}].slice(-30)}
 try{await upd('orders',M.id,d);M=null;toast('Disimpan');paint()}catch(e){fail(e)}}
async function setStatus(s){const o=S.orders[M.id],ts=Date.now();try{await upd('orders',M.id,{status:s,updated:ts,hist:[...(o.hist||[]),{s,ts}].slice(-30)});if(s==='cancelled')await returnStock({...o,id:M.id});M=null;toast(s==='delivered'?'Ditanda diterima':'Order dibatalkan');paint()}catch(e){fail(e)}}

/* customer portal code (same format the existing Semak Tracking portal reads) */
let PCODE='',PN=0,codeT=0,LOGO='';
const last9=p=>normPhone(p).slice(-9);
async function sha16(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16)}
function mask(n){return String(n||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map((w,i)=>i===0?w.slice(0,Math.min(3,w.length))+'*'.repeat(Math.max(2,w.length-3)):w[0]+'.').join(' ')}
async function logoData(){const id=cfg().logoData;if(!id)return'';try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=id});const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,96,96);const s=Math.min(im.naturalWidth,im.naturalHeight);x.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,96,96);return c.toDataURL('image/jpeg',.88)}catch(e){return''}}
async function buildCode(){const c=cfg();if(!LOGO)LOGO=await logoData();const salt=Math.random().toString(36).slice(2,10);const rows={};let n=0;const cut=Date.now()-180*864e5;
 for(const o of orders()){if(o.status==='cancelled'||o.ts<cut||!o.cust)continue;const k=await sha16(salt+last9(o.cust.phone));(rows[k]||(rows[k]=[])).push({o:o.no,n:mask(o.cust.name),d:o.ts,s:o.status==='pending'||o.status==='paid'?'packing':o.status,c:o.courier||'',t:cleanTrk(o.tracking),i:qtyOf(o),h:(o.hist||[]).map(h=>[h.s,h.ts])});n++}
 PCODE='WMETRK1:'+btoa(unescape(encodeURIComponent(JSON.stringify({v:1,biz:{name:c.bizName,wa:c.bizPhone?waNum(c.bizPhone):'',logo:LOGO},upd:Date.now(),salt,rows}))));PN=n}
function refreshCode(){clearTimeout(codeT);codeT=setTimeout(()=>buildCode().catch(console.error),400)}
function pendingSync(){const g=N(cfg().portalAt);return orders().filter(o=>N(o.updated||o.ts)>g).length}
function syncCard(){const u=PORTAL;
 return `<section class="card"><div class="ch"><h2>Portal customer</h2><span class="chip ok">Auto</span></div><p class="small muted" style="margin:0">Customer semak status dan tracking sendiri guna no telefon. Portal ini terus guna data terkini, tak perlu salin kod lagi.</p>
 <div class="row"><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Buka portal</a><button class="btn" data-act="copyportal">${I.copy}Salin link portal</button></div></section>`}
async function copyCode(){if(!PCODE)await buildCode();const ok=await copy(PCODE,'Kod disalin ('+PN+' order). Tampal di portal.');if(!ok)return;try{await setCfg({portalAt:Date.now()})}catch(e){fail(e)}}

/* ================= TETAPAN (owner) ================= */
let CF=null,LOGO_UP=false,RST=null;
/* ---------- Customer ulangan: who hasn't ordered in a while ---------- */
let CU={d:30,only:false,q:'',nd:90,dq:'',df:'all',dm:30};
/* state from a Malaysian postcode (first two digits), else from the address text */
const NEG=[['Perlis',[1,2]],['Kedah',[5,9]],['Pulau Pinang',[10,14]],['Kelantan',[15,18]],['Terengganu',[20,24]],['Pahang',[25,28],[39,39],[49,49]],['Perak',[30,36]],['Selangor',[40,48],[63,64],[68,68]],['Kuala Lumpur',[50,60]],['Putrajaya',[62,62]],['Negeri Sembilan',[70,73]],['Melaka',[75,78]],['Johor',[79,86]],['Labuan',[87,87]],['Sabah',[88,91]],['Sarawak',[93,98]]];
const NEGW=[['Pulau Pinang',/pulau pinang|penang|p\.? ?pinang/],['Negeri Sembilan',/negeri sembilan|n\.? ?sembilan/],['Kuala Lumpur',/kuala lumpur|\bkl\b|w\.?p\.? ?kuala/],['Putrajaya',/putrajaya/],['Labuan',/labuan/],['Perlis',/perlis/],['Kedah',/kedah/],['Kelantan',/kelantan/],['Terengganu',/terengganu/],['Pahang',/pahang/],['Perak',/perak/],['Selangor',/selangor/],['Melaka',/melaka|malacca/],['Johor',/johor/],['Sabah',/sabah/],['Sarawak',/sarawak/]];
function negeriOf(c){const a=String(c.addr||'');let pc=String(c.pc||'').replace(/\D/g,'');if(pc.length!==5){const m=a.match(/\b(\d{5})\b(?!.*\b\d{5}\b)/);pc=m?m[1]:''}
 if(pc.length===5){const k=+pc.slice(0,2);for(const[n,...r]of NEG)if(r.some(([x,y])=>k>=x&&k<=y))return n}
 const l=a.toLowerCase();for(const[n,re]of NEGW)if(re.test(l))return n;return''}
function negeriStats(days){const from=days?Date.now()-days*864e5:0,m={};let tot=0,unk=0;
 for(const o of orders()){if(o.status==='cancelled'||!o.cust||o.ts<from)continue;const n=negeriOf(o.cust),q=qtyOf(o);tot+=q;if(!n){unk+=q;continue}
  const r=m[n]||(m[n]={n,o:0,q:0,c:new Set()});r.o++;r.q+=q;r.c.add(normPhone(o.cust.phone))}
 return{rows:Object.values(m).sort((a,b)=>b.q-a.q),tot,unk}}
function negeriCard(){const S=negeriStats(CU.nd),R=S.rows,known=S.tot-S.unk,mx=Math.max(1,...R.map(r=>r.q));
 const pc=v=>known?Math.round(v/known*100):0,top=R.slice(0,3).map(r=>r.n);
 return `<section class="card neg"><div class="ch"><h2>Customer ikut negeri 📍</h2><span class="chip">${known} botol</span></div>
  <div class="row" style="flex-wrap:wrap;gap:6px">${[[30,'30 hari'],[90,'90 hari'],[0,'Semua']].map(([d,l])=>`<button class="btn sm ${CU.nd===d?'pri':''}" data-act="cund" data-v="${d}">${l}</button>`).join('')}</div>
  ${R.length?`<div class="ngi">💡 <span>Paling ramai beli di <b>${esc(top[0])}</b> (${pc(R[0].q)}%)${top.length>1?`. Untuk iklan TikTok atau Facebook, fokus lokasi <b>${top.map(esc).join(', ')}</b>, yang sumbang ${pc(R.slice(0,3).reduce((a,r)=>a+r.q,0))}% jualan.`:'.'}</span></div>
  <ol class="ngl">${R.map((r,i)=>`<li><span class="ngr">${i+1}</span><div class="ngm"><div class="ngt"><b>${esc(r.n)}</b><span>${pc(r.q)}%</span></div>
   <div class="ngb"><i style="width:${Math.max(3,Math.round(r.q/mx*100))}%"></i></div>
   <span class="small muted">${r.q} botol · ${r.o} order · ${r.c.size} customer</span></div></li>`).join('')}</ol>
  ${S.unk?`<p class="small muted" style="margin:0">${S.unk} botol tak dapat dikenal pasti negerinya (alamat tiada poskod).</p>`:''}`
  :`<p class="small muted" style="margin:0">Belum ada order WhatsApp dalam tempoh ni.</p>`}
 </section>`}
const FU_DEF='Salam {nama} 😊 Terima kasih pernah order dengan {kedai}. Stok minyak dah cukup lagi? Kalau nak tambah, boleh terus reply mesej ni ya.';
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function custList(){const m={};
 for(const o of orders()){if(o.status==='cancelled'||!o.cust)continue;const ph=normPhone(o.cust.phone);if(ph.length<9)continue;
  const c=m[ph]||(m[ph]={ph,name:'',n:0,q:0,last:0,first:Infinity});c.n++;c.q+=qtyOf(o);if(o.ts>c.last){c.last=o.ts;c.name=(o.cust.name||'').trim()||c.name}c.first=Math.min(c.first,o.ts)}
 return Object.values(m)}
/* customer database: every customer with full details (name, phone, address), from all saved orders */
const CDF=[['all','Semua'],['hq','Link HQ'],['leader','Leader'],['agent','Agent'],['wa','WhatsApp']];
const srcOf=o=>o.borang?(o.via==='leader'?'leader':o.via==='agent'?'agent':'hq'):'wa';
function dbList(){const m={};
 for(const o of orders()){if(o.status==='cancelled'||!o.cust)continue;const ph=normPhone(o.cust.phone);if(ph.length<9)continue;
  const c=m[ph]||(m[ph]={ph,name:'',addr:'',n:0,q:0,last:0,src:new Set(),by:new Set()});
  c.n++;c.q+=qtyOf(o);c.src.add(srcOf(o));if(o.borang&&o.by)c.by.add(o.by);
  if(o.ts>=c.last){c.last=o.ts;c.name=(o.cust.name||'').trim()||c.name;c.addr=String(o.cust.addr||'').trim()||c.addr}}
 return Object.values(m).sort((a,b)=>b.last-a.last)}
function dbCard(){const all=dbList(),q=CU.dq.trim().toLowerCase(),qd=q.replace(/\D/g,'');
 const cnt=k=>k==='all'?all.length:all.filter(c=>c.src.has(k)).length;
 const L=all.filter(c=>(CU.df==='all'||c.src.has(CU.df))&&(!q||c.name.toLowerCase().includes(q)||c.addr.toLowerCase().includes(q)||(qd&&c.ph.includes(qd))));
 const tag={hq:'Link HQ',leader:'Leader',agent:'Agent',wa:'WhatsApp'},show=L.slice(0,CU.dm);
 return `<section class="card"><div class="ch"><h2>Database customer 📇</h2><span class="chip">${L.length} orang</span></div>
  <p class="small muted" style="margin:0">Nama, no telefon dan alamat penuh semua customer, dari order yang dah masuk jadual.</p>
  <div class="row" style="flex-wrap:wrap;gap:6px">${CDF.map(([k,l])=>`<button class="btn sm ${CU.df===k?'pri':''}" data-act="cdf" data-v="${k}">${l} ${cnt(k)}</button>`).join('')}</div>
  <input id="cdq" class="in" type="search" placeholder="Cari nama, no telefon atau alamat" value="${esc(CU.dq)}" autocomplete="off">
  ${show.length?`<div class="cul">${show.map(c=>`<div class="cu"><div class="cui"><b>${esc(c.name||c.ph)}</b>
    <span class="small">📞 ${esc(c.ph)}</span>
    <span class="small">📍 ${esc(c.addr||'Tiada alamat')}</span>
    <span class="small muted">${c.n} order · ${c.q} botol · terakhir ${fDate(c.last)}</span>
    <span class="row" style="flex-wrap:wrap;gap:4px">${[...c.src].map(s=>`<span class="chip ${s==='hq'?'ok':'info'}">${tag[s]}</span>`).join('')}${[...c.by].map(b=>`<span class="chip">${esc(b)}</span>`).join('')}</span></div>
   <div class="row" style="flex-direction:column;gap:6px"><a class="btn sm wa" href="https://wa.me/${waNum(c.ph)}" target="_blank" rel="noopener">${I.wa}WhatsApp</a><button class="btn sm" type="button" data-act="cdcopy" data-ph="${c.ph}">${I.copy}Salin</button></div></div>`).join('')}</div>
   ${L.length>show.length?`<div class="row"><button class="btn sm" data-act="cdmore">Tunjuk lagi (${L.length-show.length})</button></div>`:''}`
  :`<p class="small muted" style="margin:0">${all.length?'Tiada customer sepadan.':'Belum ada customer dalam sistem.'}</p>`}
 </section>`}
function vCustomer(){const all=custList(),now=Date.now(),D=864e5,fu=JSON.parse(lsGet('wme-fu','{}')||'{}');
 const rep=all.filter(c=>c.n>=2).length,idle=all.filter(c=>now-c.last>=CU.d*D);
 const q=CU.q.trim().toLowerCase();
 const L=idle.filter(c=>(!CU.only||c.n>=2)&&(!q||c.name.toLowerCase().includes(q)||c.ph.includes(q.replace(/\D/g,'')||'#')))
  .sort((a,b)=>b.n-a.n||b.q-a.q||a.last-b.last);
 const msg=lsGet('wme-fu-msg',FU_DEF),biz=cfg().bizName;
 const first=n=>{const w=(n||'').replace(/\b(binti|bin|bt|b\.)\b.*$/i,'').trim().split(/\s+/)[0]||'';return w?w[0].toUpperCase()+w.slice(1).toLowerCase():''};
 const link=c=>'https://wa.me/'+waNum(c.ph)+'?text='+encodeURIComponent(msg.replace(/\{nama\}/g,first(c.name)||'').replace(/\{kedai\}/g,biz).replace(/\s+,/g,',').replace(/Salam\s+😊/,'Salam 😊'));
 const ago=t=>{const d=Math.floor((now-t)/D);return d<1?'hari ni':d+' hari lalu'};
 return `<header class="head"><div><h1>Customer</h1><p>Lokasi customer dan follow up order</p></div></header>
 <div class="dtiles">
  <div class="dt t1"><span class="dl">Semua customer</span><b>${all.length}</b><span class="ds">dari order WhatsApp</span></div>
  <div class="dt t2"><span class="dl">Customer ulangan</span><b>${rep}</b><span class="ds">order 2 kali atau lebih</span></div>
  <div class="dt t3"><span class="dl">Lama tak order</span><b>${idle.length}</b><span class="ds">lebih ${CU.d} hari</span></div>
  <div class="dt t4"><span class="dl">Dah WhatsApp</span><b>${idle.filter(c=>fu[c.ph]&&fu[c.ph]>c.last).length}</b><span class="ds">dari senarai ni</span></div>
 </div>
 ${dbCard()}
 ${negeriCard()}
 <section class="card"><div class="ch"><h2>Senarai follow up</h2><span class="chip">${L.length} orang</span></div>
  <div class="row" style="flex-wrap:wrap;gap:6px">${[30,60,90].map(d=>`<button class="btn sm ${CU.d===d?'pri':''}" data-act="cud" data-v="${d}">Lebih ${d} hari</button>`).join('')}
   <button class="btn sm ${CU.only?'pri':''}" data-act="cuonly">Ulangan sahaja</button></div>
  <input id="cuq" class="in" type="search" placeholder="Cari nama atau no telefon" value="${esc(CU.q)}" autocomplete="off">
  ${L.length?`<div class="cul">${L.map(c=>{const done=fu[c.ph]&&fu[c.ph]>c.last;return `<div class="cu">
   <div class="cui"><b>${esc(c.name||c.ph)}</b>${c.n>=2?`<span class="chip cuch">${c.n}x order</span>`:''}
    <span class="small muted">${c.q} botol · terakhir ${fDate(c.last)} (${ago(c.last)})</span>
    ${done?`<span class="small cudone">✓ Dah WhatsApp ${fDate(fu[c.ph])}</span>`:''}</div>
   <a class="btn sm wa ${done?'':'pri'}" href="${esc(link(c))}" target="_blank" rel="noopener" data-act="fu" data-ph="${c.ph}">${I.wa}WhatsApp</a></div>`}).join('')}</div>`
  :`<p class="small muted" style="margin:0">${all.length?'Tiada customer dalam senarai ni. Semua customer order dalam '+CU.d+' hari terakhir 👍':'Belum ada order WhatsApp dalam sistem.'}</p>`}
 </section>
 <section class="card"><h2>Mesej follow up</h2>
  <p class="small muted" style="margin:0">Mesej ni siap ditaip bila tekan WhatsApp. <b>{nama}</b> jadi nama customer, <b>{kedai}</b> jadi nama kedai.</p>
  <textarea id="cumsg" class="in" rows="4">${esc(msg)}</textarea>
  <div class="row"><button class="btn sm" data-act="cureset">Guna mesej asal</button></div>
 </section>`}
/* phone notification for new borang orders (Web Push). The sender is the push-borang Edge Function; the public key below is meant to be public */
const VAPID='BIZxnJTOv1kn7jOigKPiQfEZ6A9OZ92TeXL0EXjmDlMUQuAmliAaBGmspcNk7JLJ4BsQLLVzmEUFD4nvdJbFQxY';
const pushOK=()=>!!(SB&&role==='owner'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window);
let PUSH={sub:null,busy:false,msg:''};
async function pushCheck(){if(!pushOK())return;try{const r=await navigator.serviceWorker.ready,x=await r.pushManager.getSubscription(),v=!!x&&Notification.permission==='granted';if(PUSH.sub!==v){PUSH.sub=v;draw()}}catch(e){PUSH.sub=false}}
const b64u=t=>{const r=atob((t+'='.repeat((4-t.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function pushOn(){if(PUSH.busy)return;PUSH.busy=true;PUSH.msg='';
 try{const perm=await Notification.requestPermission();if(perm!=='granted'){PUSH.msg='Notis tak dibenarkan. Buka Tetapan telefon > Notifikasi > WME Ops, hidupkan, kemudian cuba lagi.';return}
  const reg=await navigator.serviceWorker.ready;let x=await reg.pushManager.getSubscription();if(!x)x=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
  const j=x.toJSON(),{error}=await SB.from('push_subs').upsert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,ua:navigator.userAgent.slice(0,120)});
  if(error)throw error;PUSH.sub=true;toast('Notis dihidupkan 🔔')}
 catch(e){console.error(e);PUSH.msg='Tak berjaya hidupkan notis. Cuba lagi.'}
 finally{PUSH.busy=false;draw()}}
async function pushOff(){try{const reg=await navigator.serviceWorker.ready,x=await reg.pushManager.getSubscription();if(x){await SB.from('push_subs').delete().eq('endpoint',x.endpoint);await x.unsubscribe()}PUSH.sub=false;PUSH.msg='';toast('Notis dimatikan')}catch(e){PUSH.msg='Tak berjaya matikan notis.'}draw()}
async function pushTest(){try{const reg=await navigator.serviceWorker.ready;await reg.showNotification('🔔 Notis cubaan',{body:'Kalau tuan nampak ni, notis dah jalan di telefon ni.',icon:'icons/icon-192.png',tag:'cuba'})}catch(e){toast('Notis cubaan tak dapat dipaparkan.')}}
function pushCard(){if(!SB||role!=='owner')return'';
 if(!pushOK())return `<section class="card"><h2>🔔 Notis telefon</h2><p class="small muted" style="margin:0">Notis order borang baru hanya boleh keluar bila app dipasang di <b>Home Screen</b> (iPhone: butang Kongsi → Add to Home Screen, iOS 16.4 ke atas). Buka app dari ikon Home Screen, kemudian datang ke sini semula.</p></section>`;
 if(PUSH.sub===null)pushCheck();
 return `<section class="card"><h2>🔔 Notis telefon</h2><p class="small muted" style="margin:0">Telefon berbunyi bila ada order baru dari borang (link customer atau link leader/agent). Bunyi ikut tetapan notifikasi telefon.</p>
  ${PUSH.msg?`<div class="hint warn">${esc(PUSH.msg)}</div>`:''}
  ${PUSH.sub?`<div class="hint ok">✅ Notis dah hidup di telefon ni.</div><div class="row"><button class="btn" data-act="pushtest">Cuba notis</button><button class="btn ghost" data-act="pushoff">Matikan</button></div>`:`<button class="btn pri wide" data-act="pushon" ${PUSH.busy?'disabled':''}>${PUSH.busy?'Sebentar…':'Hidupkan notis di telefon ni'}</button>`}</section>`}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const g=e.data&&e.data.go;if(typeof g==='string'&&/^[a-z]+$/.test(g))location.hash=g});
function vTetapan(){if(!CF){const c=cfg();CF={bizName:c.bizName,bizPhone:c.bizPhone,portalUrl:c.portalUrl,prefix:c.prefix,low:c.low,target:c.target||'',phoneFmt:c.phoneFmt,mN:c.items.m.name,mP:c.items.m.price,mW:c.items.m.weight,hN:c.items.h.name,hP:c.items.h.price,hW:c.items.h.weight,tk:leaderNames().join('\n')}}
 const f=(k,l,a='')=>`<label class="f">${l}<input class="i" data-c="${k}" value="${esc(CF[k])}" ${a}></label>`,c=cfg(),old=oldInfo();
 return `${localHint()}<div class="head"><div><h1>Tetapan</h1><p>Hanya owner nampak menu ini.</p></div></div>
 <section class="card band"><h2>Perniagaan</h2>${f('bizName','Nama perniagaan')}<div class="g2">${f('bizPhone','No WhatsApp kedai','inputmode="tel"')}${f('prefix','Awalan no order','maxlength="5"')}</div>${f('portalUrl','Link portal Semak Tracking','placeholder="https://claude.ai/artifact/…"')}
  <div class="row"><span style="width:56px;height:56px;border-radius:12px;overflow:hidden;background:var(--surface-2);display:grid;place-items:center">${c.logoData?`<img src="${esc(c.logoData)}" alt="Logo" style="width:100%;height:100%;object-fit:cover">`:'<span class="small muted">Logo</span>'}</span>${assets?`<label class="btn sm cam">${LOGO_UP?'Memuat naik…':c.logoData?'Tukar logo':'Muat naik logo'}<input type="file" id="logoFile" accept="image/*"></label>`:''}<span class="small muted" style="flex:1 1 160px">Logo dipapar di portal customer.</span></div></section>
 <section class="card"><h2>Produk (ikut Item List SPX)</h2>
  <div class="g3">${f('mN','Produk 1')}${f('mP','Harga (RM)','inputmode="decimal"')}${f('mW','Berat (kg)','inputmode="decimal"')}</div>
  <div class="g3">${f('hN','Produk 2')}${f('hP','Harga (RM)','inputmode="decimal"')}${f('hW','Berat (kg)','inputmode="decimal"')}</div>
  <label class="f">Nama leader TikTok (satu nama satu baris)<textarea class="i" data-c="tk" rows="7">${esc(CF.tk)}</textarea></label>
  <p class="small muted" style="margin:0">Nama ini muncul dalam borang Jualan TikTok untuk Aimy.</p>
  <div class="g2"><label class="f">Format telefon dalam Excel SPX<select class="i" data-c="phoneFmt">${[['bare','123456789 (berjaya di SPX)'],['0','0123456789'],['60','60123456789']].map(([v,l])=>`<option value="${v}" ${CF.phoneFmt===v?'selected':''}>${l}</option>`).join('')}</select></label>${f('low','Amaran stok rendah (botol)','inputmode="numeric"')}${f('target','Sasaran jualan sebulan (botol)','inputmode="numeric" placeholder="cth: 2000"')}</div>
  <button class="btn pri wide" data-act="savecfg">Simpan tetapan</button></section>
 ${pushCard()}
 <section class="card"><h2>Team</h2><ol class="how"><li>Setiap staf ada login sendiri (email + password). Akaun baru dibuat oleh owner dalam Supabase: Authentication → Users, kemudian diberi role <b>staff</b>.</li><li>Untuk tutup akses staf yang berhenti, padam akaun dia dalam Supabase.</li><li>Aimy cuma nampak skrin Stok. Data customer, order dan tetapan dikunci untuk owner.</li></ol>
  <div class="row"><button class="btn" data-act="staff">Lihat skrin Aimy</button><button class="btn ghost" data-act="logout">Log keluar</button></div></section>
 <section class="card"><h2>Backup & pindah data</h2>
  <p class="small muted" style="margin:0">Simpan backup sekurang-kurangnya seminggu sekali, dan cuba pulihkan sekali-sekala untuk pastikan backup tu boleh digunakan.</p>
  <div class="row"><button class="btn" data-act="backup">Muat turun backup (.json)</button><label class="btn cam">Pulihkan / import fail .json<input type="file" id="rstFile" accept=".json,application/json"></label></div>
  ${RST?rstCard():''}
  ${old?oldCard(old,c):''}</section>`}
async function saveCfg(){const c=CF,n=v=>N(v);try{await setCfg({bizName:c.bizName.trim()||DEF.bizName,bizPhone:c.bizPhone.trim(),portalUrl:c.portalUrl.trim(),prefix:(c.prefix||'WME').replace(/[^A-Za-z0-9]/g,'').toUpperCase()||'WME',low:Math.max(0,Math.round(n(c.low))),target:Math.max(0,Math.round(n(c.target))),phoneFmt:c.phoneFmt,
  items:{m:{name:c.mN.trim()||DEF.items.m.name,price:n(c.mP),weight:n(c.mW)||DEF.items.m.weight},h:{name:c.hN.trim()||DEF.items.h.name,price:n(c.hP),weight:n(c.hW)||DEF.items.h.weight}}});
  const names=[...new Set(String(c.tk||'').split('\n').map(x=>x.trim()).filter(Boolean))];if(names.join('|')!==leaderNames().join('|'))await setDoc('stok','cfg-leaders',{t:'cfg',names:names.length?names:DEF_LEADERS,ts:Date.now()});CF=null;LOGO='';toast('Tetapan disimpan');paint()}catch(e){fail(e)}}

/* backup / restore / Tracking Hub import */
async function getDl(){return{save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}}
async function saveFile(filename,data,okMsg){const d=await getDl();if(!d){toast('Muat turun tak tersedia di sini.');return false}
 try{await d.save({filename,data});toast(okMsg);return true}catch(e){toast(e&&e.code==='declined'?'Muat turun dibatalkan.':e&&e.code==='rate_limited'?'Tunggu sekejap, kemudian cuba lagi.':'Tak dapat simpan fail.');return false}}
const stamp=()=>{const d=new Date();return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'_'+pad(d.getHours())+pad(d.getMinutes())};
async function backup(){const data=JSON.stringify({v:1,app:'wme-operasi',at:Date.now(),orders:S.orders,stok:S.stok,masuk:S.masuk,config:S.config.main||{}});await saveFile(`wme-operasi-backup_${stamp()}.json`,new Blob([data]),'Backup disimpan')}
async function readRestore(file){try{const j=JSON.parse(await file.text());const o=j.orders&&typeof j.orders==='object'?j.orders:{},s=j.stok&&typeof j.stok==='object'?j.stok:{};
  const mz=j.masuk&&typeof j.masuk==='object'?j.masuk:{};
  const nO=Object.keys(o).filter(k=>!S.orders[k]).length,nS=Object.keys(s).filter(k=>!S.stok[k]).length+Object.keys(mz).filter(k=>!S.masuk[k]).length;
  RST={j,file:file.name,from:j.app||'?',nO,nS,tO:Object.keys(o).length,tS:Object.keys(s).length+Object.keys(mz).length}}catch(e){RST={err:'Fail ini bukan backup yang sah.'}}paint()}
function rstCard(){if(RST.busy)return `<div class="hint">${esc(RST.busy)}</div>`;if(RST.err)return `<div class="hint warn">${esc(RST.err)} <button class="btn sm" data-act="rstcancel">Tutup</button></div>`;
 return `<div class="hint ${RST.nO+RST.nS?'':'ok'}">${esc(RST.file)} (${RST.from==='tracking-hub'?'Tracking Hub':RST.from==='wme-operasi'?'backup WME Operasi':'fail lain'}): ${RST.tO} order, ${RST.tS} rekod stok. <b>${RST.nO} order dan ${RST.nS} rekod stok belum ada</b> dan akan ditambah. Rekod sedia ada tak diubah.</div>
 <div class="row">${RST.nO+RST.nS?`<button class="btn pri" data-act="rstgo">Tambah ${RST.nO+RST.nS} rekod</button>`:''}<button class="btn" data-act="rstcancel">${RST.nO+RST.nS?'Batal':'Tutup'}</button></div>`}
async function doRestore(){const j=RST.j,o=j.orders||{},s=j.stok||{};const jobs=[...Object.keys(o).filter(k=>!S.orders[k]).map(k=>['orders',k,o[k]]),...Object.keys(s).filter(k=>!S.stok[k]).map(k=>['stok',k,s[k]]),...Object.keys(j.masuk||{}).filter(k=>!S.masuk[k]).map(k=>['masuk',k,j.masuk[k]])];
 RST={busy:`Menambah 0/${jobs.length}…`};paint();
 const bad=await pool(jobs,([col,k,d])=>setDoc(col,k,d),8,n=>{if(n%20===0){RST.busy=`Menambah ${n}/${jobs.length}…`;paint()}});
 if(j.app==='wme-operasi'&&j.config&&!S.config.main){const c={...j.config};delete c.logo;try{await setCfg(c)}catch(e){}}
 if(j.app==='tracking-hub'&&j.config){const c=j.config,cur=cfg(),p={};if(!cur.portalUrl&&c.portalUrl)p.portalUrl=c.portalUrl;if(!cur.bizPhone&&c.bizPhone)p.bizPhone=c.bizPhone;if(Object.keys(p).length)try{await setCfg(p)}catch(e){}}
 RST=null;toast(bad?`${jobs.length-bad} ditambah, ${bad} gagal. Cuba sekali lagi.`:`${jobs.length} rekod ditambah`);paint()}

/* old Order Hub data in this browser (same page address, so same storage) */
const OLDKEY='wme-order-hub-proto-v6';
let OLD;
function oldInfo(){if(OLD!==undefined)return OLD;OLD=null;try{const s=JSON.parse(localStorage.getItem(OLDKEY)||'null');if(s&&Array.isArray(s.orders)){const demo=o=>/^60100000[12]\d\d$/.test(String(o.phone||''))||o.tour==='TOUR-0001'||o.buyer==='Walk-in customer';
  const real=s.orders.filter(o=>!demo(o));OLD={s,real:real.length,demo:s.orders.length-real.length,orders:real}}}catch(e){}return OLD}
function oldCard(old,c){return `<div class="card" style="background:var(--surface-2)"><h2>Data lama Order Hub (dalam browser ini)</h2>
 <p class="small" style="margin:0">${old.real} order sebenar · ${old.demo} order contoh (tak dipindah).${c.lamaAt?` Dah dipindah pada ${fDate(c.lamaAt)}.`:''}</p>
 <div class="row"><button class="btn" data-act="oldbackup">Muat turun data lama (.json)</button>${old.real&&!c.lamaAt?`<button class="btn pri" data-act="oldgo">Pindah ${old.real} order ke database</button>`:''}</div>
 <p class="small muted" style="margin:0">Data lama dalam browser tak dipadam. Ia kekal sebagai backup.</p></div>`}
function mapOld(o){const st={DELIVERED:'delivered',SHIPPED:'shipped','DELIVERY ISSUE':'shipped',CANCELLED:'cancelled'}[o.status]||'packing';const ts=Date.parse(o.created)||Date.now();
 const addr=[o.address,o.postcode,o.city,o.state].filter(Boolean).join(', ');
 return {no:o.no,ts,src:'lama',cust:{name:o.buyer||'',phone:normPhone(o.phone),addr,pc:o.postcode||''},qty:N(o.qty),items:[{k:/habbat/i.test(o.pname||'')?'h':'m',name:o.pname||'',qty:N(o.qty)}],status:st,courier:o.courier||'',tracking:cleanTrk(o.track||''),shippedAt:ts,hist:[{s:st,ts}],updated:ts,
  lama:{unit:o.unit??null,postage:o.postage??null,method:o.method||'',pay:o.pay||'',btype:o.btype||'',notes:o.notes||'',fulfil:o.fulfil||''}}}
async function oldGo(){const old=oldInfo();if(!old)return;const list=old.orders.filter(o=>o.no&&!S.orders[o.no]);toast('Memindah '+list.length+' order…');
 const bad=await pool(list,o=>setDoc('orders',o.no,mapOld(o)));
 if(!bad)try{await setCfg({lamaAt:Date.now(),lamaN:list.length})}catch(e){}
 toast(bad?`${list.length-bad} dipindah, ${bad} gagal. Tekan Pindah sekali lagi.`:`${list.length} order lama dipindah`);paint()}

/* ================= ORDER: WhatsApp messages -> SPX Excel ================= */
const EO=(()=>{
 const SAMPLE=`[23/11/2026, 9:12 AM] Contoh Pelanggan: Nama : Azizah
Alamat: No 12 Jalan Meranti Contoh 51440 Kuala Lumpur
Number: 0123456789
Total Botol: 3
Total Habbatus: 1
nama : Contoh Leader Hafiz
alamat : Lot 88 Kampung Contoh, 89300 Telupid Sabah
no telepon :+60 13-555 0123
botol 3Selepas buat pembayaran, isi detail dibawah ya`;
 const HEADERS=["Sequence No.(if multiple items, use same sequence no. in diff rows)","*Recipient Name","*Recipient Phone","*Detail Address","*Postal Code","*Parcel Weight (KG)","Parcel Length (CM)","Parcel Width (CM)","Parcel Height (CM)","*Item Name","Item Quantity","Item Price","Customer Reference No.","*COD Collection(Y/N )","COD Amount","*Payment Method","Delivery Instruction","*Parcel Value (Max 1000 MYR)"];
 const DK='wmeop.draft';let text=null,rows=[],tmr=0,root=null;
 const L={name:"nama\\s+penuh|nama\\s+penerima|nama|name",addr:"alamat\\s+penuh|alamat\\s+penghantaran|alamat|address",
  phone:"no\\.?\\s*(?:telefon|telepon|telephone|tel|hp|h\\/p|fon|phone)|nombor\\s+(?:telefon|telepon|tel|hp|phone)|nombor|number|phone|telefon|telepon|tel|hp",
  qty2:"(?:total\\s+|jumlah\\s+|bilangan\\s+|bil\\s+)?(?:botol\\s+)?(?:habbatus|habatus|habbatul|habbatussauda|habbatus-sauda)(?:[ \\t]*saud[ae]h?|[ \\t]*sauda')?",
  qty:"total\\s+botol(?:\\s+minyak(?:\\s+aura)?(?:\\s+saraf)?)?|jumlah\\s+botol|bilangan\\s+botol|bil\\s+botol|kuantiti\\s+botol|total\\s+minyak(?:\\s+aura)?(?:\\s+saraf)?|minyak\\s+aura(?:\\s+saraf)?|minyak|botol|kuantiti|quantity|qty"};
 const LINE_RE=new RegExp(`^[ \\t]*(?:(${L.name})|(${L.addr})|(${L.phone})|(${L.qty2})|(${L.qty}))(?![a-z])(?:[ \\t]+contoh(?![a-z]))?[ \\t]*[:：=\\-]?[ \\t]*`,"gim");
 const MID_RE=new RegExp(`(?<=\\S)[ \\t]+(?<!\\b(?:no\\.?|total|jumlah|bil|bilangan|kuantiti|nombor|nama|alamat)[ \\t]+)(${L.name}|${L.addr}|${L.phone}|total\\s+botol|jumlah\\s+botol|total\\s+habbatus|habbatus)(?:[ \\t]+contoh)?[ \\t]*[:：]`,"gi");
 const clean=t=>t.replace(/\r/g,"").replace(/^[ \t]*\[\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?\s*(?:[ap]\.?\s?m\.?)?\]\s*[^:\n]{1,40}:\s*/gim,"")
  .replace(/^[ \t]*\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}[:.]\d{2}\s*(?:[ap]\.?\s?m\.?)?\s*-\s*[^:\n]{1,40}:\s*/gim,"").replace(/[*_~]/g,"")
  .replace(/selepas\s+(?:buat|membuat)\s+pembayaran[^\n]*?(?:di\s*bawah|dibawah)\s*(?:ya|yaa|ye)?[.!]*/gi,"\n").replace(MID_RE,"\n$1:");
 const firstLine=s=>s.split("\n").map(x=>x.trim()).find(Boolean)||"";
 function np(p){let d=String(p).replace(/\D/g,"");if(d.startsWith("60"))d="0"+d.slice(2);else if(/^1\d{8,9}$/.test(d))d="0"+d;return d}
 function parse(raw){const t=clean(raw),hits=[];LINE_RE.lastIndex=0;let m;
  while((m=LINE_RE.exec(t)))hits.push({f:m[1]?"name":m[2]?"addr":m[3]?"phone":m[4]?"qty2":"qty",start:m.index,v:LINE_RE.lastIndex});
  const recs=[];let cur=null;
  hits.forEach((h,i)=>{const val=t.slice(h.v,i+1<hits.length?hits[i+1].start:t.length);const n=cur?Object.keys(cur).length:0;
   if(!cur||cur[h.f]!==undefined||(h.f==="name"&&n)){cur={};recs.push(cur)}
   if(h.f==="addr")cur.addr=val.split("\n").map(x=>x.trim()).filter(Boolean).join(", ").replace(/,\s*,/g,",").replace(/\s+/g," ");
   else if(h.f==="qty"||h.f==="qty2")cur[h.f]=(firstLine(val).match(/\d+/)||val.match(/\d+/)||[""])[0];
   else cur[h.f]=firstLine(val).replace(/\s+/g," ")});
  return recs.filter(r=>Object.keys(r).length>=2).map((r,i)=>{const addr=r.addr||"";return{id:i+"-"+Math.random().toString(36).slice(2,7),name:r.name||"",phone:np(r.phone||""),addr,pc:postcodeOf(addr),pcAuto:true,qty:r.qty||"",qty2:r.qty2||""}})}
 const STATES=[[1000,2999,"Perlis"],[5000,9999,"Kedah"],[10000,14999,"Pulau Pinang"],[15000,18999,"Kelantan"],[20000,24999,"Terengganu"],[25000,28999,"Pahang"],[30000,36999,"Perak"],[39000,39999,"Pahang"],[40000,48999,"Selangor"],[49000,49999,"Pahang"],[50000,60999,"Kuala Lumpur"],[62000,62999,"Putrajaya"],[63000,68999,"Selangor"],[69000,69999,"Pahang"],[70000,73999,"Negeri Sembilan"],[75000,78999,"Melaka"],[79000,86999,"Johor"],[87000,87999,"Labuan"],[88000,91999,"Sabah"],[93000,98999,"Sarawak"]];
 const SW=[["Perlis",/\bperlis\b/gi],["Kedah",/\bkedah\b/gi],["Pulau Pinang",/\b(?:pulau\s+pinang|p\.?\s*pinang|penang)\b/gi],["Kelantan",/\bkelantan\b/gi],["Terengganu",/\b(?:terengganu|trengganu|t'?ganu)\b/gi],["Pahang",/\bpahang\b/gi],["Perak",/\bperak\b/gi],["Selangor",/\bselangor\b/gi],["Kuala Lumpur",/\b(?:kuala\s+lumpur|kl)\b/gi],["Putrajaya",/\bputrajaya\b/gi],["Negeri Sembilan",/\b(?:negeri\s+sembilan|n\.?\s*sembilan|n9)\b/gi],["Melaka",/\b(?:melaka|malacca)\b/gi],["Johor",/\bjohor\b/gi],["Labuan",/\blabuan\b/gi],["Sabah",/\bsabah\b/gi],["Sarawak",/\bsarawak\b/gi]];
 const KL_SEL=["Kuala Lumpur","Selangor","Putrajaya"];
 function stateOf(pc){if(!/^\d{5}$/.test(pc))return"";const n=+pc,s=STATES.find(x=>n>=x[0]&&n<=x[1]);return s?s[2]:""}
 function stateInAddr(a){let best="",at=-1;SW.forEach(([nm,re])=>{re.lastIndex=0;let m;while((m=re.exec(a)))if(m.index>at){at=m.index;best=nm}});return best}
 const addrPcs=a=>[...new Set((a.match(/\b\d{5}\b/g)||[]).filter(p=>stateOf(p)))];
 function postcodeOf(a){const m=addrPcs(a);return m.length?m[m.length-1]:""}
 const east=pc=>["Labuan","Sabah","Sarawak"].includes(stateOf(pc));
 const IT=()=>cfg().items;
 const weightOf=r=>r2(qn(r.qty)*IT().m.weight+qn(r.qty2)*IT().h.weight);
 /* Excel SPX always declares the retail price, leader orders included: parcel value is what SPX pays back if a parcel is lost */
 const pr=(r,k)=>N(IT()[k].price);
 const valueOf=r=>r2(qn(r.qty)*pr(r,'m')+qn(r.qty2)*pr(r,'h'));
 const comboOf=r=>[qn(r.qty)?qn(r.qty)+" botol":"",qn(r.qty2)?qn(r.qty2)+" habbatus":""].filter(Boolean).join(" + ");
 function check(r,dupes){const out=[],ph=np(r.phone),q=qn(r.qty),q2=qn(r.qty2);
  if(!r.name.trim())out.push(["err","Nama kosong"]);
  if(!ph)out.push(["err","Nombor telefon kosong"]);
  else if(/^01\d{8,9}$/.test(ph)){if(ph.startsWith("011")?ph.length!==11:ph.length!==10)out.push(["warn",`Nombor ${ph.length} digit, semak`])}
  else if(/^0[3-9]\d{7,8}$/.test(ph))out.push(["warn","Nombor rumah, bukan handphone"]);
  else out.push(["err",`Nombor tak sah (${ph.length} digit)`]);
  if(!r.addr.trim())out.push(["err","Alamat kosong"]);else if(r.addr.trim().length<20)out.push(["warn","Alamat terlalu pendek"]);
  const inA=addrPcs(r.addr);
  if(!r.pc)out.push(["err","Poskod tiada"]);
  else if(!/^\d{5}$/.test(r.pc)||!stateOf(r.pc))out.push(["err","Poskod tak sah"]);
  else if(!inA.length)out.push(["err",`Alamat tiada poskod. Tambah ${r.pc} dalam alamat`]);
  else if(!inA.includes(r.pc))out.push(["err",`Poskod tak sama: alamat ${inA.join("/")}, kolum ${r.pc}`]);
  if(inA.length>1)out.push(["warn",`Alamat ada ${inA.length} nombor 5 digit (${inA.join(", ")}), pastikan poskod betul`]);
  const sP=stateOf(r.pc),sA=stateInAddr(r.addr);
  if(sP&&sA&&sP!==sA&&!(KL_SEL.includes(sP)&&KL_SEL.includes(sA)))out.push(["err",`Poskod ${r.pc} ialah ${sP}, tapi alamat sebut ${sA}`]);
  if(!q&&!q2)out.push(["err","Bilangan item tiada"]);
  if(q>20)out.push(["warn",`${q} botol minyak, betul ke?`]);if(q2>20)out.push(["warn",`${q2} habbatus, betul ke?`]);
  if(valueOf(r)>1000)out.push(["err","Nilai parcel lebih RM1000"]);
  if(ph&&dupes[ph]>1)out.push(["warn","Nombor sama dengan order lain"]);
  return out}
 const statusOf=iss=>iss.some(i=>i[0]==="err")?"err":iss.length?"warn":"ok";
 const dupeMap=()=>{const d={};rows.forEach(r=>{const p=np(r.phone);if(p)d[p]=(d[p]||0)+1});return d};
 function view(){return `<div class="eo stack" id="eo-root">${localHint()}
  <div class="head"><div><h1>Order WhatsApp ke SPX</h1><p>Paste, semak, simpan dan muat turun Excel</p></div></div>
  <div class="eo-top">
   <section class="card"><div class="ch"><h2>1. Paste mesej order</h2><button class="btn sm" type="button" data-eo="clear">Kosongkan</button></div>
    <div class="hint warn" id="eo-sample">Ini contoh rekaan. Kosongkan dan paste order sebenar dari WhatsApp.</div>
    <textarea class="paste" id="eo-paste" spellcheck="false" aria-label="Mesej order dari WhatsApp"></textarea>
    <p class="small muted" style="margin:0">Label dikenal: Nama, Alamat, Number / No tel, Total Botol, Total Habbatus.</p></section>
   <section class="card band"><h2>2. Simpan & muat turun</h2>
    <div class="tally"><div class="stat ok"><b id="eo-ready">0</b><span>order sedia</span></div><div class="stat"><b id="eo-b1">0</b><span>botol minyak · <strong id="eo-b2">0</strong> habbatus</span></div><div class="stat warn"><b id="eo-warn">0</b><span>perlu semak</span></div><div class="stat err"><b id="eo-err">0</b><span>rosak, tak masuk Excel</span></div></div>
    <p class="small muted" id="eo-east" style="margin:0"></p>
    <button class="btn pri wide" type="button" data-eo="xlsx">Simpan order & muat turun Excel SPX</button>
    <button class="btn wide" type="button" data-eo="note">${I.copy}Salin nota waybill untuk group packing</button>
    <details class="more"><summary class="small">Pilihan lain</summary><div style="margin-top:10px"><button class="btn wide sm" type="button" data-eo="tsv">Salin baris untuk template SPX (sel A2)</button></div></details>
    <div class="hint">3. Lepas submit di SPX: export senarai order, kemudian import di tab <a href="#tracking" style="color:inherit;font-weight:700">Tracking</a>.</div></section>
  </div>
  <section class="stack"><div class="ch"><h2>Semak order</h2><span class="small muted">Tekan mana-mana ruang untuk betulkan</span></div>
   <div class="tbox"><table><thead><tr><th>#</th><th>Status</th><th>Nama</th><th>Telefon</th><th>Alamat</th><th>Poskod</th><th>Minyak</th><th>Habbatus</th><th>Negeri ikut poskod</th><th></th></tr></thead><tbody id="eo-tb"></tbody></table></div></section>
 </div>`}
 function mount(){root=$('#eo-root');
  if(text===null){let d=null;try{d=localStorage.getItem(DK)}catch(e){}text=d===null?SAMPLE:d;rows=[...parse(text),...rows.filter(r=>r.bid)]}
  $('#eo-paste').value=text;$('#eo-sample').hidden=text!==SAMPLE;
  root.addEventListener('input',onInput);root.addEventListener('click',onClick);root.addEventListener('focusout',onBlur);table()}
 function table(){const tb=$('#eo-tb');if(!tb)return;
  if(!rows.length){tb.innerHTML=`<tr><td colspan="10" class="empty-row">Belum ada order. Paste mesej WhatsApp di atas.</td></tr>`;tally();return}
  tb.innerHTML=rows.map((r,i)=>`<tr data-id="${r.id}"><td class="seq">${i+1}</td><td class="c-st st" data-l="Order ${i+1}"></td>
   <td class="c-name" data-l="Nama"><input class="cell" data-k="name" value="${esc(r.name)}" aria-label="Nama order ${i+1}" style="min-width:150px"></td>
   <td class="c-phone" data-l="Telefon"><input class="cell mono" data-k="phone" value="${esc(r.phone)}" inputmode="tel" aria-label="Telefon order ${i+1}" style="min-width:120px"></td>
   <td class="c-addr" data-l="Alamat"><textarea class="cell" data-k="addr" rows="2" aria-label="Alamat order ${i+1}" style="min-width:250px">${esc(r.addr)}</textarea></td>
   <td class="c-pc" data-l="Poskod"><input class="cell mono" data-k="pc" value="${esc(r.pc)}" inputmode="numeric" maxlength="5" aria-label="Poskod order ${i+1}" style="width:78px"></td>
   <td class="c-q1" data-l="Minyak"><input class="cell mono" data-k="qty" value="${esc(r.qty)}" inputmode="numeric" aria-label="Botol minyak order ${i+1}" style="width:58px"></td>
   <td class="c-q2" data-l="Habbatus"><input class="cell mono" data-k="qty2" value="${esc(r.qty2)}" inputmode="numeric" aria-label="Habbatus order ${i+1}" style="width:58px"></td>
   <td class="c-rg rg" data-l="Negeri"></td>
   <td class="c-del"><button class="btn sm" type="button" data-eo="del" aria-label="Buang order ${i+1}">Buang</button></td></tr>`).join('');
  tally()}
 function tally(){const d=dupeMap();let ready=0,b1=0,b2=0,w=0,e=0,ld=0;const ea={};
  rows.forEach(r=>{const iss=check(r,d),s=statusOf(iss);r._st=s;
   if(s==="err")e++;else{ready++;b1+=qn(r.qty);b2+=qn(r.qty2);if(s==="warn")w++;if(east(r.pc)){const k=stateOf(r.pc);ea[k]=(ea[k]||0)+1}}
   const tr=root&&root.querySelector(`tr[data-id="${r.id}"]`);if(!tr)return;
   tr.querySelector('.st').innerHTML=`<span class="chip ${s}">${{ok:'Sedia',warn:'Semak',err:'Rosak'}[s]}</span>${r.bid?` <span class="chip">📝 Borang${r.by?' · '+esc(r.by):''}</span>`:''}${r.saved?' <span class="chip info">Disimpan</span>':''}`+(iss.length?`<ul class="issues">${iss.map(x=>`<li class="${x[0]}">${esc(x[1])}</li>`).join('')}</ul>`:'');
   const sp=stateOf(r.pc);tr.querySelector('.rg').innerHTML=sp?`<span class="chip ${east(r.pc)?'east':'ok'}">${sp}</span>`:'<span class="small muted">–</span>'});
  const set=(id,v)=>{const el=$('#'+id);if(el)el.textContent=v};
  set('eo-ready',ready);set('eo-b1',b1);set('eo-b2',b2);set('eo-warn',w);set('eo-err',e);
  const en=Object.entries(ea);set('eo-east',(en.length?`Sabah/Sarawak/Labuan: ${en.map(([k,v])=>v+' '+k).join(', ')}. Pastikan customer bayar postage RM15.`:'Semua order sedia dalam Semenanjung (postage RM8).'))}
 /* orders sent from the public form (borang) wait here until moved into the table */
 let BDEL=null;const VIA={leader:'Leader',agent:'Agent'};
 const bList=()=>{const inT=new Set(rows.map(r=>r.bid).filter(Boolean));return Object.entries(S.borang||{}).map(([id,b])=>({id,...b})).filter(b=>!inT.has(b.id)).sort((a,b)=>(a.ts||0)-(b.ts||0))};
 /* secret form links: every link (HQ/customer and leader/agent) stays the same until the owner closes or changes it */
 const myDay=()=>new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
 const rkey=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789',v=crypto.getRandomValues(new Uint8Array(24));return Array.from(v,x=>a[x%a.length]).join('')};
 const bLink=k=>PORTAL+'order/#'+k;
 function links(){if(!isOwnerView())return'';const B=S.config.borang||{},cOn=!!B.ck;
  return `<div class="bxk">
   <div class="bxr"><div><b>🛍️ Link HQ (customer)</b><span class="small muted">${cOn?'Link kekal sama, tak tamat':'Tiada link aktif'}</span></div><div class="row">${cOn?(PDEL==='hq'?`<span class="small">Tutup? Link ni mati terus.</span><button class="btn sm" type="button" data-eo="pno">Tak</button><button class="btn sm danger" type="button" data-eo="coff">Ya, tutup</button>`:`<button class="btn sm pri" type="button" data-eo="ccopy">${I.copy}Salin</button><button class="btn sm" type="button" data-eo="pask" data-k="hq">Tutup</button>`):`<button class="btn sm pri" type="button" data-eo="cnew">Buat link</button>`}</div></div>${people(B)}</div>`}
 /* personal links: each leader/agent shares their own link with their own customers; orders arrive tagged with that name */
 let PO=false,PN='',PV='leader',PDEL=null;const root2=()=>$('#bg-root')||document;
 const pList=B=>Object.entries(B.p&&typeof B.p==='object'?B.p:{}).map(([k,v])=>({k,...v})).sort((a,b)=>String(a.by).localeCompare(String(b.by)));
 function people(B){const L=pList(B),have=new Set(L.map(x=>canon(x.by))),miss=leaderNames().filter(n=>!have.has(n));
  return `<div class="bxr bxp"><div><b>🤝 Link untuk customer leader & agent</b><span class="small muted">${L.length?L.length+' link · setiap order bertanda nama mereka':'Leader/agent paste link ni pada customer sendiri'}</span></div><div class="row"><button class="btn sm ${PO?'':'pri'}" type="button" data-eo="ptog">${PO?'Tutup senarai':L.length?'Urus link':'Buat link'}</button></div>
  ${PO?`<div class="bxpl">${L.map(x=>`<div class="bxpi"><div><b>${esc(x.by)}</b> <span class="chip">${x.via==='agent'?'Agent':'Leader'}</span></div><div class="bxwa"><input class="i" data-pwa="${esc(x.k)}" inputmode="tel" maxlength="20" placeholder="No WhatsApp ${esc(x.by)}" value="${esc(x.wa||'')}" aria-label="No WhatsApp ${esc(x.by)}"><button class="btn sm" type="button" data-eo="pwa" data-k="${esc(x.k)}">${x.wa?'Simpan':'Simpan no'}</button></div><div class="row">${PDEL===x.k?`<span class="small">Padam link ${esc(x.by)}?</span><button class="btn sm" type="button" data-eo="pno">Tak</button><button class="btn sm danger" type="button" data-eo="pdel" data-k="${esc(x.k)}">Ya, padam</button>`:`<button class="btn sm pri" type="button" data-eo="pcopy" data-k="${esc(x.k)}">${I.copy}Salin</button>${x.via==='agent'?'':`<button class="btn sm" type="button" data-eo="pringk" data-k="${esc(x.k)}">Link ringkasan</button>`}<button class="btn sm" type="button" data-eo="pnew" data-k="${esc(x.k)}">Tukar</button><button class="btn sm" type="button" data-eo="pask" data-k="${esc(x.k)}">Padam</button>`}</div></div>`).join('')||'<p class="small muted" style="margin:0">Belum ada link. Tambah di bawah.</p>'}
   ${miss.length?`<div class="small muted">Tekan nama leader untuk buat link:</div><div class="row">${miss.map(n=>`<button class="btn sm" type="button" data-eo="padd1" data-n="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`:''}
   <div class="bxpa"><input class="i" id="bxn" placeholder="Nama leader / agent" maxlength="40" value="${esc(PN)}" aria-label="Nama leader atau agent"><select class="i" id="bxv" aria-label="Jenis"><option value="leader" ${PV==='leader'?'selected':''}>Leader</option><option value="agent" ${PV==='agent'?'selected':''}>Agent</option></select><button class="btn sm pri" type="button" data-eo="padd">Tambah</button></div></div>`:''}</div>`}
 function addPerson(by,via){by=String(by||'').trim().replace(/\s+/g,' ').slice(0,40);if(by.length<2)return toast('Tulis nama leader / agent dulu.');
  const B=S.config.borang||{},P={...(B.p||{})};if(Object.values(P).some(x=>String(x.by).toLowerCase()===by.toLowerCase()))return toast(`${by} dah ada link.`);
  const k=rkey();P[k]={by,via:via==='agent'?'agent':'leader',ts:Date.now()};PN='';copy(bLink(k),`Link ${by} dibuat dan disalin`);saveLinks({p:P})}
 async function saveLinks(d,msg){const B=S.config.borang||{};try{await setDoc('config','borang',{...B,...d,updated:Date.now()});if(msg)toast(msg)}catch(e){fail(e)}inbox()}
 /* payment from leaders to HQ: only a tick on the order (paid = time). It never touches stock: stock goes out when the order is moved into the table. */
 const LRM=18;/* leader price per bottle (RM), same as the report */
 /* postage per order (one parcel per customer) by bottles in that order; East Malaysia = Labuan 87xxx, Sabah 88-91xxx, Sarawak 93-98xxx. Same table as the leader summary page */
 const POST={w:[[10,8],[30,12],[50,16],[100,20]],e:[[10,15],[30,19],[50,23],[100,27]]};
 const eastPc=pc=>{const n=parseInt(String(pc||'').slice(0,5),10);return(n>=87000&&n<=91999)||(n>=93000&&n<=98999)};
 const FREEQ=3,PROMO_END=Date.parse('2027-01-01T00:00:00+08:00'); /* promo (free postage from 3 bottles) ended: only older orders keep it */
 const postRM=(q,e,ts)=>{if(q>=FREEQ&&ts<PROMO_END)return 0;const t=e?POST.e:POST.w;for(const [m,p] of t)if(q<=m)return p;return t[t.length-1][1]};
 const orderRM=o=>{const q=N(o.qty);return q*LRM+postRM(q,eastPc(o.cust&&o.cust.pc),o.ts)};
 let PAYO=new Set(),PAYC=null;
 const leaderOrders=()=>orders().filter(o=>o.borang&&o.via==='leader'&&o.by);
 function payHtml(){if(!isOwnerView())return'';const by={};leaderOrders().forEach(o=>{const n=canon(o.by);(by[n]=by[n]||[]).push(o)});
  const un=n=>by[n].filter(o=>!o.paid).length,names=Object.keys(by).sort((a,b)=>un(b)-un(a)||a.localeCompare(b));if(!names.length)return'';
  return `<div class="ch"><h2>💰 Bayaran leader</h2></div><p class="small muted" style="margin:0">Order leader yang dah masuk jadual. Tanda <b>dah bayar</b> bila leader bayar HQ. Ini tak ubah stok.</p>
  <div class="bxl">${names.map(n=>{const L=by[n].slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),U=L.filter(o=>!o.paid),bt=U.reduce((a,o)=>a+N(o.qty),0),rm=U.reduce((a,o)=>a+orderRM(o),0),open=PAYO.has(n);
   return `<div class="bxi"><div class="bxt"><b>${esc(n)}</b>${U.length?`<span class="chip warn">${U.length} order belum bayar</span><span class="chip">${bt} botol · RM${rm} (termasuk postage)</span>`:`<span class="chip ok">Semua dah bayar</span>`}</div>
   <div class="row">${PAYC===n?`<span class="small">Tanda ${U.length} order ${esc(n)} dah bayar?</span><button class="btn sm" type="button" data-eo="payno">Tak</button><button class="btn sm pri" type="button" data-eo="payyes" data-by="${esc(n)}">Ya, dah bayar</button>`:`${U.length?`<button class="btn sm pri" type="button" data-eo="payask" data-by="${esc(n)}">Tanda semua dah bayar</button>`:''}<button class="btn sm" type="button" data-eo="payopen" data-by="${esc(n)}">${open?'Tutup':'Lihat order'}</button>`}</div>
   ${open?`<div class="bxl">${L.map(o=>`<div class="bxi"><div class="bxt"><b>${esc(o.cust&&o.cust.name||'-')}</b><span class="chip">${N(o.qty)} botol</span><span class="chip">RM${orderRM(o)}</span><span class="chip ${o.paid?'ok':'warn'}">${o.paid?'Dah bayar':'Belum bayar'}</span></div><div class="small mono">${esc(o.cust&&o.cust.phone||'')}</div><div class="small muted">${fDate(o.ts)}</div><div class="row"><button class="btn sm" type="button" data-eo="${o.paid?'payun':'payone'}" data-id="${esc(o.id)}">${o.paid?'Batal tanda':'Tanda dah bayar'}</button></div></div>`).join('')}</div>`:''}</div>`}).join('')}</div>`}
 async function setPaid(L,on){const ts=Date.now();try{await Promise.all(L.map(o=>{const {id,...d}=o,n={...d,updated:ts};if(on)n.paid=ts;else delete n.paid;return setDoc('orders',id,n)}));toast(on?`${L.length} order ditanda dah bayar`:'Tanda bayar dibatalkan')}catch(e){fail(e)}inbox()}
 const count=()=>bList().length;
 function page(){return `<div class="stack" id="bg-root"><div class="head"><div><h1>Borang Order</h1><p>Order yang customer, leader & agent isi sendiri</p></div></div>
  <div class="bgwait" id="bg-wait"></div><section class="card bx" id="eo-bx"></section><section class="card bx" id="bg-pay" hidden></section><section class="card bx" id="bg-links"></section></div>`}
 function inbox(){const el=$('#eo-bx');if(!el)return;if(isOwnerView()&&(S.config.borang||{}).lk){saveLinks({lk:''});return}/* old shared leader link retired: kill it */const L=bList(),K=links(),lk=$('#bg-links');
  const inT=rows.filter(r=>r.bid&&!r.saved).length,w=$('#bg-wait');if(w)w.innerHTML=inT?`<a class="bxban ok" href="#order">✅ <b>${inT} order borang dah dalam jadual Order</b><span>Buka Order & Excel →</span></a>`:'';
  if(lk){lk.hidden=!K;lk.innerHTML=K?`<div class="ch"><h2>🔗 Link borang</h2></div>${K}`:''}
  const pp=$('#bg-pay');if(pp){const h=payHtml();pp.hidden=!h;pp.innerHTML=h}
  el.innerHTML=`<div class="ch"><h2>📥 Order baru${L.length?` <span class="chip info">${L.length}</span>`:''}</h2>${L.length?`<button class="btn sm pri" type="button" data-eo="ball">Masuk semua ke jadual</button>`:''}</div>
  ${L.length?`<p class="small muted" style="margin:0">Tekan <b>Masuk jadual</b>, kemudian buka tab Order untuk simpan & muat turun Excel SPX.</p>`:`<p class="small muted" style="margin:0">Belum ada order baru dari borang. 🌸</p>`}
  <div class="bxl">${L.map(b=>`<div class="bxi"><div class="bxt"><b>${esc(b.name)}</b><span class="chip">${N(b.qty)} botol</span>${VIA[b.via]?`<span class="chip info">${VIA[b.via]}: ${esc(b.by)}</span>`:''}</div>
   <div class="small mono">${esc(b.phone)}</div><div class="small muted">${esc(b.addr)}</div><div class="small muted">${fDate(b.ts)} ${fTime(b.ts)}</div>
   <div class="row">${BDEL===b.id?`<span class="small">Buang order ni?</span><button class="btn sm" type="button" data-eo="bno">Tak</button><button class="btn sm danger" type="button" data-eo="bdel" data-b="${esc(b.id)}">Ya, buang</button>`:`<button class="btn sm pri" type="button" data-eo="bin" data-b="${esc(b.id)}">Masuk jadual</button><button class="btn sm" type="button" data-eo="bask" data-b="${esc(b.id)}">Buang</button>`}</div></div>`).join('')}</div>`}
 const bRow=b=>({id:'b-'+b.id,bid:b.id,name:b.name||'',phone:np(b.phone||''),addr:b.addr||'',pc:postcodeOf(b.addr||''),pcAuto:true,qty:String(N(b.qty)||''),qty2:'',via:b.via||'',by:b.by||'',bts:Number(b.ts)||0});
 /* the made-up sample must never ride along with real borang orders */
 function dropSample(){let d=text;if(d===null){try{d=localStorage.getItem(DK)}catch(e){}}
  if(d!==null&&d!==SAMPLE)return;text='';try{localStorage.setItem(DK,'')}catch(e){}rows=rows.filter(r=>r.bid);const p=$('#eo-paste');if(p)p.value='';const sm=$('#eo-sample');if(sm)sm.hidden=true}
 const rowOf=el=>{const tr=el.closest('tr');return tr&&rows.find(x=>x.id===tr.dataset.id)};
 function onInput(e){const t=e.target;
  if(t.id==='bxn'){PN=t.value;return}if(t.id==='bxv'){PV=t.value;return}
  if(t.id==='eo-paste'){text=t.value;$('#eo-sample').hidden=text!==SAMPLE;try{localStorage.setItem(DK,text)}catch(x){}clearTimeout(tmr);tmr=setTimeout(()=>{rows=[...parse(text),...rows.filter(r=>r.bid)];table()},250);return}
  const k=t.dataset.k;if(!k)return;const r=rowOf(t);if(!r)return;
  r[k]=t.value;
  if(k==='pc')r.pcAuto=false;
  if(k==='addr'&&r.pcAuto){r.pc=postcodeOf(r.addr);const p=t.closest('tr').querySelector('[data-k="pc"]');if(p)p.value=r.pc}
  tally()}
 function onBlur(e){if(e.target.dataset.k!=='phone')return;const r=rowOf(e.target);if(r){r.phone=np(r.phone);e.target.value=r.phone;tally()}}
 function onClick(e){const b=e.target.closest('[data-eo]');if(!b)return;const a=b.dataset.eo;
  if(a==='clear'){text='';try{localStorage.setItem(DK,'')}catch(x){}const p=$('#eo-paste');p.value='';$('#eo-sample').hidden=true;rows=rows.filter(r=>r.bid);/* clearing the paste box must not throw away borang orders already approved into the table */table();inbox();p.focus();return}
  if(a==='del'){const r=rowOf(b);rows=rows.filter(x=>x!==r);table();return}
  if(a==='bin'||a==='ball'){dropSample();const L=a==='ball'?bList():bList().filter(x=>x.id===b.dataset.b);rows.push(...L.map(bRow));BDEL=null;table();inbox();toast(`${L.length} order masuk jadual Order`);return}
  if(a==='lnew'){saveLinks({lk:rkey()},'Link leader baru dibuat. Link lama dah tak boleh guna.');return}
  if(a==='cnew'){const k=rkey();copy(bLink(k),'Link HQ disalin');saveLinks({ck:k,cday:myDay()});return}
  if(a==='coff'){PDEL=null;saveLinks({ck:'',cday:''},'Link HQ ditutup');return}
  if(a==='lcopy'||a==='ccopy'){const B=S.config.borang||{};copy(bLink(a==='lcopy'?B.lk:B.ck),a==='lcopy'?'Link leader disalin':'Link HQ disalin');return}
  if(a==='ptog'){PO=!PO;PDEL=null;inbox();return}
  if(a==='padd1'){addPerson(b.dataset.n,'leader');return}
  if(a==='padd'){const n=$('#bxn'),v=$('#bxv');PV=v?v.value:'leader';addPerson(n?n.value:'',PV);return}
  if(a==='pcopy'){const x=((S.config.borang||{}).p||{})[b.dataset.k];if(x)copy(bLink(b.dataset.k),`Link ${x.by} disalin`);return}
  if(a==='pringk'){const B=S.config.borang||{},P={...(B.p||{})},x=P[b.dataset.k];if(!x)return;const sk=x.sk||rkey();if(!x.sk)P[b.dataset.k]={...x,sk};copy(PORTAL+'ringkasan/#'+sk,`Link ringkasan ${x.by} disalin. Hantar kepada ${x.by} sahaja.`);if(!x.sk)saveLinks({p:P});return}
  if(a==='pnew'){const B=S.config.borang||{},P={...(B.p||{})},x=P[b.dataset.k];if(!x)return;delete P[b.dataset.k];const k=rkey();P[k]={...x,ts:Date.now()};copy(bLink(k),`Link baru ${x.by} disalin. Link lama dah mati.`);saveLinks({p:P});return}
  if(a==='pwa'){const B=S.config.borang||{},P={...(B.p||{})},x=P[b.dataset.k],inp=root2().querySelector(`[data-pwa="${b.dataset.k}"]`);if(!x||!inp)return;
   const d=np(inp.value);if(d&&!/^01\d{8,9}$/.test(d))return toast('No WhatsApp tak sah. Contoh: 012-345 6789');P[b.dataset.k]={...x,wa:d};saveLinks({p:P},d?`No WhatsApp ${x.by} disimpan`:`No WhatsApp ${x.by} dibuang`);return}
  if(a==='pask'){PDEL=b.dataset.k;inbox();return}if(a==='pno'){PDEL=null;inbox();return}
  if(a==='pdel'){const B=S.config.borang||{},P={...(B.p||{})},x=P[b.dataset.k];delete P[b.dataset.k];PDEL=null;saveLinks({p:P},x?`Link ${x.by} dipadam`:'');return}
  if(a==='payopen'){const n=b.dataset.by;if(PAYO.has(n))PAYO.delete(n);else PAYO.add(n);inbox();return}
  if(a==='payask'){PAYC=b.dataset.by;inbox();return}if(a==='payno'){PAYC=null;inbox();return}
  if(a==='payyes'){const n=b.dataset.by;PAYC=null;setPaid(leaderOrders().filter(o=>canon(o.by)===n&&!o.paid),true);return}
  if(a==='payone'||a==='payun'){const o=S.orders[b.dataset.id];if(o)setPaid([{id:b.dataset.id,...o}],a==='payone');return}
  if(a==='bask'){BDEL=b.dataset.b;inbox();return}if(a==='bno'){BDEL=null;inbox();return}
  if(a==='bdel'){const id=b.dataset.b;BDEL=null;delDoc('borang',id).then(()=>{toast('Order borang dibuang');tally()}).catch(fail);return}
  ({xlsx,tsv,note})[a]&&({xlsx,tsv,note})[a]()}
 const ready=()=>rows.filter(r=>r._st!=='err');
 const outPhone=p=>{const d=np(p),f=cfg().phoneFmt;return f==='60'?'6'+d:f==='bare'?d.replace(/^0/,''):d};
 function toRows(r,i){const it=IT(),base=x=>[i+1,r.name.trim(),outPhone(r.phone),r.addr.trim(),r.pc,weightOf(r),"","","",x.n,x.q,x.p,"","N","","Sender Pay","",valueOf(r)];
  const a=[];if(qn(r.qty))a.push({n:it.m.name,q:qn(r.qty),p:pr(r,'m')});if(qn(r.qty2))a.push({n:it.h.name,q:qn(r.qty2),p:pr(r,'h')});return a.map(base)}
 const allRows=ok=>ok.flatMap(toRows);
 async function saveOrders(list){if(role==='staff')return 0;const td=today(),it=IT();let n=0,noStok=0;
  const todo=list.filter(r=>!r.saved);
  const bad=await pool(todo,async r=>{const ph=np(r.phone),tot=qn(r.qty)+qn(r.qty2);
   const bts=r.bid&&r.bts>0?r.bts:0,bd=bts?dayOf(bts):td;/* borang order keeps the day the form was sent, even if saved the next morning */
   const dup=orders().find(o=>o.src==='wa'&&normPhone(o.cust&&o.cust.phone)===ph&&dayOf(o.ts)===bd&&qtyOf(o)===tot);if(dup){r.saved=dup.id;if(r.bid)await delDoc('borang',r.bid).catch(()=>{});return}
   const no=genNo(bts||0),ts=bts||Date.now(),items=[];if(qn(r.qty))items.push({k:'m',name:it.m.name,qty:qn(r.qty)});if(qn(r.qty2))items.push({k:'h',name:it.h.name,qty:qn(r.qty2)});
   await setDoc('orders',no,{no,ts,src:'wa',cust:{name:r.name.trim(),phone:ph,addr:r.addr.trim(),pc:r.pc},qty:tot,items,status:'packing',courier:'SPX Express',tracking:'',hist:[{s:'packing',ts}],updated:Date.now(),...(r.bid?{borang:true,via:r.via||'customer',by:r.by||''}:{})});
   r.saved=no;n++;if(r.bid){if(!await borangStok(no,r,bd,ts))noStok++;await delDoc('borang',r.bid).catch(()=>{})}},6);
  if(bad)toast(`${bad} order gagal disimpan. Tekan sekali lagi.`);else if(noStok)toast(`${noStok} order borang disimpan, tapi stok tak dapat ditolak. Masukkan di Jualan Retail.`);return n}
 /* borang order = bottles out: customer link -> HQ, named link -> that leader or agent (Jualan Retail, postage). One record per order (id bo-<no>) */
 async function borangStok(no,r,d,ts){if(role!=='owner')return false;const by=String(r.by||'').trim(),t=r.via==='leader'&&by?'leader':r.via==='agent'?'agent':'retail';
  try{for(const [k,q] of [['m',qn(r.qty)],['h',qn(r.qty2)]]){if(!q)continue;await setDoc('stok','bo-'+no+(k==='m'?'':'-'+k),{t,item:k,qty:q,d,ts,cara:'postage',src:'borang',order:no,note:'📝 Borang · '+String(r.name||'').trim(),...(t==='leader'?{leader:by}:t==='agent'&&by?{nama:by}:{})})}return true}catch(e){console.error(e);return false}}
 async function xlsx(){const ok=ready();if(!ok.length)return toast('Tiada order sedia.');
  toast('Menyimpan order…');let n=0;try{n=await saveOrders(ok)}catch(e){return fail(e)}tally();
  let X;try{X=await loadXLSX()}catch(e){return toast('Order disimpan. Excel tak dapat disediakan, semak internet.')}
  const ws=X.utils.aoa_to_sheet([HEADERS,...allRows(ok)]);ws['!cols']=[8,22,15,45,10,12,10,10,10,20,8,9,18,10,10,13,16,14].map(w=>({wch:w}));
  const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,'Mass Order Creation');
  await saveFile(`spx_order_${stamp()}.xlsx`,new Blob([X.write(wb,{bookType:'xlsx',type:'array'})]),`${n} order baru disimpan · Excel ${ok.length} order sedia`)}
 function tsv(){const ok=ready();if(!ok.length)return toast('Tiada order sedia.');copy(allRows(ok).map(r=>r.map(c=>String(c).replace(/[\t\n]/g,' ')).join('\t')).join('\n'),`${ok.length} order disalin. Paste di sel A2 template SPX.`)}
 function note(){const ok=ready();if(!ok.length)return toast('Tiada order sedia.');const by={};
  ok.forEach(r=>{const k=qn(r.qty)*1000+qn(r.qty2);(by[k]=by[k]||{l:comboOf(r),n:0}).n++});
  const t1=ok.reduce((s,r)=>s+qn(r.qty),0),t2=ok.reduce((s,r)=>s+qn(r.qty2),0);
  copy(`WAYBILL ${new Date().toLocaleDateString('ms-MY')}\n\n${Object.keys(by).map(Number).sort((a,b)=>a-b).map(k=>`${by[k].l} : ${by[k].n} waybill`).join('\n')}\n\nJumlah: ${ok.length} waybill, ${t1} botol minyak${t2?`, ${t2} habbatus`:''}`,'Nota waybill disalin. Paste di bawah PDF dalam group.')}
 document.addEventListener('click',e=>{if(e.target.closest('#bg-root'))onClick(e)});
 document.addEventListener('input',e=>{if(e.target.closest('#bg-root'))onInput(e)});
 document.addEventListener('change',e=>{if(e.target.closest('#bg-root')&&e.target.id==='bxv')PV=e.target.value});
 return{view,mount,tally,page,inbox,count,_t:{parse,check,allRows,ready,rows:()=>rows,saveOrders}};
})();

/* ================= copy & toast ================= */
async function copy(text,msg){let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
 if(!ok)try{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;top:0;opacity:0;font-size:16px';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,text.length);ok=document.execCommand('copy');ta.remove()}catch(e){}
 if(ok)toast(msg);else{const el=$('#modal');el.dataset.keep='1';el.innerHTML=`<div class="ov" data-close="1"><div class="sheet"><div class="ch"><h2>Salin teks</h2><button class="btn sm" data-act="close">Tutup</button></div><p class="small muted" style="margin:0">Tekan lama dalam kotak, pilih Select All, kemudian Copy.</p><textarea class="i code" readonly>${esc(text)}</textarea></div></div>`;const t=$('#modal textarea');t.focus();t.select()}
 return ok}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2800)}

/* ================= events ================= */
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='addf')saveQuick()});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-go],[data-act],[data-open],[data-qd],[data-fl],[data-close],[data-sheet],[data-seg],[data-askdel],[data-del],[data-nodel]');if(!t)return;
 if(t.dataset.close!==undefined){if(e.target===t){SH=null;M=null;delete $('#modal').dataset.keep;renderModal()}return}
 if(t.dataset.go){document.body.classList.remove('mopen');asStaff=false;location.hash===('#'+t.dataset.go)?route():location.hash=t.dataset.go;return}
 if(t.dataset.open){M={id:t.dataset.open};renderModal();return}
 if(t.dataset.sheet){openSheet(t.dataset.sheet);return}
 if(t.dataset.seg){readSheet();SH[t.dataset.seg]=t.dataset.v;renderModal();return}
 if(t.dataset.qd){const inp=$('#'+t.dataset.for);if(inp){inp.value=Math.max(0,qn(inp.value)+ +t.dataset.qd);readSheet()}return}
 if(t.dataset.fl){FL=t.dataset.fl;paint();return}
 if(t.dataset.askdel){DEL=t.dataset.askdel;paint();return}
 if(t.dataset.nodel){DEL=null;paint();return}
 if(t.dataset.del){const id=t.dataset.del,col=t.dataset.col==='masuk'?'masuk':'stok';DEL=null;delDoc(col,id).then(()=>{toast('Rekod dipadam');paint()}).catch(fail);return}
 const a=t.dataset.act;
 ({fu:()=>{const f=JSON.parse(lsGet('wme-fu','{}')||'{}');f[t.dataset.ph]=Date.now();lsSet('wme-fu',JSON.stringify(f));setTimeout(paint,300)},
  cdf:()=>{CU.df=t.dataset.v;CU.dm=30;paint()},cdmore:()=>{CU.dm+=30;paint()},
  cdcopy:()=>{const c=dbList().find(x=>x.ph===t.dataset.ph);if(c)copy(`${c.name}\n${c.ph}\n${c.addr}`,'Butiran customer disalin')},
  cud:()=>{CU.d=+t.dataset.v;paint()},cund:()=>{CU.nd=+t.dataset.v;paint()},cuonly:()=>{CU.only=!CU.only;paint()},cureset:()=>{lsSet('wme-fu-msg',FU_DEF);paint()},
  copyportal:()=>copy(PORTAL,'Link portal disalin'),login:doLogin,logout:doLogout,menu:()=>setMenu(!document.body.classList.contains('mopen')),menuclose:()=>setMenu(false),
  close:()=>{SH=null;M=null;delete $('#modal').dataset.keep;renderModal();if(later){later=false;paint()}},
  'save-masuk':()=>saveSheet('masuk'),'save-retail':()=>saveSheet('retail'),'save-pulangan':()=>saveSheet('pulangan'),'save-tiktok':()=>saveSheet('tiktok'),'save-laras':()=>saveSheet('laras'),
  copycode:copyCode,impsave:impSave,impcancel:()=>{IMP=null;paint()},saveedit:saveEdit,
  delivered:()=>setStatus('delivered'),askcx:()=>{M.cx=true;renderModal()},nocx:()=>{M.cx=false;renderModal()},cancel:()=>setStatus('cancelled'),
  askdelo:()=>{M.del=true;renderModal()},nodelo:()=>{M.del=false;renderModal()},delorder:async()=>{try{await delDoc('orders',M.id);for(const k of ['bo-'+M.id,'bo-'+M.id+'-h'])if(S.stok[k])await delDoc('stok',k);M=null;toast('Rekod dipadam');paint()}catch(e){fail(e)}},
  mprev:()=>{monShift(-1);paint()},ldt:()=>{LTAB=t.dataset.v;paint()},stj:()=>{STJ=t.dataset.v;paint()},topen:tourOpen,tnight:tourNight,task:()=>{TCONF=true;paint()},tno:()=>{TCONF=false;paint()},tclose:tourClose,tkask:()=>{TDEL='k:'+t.dataset.v;paint()},tkno:()=>{TDEL=null;paint()},tkdel:()=>tourRemove(t.dataset.v),ttake:tourTake,tpay:()=>tourPay(t.dataset.v),task2:()=>{TDEL=t.dataset.v;paint()},tdel:()=>tourDel(t.dataset.v),tpast:()=>{TOPEN=TOPEN===t.dataset.v?null:t.dataset.v;paint()},ldn:()=>{LOPEN=t.dataset.v;paint()},mgo:()=>{MOPEN=!MOPEN;paint()},rgo:()=>{const k=t.dataset.v;ROPEN.has(k)?ROPEN.delete(k):ROPEN.add(k);paint()},rday:()=>{RDAY=t.dataset.v===today()?null:t.dataset.v;DEL=null;REDIT=false;paint()},redit:()=>{REDIT=!REDIT;DEL=null;paint()},mnext:()=>{monShift(1);paint()},
  pushon:pushOn,pushoff:pushOff,pushtest:pushTest,
  savecfg:saveCfg,staff:()=>{asStaff=true;paint();scrollTo(0,0)},unstaff:()=>{asStaff=false;paint()},
  backup,rstgo:doRestore,rstcancel:()=>{RST=null;paint()},
  oldbackup:()=>{const o=oldInfo();if(o)saveFile(`order-hub-lama_${stamp()}.json`,new Blob([JSON.stringify(o.s)]),'Data lama disimpan')},oldgo:oldGo
 })[a]?.();
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id&&t.id.startsWith('tr-')){TR[t.id.slice(3)]=t.value;const x=$('#tr-tot');if(x)x.textContent=tourQty()+' botol';return}
 if(t.id&&t.id.startsWith('sh-')&&SH){readSheet();if(SH.t==='tiktok'){const B=tkNames().reduce((a,_,i)=>a+botol((SH.L||{})[i]),0);const el=$('#sh-tot');if(el)el.textContent=`${B} botol`}return}
 if(t.id==='f-phone'){F.phone=t.value;F.dupOk=false;return}if(t.id==='f-name'){F.name=t.value;return}if(t.id==='f-qty'){F.qty=t.value;return}if(t.id==='f-trk'){F.trk=t.value;F.dupOk=false;return}
 if(t.id==='cuq'){CU.q=t.value;const p=t.selectionStart;paint();const n=$('#cuq');if(n){n.focus();n.setSelectionRange(p,p)}return}
 if(t.id==='cdq'){CU.dq=t.value;CU.dm=30;const p=t.selectionStart;paint();const n=$('#cdq');if(n){n.focus();n.setSelectionRange(p,p)}return}
 if(t.id==='cumsg'){lsSet('wme-fu-msg',t.value);return}
 if(t.id==='q'){Q=t.value;const p=t.selectionStart;paint();const n=$('#q');if(n){n.focus();n.setSelectionRange(p,p)}return}
 if(t.dataset.e&&M&&M.e){M.e[t.dataset.e]=t.value;return}
 if(t.dataset.c&&CF){CF[t.dataset.c]=t.value}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='tr-jenis'){TR.jenis=t.value;t.blur();paint();return}
 if(t.id==='ldPick'){LOPEN=t.value;t.blur();paint();return}
 if(t.id==='rdayPick'){const v=t.value,td=today();RDAY=!v||v>=td?null:v;DEL=null;t.blur();paint();return}
 if(t.id==='f-cam'&&t.files&&t.files[0])scan(t.files[0]);
 if(t.id==='spxFile'&&t.files&&t.files[0])readSpx(t.files[0]);
 if(t.id==='rstFile'&&t.files&&t.files[0])readRestore(t.files[0]);
 if(t.dataset.c==='phoneFmt'&&CF)CF.phoneFmt=t.value;
 if(t.id==='sh-d'&&SH&&SH.t==='tiktok'){readSheet();renderModal()}
 if(t.id==='logoFile'&&t.files&&t.files[0]&&assets){LOGO_UP=true;paint();try{const c=await shrink(t.files[0],256);await setCfg({logoData:c.toDataURL('image/png')});LOGO='';toast('Logo disimpan')}catch(err){toast('Logo gagal dimuat naik')}LOGO_UP=false;paint()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&(e.target.id==='lgPass'||e.target.id==='lgEmail')){doLogin();return}if(e.key==='Escape'&&document.body.classList.contains('mopen')){setMenu(false);return}if(e.key==='Escape'&&(SH||M)){SH=null;M=null;renderModal()}});
boot();
}
