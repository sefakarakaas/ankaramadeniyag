"use strict";
const $ = selector => document.querySelector(selector);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const groups=['Binek araç yağları','Ağır vasıta yağları','Şanzıman yağları','Hidrolik yağlar','Gresler','Endüstriyel yağlar','Motosiklet ve bahçe','Antifriz ve bakım'];
const order=[0,1,3,4,2,5,6,7];
const q=$('#query'), cat=$('#cat'), brand=$('#brand'), grade=$('#grade'), drawer=$('#drawer'), note=$('#note');
const options=$('#options'), links=$('#links'), menu=$('#productMenu'), hamb=$('#hamb');
const labels=['motor yağı otomobil hafif ticari','motor yağı kamyon tır dizel','şanzıman dişli diferansiyel','iş makineleri hidrolik yağ','gres','sanayi','motor yağı motosiklet zincir','antifriz bakım adblue'];
const normalize=value=>value.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const rows=products.map(([g,type,b,name,photo,id])=>{
 const group=Math.min(7,g);
 if(g===8 && !/antif|coolant/i.test(name))type=/DOT/.test(name)?'Fren hidroliği':'Diğer bakım ürünleri';
 if(g===7)type='AdBlue';
 type=type.replace(/(\dW)(\d)/g,'$1-$2');
 return {id,group,type,b,name,photo:photo?'/'+photo:'',brand:b==='Mobil 1'?'Mobil':b,search:normalize([b,name,type,groups[group],labels[group],b==="Total"?"TotalEnergies Total 2TZ":""].join(' '))};
});
// Preserve saved quote IDs when products are retired or reordered.
const byId=Object.fromEntries(rows.map(row=>[row.id,row]));
const units=['Koli','Teneke','Varil','Kova','IBC','Litre','Kg'];
const storageKey='amy-wholesale-v1';
let cart={}, limit=12;
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const [id,item] of Object.entries(data)){
  if(Number.isInteger(+id)&&byId[id]&&Number.isInteger(item.qty)&&item.qty>0&&item.qty<=99999&&units.includes(item.unit))cart[id]=item;
 }
}catch{}
function toggleProducts(open){
 options.hidden=!open;
 menu.setAttribute('aria-expanded',open);
}
function toggleMenu(open){
 links.classList.toggle('open',open);
 hamb.setAttribute('aria-expanded',open);
 hamb.innerHTML=icon(open?'close':'menu');
 if(!open)toggleProducts(false);
}
menu.onclick=()=>toggleProducts(options.hidden);
hamb.onclick=()=>toggleMenu(!links.classList.contains('open'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!options.hidden){toggleProducts(false);menu.focus()}
  else if(links.classList.contains('open')){toggleMenu(false);hamb.focus()}
 }
});
document.addEventListener('click',e=>{
 if(!e.target.closest('.drop'))toggleProducts(false);
 // Simge tıklamada yeniden çizildiği için yol, olay anındaki hâliyle denetlenir.
 if(!e.composedPath().some(n=>n===links||n===hamb)||e.target.closest('nav a'))toggleMenu(false);
 const groupBtn=e.target.closest('[data-cat]'), brandBtn=e.target.closest('[data-brand]');
 if(groupBtn||brandBtn){
  toggleMenu(false);
  browse(groupBtn?.dataset.cat||'all',brandBtn?.dataset.brand||'');
 }
 if(e.target.closest('[data-quote]'))openQuote();
 const add=e.target.closest('[data-add]');
 if(add){
  const id=add.dataset.add;
  if(cart[id]){if($('#spec').open)$('#spec').close();openQuote();return}
  const g=byId[id].group;
  const unit=['Koli','Teneke','Teneke','Varil','Kova','Varil','Koli','Koli'][g];
  cart[id]={qty:unit==='Koli'?5:1,unit};
  persist();
 }
});
if(q)$('#groups').innerHTML=order.map((g,i)=>'<button class="group" data-cat="'+g+'"><img src="group-'+i+'.webp" alt="" loading="lazy">'+groups[g]+'</button>').join('');
options.innerHTML='<button data-cat="all">Tüm ürünler</button>'+order.map(g=>'<button data-cat="'+g+'">'+groups[g]+'</button>').join('');
if(q){cat.add(new Option('Tüm ürün grupları','all'));
order.forEach(g=>cat.add(new Option(groups[g],g)));}
function setSelect(el,title,values){
 const prev=el.value;
 el.replaceChildren(new Option(title,''));
 [...new Set(values)].sort((a,b)=>a.localeCompare(b,'tr',{numeric:true})).forEach(v=>el.add(new Option(v,v)));
 if(values.includes(prev))el.value=prev;
}
function updateSelects(){
 const sub=rows.filter(r=>cat.value==='all'||r.group===+cat.value);
 setSelect(brand,'Tüm markalar',sub.map(r=>r.brand));
 setSelect(grade,'Tip veya viskozite',sub.filter(r=>!brand.value||r.brand===brand.value).map(r=>r.type));
}
function view(show){
 $('#overview').hidden=show;
 $('#results').hidden=!show;
 $('#heading').textContent=show?'Ürün kataloğu':'Ürün grupları';
}
function browse(category='all',maker=''){
 if(!q){location.assign('/?grup='+encodeURIComponent(category)+'#urunler');return}
 q.value='';cat.value=category;brand.value='';grade.value='';
 updateSelects();brand.value=maker;updateSelects();render();
 $('#urunler').scrollIntoView();
}
function reset(){
 q.value='';cat.value='all';brand.value='';grade.value='';updateSelects();
}
function overview(){
 reset();view(false);$('#urunler').scrollIntoView();
}
if(q){
updateSelects();
q.oninput=()=>{
 if(!q.value&&cat.value==='all'&&!brand.value&&!grade.value){view(false);return}
 render();
};
q.onkeydown=e=>{if(e.key==='Enter'){render();$('#urunler').scrollIntoView();q.blur()}};
cat.onchange=()=>{brand.value='';grade.value='';updateSelects();render()};
brand.onchange=()=>{updateSelects();render()};
grade.onchange=()=>render();
$('#back').onclick=overview;
$('#clear').onclick=()=>{reset();render()};
$('#more').onclick=()=>render(limit+12);
const param=new URLSearchParams(location.search).get('grup');
if(param==='all'||/^[0-7]$/.test(param||''))browse(param);
}
function render(max=12){
 view(true);limit=max;
 const terms=q.value.trim().replace(/\b2\s*t\s*z\b/ig,'2tz').split(/\s+/).map(normalize);
 const result=rows.filter(r=>(cat.value==='all'||r.group===+cat.value)&&(!brand.value||r.brand===brand.value)&&(!grade.value||r.type===grade.value)&&terms.every(term=>r.search.includes(term)));
 $('#total').textContent=result.length+' ürün';
 $('#entries').innerHTML=result.slice(0,limit).map(r=>'<article class="entry"><a class="productOpen" data-spec="'+r.id+'" href="/'+detailsById[r.id][0]+'/">'+
 (r.photo?'<img loading="lazy" src="'+r.photo+'" alt="">':'<img loading="lazy" class="groupFallback" src="/group-'+[0,1,4,2,3,5,6,7][r.group]+'.webp" alt="">' )+
 '<small>'+r.b+'</small><h3>'+r.name+'</h3><span class="under">Teknik bilgiler</span></a><button data-add="'+r.id+'" class="btn" aria-label="'+r.b+' '+r.name+' teklif listesi"></button></article>').join('')||
 '<div class="empty"><h3>Eşleşen ürün bulunamadı</h3><p>Aramayı değiştirin veya aradığınız ürünü teklif notuna yazın.</p><button class="btn line" data-quote>Teklif isteyin</button></div>';
 $('#more').hidden=result.length<=limit;
 updateButtons();
}
function updateButtons(){
 $('#count').textContent=Object.keys(cart).length;
 document.querySelectorAll('[data-add]').forEach(btn=>{
  const added=!!cart[btn.dataset.add],row=byId[btn.dataset.add];
  btn.className='btn '+(added?'dark':btn.closest('.entry')?'line':'gold');
  btn.innerHTML=added?icon('tick')+'Listede':icon('plus')+'Listeye ekle';
  btn.ariaLabel=row.b+' '+row.name+(added?' listede, teklif listesini aç':' listeye ekle');
 });
}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}
 updateButtons();message();
}
function message(){
 const parts=['Merhaba, toptan fiyat teklifi almak istiyorum.'];
 for(const [id,{qty,unit}] of Object.entries(cart)){
  const p=byId[id];parts.push('• '+p.b+' '+p.name+' — '+qty+' '+(unit==='IBC'?unit:unit.toLocaleLowerCase('tr')));
 }
 const methods=[...document.querySelectorAll('[name=payment]:checked')].map(c=>c.value);
 if(methods.length)parts.push('','Ödeme tercihlerim: '+methods.join(' + '));
 if($('#payInfo').value.trim())parts.push('Ödeme notu: '+$('#payInfo').value.trim());
 if(note.value.trim())parts.push('',note.value.trim());
 $('#send').href='https://wa.me/905015421422?text='+encodeURIComponent(parts.join('\n'));
}
function renderList(){
 $('#items').innerHTML=Object.entries(cart).map(([id,item])=>{
  const p=byId[id];
  return '<div class="selected" data-id="'+id+'">'+(p.photo?'<img src="'+p.photo+'" alt="">':'')+
   '<div><small>'+p.b+'</small><h3>'+p.name+'</h3><div class="edit"><input aria-label="Miktar" type="number" inputmode="numeric" min="1" max="99999" step="1" value="'+item.qty+'"><select aria-label="Birim">'+units.map(u=>'<option '+(u===item.unit?'selected':'')+'>'+u+'</option>').join('')+'</select><button class="remove">Kaldır</button></div></div></div>';
 }).join('')||'<p class="intro">Listeniz boş. Katalogdan ürün seçin veya ihtiyacınızı aşağıya yazın.</p>';
 message();
}
function openQuote(){
 renderList();drawer.showModal();$('.drawercontent').scrollTop=0;
}
$('#items').oninput=e=>{
 const item=cart[e.target.closest('[data-id]').dataset.id];
 if(e.target.matches('select'))item.unit=e.target.value;
 else item.qty=Math.min(99999,Math.max(1,Math.round(Number(e.target.value)||1)));
 persist();
};
$('#items').onchange=e=>{
 if(e.target.matches('input'))e.target.value=cart[e.target.closest('[data-id]').dataset.id].qty;
};
$('#items').onclick=e=>{
 if(e.target.matches('.remove')){
  delete cart[e.target.closest('[data-id]').dataset.id];persist();renderList();
 }
};
$('#pick').onclick=()=>{
 drawer.close();
 if(!q){location.assign('/#urunler');return}
 if($('#results').hidden)overview();
 else $('#urunler').scrollIntoView();
};
drawer.querySelector('.close').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
const inputs=[...document.querySelectorAll('[name=payment]')];
const remember=()=>{
 try{sessionStorage.setItem('amy-request',JSON.stringify([inputs.filter(x=>x.checked).map(x=>x.value),$('#payInfo').value,note.value]))}catch{}
 message();
};
try{
 const [chosen,info,body]=JSON.parse(sessionStorage.getItem('amy-request')||'[[],"",""]');
 inputs.forEach(input=>input.checked=chosen.includes(input.value));
 $('#payInfo').value=info;note.value=body;
}catch{}
inputs.forEach(input=>input.onchange=remember);
note.oninput=$('#payInfo').oninput=remember;
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
  cart=Object.fromEntries(Object.entries(saved).filter(([id,item])=>Object.hasOwn(byId,id)&&Number.isInteger(item.qty)&&item.qty>0&&item.qty<=99999&&units.includes(item.unit)));
  const [methods,info,body]=JSON.parse(sessionStorage.getItem('amy-request')||'[[],"",""]');
  inputs.forEach(c=>c.checked=methods.includes(c.value));$('#payInfo').value=info;note.value=body;
  updateButtons();if(drawer.open)renderList();
 }catch{}
});
updateButtons();
const spec=$('#spec');
spec.querySelector('.exit').onclick=()=>spec.close();
spec.onclick=e=>{if(e.target===spec){const box=spec.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)spec.close()}};
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-spec]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();
  const id=a.dataset.spec;
  $('#specinner').innerHTML='<div class="productGrid">'+detailsById[id][1]+'<div class="specActions"><button data-add="'+id+'"></button><a class="btn line" href="'+a.getAttribute('href')+'">Ürün sayfasını aç</a></div></div>';
  updateButtons();spec.showModal();spec.scrollTop=0;
 }
 const cp=e.target.closest('[data-copy]');
 if(cp){
  try{await navigator.clipboard.writeText(location.href);cp.textContent='Bağlantı kopyalandı';setTimeout(()=>cp.textContent='Bağlantıyı kopyala',2400)}
  catch{prompt('Ürün veya yazı bağlantısı',location.href)}
 }
});
if($('#postQuery')){
 const list=[...document.querySelectorAll('.post')],topic=$('#topic'),search=$('#postQuery');
 const editionSelect=$('#edition');
 const selection=new URLSearchParams(location.search).get('secim');
 if(selection==='yeni'||selection==='hesaplama')editionSelect.value=selection==='yeni'?'recent':'calculator';
 let size=12;
 function filterPosts(more=false){
  size=more?size+12:12;
  let n=0;
  const terms=search.value.trim().split(/\s+/).map(normalize);
  const edition=editionSelect.value;
  const url=new URL(location.href);
  if(edition)url.searchParams.set('secim',edition==='recent'?'yeni':'hesaplama');
  else url.searchParams.delete('secim');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
  list.forEach(post=>{
   const text=normalize(post.textContent);
   const selected=!edition||(edition==='recent'?post.dataset.recent==='true':!!post.querySelector('.toolTag'));
   const hit=selected&&(!topic.value||topic.value===post.dataset.topic)&&terms.every(t=>text.includes(t));
   post.hidden=!hit||++n>size;
  });
  $('#postCount').textContent=n+' yazı';
  $('#noPost').hidden=n!==0;
  $('#postMore').hidden=n<=size;
 }
 search.oninput=topic.onchange=$('#edition').onchange=()=>filterPosts();
 $('#postMore').onclick=()=>filterPosts(true);
 $('#resetPost').onclick=()=>{topic.value='';$('#edition').value='';search.value='';filterPosts()};
 filterPosts();
}
if($('#indexQuery')){
 $('#indexQuery').oninput=e=>{
  const words=e.target.value.replace(/2\s*t\s*z/ig,'2tz').trim().split(/\s+/).map(normalize);
  let count=0;
  document.querySelectorAll('.indexList section').forEach(el=>{
   let hits=0;
   el.querySelectorAll('[data-spec]').forEach(a=>{
    const ok=words.every(t=>byId[a.dataset.spec].search.includes(t));
    a.parentElement.hidden=!ok;if(ok)hits++;
   });
   el.hidden=hits===0;count+=hits;
  });
  $('#nothing').hidden=count>0;
 };
}
if($('#mapLoad'))$('#mapLoad').onclick=()=>{
 const frame=document.createElement('iframe');
 frame.title='Ostim 1229. Sokak No: 7, Yenimahalle / Ankara';
 frame.src=$('.map').dataset.map;frame.allowFullscreen=true;
 $('.map').replaceChildren(frame);
};
