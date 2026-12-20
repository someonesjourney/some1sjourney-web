
const stations=[["/journey-portal/genesis/01.webp","The Migrant's Call","نِداء المهاجر","I"],["/journey-portal/genesis/02.webp","Matrix Vortex","الدوامة الملونة","II"],["/journey-portal/genesis/03.webp","House of Tranquility","البيت الدافئ","III"],["/journey-portal/genesis/04.webp","Instinct of Light","فطرة النور","IV"],["/journey-portal/genesis/05.webp","Beneath The Trees","تحت الأشجار","V"],["/journey-portal/genesis/06.webp","Locks & Doors","أقفال وأبواب","VI"],["/journey-portal/genesis/07.webp","Sharks & Pearls","قروش و لؤلؤ","VII"],["/journey-portal/genesis/08.webp","Apples & Arrows","أسهم وتفاح","VIII"],["/journey-portal/genesis/09.webp","Burning Echoes","شموع وفراشات","IX"],["/journey-portal/genesis/10.webp","Conflict Cycle","دائرة الصراعات","X"],["/journey-portal/genesis/11.webp","Wishbearer","الجن الأزرق","XI"],["/journey-portal/genesis/12.webp","The Red Giant","المارد الأحمر","XII"],["/journey-portal/genesis/13.webp","Voltage Bloom","العاصفة","XIII"],["/journey-portal/genesis/14.webp","Collapse of Ego","إنهيار الأنا","XIV"],["/journey-portal/genesis/15.webp","Abyss Eagle","طائر الهاوية","XV"]];
const buttons=[...document.querySelectorAll('[data-layer]')];
const txt=[...document.querySelectorAll('[data-en]')];txt.forEach(el=>el.dataset.ar=el.textContent);
let current=0,english=document.documentElement.lang==='en';
const lead=document.getElementById('lead'),reveal=document.getElementById('reveal');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),pointerOK=matchMedia('(hover: hover) and (pointer: fine)'),noPointerMotion=matchMedia('(prefers-reduced-motion: reduce)'),stationFrame=document.querySelector('.stage-frame'),stationCaption=document.querySelector('#stage figcaption'),stationPlayback=document.getElementById('station-playback'),hero=document.querySelector('.hero');
const stationImages=new Map();let isHeroVisible=false,pauseOverride=null,stationMotion=[],hold=0,sequence=0,hasEntered=false;
function preloadStation(i){
 if(!stationImages.has(i)){
  const image=new Image();image.src=stations[i][0];
  stationImages.set(i,image.decode().catch(()=>null));
 }
 return stationImages.get(i);
}
function syncStation(announce=false){
 const [src,en,ar,roman]=stations[current];
 if(lead.getAttribute('src')!==src)lead.src=src;
 lead.alt=english?en:ar;
 const cardPath='/app/card/'+String(current+1).padStart(2,'0');
 const cardLink=document.getElementById('station-app-link'),cardName=document.getElementById('card-name');
 cardLink.href=cardPath;
 cardLink.setAttribute('aria-label',english?'Open '+en+' in the app':'افتح '+en+' داخل التطبيق');
 cardName.href=cardPath;
 cardName.textContent=en;
 document.getElementById('roman').textContent=roman+' / XV';
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.floor(current/5))));
 if(announce)document.getElementById('announcement').textContent=(english?en:ar)+'، '+roman+' / XV';
}
function playbackEnabled(){return pauseOverride===null?!motion.matches:pauseOverride;}
function announcePlayback(){
 stationPlayback.textContent=playbackEnabled()?(english?'Pause':'وقّف العرض'):(english?'Play':'شغّل العرض');
 stationPlayback.setAttribute('aria-label',playbackEnabled()?(english?'Pause original cards':'وقّف عرض الكروت الأصلية'):(english?'Play original cards':'شغّل عرض الكروت الأصلية'));
}
document.getElementById('stage').dataset.stationCount=String(stations.length);
function queueStation(){
 clearTimeout(hold);hold=0;
 if(playbackEnabled()&&isHeroVisible&&!document.hidden)hold=setTimeout(()=>showStation((current+1)%stations.length),3500);
}
function slideFrames(enter){
 if(motion.matches)return Promise.resolve();
 const range=enter?[[{translate:'0 62%',scale:'.96',opacity:0},{translate:'0 -2%',scale:'1.006',opacity:1,offset:.84},{translate:'0 0',scale:'1',opacity:1}],[{translate:'0 18px',opacity:0},{translate:'0 0',opacity:1}]]:
 [[{translate:'0 0',opacity:1},{translate:'0 68%',opacity:0,scale:'.97'}],[{translate:'0 0',opacity:1},{translate:'0 9px',opacity:0}]];
 stationMotion=[stationFrame,stationCaption].map((node,i)=>node.animate(range[i],{duration:enter?640:255,easing:enter?'cubic-bezier(.14,.70,.29,1)':'cubic-bezier(.51,.04,.80,.5)',fill:'both'}));
 return Promise.allSettled(stationMotion.map(a=>a.finished));
}
async function showStation(index,{manual=false,entry=false}={}){
 const ticket=++sequence;
 clearTimeout(hold);
 stationMotion.splice(0).forEach(a=>a.cancel());
 if(!entry){
  if(index===current){if(manual)syncStation(true);queueStation();return;}
  await preloadStation(index);
  if(ticket!==sequence||(!manual&&(!isHeroVisible||document.hidden||!playbackEnabled())))return;
  await slideFrames(false);
  if(ticket!==sequence)return;
  current=index;
 }
 syncStation(manual);
 stationMotion.splice(0).forEach(a=>a.cancel());
 preloadStation((current+1)%stations.length);
 await slideFrames(true);
 if(ticket!==sequence)return;
 stationMotion.splice(0).forEach(a=>a.cancel());
 queueStation();
}
function pauseForSelection(){pauseOverride=false;announcePlayback();clearTimeout(hold);}
stationFrame.addEventListener('pointerenter',()=>{clearTimeout(hold);});
stationFrame.addEventListener('pointerleave',queueStation);
stationFrame.addEventListener('focus',()=>{clearTimeout(hold);});
stationFrame.addEventListener('blur',queueStation);
syncStation();
stationPlayback.hidden=false;
announcePlayback();preloadStation(1);
stationPlayback.addEventListener('click',()=>{pauseOverride=!playbackEnabled();announcePlayback();queueStation();});
buttons.forEach((b,i)=>b.addEventListener('click',()=>{pauseForSelection();showStation(i*5,{manual:true});}));
reveal.addEventListener('click',()=>{pauseForSelection();showStation((current+1)%stations.length,{manual:true});});

