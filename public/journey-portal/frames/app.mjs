import {catalog} from './catalog.mjs';import {fresh,sanitize,buy,equip,costs} from './model.mjs';
const key='sj-frames-prototype-v1';
const en=document.documentElement.lang==='en',l=(ar,en_)=>en?en_:ar;
const fmt=new Intl.NumberFormat('en-US');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const frames=new Map(catalog.map(x=>[x.id,x]));
const cards={'01':["The Migrant’s Call","نداء المهاجر"],'06':['Locks & Doors','أقفال وأبواب'],'11':['Wishbearer','الجن الأزرق']};
const safeRead=()=>{try{return sanitize(JSON.parse(localStorage.getItem(key)))}catch{return fresh();}};
let state=safeRead(),card='01',selected=null,peek=false;
function tell(ar,en_){$('#frame-status').textContent=l(ar,en_);}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
function render(){
 for(const k of Object.keys(costs))$('#sample-'+k).textContent=fmt.format(state[k]);
 const active=state.equipped[card],effective=peek&&selected?selected:active;
 const art=$('#frame-art');art.src='/journey-portal/genesis/'+card+'.webp';art.alt=cards[card][en?0:1];
 $('#frame-card-label').textContent=cards[card][en?0:1];
 const overlay=$('#frame-overlay');overlay.hidden=!effective;
 if(effective){overlay.src='/journey-portal/frames/'+effective+'.svg?v=2';overlay.style.setProperty('--frame-hue',frames.get(effective).hex);}else{overlay.removeAttribute('src');overlay.style.removeProperty('--frame-hue');}
 $('#frame-stage-label').textContent=effective?
 (peek&&effective!==active?l('معاينة: ','Preview: '):l('مركّب: ','Equipped: '))+frames.get(effective)[en?'en':'ar']:l('من غير إطار','No frame equipped');
 for(const b of $$('[data-frame-card]'))b.setAttribute('aria-pressed',String(b.dataset.frameCard===card));
 for(const b of $$('[data-try-frame]')){
  const id=b.dataset.tryFrame;
  b.setAttribute('aria-pressed',String(id===selected));b.closest('li').classList.toggle('picked',id===selected);
  b.querySelector('.frame-shelf-status').textContent=state.owned.includes(id)?l('مملوك في التجربة','Owned in demo'):l('متاح للتجربة','Available in demo');
 }
 for(const art of $$('[data-sample-art]'))art.src='/journey-portal/genesis/'+card+'.webp';
 const row=$('#frame-actions');row.hidden=!selected;
 if(selected){
  const f=frames.get(selected);$('#frame-selection-title').textContent=f[en?'en':'ar'];
  const own=state.owned.includes(selected);
  $('#buy-coins').hidden=own;$('#buy-pts').hidden=own;$('#equip-frame').hidden=!own;
  $('#equip-frame').disabled=active===selected;
  for(const k of Object.keys(costs))$('#buy-'+k).disabled=state[k]<costs[k];
  $('#frame-selection-note').textContent=own?l('ملكية الإطار محفوظة في التجربة.','This frame is in your demo collection.'):l('اختار رصيد تجريبي واحد للسعر الثابت.','Choose one demo balance at the fixed price.');
 }
 $('#remove-frame').disabled=!active;
}
$$('[data-frame-card]').forEach(b=>b.addEventListener('click',()=>{card=b.dataset.frameCard;peek=false;render();tell('ده الكارت اللي بتجرّب عليه.','This is the card you’re testing.');}));
$$('[data-try-frame]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.tryFrame;peek=true;render();tell('المعاينة ما خصمتش رصيد.','Previewing doesn’t spend a balance.');}));
for(const k of Object.keys(costs))$('#buy-'+k).addEventListener('click',()=>{
 const res=buy(state,selected,k);if(res.status!=='bought'){render();return;}
 state=res.state;save();render();$('#equip-frame').focus();
 tell('اتضاف لمجموعتك التجريبية. تقدر تركّبه دلوقتي.','Added to your demo collection. You can equip it now.');
});
$('#equip-frame').addEventListener('click',()=>{
 const res=equip(state,card,selected);if(res.status!=='equipped')return;
 state=res.state;peek=false;save();render();$('#remove-frame').focus();
 tell('الإطار اتركّب على الكارت.','Frame equipped on this card.');
});
$('#remove-frame').addEventListener('click',()=>{
 state=equip(state,card,null).state;peek=false;save();render();
 tell('الإطار اتشال من الكارت ولسه في مجموعتك.','Frame removed from the card, not your collection.');
});
$('#reset-frames').addEventListener('click',()=>{
 state=fresh();card='01';selected=null;peek=false;save();render();tell('رجّعنا أرصدة وملكية التجربة للبداية.','Demo balances and ownership reset.');
});
render();
