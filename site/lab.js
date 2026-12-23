(() => {
  'use strict';
  const lab = document.getElementById('lab');
  if (!lab) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const find = selector => lab.querySelector(selector);
  const number = n => n.toLocaleString('en-US');
  const percent = n => number(n) + '%';
  const glyphs = {
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 4-4 3 3 6-7 5 6"/>',
    list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
    code: '<path d="m7 6-5 6 5 6m10-12 5 6-5 6m-4-15-3 18"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.2 5.2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
    book: '<path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1v15"/>',
    shield: '<path d="M12 2c2 2 5 3 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5c3 0 6-1 8-3Z"/><path d="m9 12 2 2 4-5"/>',
    deploy: '<path d="M4.5 9.5a8 8 0 1 1 0 5M3 5v5h5m8 2H4"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.5M7 17.5h.5"/>',
    timer: '<circle cx="12" cy="13.5" r="8"/><path d="M10 2h4M12 2v3M18 7l2-2m-8 9 3-4"/>',
    arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>',
    desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M7 21h10"/>',
    mobile: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18.5h2"/>',
    flash: '<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
    group: '<path d="M2 5h3c6 0 5 7 11 7h6m-20 7h3c6 0 5-7 11-7m1-5 5 5-5 5"/>',
    play: '<path d="M6 4v16l13-8z" fill="currentColor"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7L22 6"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    replay: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24">${glyphs[key]}</svg>`;
  const choice = (id, label, glyph) =>
    `<button type="button" data-lab-action="${id}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`;

  // Keep the action button mounted so repeated keyboard actions retain focus.
  let current = 0, narrow = false, releaseTimers = [];
  const selected = [0,0,0,0];
  const steps = new Map();
  function action(label, glyph) {
    find('.lab-cta').innerHTML = icon(glyph) + '<span>' + label + '</span>';
  }
  const caption = line => {find('.lab-caption').textContent = line;};

  // All transfer times model the same 4 Mb/s connection, excluding network latency.
  function shop(optimized) {
    const kB = optimized ? (narrow ? 90 : 240) : 2400;
    const size = optimized
      ? 'WebP · ' + kB + ' kB'
      : 'JPEG · ' + number(2.4) + ' MB';
    const seconds = number(kB / 500) + ' s';
    find('.lab-window').classList.toggle('lab-narrow',narrow);
    find('[data-lab-action="wide"]').setAttribute('aria-pressed',!narrow);
    find('[data-lab-action="narrow"]').setAttribute('aria-pressed',narrow);
    find('.lab-fabric').dataset.image = kB;
    find('.lab-size').textContent = size;
    find('.lab-bar').style.transform = 'scaleX(' + (kB / 2400) + ')';
    find('.lab-seconds').innerHTML = (optimized ? `<s>${number(4.8)} s</s> ` : '') + seconds;
    caption(optimized
      ? 'With srcset, the browser picks the right image size.'
      : 'Even on mobile, the store downloads the full-size photo.');
    if (optimized) action('Show JPEG','replay');
    else action('Optimize image','flash');
  }

  // The ten paths represent batches of ten requests sharing the same cache key.
  function routes() {
    return Array.from({length:10},(_,i) => {
      const y = 6 + 12*i;
      const d = `M0 ${y} C70 ${y} 55 60 136 60`;
      return `<path d="${d}"/><path class="lab-packet" pathLength="100" style="--delay:${i*45}ms" d="${d}"/>`;
    }).join('');
  }
  function cache(grouped) {
    find('.lab-hub').textContent = grouped ? '×1' : '×100';
    find('.lab-count').textContent = grouped ? '1' : '100';
    find('.lab-unit').textContent = grouped
      ? 'SQL read' : 'SQL reads';
    caption(grouped
      ? 'One database read updates Redis for all 100 visitors.'
      : 'A Redis entry expires just as 100 visitors check the price.');
    if (grouped) action('Replay','replay');
    else action('Merge requests','group');
    // Restart the short explanatory pulse when replaying the simulation.
    const route = find('.lab-route');
    route.classList.remove('lab-run');
    void route.offsetWidth;
    route.classList.add('lab-run');
  }

  function triage(step) {
    const messages = [
      ['I got two invoices. Was I charged twice?',62,'Billing'],
      ['Could I get a quote for twelve seats?',98,'Sales'],
      ['The app crashes every time I log in.',94,'Support']
    ];
    const threshold = 85;
    const index = Math.max(0,step-1);
    const [message,confidence,destination] = messages[index];
    const review = confidence < threshold;
    const decision = review ? 'Human review' : destination;
    const letter = find('.lab-paper');
    letter.innerHTML = `<div class="lab-letter">
      <small>${icon('mail')}Incoming message <span>0${index+1} / 03</span></small>
      <div class="lab-quote">${message}</div>
      <div class="lab-gauge" aria-hidden="true">
        <i style="width:${confidence}%;background:${review?'#cf481f':'#22735b'}"></i>
        <b style="left:${threshold}%"></b>
      </div>
      <div class="lab-sort"><b>AI confidence · ${percent(confidence)}</b>${step
        ? icon('arrow') + '<strong>' + decision + '</strong>'
        : '<span>Threshold ' + percent(threshold) + '</span>'}
      </div>
    </div>`;
    const explanation = review
      ? 'An agent checks whether the customer paid twice.'
      : `At ${percent(confidence)} confidence, the CRM sends this straight to ${destination}.`;
    caption(step ? explanation : `Below ${percent(threshold)} confidence, a person reviews the message.`);
    if (step === messages.length) action('Replay','replay');
    else action(step ? 'Next message' : 'Test routing','arrow');
  }

  // Staged canary release. One square represents one percent of total traffic.
  function cloud(step,animate) {
    const fixed = step === 2;
    const version = fixed ? 'v2.1' : 'v2';
    const rate = fixed ? 0.3 : 8;
    const stable = find('.lab-stable');
    const trial = find('.lab-trial');
    const dots = find('.lab-traffic');
    const limit = 2;
    const failed = rate > limit;
    const share = step === 0 ? 5 : failed ? 0 : 100;
    function allocate(amount) {
      stable.textContent = 'v1 · ' + percent(100-amount);
      trial.textContent = version + ' · ' + percent(amount);
      Array.from(dots.children).forEach((el,i) => {
        el.classList.toggle('lab-canary', i >= 100-amount);
      });
    }
    find('.lab-rate').textContent = version + ' · errors ' + percent(rate);
    find('.lab-limit').textContent = 'Limit ' + percent(limit);
    dots.classList.toggle('lab-fail',failed);
    if (animate && fixed) {
      const live = find('.lab-experiment');
      live.setAttribute('aria-busy','true');
      allocate(5);
      [25,50,share].forEach((n,i) => {
        releaseTimers.push(setTimeout(() => {
          allocate(n);
          if (n === share) live.setAttribute('aria-busy','false');
        }, 420*(i+1)));
      });
    } else allocate(share);
    if (fixed) {
      caption('v2.1 passes. The rollout continues until everyone is on the fix.');
      action('Replay','replay');
    } else if (step === 1) {
      caption('The rollout stops at 5%. All traffic goes back to v1.');
      action('Test the fix','play');
    } else {
      caption('v2 gets 5% of traffic. Its error rate exceeds the limit.');
      action('Run health check','play');
    }
  }

  const primary = [
    {
      label: 'Images',
      title: 'Store on a slow network',
      action:'optimize', count:2, update:shop,
      controls:()=>`<div class="lab-switch">${choice('wide','Desktop','desktop')}${choice('narrow','Mobile','mobile')}</div>`,
      scene:()=>`<div class="lab-window" aria-hidden="true">
        <div class="lab-browser"><i></i><i></i><i></i></div>
        <div class="lab-shop">
          <div class="lab-fabric"></div>
          <div class="lab-stock">
            <small>STUDIO &nbsp; / &nbsp; 01</small>
            <b>Eclipse</b>
            <em>Silk scarf</em>
            <div class="lab-colors"><i></i><i></i><i></i></div>
          </div>
        </div>
      </div>
      <div class="lab-loading">
        <span class="lab-size"></span>
        <div><i class="lab-bar"></i></div>
        <strong class="lab-seconds"></strong>
      </div>`
    },
    {
      label: 'Cache',
      title: 'Traffic spike',
      action:'request',count:2,update:cache,
      scene:()=>`<div class="lab-endpoint">GET /products/01</div>
      <div class="lab-route">
        <div class="lab-counter"><strong>100</strong>requests</div>
        <svg aria-hidden="true" class="lab-wires" viewBox="0 0 136 120" preserveAspectRatio="none">${routes()}</svg>
        <div class="lab-core">API<span class="lab-hub"></span></div>
        <svg aria-hidden="true" class="lab-wires lab-return" viewBox="0 0 136 120" preserveAspectRatio="none">${routes()}
          <path class="lab-single" d="M0 60H136"/><path class="lab-single lab-packet" pathLength="100" d="M0 60H136"/>
        </svg>
        <div class="lab-counter"><strong class="lab-count"></strong><span class="lab-unit"></span></div>
      </div>`
    },
    {
      label: 'Routing',
      title: 'Inbox routing',
      action:'mail',count:4,update:triage,
      scene:()=>'<div class="lab-paper"></div>'
    },
    {
      label: 'Rollout',
      title: 'Canary rollout',
      action:'release',count:3,update:cloud,
      scene:()=>`<div class="lab-release">
        <div class="lab-share"><span class="lab-stable"></span><span class="lab-trial"></span></div>
        <div class="lab-traffic" aria-hidden="true">${'<i></i>'.repeat(100)}</div>
        <div class="lab-health"><span class="lab-rate"></span><span class="lab-limit"></span></div>
      </div>`
    }
  ];

  const kit = {number, find, caption, action, icon};
  const more = [...performanceDemos(kit), ...operationsDemos(kit)];
  const demos = primary.map((item, index)=>[item,...more[index]]);
  const symbols = [
    ['image','list','code'], ['flash','search','card'],
    ['mail','book','shield'], ['deploy','server','timer']
  ];
  const activeDemo = () => demos[current][selected[current]];
  // A direct link only preselects the example. It never runs the action.
  const requested = new URLSearchParams(location.search).get('demo');
  if(requested){
    demos.forEach((items,i)=>{
      const position = items.findIndex(demo=>demo.action===requested);
      if(position>=0) {current=i;selected[i]=position;}
    });
  }

  function update(animate = false) {
    releaseTimers.forEach(clearTimeout);
    releaseTimers = [];
    find('.lab-experiment').setAttribute('aria-busy','false');
    const demo = activeDemo();
    const step = steps.get(demo.action) || 0;
    find('.lab-stage').dataset.step = step;
    demo.update(step,animate);
  }
  function select(index) {
    current = index;
    lab.querySelectorAll('.lab-tab').forEach((btn, i) => {
      btn.setAttribute('aria-pressed', i === index);
      btn.nextElementSibling.setAttribute('aria-hidden',i !== index);
    });
    const group = find('.lab-cases');
    group.setAttribute('aria-label', 'Choose a demo · '+skills[index].title);
    group.innerHTML = demos[index].map((item,i)=>
      `<button type="button" class="lab-case" aria-controls="lab-stage" data-case-select="${i}" id="lab-case-${i}" title="${item.title}">${icon(symbols[index][i])}${item.label}</button>`
    ).join('');
    showCase(selected[index]);
  }
  function showCase(index) {
    selected[current]=index;
    const demo = activeDemo();
    find('.lab-cases').style.setProperty('--case',index);
    lab.querySelectorAll('.lab-case').forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
    const panel = find('.lab-stage');
    panel.dataset.demo = current;
    panel.dataset.case = index;
    panel.setAttribute('aria-labelledby', 'lab-select-'+current+' lab-case-'+index);
    panel.innerHTML = `
      <div class="lab-strip"><strong>${demo.title}</strong><span>Simulation <b>0${index+1} / 03</b></span></div>
      <div class="lab-experiment" role="status" aria-atomic="true">
        <div class="lab-body">${demo.scene()}</div>
        <p class="lab-caption"></p>
      </div>
      <div class="lab-controls">
        ${demo.controls?.() || ''}
        <button type="button" class="lab-cta" data-lab-action="${demo.action}"></button>
      </div>`;
    update();
  }
  function render() {
    lab.innerHTML = `<div class="lab-options">${skills.map((skill,i)=>`
      <button type="button" id="lab-select-${i}" class="lab-tab" data-lab="${i}" aria-controls="lab-stage">
        ${skill.title}${icon('arrow')}
      </button>
      <div class="lab-copy"><p>${skill.detail}</p><small>${skill.stack}</small></div>`).join('')}
      </div><div class="lab-deck">
        <div class="lab-cases" role="group"></div>
        <div class="lab-stage" id="lab-stage" role="region"></div>
      </div>`;
    select(current);
  }
  function revealDemo(button){
    if(innerWidth>900) return;
    const end = find('.lab-controls').getBoundingClientRect().bottom;
    const available = button.getBoundingClientRect().top - document.getElementById('header').offsetHeight - 10;
    // Keep a tapped selector clear of the fixed header, even after native anchor scrolling.
    const shift = Math.min(end>innerHeight ? end-innerHeight+10 : 0, available);
    if(Math.abs(shift)>=1) scrollTo({top:scrollY+shift,behavior:reduced.matches?'instant':'smooth'});
  }
  lab.addEventListener('click', event=>{
    const button = event.target.closest('button');
    if (!button) return;
    lab.classList.toggle('lab-instant', !event.detail || reduced.matches);
    if (button.classList.contains('lab-tab')) {
      if (Number(button.dataset.lab)!==current) select(Number(button.dataset.lab));
      if(event.detail) revealDemo(button);
      return;
    }
    if (button.classList.contains('lab-case')) {
      const index=Number(button.dataset.caseSelect);
      if (index!==selected[current]) showCase(index);
      if(event.detail) revealDemo(button);
      return;
    }
    const key = button.dataset.labAction;
    if (key === 'wide' || key === 'narrow') narrow = key === 'narrow';
    else if (key === activeDemo().action) steps.set(key, ((steps.get(key)||0) + 1) % activeDemo().count);
    else return;
    update(!!event.detail && !reduced.matches);
  });
  reduced.addEventListener('change',()=>{if (reduced.matches) update();});
  render();
})();