const heroVis=new IntersectionObserver(([e])=>{
 isHeroVisible=e.isIntersecting;
 if(isHeroVisible&&!hasEntered){hasEntered=true;if(!motion.matches){showStation(current,{entry:true});return;}}
 queueStation();
},{threshold:.25});
heroVis.observe(hero);
document.addEventListener('visibilitychange',queueStation);
motion.addEventListener('change',()=>{pauseOverride=null;announcePlayback();queueStation();});
const idCards=[...document.querySelectorAll('.idcard')], idDialog=document.getElementById('identity-dialog');let idIndex=0,lastIdButton=null;
function paintId(i){idIndex=(i+idCards.length)%idCards.length;const item=idCards[idIndex],pic=item.querySelector('img'),no=item.dataset.no;document.getElementById('identity-title').textContent=(english?'Identity card ':'بطاقة الهوية ')+no;const full=document.getElementById('identity-art');full.alt=(english?'Identity card ':'بطاقة الهوية ')+no;full.src=pic.getAttribute('src').replace('/w_384,','/w_768,');}
idCards.forEach((item,i)=>item.addEventListener('click',()=>{lastIdButton=item;paintId(i);idDialog.showModal();document.getElementById('close-identity').focus();}));
document.getElementById('close-identity').addEventListener('click',()=>idDialog.close());
document.getElementById('prev-identity').addEventListener('click',()=>paintId(idIndex-1));
document.getElementById('next-identity').addEventListener('click',()=>paintId(idIndex+1));
idDialog.addEventListener('close',()=>lastIdButton?.focus({preventScroll:true}));
idDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();paintId(idIndex+((e.key==='ArrowRight')===english?1:-1));}});



