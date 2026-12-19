const lab=document.querySelector('.skill-lab');
if(lab){
 const bySize=[...lab.querySelectorAll('[data-size-choice]')];
 bySize.forEach(b=>b.addEventListener('click',()=>{
  lab.dataset.size=b.dataset.sizeChoice;
  bySize.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 }));
 for(const [id,key,yes,no] of [['skill-mono','color','off','on'],['skill-state','state','unavailable','ready']]){
  const b=lab.querySelector('#'+id);
  b.addEventListener('click',()=>{
   const activate=b.getAttribute('aria-pressed')!=='true';
   b.setAttribute('aria-pressed',String(activate));lab.dataset[key]=activate?yes:no;
  });
 }
}
if(lab?.querySelector('#skill-query')){
 const cards=[...lab.querySelectorAll('[data-skill-id]')],filter=[...lab.querySelectorAll('[data-skill-filter]')],q=lab.querySelector('#skill-query');
 let kind='all';
 const normalize=s=>s.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[_-]+/g,' ').trim();
 function renderMatches(){
  const terms=normalize(q.value).split(/\s+/).filter(Boolean);
  let count=0;
  for(const c of cards){
   const pool=normalize(c.dataset.searchable);
   c.hidden=(kind!=='all'&&c.dataset.kind!==kind)||!terms.every(term=>pool.includes(term));
   if(!c.hidden)count++;
  }
  lab.querySelector('#skill-count').textContent=document.documentElement.lang==='ar'?count+' رمز':count+' icons';
  lab.querySelector('#skill-empty').hidden=count!==0;
 }
 filter.forEach(b=>b.addEventListener('click',()=>{
  kind=b.dataset.skillFilter;
  filter.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  renderMatches();
 }));
 q.addEventListener('input',renderMatches);
 renderMatches();
}
