/* The portrait and the three films share one stage. No video prefetch. */
(() => {
 if(!document.documentElement.classList.contains('director')) return;
 const hero=document.querySelector('.opening'), voice=hero.querySelector('.voice');
 const strip=hero.querySelector('.premiere'), films=[...strip.querySelectorAll('a')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const slides=films.map(a=>{
   const work=[...document.querySelectorAll('.collection .still')].find(x=>x.href===a.href);
   return {title:a.querySelector('span').textContent,poster:a.querySelector('img').src,
     summary:work?.closest('article')?.querySelector('p')?.textContent.split('。')[0] || '',
     time:a.querySelector('small').textContent};
 });
 slides[1].summary='秋日庭院里，人物的动作穿过层层屋檐，划开一片静。';
 const controls=document.createElement('div');
 controls.className='cue';
 controls.innerHTML='<button aria-label="上一幕">←</button><span aria-live="polite"></span><button aria-label="下一幕">→</button>';
 strip.prepend(controls);
 const panel=document.createElement('div');
 panel.className='scene';panel.hidden=true;
 panel.innerHTML='<img alt=""><div><small></small><h2></h2><p></p><button class="watch">▶　播放短片</button><button class="back">返回伍老师</button></div>';
 voice.after(panel);
 let current=0;
 const status=controls.querySelector('span');
 function go(n){
   current=(n+films.length+1)%(films.length+1);
   const item=slides[current-1];
   status.textContent='0'+(current+1)+' / 04';
   status.setAttribute('aria-label',status.textContent+' '+(item?.title||'伍老师'));
   films.forEach((a,i)=>a.classList.toggle('on-film',i===current-1));
   voice.inert=!!item;
   hero.classList.toggle('show-film',!!item);
   panel.hidden=!item;
   if(item){
     panel.querySelector('img').src=item.poster;
     panel.querySelector('small').textContent='短片选映　/　'+item.time;
     panel.querySelector('h2').textContent=item.title;
     panel.querySelector('p').textContent=item.summary && item.summary.replace(/。?$/, '。');
   }
   if(!reduced.matches){
     const stage=item?panel:hero.querySelector('.portrait');
     stage.getAnimations().forEach(a=>a.cancel());
     stage.animate([{clipPath:'inset(0 0 0 75%)',opacity:.45},{clipPath:'inset(0)',opacity:1}],{duration:710,easing:'cubic-bezier(.2,.72,.2,1)'});
     (item?panel.querySelector('div'):voice).animate([{transform:'translateY(20px)',opacity:.7},{transform:'none',opacity:1}],{duration:760,easing:'ease-out'});
   }
 }
 status.textContent='01 / 04';
 controls.firstChild.onclick=()=>go(current-1);
 controls.lastChild.onclick=()=>go(current+1);
 panel.querySelector('.watch').onclick=()=>films[current-1].click();
 panel.querySelector('.back').onclick=()=>{go(0);controls.lastChild.focus({preventScroll:true})};
 hero.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));
     if(!hero.contains(document.activeElement)||voice.contains(e.target)||panel.contains(e.target))controls.lastChild.focus({preventScroll:true});
   }
   if(e.key==='Escape'&&current)panel.querySelector('.back').click();
 });
 const heading=voice.querySelector('h1');
 const name=heading.firstChild;
 const run=document.createElement('b');
 heading.setAttribute('aria-label',name.textContent+' '+heading.querySelector('span').textContent);
 for(const glyph of name.textContent){
   const letter=document.createElement('i');letter.textContent=glyph;run.append(letter);
 }
 name.replaceWith(run);
 if(!window.gsap)return;
 const mm=gsap.matchMedia();
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
   if(!location.hash){
     gsap.timeline({defaults:{ease:'power3.out'}})
       .from('.portrait img',{scale:1.085,duration:1.65})
       .from('.credo',{x:-20,opacity:.65,duration:.72},.08)
       .from(run.children,{yPercent:44,rotation:4,opacity:.65,stagger:.07,duration:.95},.16)
       .from(['#hero-title span','.voice .lead','.action'],{y:18,opacity:.72,stagger:.1,duration:.8},.42)
       .from(films,{clipPath:'inset(0 80% 0 0)',stagger:.08,duration:.75},.48);
   }
   if(!window.ScrollTrigger)return;
   gsap.registerPlugin(ScrollTrigger);
   gsap.utils.toArray('.section-heading h2,.shelf h2,.making h2,#contact-title').forEach(el=>{
     gsap.from(el,{scrollTrigger:{trigger:el,start:'top 90%',once:true},y:30,opacity:.7,duration:.85,ease:'power3.out'});
   });
   gsap.utils.toArray('.screens a,.work-pair article,.workflow-teaser img,.offers details').forEach(el=>{
     gsap.from(el,{scrollTrigger:{trigger:el,start:'top 94%',once:true},clipPath:'inset(0 0 22% 0)',y:17,duration:.86,ease:'power3.out'});
   });
 });
 mm.add('(prefers-reduced-motion: no-preference) and (min-width:801px) and (pointer:fine)',()=>{
   const img=hero.querySelector('.portrait img');
   const x=gsap.quickTo(img,'x',{duration:.82,ease:'power3.out'}),y=gsap.quickTo(img,'y',{duration:.82,ease:'power3.out'});
   const move=e=>{x((e.clientX/innerWidth-.5)*16);y((e.clientY/innerHeight-.5)*12)};
   const reset=()=>{x(0);y(0)};
   hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',reset);
   return ()=>{hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset)};
 });
 if(matchMedia('(min-width:801px)').matches&&!reduced.matches)import('./ink-flow.js').catch(()=>{});
})();