const discoverBtns=[...document.querySelectorAll('[data-discover]')], discoverArt=document.getElementById('discovery-art'), discoverNotes=[...document.querySelector('#discovery-note').children];
const discoverScenes=[['/journey-portal/card-matrix-original.jpg','Matrix Vortex'],['/journey-portal/effect.jpg','Locks & Doors'],['/journey-portal/identity.jpg','Wishbearer'],['/journey-portal/card-tranquility-original.jpg','House of Tranquility']];
discoverBtns.forEach((b,i)=>b.addEventListener('click',()=>{
 discoverBtns.forEach((item,j)=>item.setAttribute('aria-pressed',String(j===i)));
 discoverNotes.forEach((n,j)=>n.hidden=j!==i);
 discoverArt.src=discoverScenes[i][0];discoverArt.alt=discoverScenes[i][1];
 if(!motion.matches)discoverArt.animate([{opacity:.32},{opacity:1}],{duration:240,easing:'ease-out'});
}));

const filmEl=document.getElementById('journey-film'),filmTrigger=document.getElementById('play-journey-film'),filmError=document.getElementById('film-error');
filmTrigger.addEventListener('click',async()=>{
 filmError.hidden=true;
 try{filmEl.controls=true;await filmEl.play();filmTrigger.hidden=true;filmEl.focus({preventScroll:true});}
 catch{filmError.hidden=false;filmEl.controls=false;filmTrigger.hidden=false;}
});
filmEl.addEventListener('error',()=>{filmError.hidden=false;filmTrigger.hidden=false;});
const printDialog=document.getElementById('print-dialog'),printDiaTitle=document.getElementById('print-dialog-title'),printDiaArt=document.getElementById('print-dialog-image'),closePrint=document.getElementById('close-print');
const printViews=[...document.querySelectorAll('.print-view')];let activePrint=null;
function setPrint(){
 if(!activePrint)return;
 printDiaTitle.textContent=english?activePrint.dataset.printEn:activePrint.dataset.printAr;
 printDiaArt.alt=printDiaTitle.textContent;printDiaArt.src=activePrint.dataset.print;
}
printViews.forEach(el=>{el.dataset.sheen='frame';el.addEventListener('click',()=>{activePrint=el;setPrint();printDialog.showModal();closePrint.focus();});});
closePrint.addEventListener('click',()=>printDialog.close());
printDialog.addEventListener('close',()=>activePrint?.focus({preventScroll:true}));
const waveCards=[...document.querySelectorAll('#lead,.showcase img,.idcard img,.original-art img,.tribe-visual img,#identity-art')];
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
 if(idDialog.open&&!e.target.closest('dialog')){resetWavePointer();return;}
 wavePointer={x:e.clientX,y:e.clientY,dialog:e.target.closest('dialog')};
 if(!waveMove)waveMove=requestAnimationFrame(paintWavePointer);
},{passive:true});
document.documentElement.addEventListener('pointerleave',resetWavePointer);
window.addEventListener('blur',resetWavePointer);
window.addEventListener('scroll',resetWavePointer,{passive:true});
idDialog.addEventListener('close',resetWavePointer);
pointerOK.addEventListener('change',resetWavePointer);
noPointerMotion.addEventListener('change',resetWavePointer);

