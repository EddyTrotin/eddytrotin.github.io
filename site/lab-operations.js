'use strict';
// Local examples only. No messages or requests leave the browser.
function operationsDemos({find, caption, action, icon}) {
  const cta = (done, start, glyph) => action(done ? 'Replay' : start, done ? 'replay' : glyph);
  const search = {
    label: 'Sources',
    title: 'AI with sources',
    action: 'rag', count: 2,
    scene: () => `
      <div class="ops-search">
        <div class="ops-ask">How long do I have to return it?</div>
        <div class="ops-books">
          ${['Shipping','Returns','Warranty'].map((topic,i)=>
            `<div><small>§ ${i+6}</small>${topic}<i></i></div>`).join('')}
        </div>
        <div class="ops-answer"></div>
      </div>`,
    update(step) {
      find('.ops-books div:nth-child(2) i').textContent = step ? '30 days' : '';
      find('.ops-answer').innerHTML = step
        ? `30 days after delivery.<strong>Terms § 7</strong>`
        : 'I don’t have that information.';
      caption(step
        ? 'RAG finds the returns clause. The AI cites its source.'
        : 'Without the store’s terms, the AI can’t confirm the deadline.');
      cta(step, 'Search store terms', 'arrow');
    }
  };

  const mask = {
    label: 'Masking',
    title: 'Personal data',
    action: 'mask', count: 2,
    scene: () => `
      <div class="ops-ticket">
        <div class="ops-ticket-head">${icon('mail')}Support ticket<b></b></div>
        <div class="ops-request">I’d like to cancel my order.</div>
        <div class="ops-fields"></div>
      </div>`,
    update(step) {
      const fields = [
        ['Customer','Lou Martin', 'NAME'],
        ['Email','lou@example.com', 'EMAIL'],
        ['Order','#A-2478', 'ID']
      ];
      find('.ops-ticket-head b').textContent = step
        ? '3 masked' : '3 visible';
      find('.ops-fields').innerHTML = fields.map(([field, value, token], i)=>
        `<div>${field}<strong style="--ops-order:${i}">${step ? '['+token+']' : value}</strong></div>`
      ).join('');
      caption(step
        ? 'The workflow replaces identifiers before calling the AI. The request stays readable.'
        : 'The model doesn’t need these three details to classify the request.');
      cta(step, 'Mask personal data', 'flash');
    }
  };

  const load = 900, capacity = 400;
  const scaling = {
    label: 'Scaling',
    title: 'Load spike',
    action: 'scale', count: 2,
    scene: () => `
      <div class="ops-fleet">
        <div class="ops-load">${load} <small>req/s</small></div>
        <svg class="ops-links" viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
          ${[50,150,250].map(x=>{
            const d = `M150 0V10 C150 31 ${x} 12 ${x} 37V48`;
            return `<g><path d="${d}"/><path pathLength="100" d="${d}"/></g>`;
          }).join('')}
        </svg>
        <div class="ops-replicas">${[1,2,3].map(i=>`
          <div class="ops-replica">
            <div class="ops-machine" aria-hidden="true">
              <i></i><i></i><i></i>
            </div>
            <span>API 0${i}</span>
            <strong></strong>
          </div>`).join('')}
        </div>
      </div>`,
    update(step) {
      const active = step ? Math.ceil(load / capacity) : 1;
      const rate = load / active + ' req/s';
      find('.ops-replicas').querySelectorAll('strong').forEach((label,i)=>{
        label.textContent = step || i === 1 ? rate : 'Standby';
      });
      caption(step
        ? 'Two more instances bring the load down to 300 req/s each.'
        : 'One instance gets 900 req/s but can only serve 400.');
      cta(step, 'Enable autoscaling', 'group');
    }
  };

  // The suites have no dependencies on each other. In parallel the longest sets the duration.
  const minutes = [3,4,5];
  const total = minutes.reduce((sum,n)=>sum+n,0);
  const parallel = {
    label: 'CI tests',
    title: 'Test pipeline',
    action: 'parallel', count: 2,
    scene: () => `
      <div class="ops-ci">
        <div class="ops-time"><span></span><strong></strong></div>
        <div class="ops-chart">
          ${minutes.map((duration,i)=>{
            const start = minutes.slice(0,i).reduce((sum,n)=>sum+n,0);
            return `<div class="ops-lane">
              <span>${['Unit','API','E2E'][i]}</span>
              <div><b style="width:${duration/total*100}%;--ops-start:${start/duration*100}%;--ops-order:${i}">${duration} min</b></div>
            </div>`;
          }).join('')}
          <div class="ops-axis" aria-hidden="true"><span>0</span><span>3</span><span>6</span><span>9</span><span>12</span></div>
        </div>
      </div>`,
    update(step) {
      const fastest = Math.max(...minutes);
      find('.ops-time span').textContent = step ? 'Parallel' : 'Sequential';
      find('.ops-time strong').innerHTML = step
        ? `<s>${total} min</s> ${fastest} min` : total+' min';
      caption(step
        ? 'Three runners work in parallel, saving 7 minutes per run.'
        : 'Three independent test suites run one after another.');
      cta(step, 'Run in parallel', 'play');
    }
  };
  return [[search,mask],[scaling,parallel]];
}
