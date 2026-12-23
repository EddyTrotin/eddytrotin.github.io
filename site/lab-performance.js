// Each simulation uses the same primary action, live region and replay as lab.js.
function performanceDemos({number, find, caption, action}) {
  const sequence = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join('');
  const finish = (step, before, after, label) => {
    caption(step ? after : before);
    action(step ? 'Replay' : label, step ? 'replay' : 'flash');
  };

  const catalog = {
    label: 'List',
    title: 'Print catalog',
    action:'virtualize', count:2,
    scene() {
      const prints=[
        ['aube','Dawn'],['nuit','Orion'],['valley','Range'],
        ['crepuscule','Summit'],['altitude','Altitude'],['trace','Trace']
      ];
      return `<div class="pf-catalog">
        <div class="pf-window" aria-hidden="true">
          <div class="pf-prints">${prints.map(([image,title],i)=>`
            <div class="pf-print">
              <img src="assets/${image}.webp" alt="">
              <b>${title}</b><small>#${401+i}</small>
            </div>`).join('')}
          </div>
        </div>
        <div class="pf-dom">
          <span>Rows in the DOM</span>
          <strong></strong>
          <div aria-hidden="true">${sequence(23,i=>`<i style="--pf-i:${i}"></i>`)}</div>
        </div>
      </div>`;
    },
    update(step) {
      find('.pf-dom strong').textContent=number(step?3:10000);
      finish(step,
        'The browser creates 10,000 rows to display just three.',
        'The list reuses three visible rows as you scroll.',
        'Virtualize list');
    }
  };

  // The byte total stays constant. Only two optional modules leave the initial request.
  const modules = {
    label: 'JavaScript',
    title: 'Initial page load',
    action:'split', count:2,
    scene(){
      const tiles = [['Core',180],['Map',240],['Video',300]];
      return `<div class="pf-bundle">
        <div class="pf-group">On load<strong></strong></div>
        <div class="pf-group">On demand<strong></strong></div>
        <div class="pf-pieces">${tiles.map(([label,weight])=>`
          <div><b>${label}</b><small>${weight} kB</small></div>`).join('')}
        </div>
      </div>`;
    },
    update(step) {
      const unit=' kB';
      find('.pf-group strong').textContent=(step ? 180 : 720)+unit;
      find('.pf-group + .pf-group strong').textContent=(step ? 540 : 0)+unit;
      finish(step,
        'The page loads the map and video before anyone opens them.',
        'Dynamic imports cut the initial JavaScript download by 75%.',
        'Split modules');
    }
  };

  // An illustrative two-level B-tree with 4 leaf nodes and 16 data pages.
  const index = {
    label: 'SQL index',
    title: 'Customer lookup',
    action:'index', count:2,
    scene(){
      return `<div class="pf-sql">
        <div class="pf-query"><span>WHERE ref = 1570</span><strong></strong></div>
        <div class="pf-tree" aria-hidden="true">
          <div class="pf-baseline">Sequential scan</div>
          <div class="pf-key">B-tree</div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            ${sequence(4,i=>`<path d="M50 12V28H${12.5+i*25}V47" />`)}
            ${sequence(16,i=>`<path d="M${12.5+25*Math.floor(i/4)} 47V67H${3.125+i*6.25}V90" />`)}
            <path class="pf-path" d="M50 12V28H87.5V67H96.875V90"/>
          </svg>
          <div class="pf-leaves">${sequence(4,i=>`<b>${i*4+1}–${i*4+4}</b>`)}</div>
          <div class="pf-pages">${sequence(16,i=>`<i style="--pf-i:${i}"></i>`)}</div>
        </div>
      </div>`;
    },
    update(step) {
      find('.pf-query strong').textContent=(step ? 3 : 16)+' pages read';
      finish(step,
        'Without an index, the database reads all 16 pages.',
        'Two index pages point directly to the right data page.',
        'Create an index');
    }
  };

  const payment = {
    label: 'Payment',
    title: 'Double charge',
    action:'payment', count:2,
    scene(){
      return `<div class="pf-payment">
        <div class="pf-receipts" aria-hidden="true">
          ${sequence(2,i=>`<div class="pf-receipt">
            <small>Order #42</small>
            <strong>€49</strong>
            <div>Request 0${i+1}</div>
          </div>`)}
          <b class="pf-stamp">Duplicate blocked</b>
        </div>
        <div class="pf-balance">Total charged<strong></strong></div>
      </div>`;
    },
    update(step) {
      const amount=step ? 49 : 98;
      find('.pf-balance strong').textContent='€'+amount;
      finish(step,
        'A double-click charges the customer €49 twice for one order.',
        'With the same idempotency key, the API charges just once.',
        'Block duplicate');
    }
  };
  return [[catalog,modules],[index,payment]];
}
