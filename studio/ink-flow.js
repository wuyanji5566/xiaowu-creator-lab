// Ink filaments moving through two travelling eddies. No video or image displacement.
const hero = document.querySelector('.opening');
const paper = document.createElement('canvas');
paper.className = 'ink-stream';
paper.setAttribute('aria-hidden','true');
const ctx = paper.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 800px)');
const {sin,cos,exp,PI} = Math;
let visible = false, frame = 0, last = 0, time = 0;

function draw(t) {
  const w = paper.width, h = paper.height;
  ctx.clearRect(0,0,w,h);
  const n = narrow.matches ? 76 : 116;
  const phase = t*.46;
  const eddies = [
    [.21+.12*sin(phase),.63+.09*cos(phase),1.6+.6*sin(t*.7)],
    [.73+.14*sin(phase-.9),.52+.13*cos(phase),-1.8+.65*cos(t*.8)]
  ];
  // Build a soft wash and finer fibres from the same continuous stream.
  for(let layer=0;layer<3;layer++){
    const size = layer===0 ? 12 : layer===1 ? 3 : .75;
    ctx.lineWidth = size*h/190;
    ctx.strokeStyle = layer===0 ? '#886d4c' : '#2a241f';
    const count = layer===2 ? n : 28;
    for(let j=0;j<count;j++){
      const f = j/(count-1)*2-1;
      const seed = sin(j*163.72+layer);
      ctx.globalAlpha = (layer===0 ? .035 : layer===1 ? .058 : .105)*(1-.77*f*f)*(.8+.2*seed);
      ctx.beginPath();
      for(let k=-12;k<=152;k++){
        let x=k/140;
        const a=10*x-t*.76;
        const spread=.16+.074*cos(a*1.4+f)+.035*sin(24*x-t);
        let y=.64+.127*sin(a+f*.84)+.064*sin(19*x-t*1.06+f)
            +spread*f+.021*sin(32*x-t+f*4+seed)+.012*sin(60*x-t*1.5+seed*6)
            +layer*.026-.42*x**6;
        for(const [cx,cy,power] of eddies){
          const dx=(x-cx)*w/h,dy=y-cy;
          const angle=power*exp(-8*(dx*dx+dy*dy));
          x=cx+(dx*cos(angle)-dy*sin(angle))*h/w;
          y=cy+dx*sin(angle)+dy*cos(angle);
        }
        ctx.lineTo(x*w,y*h);
      }
      ctx.stroke();
    }
  }
}
function tick(now){
  frame=requestAnimationFrame(tick);
  if(now-last < (narrow.matches?40:32))return;
  time+=Math.min(64,now-last)/1000;
  last=now;
  draw(time);
}
function sync(){
  cancelAnimationFrame(frame);
  const container = narrow.matches ? hero.querySelector('.voice') : hero;
  if(paper.parentNode!==container) container.prepend(paper);
  const enabled = !motion.matches;
  hero.classList.toggle('flowing',enabled);
  paper.hidden=!enabled;
  if(!enabled||!visible||document.hidden)return;
  const dpr=Math.min(devicePixelRatio,1.5);
  paper.width=Math.round(paper.clientWidth*dpr);
  paper.height=Math.round(paper.clientHeight*dpr);
  last=performance.now();
  draw(time);
  frame=requestAnimationFrame(tick);
}
if(ctx && 'IntersectionObserver' in window){
  hero.prepend(paper);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
}
