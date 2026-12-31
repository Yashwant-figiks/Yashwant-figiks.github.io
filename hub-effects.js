/* Physics Simulations Hub: UI effects. Load just before </body>. */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const style = document.createElement('style');
  style.textContent = `
  /* 1. magnetic buttons */
  .btn-primary{transition:translate .25s cubic-bezier(.2,.8,.2,1),filter .2s,transform .2s}

  /* 2. gliding tab pill */
  .filter-row{position:relative}
  .filter-pill{position:relative;z-index:1}
  .filter-row .filter-pill.active,html[data-theme="dark"] .filter-row .filter-pill.active{background:transparent;border-color:transparent}
  .pill-glider{position:absolute;left:0;top:0;border-radius:999px;pointer-events:none;
    background:linear-gradient(135deg,var(--gold-soft),var(--gold));
    transition:transform .4s cubic-bezier(.3,1.3,.5,1),width .4s cubic-bezier(.3,1.3,.5,1),height .2s}

  /* 3. button to progress */
  .btn{position:relative;overflow:hidden}
  .btn.loading{pointer-events:none}
  .btn.loading::before{content:'';position:absolute;inset:0;background:rgba(0,0,0,.22);
    transform-origin:left;animation:btnFill .9s cubic-bezier(.4,0,.2,1) forwards}
  @keyframes btnFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}

  /* 4. search expand */
  .search-container{max-width:96px;transition:max-width .45s cubic-bezier(.3,1.2,.5,1)}
  .search-container .search-box{height:56px;padding:0;border-radius:28px;cursor:pointer}
  .search-container .search-box::placeholder{opacity:0;transition:opacity .2s}
  .search-container .search-icon{left:39px}
  .search-container:focus-within,.search-container.has-text{max-width:520px}
  .search-container:focus-within .search-box,.search-container.has-text .search-box{padding:0 24px 0 50px;cursor:text}
  .search-container:focus-within .search-box::placeholder{opacity:1}

  @media (prefers-reduced-motion:reduce){
    .pill-glider,.search-container,.btn-primary{transition:none}
    .btn.loading::before{animation:none}
  }`;
  document.head.appendChild(style);

  /* 1. magnetic "Open Simulation" buttons (mouse only) */
  if (!calm) {
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      $$('.btn-primary').forEach(b => {
        const r = b.getBoundingClientRect();
        const [ox, oy] = (b.style.translate || '0 0').split(' ').map(parseFloat);
        const dx = e.clientX - (r.left + r.width / 2 - ox);
        const dy = e.clientY - (r.top + r.height / 2 - (oy || 0));
        const near = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40;
        b.style.translate = near ? `${dx * 0.15}px ${dy * 0.3}px` : '';
      });
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () =>
      $$('.btn-primary').forEach(b => b.style.translate = ''));
  }

  /* 2. pill glide */
  const row = $('.filter-row');
  const glider = document.createElement('span');
  glider.className = 'pill-glider';
  row.prepend(glider);
  function glide() {
    const p = row.querySelector('.filter-pill.active');
    glider.style.width = p.offsetWidth + 'px';
    glider.style.height = p.offsetHeight + 'px';
    glider.style.transform = `translate(${p.offsetLeft}px, ${p.offsetTop}px)`;
  }
  row.addEventListener('click', glide);
  new ResizeObserver(glide).observe(row);
  document.fonts.ready.then(glide);

  /* 3. button to progress, then open in a new tab */
  $('#mainContent').addEventListener('click', e => {
    const a = e.target.closest('a.btn');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.classList.contains('loading')) return;
    const label = a.innerHTML;
    const main = a.classList.contains('btn-primary');
    a.classList.add('loading');
    a.style.translate = '';
    if (main) a.textContent = 'Opening…';
    setTimeout(() => {
      a.classList.remove('loading');
      a.innerHTML = label;
      const tab = window.open(a.href, '_blank');
      if (tab) tab.opener = null; else location.href = a.href;  // popup blocked: open here
    }, 900);
  });

  /* 4. keep the search open while it holds text */
  const input = $('#searchInput');
  const box = $('.search-container');
  const sync = () => box.classList.toggle('has-text', input.value !== '');
  input.setAttribute('aria-label', 'Search simulations');
  input.addEventListener('input', sync);
  input.addEventListener('keydown', e => { if (e.key === 'Escape') input.blur(); });
  sync();
})();
