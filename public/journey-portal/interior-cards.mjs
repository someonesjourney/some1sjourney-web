const pointerOK=matchMedia('(hover: hover) and (pointer: fine)'),noPointerMotion=matchMedia('(prefers-reduced-motion: reduce)');
const waveCards=[...document.querySelectorAll('img.is-interior-card')];
const visibleWaveCards=new Set();let nearestWaveCard=null,waveMove=0,wavePointer=null;
waveCards.forEach((img,i)=>{
 img.classList.add('card-in-motion');
 img.style.setProperty('--float-cycle',(4.1+(i%7)*.23).toFixed(2)+'s');
 img.style.setProperty('--float-phase',(-((i*7)%17)*.27).toFixed(2)+'s');
});
const waveVis=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 target.classList.toggle('card-on-screen',isIntersecting);
 if(isIntersecting)visibleWaveCards.add(target);else visibleWaveCards.delete(target);
 if(!isIntersecting&&nearestWaveCard===target)resetWavePointer();
}),{threshold:.01});
waveCards.forEach(i=>waveVis.observe(i));
function resetWavePointer(){
 if(waveMove)cancelAnimationFrame(waveMove);
 waveMove=0;wavePointer=null;
 if(!nearestWaveCard)return;
 nearestWaveCard.classList.remove('card-pointer-near');
 ['--card-dx','--card-dy','--card-rx','--card-ry'].forEach(k=>nearestWaveCard.style.removeProperty(k));
 nearestWaveCard=null;
}
function paintWavePointer(){
 waveMove=0;if(!wavePointer)return;
 const {x,y,dialog}=wavePointer;
 let best=null,low=Infinity;
 for(const i of visibleWaveCards){
  if((i.closest('dialog')||null)!==dialog)continue;
  const area=i.parentElement.getBoundingClientRect();
  if(area.width<20||area.height<20)continue;
  const dx=Math.max(0,area.left-x,x-area.right),dy=Math.max(0,area.top-y,y-area.bottom);
  const distance=Math.hypot(dx,dy),reach=Math.min(85,Math.max(38,area.width*.24));
  if(distance>reach)continue;
  const inner=Math.hypot((x-area.left-area.width/2)/area.width,(y-area.top-area.height/2)/area.height);
  const score=distance+inner*12;
  if(score<low){low=score;best={i,area,distance,reach};}
 }
 if(!best){resetWavePointer();return;}
 const newPointer=wavePointer;
 if(nearestWaveCard!==best.i){resetWavePointer();nearestWaveCard=best.i;wavePointer=newPointer;}
 const {area,distance,reach}=best;
 const fx=clampLight((x-area.left-area.width/2)/(area.width/2),-1,1);
 const fy=clampLight((y-area.top-area.height/2)/(area.height/2),-1,1);
 const power=(1-distance/reach)**.8;
 const img=nearestWaveCard;
 img.classList.add('card-pointer-near');
 img.style.setProperty('--card-rx',(-6*fy*power).toFixed(2)+'deg');
 img.style.setProperty('--card-ry',(7*fx*power).toFixed(2)+'deg');
 img.style.setProperty('--card-dx',(5*fx*power).toFixed(2)+'px');
 img.style.setProperty('--card-dy',(4*fy*power).toFixed(2)+'px');
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!pointerOK.matches||noPointerMotion.matches||!(e.target instanceof Element)){resetWavePointer();return;}
 wavePointer={x:e.clientX,y:e.clientY,dialog:e.target.closest('dialog')};
 if(!waveMove)waveMove=requestAnimationFrame(paintWavePointer);
},{passive:true});
document.documentElement.addEventListener('pointerleave',resetWavePointer);
window.addEventListener('blur',resetWavePointer);
window.addEventListener('scroll',resetWavePointer,{passive:true});
pointerOK.addEventListener('change',resetWavePointer);
noPointerMotion.addEventListener('change',resetWavePointer);

