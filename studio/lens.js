// A narrow strip samples only the left margin of the photograph.
const box=document.querySelector('.portrait'), img=box.querySelector('img'), c=box.querySelector('canvas'), g=c.getContext('2d');
let y=0,target=0,v=0,frame=0,active=false,strength=0;
function paint(){
 frame=0;
 if(!img.naturalWidth)return;
 const h=box.clientHeight,w=box.clientWidth,b=Math.round(w*.19);
 if(c.width!==b||c.height!==h){c.width=b;c.height=h;c.style.width=b+'px'}
 g.clearRect(0,0,b,h);
 v=(v+(target-y)*.09)*.72;y+=v;strength+=((active?1:0)-strength)*.13;
 const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 const sx=(img.naturalWidth-w/scale)*.5,sy=(img.naturalHeight-h/scale)*.3;
 for(let i=Math.max(0,Math.floor(y-160));i<Math.min(y+160,h);i+=2){
   const t=(i-y)/160,r=Math.sqrt(1-t*t),width=b*r*strength;
   const offset=(1-r)*width*.22;
   g.drawImage(img,sx+offset/scale,sy+Math.max(0,i-t*24*r)/scale,width*.8/scale,2/scale,0,i,width,2);
   g.fillStyle='rgba(255,236,200,'+(.35*r*strength)+')';g.fillRect(width-2,i,2,2);
 }
 if(Math.abs(target-y)+Math.abs(v)+Math.abs((active?1:0)-strength)>.01)frame=requestAnimationFrame(paint);
}
function set(on){active=on;if(!frame)frame=requestAnimationFrame(paint)}
const hero=box.parentNode;
hero.onpointermove=e=>{target=e.clientY-box.getBoundingClientRect().top;set(!matchMedia('(prefers-reduced-motion: reduce)').matches)};
hero.onpointerleave=()=>set(false);
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting){cancelAnimationFrame(frame);frame=0;g.clearRect(0,0,c.width,c.height)}}).observe(box);
