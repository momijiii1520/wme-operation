"use strict";
/* Customer tracking lookup. Calls two read-only database functions; the tables themselves stay locked. */
(function(){
var C=window.WME_CONFIG;
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
function fd(ts){var d=new Date(ts);return d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear()}
function norm(p){var d=String(p||'').replace(/\D/g,'');if(d.indexOf('60')===0)d='0'+d.slice(2);else if(d&&d[0]!=='0')d='0'+d;return d}
var STEPS=[['paid','Bayaran diterima'],['packing','Dibungkus'],['shipped','Dipos'],['delivered','Diterima']];
var LABEL={pending:'Menunggu bayaran',paid:'Bayaran diterima',packing:'Sedang dibungkus',shipped:'Dalam penghantaran',delivered:'Telah diterima'};
var LINKS={'J&T Express':'https://www.jtexpress.my/','SPX Express':'https://spx.com.my/','Pos Laju':'https://www.pos.com.my/','Ninja Van':'https://www.ninjavan.co/en-my','DHL eCommerce':'https://www.dhl.com/my-en/home.html','City-Link':'https://www.citylinkexpress.com/','Flash Express':'https://www.flashexpress.my/'};
var BIZ={name:'Warisan Maktok Empire',wa:'',logo:''},result=null,busy=false,err='';
function rpc(fn,body){return fetch(C.supabaseUrl+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':C.supabaseKey,'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()})}
function card(o){
 var idx=STEPS.findIndex(function(s){return s[0]===o.s});var when={};(o.h||[]).forEach(function(h){when[h[0]]=h[1]});
 var html='<div class="card"><div class="oh"><div><b class="mono">'+esc(o.o)+'</b><div class="small muted">'+(o.n?esc(o.n)+' · ':'')+(o.d?fd(o.d):'')+' · '+esc(o.i)+' item</div></div><span class="chip">'+esc(LABEL[o.s]||o.s)+'</span></div>';
 html+='<ol class="track">'+STEPS.map(function(s,i){return '<li class="'+(i<=idx?'on':'')+'">'+s[1]+(when[s[0]]&&i<=idx?'<span>'+fd(when[s[0]])+'</span>':'')+'</li>'}).join('')+'</ol>';
 if(o.t){html+='<div class="tn"><div><div class="small muted">'+esc(o.c)+'</div><div class="mono">'+esc(o.t)+'</div></div><button class="btn sm" type="button" data-copy="'+esc(o.t)+'">Salin</button>'+(LINKS[o.c]?'<a class="btn sm" href="'+LINKS[o.c]+'" target="_blank" rel="noopener noreferrer">Laman '+esc(o.c)+'</a>':'')+'</div>';
  html+='<p class="small muted" style="margin:8px 0 0">Salin no tracking dan tampal di laman courier untuk lokasi terkini bungkusan.</p>'}
 else if(o.s==='paid'||o.s==='packing')html+='<p class="small muted" style="margin:10px 0 0">No tracking akan dipaparkan di sini sebaik sahaja bungkusan dipos.</p>';
 return html+'</div>';
}
function render(){
 var lg=/^data:image\/(png|jpeg|webp);base64,/.test(BIZ.logo||'')?'<img src="'+BIZ.logo+'" alt="">':'';
 var h='<header class="top"><div class="in"><div class="brandrow">'+lg+'<div class="biz">'+esc(BIZ.name)+'</div></div><h1>Semak status order anda</h1><p>Masukkan no telefon yang anda guna semasa membuat tempahan.</p></div></header><div class="col">';
 h+='<form class="card search" id="f"><label for="ph">No telefon</label><div class="fr"><input id="ph" inputmode="tel" autocomplete="tel" placeholder="cth: 012-345 6789" value="'+esc(result?result.q:'')+'"><button class="btn pri" type="submit" '+(busy?'disabled':'')+'>'+(busy?'Menyemak…':'Semak')+'</button></div></form>';
 if(err)h+='<div class="card empty"><b>Tak dapat menyemak sekarang</b><span class="small muted">'+esc(err)+'</span></div>';
 else if(result){
  if(result.list.length)h+=result.list.map(card).join('');
  else h+='<div class="card empty"><b>Tiada order dijumpai</b><span class="small muted">Pastikan no telefon sama seperti semasa order.'+(BIZ.wa?' Hubungi kami di WhatsApp <span class="mono">+'+esc(BIZ.wa)+'</span>.':'')+'</span></div>';
 }
 h+='<p class="foot">Maklumat dikemas kini secara automatik.</p>';
 $('#app').innerHTML=h+'</div>';
}
document.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var q=$('#ph').value;var n=norm(q);err='';
 if(n.length<10){result={q:q,list:[]};render();return}
 busy=true;result={q:q,list:[]};render();
 rpc('semak_tracking',{p_phone:n}).then(function(list){result={q:q,list:Array.isArray(list)?list:[]}}).catch(function(){err='Semak sambungan internet dan cuba lagi.'}).then(function(){busy=false;render()})});
document.addEventListener('click',function(e){var c=e.target.closest('[data-copy]');if(!c)return;
 if(navigator.clipboard)navigator.clipboard.writeText(c.dataset.copy).then(function(){c.textContent='Disalin'}).catch(function(){});});
render();
rpc('semak_info').then(function(b){if(b&&typeof b==='object'){BIZ.name=b.name||BIZ.name;BIZ.wa=b.wa||'';BIZ.logo=b.logo||'';render()}}).catch(function(){});
})();
