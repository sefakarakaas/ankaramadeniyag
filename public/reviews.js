(()=>{
 const root=$('.journey'),cards=[...document.querySelectorAll('.voice')],track=$('.window'),truck=$('#truck'),popup=$('#fullReview'),play=$('#playVoice'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduce.matches,shown=false,hovered=false,active=null,dragged=false,focus=false;
 let last=0,offset=0,target=null,gap=340,width=0,base=0,phase=0,truckPos=0,aim=null,readingTime=0,frame=0;
 const mod=(n,size)=>((n%size)+size)%size;
 function measure(){
  width=track.clientWidth;gap=cards[0].offsetWidth+20;base=(width-cards[0].offsetWidth)/2;
  if(!last)truckPos=width*.28;
  if(width<680)offset=Math.round(offset);
  paint();
 }
 function paint(){
  cards.forEach((card,i)=>{
   const delta=mod(i-offset+cards.length/2,cards.length)-cards.length/2;
   const x=base+delta*gap;
   const visible=x+gap>0&&x<width;
   card.style.visibility=visible?'visible':'hidden';
   card.tabIndex=Math.abs(delta)<=.5?0:-1;
   if(visible)card.style.transform='translate3d('+x+'px,'+(i%2?14:-5)+'px,0)';
  });
  const size=truck.offsetWidth;
  truck.style.transform='translate3d('+Math.min(width-size,Math.max(0,truckPos))+'px,0,0)';
  $('.road').style.setProperty('--lane',(-phase*63%77)+'px');
  $('.skyline').style.backgroundPosition='calc(50% - '+(phase*12)+'px) bottom';
 }
 function run(now){
  frame=0;
  if(!shown)return;
  const dt=Math.min((now-last)/1000,.045);last=now;
  const auto=!paused&&!active&&!hovered&&!focus&&!popup.open&&!document.hidden&&!document.querySelector('dialog[open]');
  if(target!==null){
   offset+=(target-offset)*(reduce.matches?1:1-Math.exp(-13*dt));
   if(Math.abs(target-offset)<.001){offset=target;target=null}
   }else if(auto){
   if(width<680){
    readingTime+=dt;
    if(readingTime>=6){target=Math.round(offset)+1;readingTime=0}
   }else offset+=dt*26/gap;
  }
  if(auto)phase+=dt;
  if(!paused&&!popup.open&&!active){
   const destination=aim===null?(width-truck.offsetWidth)*(.5+.34*Math.sin(phase*.46-.6)):aim;
   truckPos+=(destination-truckPos)*(1-Math.exp(-5*dt));
  }
  paint();
  if(auto||target!==null||(!paused&&!popup.open&&aim!==null&&Math.abs(aim-truckPos)>.3))wake();
 }
 function wake(){if(shown&&!frame)frame=requestAnimationFrame(run)}
 function label(){play.textContent=paused?'Oynat':'Duraklat';play.setAttribute('aria-pressed',String(paused))}
 function step(dir){readingTime=0;target=Math.round(target??offset)+dir;wake()}
 $('#prevVoice').onclick=()=>step(-1);$('#nextVoice').onclick=()=>step(1);
 play.onclick=()=>{paused=!paused;label();wake()};
 popup.querySelector('.exit').onclick=()=>popup.close();
 popup.onclick=e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}};
 popup.onclose=()=>{hovered=track.querySelector('.voice:hover')!==null;wake()};
 function openReview(i){
  const card=cards[i];
  $('#customer').textContent=card.querySelector('b').textContent;
  popup.querySelector('blockquote').textContent=card.querySelector('.quoteText').textContent;
  $('#reviewNumber').textContent=(i+1)+' / '+cards.length;
  popup.showModal();
 }
 root.onpointermove=e=>{
  if(e.pointerType==='mouse'){
   const x=e.clientX-root.getBoundingClientRect().left;
   aim=Math.max(0,Math.min(width-truck.offsetWidth,x-truck.offsetWidth/2));wake();
  }
 };
 root.onpointerleave=()=>{aim=null;hovered=false;wake()};
 cards.forEach((card,i)=>{
  card.onpointerenter=e=>{if(e.pointerType==='mouse')hovered=true};
  card.onpointerleave=()=>{hovered=false;wake()};
  card.onclick=e=>{if(dragged&&e.detail){dragged=false;return}openReview(i)};
  card.onfocus=()=>{focus=card.matches(':focus-visible')};
  card.onblur=()=>{focus=false;wake()};
 });
 track.onpointerdown=e=>{if(e.button!==0)return;dragged=false;target=null;active={x:e.clientX,start:offset,id:e.pointerId};};
 track.onpointermove=e=>{
  if(!active||e.pointerId!==active.id)return;
  let dx=e.clientX-active.x;
  if(!dragged&&Math.abs(dx)>6){dragged=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging')}
  if(dragged){offset=active.start-dx/gap;paint()}
 };
 function end(e){if(!active||active.id!==e.pointerId)return;if(dragged){target=Math.round(offset);readingTime=0}active=null;track.classList.remove('dragging');wake()}
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
 track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();offset+=e.deltaX/gap;target=null;paint()}},{passive:false});
 $('.reviews').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
 window.addEventListener('focus',wake);
 document.addEventListener('visibilitychange',wake);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',wake));
 new ResizeObserver(measure).observe(track);
 new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;wake()}).observe(root);
 measure();label();
})();