// Art examples use public rare cards already in this page's collection. Grouping is by the verified identity_id.
const tribeGroups=[
 {id:11,roman:'XI',ar:'الجن الأزرق',en:'Wishbearer',cards:[88,333,420]},
 {id:13,roman:'XIII',ar:'العاصفة',en:'Voltage Bloom',cards:[1,63,200]},
 {id:14,roman:'XIV',ar:'انهيار الأنا',en:'Collapse of Ego',cards:[11,42,50]}
];
const tribeStage=document.getElementById('tribe-constellation'),tribeMarks=[...tribeStage.querySelectorAll('.rare-sample')], tribeTabs=[...document.querySelectorAll('[data-rare-group]')];let tribeIndex=0;
function chooseTribe(group,animate=true){
 tribeIndex=group;const entry=tribeGroups[group];
 tribeStage.dataset.lineage=String(group);
 document.getElementById('lineage-roman').textContent=entry.roman;
 document.getElementById('lineage-name').textContent=english?entry.en:entry.ar;
 tribeTabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)));
 tribeMarks.forEach((slot,i)=>{
  const n=entry.cards[i],image=slot.querySelector('img');
  image.src=document.querySelector('.idcard[data-no="'+n+'"] img').getAttribute('src');
  image.alt=(english?'Rare character ':'شخصية نادرة ')+n;
  slot.querySelector('bdi').textContent='№ '+String(n).padStart(3,'0');
  if(animate&&!motion.matches)image.animate([{opacity:.35},{opacity:1}],{duration:225,easing:'ease-out'});
 });
}
tribeTabs.forEach((b,i)=>b.addEventListener('click',()=>chooseTribe(i)));

const pathMap=document.getElementById('path-map'),pathSvg=pathMap.querySelector('.path-track'),pathCurve=pathMap.querySelector('#path-light-curve'),pathSpot=pathMap.querySelector('#path-light-spot');
const pathNodes=[...pathMap.querySelectorAll('[data-path-node]')],pathDots=[...pathMap.querySelectorAll('[data-map-dot]')];
const pathPoints=[[43,50],[302,41],[553,53],[806,29]];
const pathLength=pathCurve.getTotalLength();
let pathSelected=-1,pathHover=-1,pathFocus=-1,pathTarget=null,pathX=null,pathFrame=0;
function pathProjection(x){
 let a=0,b=pathLength;for(let n=0;n<12;n++){const c=(a+b)*.5;if(pathCurve.getPointAtLength(c).x<x)a=c;else b=c;}
 return pathCurve.getPointAtLength((a+b)*.5);
}
function paintPath(){
 pathFrame=0;
 if(pathTarget===null)return;
 pathX=pathX===null||motion.matches?pathTarget:pathX+(pathTarget-pathX)*.28;
 if(Math.abs(pathX-pathTarget)<.45)pathX=pathTarget;
 const p=pathProjection(pathX);
 pathSpot.setAttribute('cx',p.x.toFixed(2));pathSpot.setAttribute('cy',p.y.toFixed(2));
 if(pathX!==pathTarget)pathFrame=requestAnimationFrame(paintPath);
}
function setPathLight(rawX=null){
 const active=pathHover>=0?pathHover:pathFocus;
 pathNodes.forEach((e,i)=>e.classList.toggle('is-path-hot',i===active));
 pathDots.forEach((e,i)=>e.classList.toggle('is-path-hot',i===active));
 const hot=active>=0?active:pathSelected;
 pathTarget=rawX??(hot>=0?pathPoints[hot][0]:null);
 pathMap.classList.toggle('has-path-light',pathTarget!==null);
 if(pathTarget===null){pathX=null;return;}
 if(!pathFrame)pathFrame=requestAnimationFrame(paintPath);
}
function pathInput(e){
 const m=pathSvg.getScreenCTM();
 if(!m)return null;
 const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
 const x=Math.max(0,Math.min(1000,pt.x)),k=pathProjection(x);
 const inBand=Math.abs(k.y-pt.y)<=32;
 if(!inBand)return null;
 const i=pathPoints.findIndex(([px,py])=>Math.hypot((px-pt.x)*(pathSvg.clientWidth/1000),py-pt.y)<Math.min(65,pathSvg.clientWidth*.069));
 return {x,i};
}
pathSvg.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const point=pathInput(e);
 pathHover=point?.i??-1;setPathLight(point?.x??null);
},{passive:true});
pathSvg.addEventListener('pointerleave',()=>{pathHover=-1;setPathLight();});
function selectPath(i){
 pathSelected=pathSelected===i?-1:i;
 pathNodes.forEach((el,n)=>{
  const current=n===pathSelected;
  el.setAttribute('aria-expanded',String(current));
  document.getElementById(el.getAttribute('aria-controls')).hidden=!current;
  pathDots[n].classList.toggle('is-path-selected',current);
 });
 setPathLight();
}
pathSvg.addEventListener('click',e=>{
 const hit=e.target.closest('[data-map-dot]');
 const i=hit?Number(hit.dataset.mapDot):pathInput(e)?.i;
 if(i>=0)selectPath(i);
});
pathNodes.forEach((el,i)=>{
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pathHover=i;setPathLight();}});
 el.addEventListener('pointerleave',()=>{pathHover=-1;setPathLight();});
 el.addEventListener('focus',()=>{pathFocus=i;setPathLight();});
 el.addEventListener('blur',()=>{pathFocus=-1;setPathLight();});
 el.addEventListener('click',()=>selectPath(i));
});

