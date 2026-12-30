(() => {
 const $ = s => document.querySelector(s);
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const navigation=$('#site-nav'), menuButton=$('.menu-toggle');
 const all = s => Array.from(document.querySelectorAll(s));
 const shelf = $('.collection'), cinema = $('#cinema'), film = cinema.querySelector('video');
 const url = new URL(location.href);
 let group = url.searchParams.get('group') || '0', mode = url.searchParams.get('view') || 'wall';
 if(!['strip','list','wall'].includes(mode)) mode='wall';
 if(!/^[0-9]$/.test(group)) group='0';
 $('.tools').hidden=false;
 function update(save){
   shelf.dataset.view=mode;
   shelf.dataset.filter=group;
   $('.rail').hidden=mode!=='strip';
   all('[data-k]').forEach(el=>el.hidden=group!=='0'&&!el.dataset.k.split(' ').includes(group));
   all('[data-group],[data-layout]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.group===group||el.dataset.layout===mode)));
   $('.shelf>small').textContent='作品库　/　'+all('[data-k]:not([hidden])').length+' 项';
   if(save){
     shelf.scrollLeft=0;
     const current=new URL(location.href);
     current.searchParams.set('group',group);current.searchParams.set('view',mode);
     current.hash='work-reel';
     history.replaceState(null,'',current);
     if(!reduceMotion.matches) shelf.animate([{opacity:.76},{opacity:1}],250);
   }
 }
 update(false);
 $('.tools').onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   mode=btn.dataset.layout||mode;group=btn.dataset.group||group;update(true)
 };
 all('.offers a').forEach(a=>a.onclick=()=>{mode='wall';group='0';update(true)});
 const move=d=>shelf.scrollBy({left:shelf.clientWidth*.8*d,behavior:reduceMotion.matches?'instant':'smooth'});
 all('.rail button').forEach((a,i)=>a.onclick=()=>move(i?1:-1));
 shelf.onkeydown=e=>{if(mode==='strip'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
 let down=null,drag=false;
 shelf.ondragstart=e=>{if(mode==='strip')e.preventDefault()};
 shelf.onpointerdown=e=>{drag=false;if(mode==='strip'&&e.pointerType==='mouse'&&e.button===0)down=[e.clientX,shelf.scrollLeft]};
 shelf.onpointermove=e=>{if(!down)return;const dx=down[0]-e.clientX;if(Math.abs(dx)>5){drag=true;shelf.setPointerCapture(e.pointerId);shelf.scrollLeft=down[1]+dx}};
 window.addEventListener('pointerup',()=>{down=null});
 shelf.onpointercancel=()=>{down=null;drag=false};
 document.addEventListener('click',e=>{
   if(drag&&shelf.contains(e.target)&&e.detail){drag=false;e.preventDefault();return}
   const link=e.target.closest('[data-movie]') || e.target.closest('article[data-k] h3 a[href$=".mp4"]')?.closest('article').querySelector('[data-movie]');
   if(!link||!cinema.showModal||e.ctrlKey||e.metaKey)return;
   e.preventDefault();
   cinema.querySelector('strong').textContent=link.getAttribute('aria-label').replace(/^播放/,'');
   film.poster=link.querySelector('img').src;film.src=link.dataset.movie;
   cinema.querySelector('a').href=link.dataset.movie;
   cinema.showModal();film.play().catch(()=>{});
 });
 cinema.onclose=()=>{film.pause();film.removeAttribute('src');film.load()};
 cinema.onclick=e=>{if(e.target===cinema)cinema.close()};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('is-open')){menuButton.click();menuButton.focus()}});
 window.addEventListener('pagehide',()=>{if(cinema.open)cinema.close();history.replaceState({...history.state,rail:shelf.scrollLeft},'')});
 window.addEventListener('pageshow',()=>{if(mode==='strip')shelf.scrollLeft=history.state?.rail||0});
 if(document.documentElement.dataset.concept==='A') import('./ink-flow.js').catch(()=>console.warn('墨流不可用，保留静态墨纹'));
 if(reduceMotion.matches||!window.gsap)return;
 const coverA=document.documentElement.dataset.concept==='A';
 if(coverA){
   const title=$('#hero-title'), role=title.querySelector('span');
   // Keep the name as one flex item on narrow screens and preserve its accessible name.
   title.setAttribute('aria-label',title.firstChild.textContent+' '+role.textContent);
   const name=document.createElement('b');
   name.textContent=title.firstChild.textContent;
   title.firstChild.replaceWith(name);
   for(const line of [name,role]){
     const parts=line.textContent.match(/AI |./gu);
     line.replaceChildren(...parts.map((part,i)=>{
       const glyph=document.createElement('i');
       glyph.textContent=part;
       glyph.style.setProperty('--order',i);
       return glyph;
     }));
   }
   const hero=$('.opening');
   const enter=()=>hero.classList.add('ink-letters');
   if('IntersectionObserver' in window){
     new IntersectionObserver(([entry])=>{
       hero.classList.toggle('ink-paused',!entry.isIntersecting);
     }).observe(hero);
     const observer=new IntersectionObserver(entries=>{
       for(const entry of entries)if(entry.isIntersecting){
         entry.target.classList.add('ink-heading');
         observer.unobserve(entry.target);
       }
     },{threshold:.18});
     all('main h2,.manifesto-en').forEach(el=>observer.observe(el));
   }
   if(!location.hash)enter();
   else hero.classList.add('ink-settled');
 }
 const skip=$('#skip');
 let first=false;
 try{first=!sessionStorage.wuOpened&&!location.hash;sessionStorage.wuOpened='yes'}catch{}
 if(first && document.documentElement.dataset.concept!=='D'){
   skip.hidden=false;
   const tl=gsap.timeline({onComplete(){skip.hidden=true}});
   const mobile=matchMedia('(max-width:800px)').matches;
   tl.from('.ink',{opacity:0,scale:mobile?1:1.12,duration:.6})
     .from('.logo b',{scale:.6,borderRadius:'50%',duration:.42},.08)
     .fromTo('.portrait img',mobile?{scale:1.045}:{clipPath:'ellipse(12% 18% at 50% 36%)'},mobile?{scale:1,duration:.65,ease:'power2.out'}:{clipPath:'ellipse(105% 105% at 50% 36%)',duration:.95,ease:'power2.out',clearProps:'clipPath'},.15)
     .from('.action',{x:-8,duration:.32},.82);
   if(!coverA)tl.from('.voice h1',{y:14,duration:.5},.52);
   skip.onclick=()=>{tl.progress(1);$('.opening').classList.remove('ink-letters')};
   reduceMotion.addEventListener('change',e=>{if(e.matches)tl.progress(1)});
 }
 if(window.ScrollTrigger&&matchMedia('(min-width:801px)').matches){
   gsap.registerPlugin(ScrollTrigger);
   gsap.fromTo('.featured-image',{clipPath:'inset(8% 18%)'},{clipPath:'inset(0% 0%)',ease:'none',scrollTrigger:{trigger:'.featured-work',start:'top 95%',end:'top 32%',scrub:true}});
 }
 if(matchMedia('(pointer:fine) and (min-width:801px)').matches&&document.documentElement.dataset.concept==='A') import('./lens.js');
})();
