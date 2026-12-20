(() => {
  const body = document.querySelector('.portal-body');
  const bar = body?.querySelector(':scope > .quick');
  if (!bar || bar.dataset.priorityReady) return;
  bar.dataset.priorityReady = 'true';
  const links = [...bar.querySelectorAll('[data-priority]')];
  const sections = [...body.children].filter(el => el.matches('section:not(.hero)'));
  const byId = new Map(sections.map(el => [el.id || (el.matches('.economy') ? 'economy' : ''), el]));
  const plans = {
    discover: { sections: ['discovery', 'what-is', 'path-beyond', 'cards', 'original-film'], href: '/app/personality-quiz-intro', en: 'Discover your identity', ar: 'اكتشف هويتك' },
    identities: { sections: ['identities', 'cards', 'tribes', 'print-gallery'], href: '/app/library', en: 'Open the full Library', ar: 'افتح المكتبة كاملة' },
    play: { sections: ['compete-evolve', 'path-beyond', 'economy', 'tribes'], href: '/app/gaming', en: 'Enter the Game Hub', ar: 'ادخل عالم الألعاب' },
    season: { sections: ['season-one', 'evolution', 'memories', 'tribes'], href: '/app/', en: 'Enter Season One', ar: 'ادخل الموسم الأول' },
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isArabic = document.documentElement.lang === 'ar';
  let selected = null, generation = 0, animations = [];
  const entry = document.createElement('a');
  entry.className = 'priority-app-entry';
  function cancelMotion() { animations.forEach(a => a.cancel()); animations = []; }
  function firstSection() { return [...body.children].find(el => sections.includes(el)); }
  function onScreen(el) { const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }
  function orderSections(order) {
    // Keep real section nodes, controls, observers, and card links intact.
    let cursor = bar.nextElementSibling;
    for (const section of order) {
      if (section !== cursor) {
        if (typeof body.moveBefore === 'function') body.moveBefore(section, cursor);
        else body.insertBefore(section, cursor);
      }
      cursor = section.nextElementSibling;
    }
  }
  function setSelected(key) {
    selected = key;
    links.forEach(link => link.setAttribute('aria-pressed', String(link.dataset.priority === key)));
    if (key) bar.dataset.activePriority = key;
    else delete bar.dataset.activePriority;
  }
  async function choose(key) {
    const nextKey = selected === key ? null : key;
    const ticket = ++generation;
    cancelMotion();
    setSelected(nextKey);
    const plan = nextKey ? plans[nextKey] : null;
    const priority = plan ? plan.sections.map(id => byId.get(id)).filter(Boolean) : [];
    const order = [...priority, ...sections.filter(s => !priority.includes(s))];
    const outgoing = firstSection();
    if (!reduced.matches && outgoing && onScreen(outgoing)) {
      const anim = outgoing.animate([{opacity:1,translate:'0 0'}, {opacity:.10,translate:'0 14px'}],
        {duration:145,easing:'ease-in',fill:'both'});
      animations.push(anim);
      await anim.finished.catch(() => {});
    }
    if (ticket !== generation) return;
    const y = window.scrollY;
    body.style.overflowAnchor = 'none';
    orderSections(order);
    entry.remove();
    sections.forEach(s => { delete s.dataset.priorityHighlight; });
    if (plan && order[0]) {
      const top = order[0];
      top.dataset.priorityHighlight = nextKey;
      entry.href = plan.href;
      entry.textContent = (isArabic ? plan.ar : plan.en) + ' ↗';
      top.querySelector('h2')?.insertAdjacentElement('afterend', entry);
    }
    cancelMotion();
    if (Math.abs(window.scrollY - y) > 2) window.scrollTo({top:y,behavior:'instant'});
    body.style.removeProperty('overflow-anchor');
    if (!reduced.matches) {
      order.filter(onScreen).slice(0,3).forEach((section,i) => {
        const animation = section.animate([
          {opacity:.12,translate:'0 32px'},
          {opacity:1,translate:'0 0'}
        ], {duration:460,delay:i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
        animations.push(animation);
        animation.finished.then(() => animation.cancel()).catch(() => {});
      });
    }
  }
  for (const link of links) {
    link.setAttribute('role','button');
    link.setAttribute('aria-pressed','false');
    link.addEventListener('pointermove', e => {
      if(e.pointerType!=='mouse') return;
      const b=link.getBoundingClientRect();
      link.style.setProperty('--priority-x', ((e.clientX-b.left)/b.width*100).toFixed(1)+'%');
    }, {passive:true});
    link.addEventListener('click',e => {
      if(e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      choose(link.dataset.priority);
    });
    link.addEventListener('keydown',e => {
      if (e.key === ' ') { e.preventDefault(); choose(link.dataset.priority); }
    });
  }
})();