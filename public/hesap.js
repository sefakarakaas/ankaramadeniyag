(()=>{
 const form=document.querySelector('.estimate');
 if(!form)return;
 const number=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}),f=x=>number.format(x),available=(a,b)=>Math.max(0,a-b);
 const ceil=n=>Math.ceil(Number(n.toFixed(9)));
 const methods={
  koli:(n,l,stock,box)=>{
   const need=available(n*l,stock),qty=ceil(need/box);
   return 'Sipariş ihtiyacı '+qty+' koli. Net açık '+f(need)+' L. İş sonunda kalan '+f(Math.max(0,stock+qty*box-n*l))+' L.';
  },
  esik:(daily,days,reserve)=>'Sipariş eşiği '+f(daily*(days+reserve))+' L. Bunun '+f(daily*days)+' litresi normal teslim süresini, '+f(daily*reserve)+' litresi gecikme payını karşılar.',
  gun:(stock,booked,daily)=>booked>stock?'Ayrılmış işler için '+f(booked-stock)+' L eksik.':'Serbest miktar '+f(stock-booked)+' L. Yaklaşık '+f((stock-booked)/daily)+' iş günü yeter.',
  varil:(a,b,c,d)=>{
   const gap=a/b-c/d;
   return 'A teklifi '+f(a/b)+' TL/L, B teklifi '+f(c/d)+' TL/L. '+(Math.abs(gap)<1e-8?'Litre fiyatları eşit.':(gap>0?'B':'A')+' teklifinin litre fiyatı '+(Math.abs(gap)<.005?'0,01 TL’den az':f(Math.abs(gap))+' TL')+' daha düşük.');
  },
  gres:(lines,points,count,grams,box)=>{
   const total=lines*points*count*grams/1000,n=ceil(total/box);
   return 'Aylık ihtiyaç '+f(total)+' kg. Stok yoksa '+n+' kova gerekir. Kalan miktar '+f(n*box-total)+' kg.';
  },
  adblue:(a,b,c,d)=>{
   const first=1000*a/b,next=1000*c/d;
   return '1.000 km başına ilk dönem '+f(first)+' L, ikinci dönem '+f(next)+' L.'+(first?' Değişim %'+f((next/first-1)*100)+'.':'');
  },
  transfer:(stock,reserved,need)=>{
   const n=Math.min(available(stock,reserved),need);
   return 'Aktarılabilecek miktar '+n+' koli. Alıcı şubenin kalan açığı '+(need-n)+' koli.'+(reserved>stock?' Gönderen şubenin de '+(reserved-stock)+' koli eksiği var.':'');
  },
  sayim:(start,incoming,spent,actual)=>{
   const planned=start+incoming-spent,diff=actual-planned;
   if(planned<0)return 'Çıkış, açılış ve giriş toplamını aşıyor. Kayıtları kontrol edin.';
   return 'Beklenen stok '+f(planned)+' L. '+(Math.abs(diff)<1e-8?'Sayım ile kayıt eşleşiyor.':'Sayımda '+f(Math.abs(diff))+' L '+(diff<0?'eksik':'fazla')+' var.');
  },
  paket:(boxes,qty,size)=>'Toplam '+f(boxes*qty)+' bidon ve '+f(boxes*qty*size)+' litre. Her kolide '+f(qty*size)+' litre var.',
  saat:(a,b,c,d)=>'100 çalışma saati başına ilk makine '+f(a/b*100)+' L, ikinci makine '+f(c/d*100)+' L. Aradaki fark '+f(Math.abs(a/b-c/d)*100)+' L.'
 };
 const fields=[...form.querySelectorAll('input')],answer=form.querySelector('output');
 function calculate(){
  const values=fields.map(el=>Number(el.value.trim().replace(',','.')));
  const invalid=fields.map((el,i)=>{
   const val=values[i];
   const err=!/^\d+(?:[,.]\d{1,4})?$/.test(el.value.trim())||!Number.isFinite(val)||val<Number(el.dataset.min)||val>1e8||(el.inputMode==='numeric'&&!Number.isInteger(val));
   el.setAttribute('aria-invalid',String(err));return err;
  }).some(Boolean);
  if(invalid){answer.textContent='İşaretli alanı kontrol edin. Ondalıklı miktarları 4,5 şeklinde yazın.';return}
  answer.textContent=methods[form.dataset.tool](...values);
 }
 form.oninput=calculate;
 form.onsubmit=e=>{e.preventDefault();calculate()};
 form.onreset=()=>requestAnimationFrame(calculate);
 calculate();
})();