const memoryVideo=document.getElementById('memory-video'),memoryPanel=document.querySelector('[data-memory-clip]'),memoryToggle=document.getElementById('memory-motion-toggle');
let memoryVisible=false,memoryManual=null,memoryBlocked=false,memoryRequest=0;
function canMemoryPlay(){return memoryVisible&&!document.hidden&&(memoryManual!==null?memoryManual:!motion.matches);}
function syncMemoryLabel(){
 const paused=memoryVideo.paused;
 const label=english?(paused?'Play motion':'Pause motion'):(paused?'شغّل الحركة':'أوقف الحركة');
 memoryToggle.setAttribute('aria-label',label);memoryToggle.title=label;
 memoryPanel.classList.toggle('memory-playing',!paused);
 memoryPanel.classList.toggle('memory-show-control',memoryBlocked||motion.matches||memoryManual===false);
}
function syncMemoryPlayback(){
 const request=++memoryRequest;
 if(!canMemoryPlay()){memoryVideo.pause();syncMemoryLabel();return;}
 if(!memoryVideo.getAttribute('src'))memoryVideo.src=memoryVideo.dataset.src;
 memoryVideo.muted=true;
 memoryVideo.play().then(()=>{
  if(request!==memoryRequest&&!canMemoryPlay()){memoryVideo.pause();return;}
  if(request===memoryRequest){memoryBlocked=false;syncMemoryLabel();}
 }).catch(()=>{if(request===memoryRequest&&canMemoryPlay()){memoryBlocked=true;syncMemoryLabel();}});
}
new IntersectionObserver(entries=>{
 for(const entry of entries){memoryVisible=entry.intersectionRatio>.34;syncMemoryPlayback();}
},{threshold:[0,.35,.6]}).observe(memoryVideo);
memoryToggle.addEventListener('click',()=>{memoryManual=memoryVideo.paused;memoryBlocked=false;syncMemoryPlayback();});
memoryVideo.addEventListener('play',syncMemoryLabel);
memoryVideo.addEventListener('pause',syncMemoryLabel);
document.addEventListener('visibilitychange',syncMemoryPlayback);
motion.addEventListener('change',()=>{memoryManual=null;syncMemoryPlayback();});
syncMemoryLabel();

const seasonStops=[...document.querySelectorAll('[data-season-stop]')],seasonPanes=[...document.querySelectorAll('[data-season-pane]')];
seasonStops.forEach((btn,i)=>btn.addEventListener('click',()=>{
 seasonStops.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 seasonPanes.forEach((p,j)=>p.hidden=j!==i);
 if(!motion.matches)seasonPanes[i].animate([{opacity:.4,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:250,easing:'ease-out'});
}));
const seasonHero=document.getElementById('season-one');
new IntersectionObserver(([entry])=>seasonHero.classList.toggle('migration-visible',entry.isIntersecting),{threshold:.15}).observe(seasonHero);
seasonHero.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||motion.matches)return;
 const b=seasonHero.getBoundingClientRect();
 seasonHero.style.setProperty('--season-x',(((e.clientX-b.left)/b.width-.5)*16).toFixed(2)+'px');
 seasonHero.style.setProperty('--season-y',(((e.clientY-b.top)/b.height-.5)*12).toFixed(2)+'px');
},{passive:true});
seasonHero.addEventListener('pointerleave',()=>{seasonHero.style.removeProperty('--season-x');seasonHero.style.removeProperty('--season-y');});