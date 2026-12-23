(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const header = $('#header');
  const menu = $('#menu');
  const dialog = $('#project');
  const projectList = $('#projects-list');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = $('#copy-email');
  const feedback = $('#feedback');
  const arrow = '<svg class="icon" aria-hidden="true"><use href="#out"/></svg>';
  let currentProject = 0;
  let feedbackTimer;
  $('#year').textContent = new Date().getFullYear();

  function setMenu(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    root.classList.toggle('menu-open', open);
  }
  menu.addEventListener('click', () => {
    const open = !header.classList.contains('open');
    setMenu(open);
    if(open) $('#navigation a').focus({preventScroll:true});
  });
  header.addEventListener('click', e => { if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if(!header.classList.contains('open')) return;
    if(e.key === 'Escape') { setMenu(false); menu.focus(); }
    if(e.key === 'Tab') {
      const first = $('.logo');
      if(e.shiftKey && document.activeElement===first) { e.preventDefault(); menu.focus(); }
      else if(!e.shiftKey && document.activeElement===menu) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(max-width: 800px)').addEventListener('change', ()=>setMenu(false));

  // Only pointer-initiated navigation scrolls smoothly.
  document.addEventListener('click', event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || reduce.matches || event.detail===0) return;
    const section=document.getElementById(link.hash.slice(1));
    if(!section) return;
    event.preventDefault();
    if(location.hash!==link.hash) history.pushState(null,'',link.hash);
    section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:'smooth'});
  });
  function renderProjects() {
    projectList.innerHTML = projects.map((p,i) =>
      `<li class="reveal"><button type="button" class="project-row" data-index="${i}" aria-haspopup="dialog">
         <span class="photo">
           <img src="assets/${p.image}.webp" width="762" height="504" alt="" loading="lazy">
         </span>
         <span class="caption"><span>${p.name}</span> ${arrow}</span>
         <span class="category">${p.category}</span>
         <span class="stack-preview">${p.stack.map(tech=>'<span>'+tech+'</span>').join(' ')}</span>
       </button></li>`).join('');
  }
  function projectUrl(slug) {
    const url = new URL(location.href);
    if (slug) {
      url.searchParams.set('project', slug);
      url.hash = '';
    } else {
      url.searchParams.delete('project');
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  function displayProject(i) {
    currentProject = i;
    const p = projects[i];
    projectUrl(p.slug);
    $('#project-body').innerHTML =
      `<div class="detail-info">
         <h2 id="project-title">${p.name}</h2>
         <h3>${p.title}</h3>
         <p>${p.context}</p>
         <p>${p.contribution}</p>
         <ul>${p.stack.map(tech=>'<li>'+tech+'</li>').join('')}</ul>
       </div>`;
    if(!dialog.open) dialog.showModal();
    else if (!reduce.matches) {
      $('#project-body').animate([{clipPath:'inset(0 100% 0 0)',opacity:.3},{clipPath:'inset(0)',opacity:1}],{duration:500,easing:'cubic-bezier(.2,.9,.22,1)'});
    }
    $('.project-scroll').scrollTop = 0;
    $('.close').focus({preventScroll:true});
  }
  projectList.addEventListener('click', e=>{
    const row = e.target.closest('.project-row');
    if(row) displayProject(+row.dataset.index);
  });
  $('.next').addEventListener('click', ()=>displayProject((currentProject+1)%projects.length));
  $('.close').addEventListener('click', ()=>dialog.close());
  dialog.addEventListener('close', ()=>{
    if(dialog.open) return;
    projectUrl(null);
    const row = projectList.children[currentProject].querySelector('button');
    const position = row.getBoundingClientRect();
    if(position.top < header.offsetHeight || position.top > innerHeight - 60) {
      row.scrollIntoView({block:'center',behavior:'instant'});
    }
    row.focus({preventScroll:true});
  });
  dialog.addEventListener('click',e=>{
    if(e.target===dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });

  renderProjects();
  const requested = new URLSearchParams(location.search).get('project');
  const initialProject = projects.findIndex(project=>project.slug===requested);
  if (initialProject!==-1) {
    const row = projectList.children[initialProject].querySelector('button');
    row.scrollIntoView({block:'center',behavior:'instant'});
    row.focus({preventScroll:true});
    displayProject(initialProject);
  }

  copy.addEventListener('click', async()=>{
    const anchor=$('.mail-row a');
    let done=false;
    try {
      await navigator.clipboard.writeText(anchor.textContent);
      done=true;
    } catch {
      const selection=window.getSelection();
      selection.selectAllChildren(anchor);
      try { done=document.execCommand('copy'); } catch {}
      if(done) selection.removeAllRanges();
    }
    feedback.textContent=done ? 'Email copied' : 'Press Ctrl + C';
    clearTimeout(feedbackTimer);
    feedbackTimer=setTimeout(()=>feedback.textContent='',2600);
  });
})();
