/* Physics Simulations Hub: UI effects. Load just before </body>. */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SK = ['.brand-row', '.title-row', 'header p', '.eyes-wrap', '.stat', '.filter-pill',
              '.journal-box', '.section-header', '.card', 'footer'];
  const sk = (state, pseudo = '') => SK.map(s => `body.${state} ${s}${pseudo}`).join(',');

  const style = document.createElement('style');
  style.textContent = `
  :root{--sk-a:#f3e6cb;--sk-b:#fff6e3}
  html[data-theme="dark"]{--sk-a:#111d40;--sk-b:#1d2d5c}

  /* 1. magnetic buttons */
  .btn-primary{transition:translate .25s cubic-bezier(.2,.8,.2,1),filter .2s,transform .2s}

  /* 2. gliding tab pill */
  .filter-row{position:relative}
  .filter-pill{position:relative;z-index:1}
  .filter-row .filter-pill.active,html[data-theme="dark"] .filter-row .filter-pill.active{background:transparent;border-color:transparent}
  .pill-glider{position:absolute;left:0;top:0;border-radius:999px;pointer-events:none;
    background:linear-gradient(135deg,var(--gold-soft),var(--gold));
    transition:transform .4s cubic-bezier(.3,1.3,.5,1),width .4s cubic-bezier(.3,1.3,.5,1),height .2s}

  /* 3. skeleton handoff */
  ${sk('sk')},${sk('sk-out')}{position:relative}
  ${sk('sk', '::after')},${sk('sk-out', '::after')}{content:''!important;position:absolute!important;inset:0!important;
    width:auto!important;height:auto!important;transform:none!important;z-index:5;border-radius:inherit;pointer-events:none;
    background:linear-gradient(100deg,var(--sk-a) 30%,var(--sk-b) 50%,var(--sk-a) 70%) 0 0/250% 100%!important;
    opacity:1!important;animation:skShine 1.2s linear infinite}
  body.sk .brand-row::after,body.sk .title-row::after,body.sk header p::after{border-radius:12px}
  ${sk('sk-out', '::after')}{animation:skFade .55s ease forwards}
  body.sk .search-box{color:transparent;background:var(--sk-a)}
  body.sk .search-box::placeholder{color:transparent}
  body.sk .search-icon,body.sk .yv-watermark,body.sk .pill-glider{visibility:hidden}
  @keyframes skShine{from{background-position:100% 0}to{background-position:-150% 0}}
  @keyframes skFade{to{opacity:0}}

  /* 4. button to progress */
  .btn{position:relative;overflow:hidden}
  .btn.loading{pointer-events:none}
  .btn.loading::before{content:'';position:absolute;inset:0;background:rgba(0,0,0,.22);
    transform-origin:left;animation:btnFill .9s cubic-bezier(.4,0,.2,1) forwards}
  @keyframes btnFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}

  /* 5. search expand */
  .search-container{max-width:96px;transition:max-width .45s cubic-bezier(.3,1.2,.5,1)}
  .search-container .search-box{height:56px;padding:0;border-radius:28px;cursor:pointer}
  .search-container .search-box::placeholder{opacity:0;transition:opacity .2s}
  .search-container .search-icon{left:39px}
  .search-container:focus-within,.search-container.has-text{max-width:520px}
  .search-container:focus-within .search-box,.search-container.has-text .search-box{padding:0 24px 0 50px;cursor:text}
  .search-container:focus-within .search-box::placeholder{opacity:1}

  @media (prefers-reduced-motion:reduce){
    .pill-glider,.search-container,.btn-primary{transition:none}
    ${sk('sk', '::after')},.btn.loading::before{animation:none}
  }`;
  document.head.appendChild(style);

  /* 3. show skeleton, then hand off to the real page */
  document.body.classList.add('sk');
  const start = performance.now();
  let done = false;
  function reveal() {
    if (done) return;
    done = true;
    setTimeout(() => {
      document.body.classList.replace('sk', 'sk-out');
      setTimeout(() => document.body.classList.remove('sk-out'), 600);
    }, Math.max(0, 800 - (performance.now() - start)));
  }
  if (document.readyState === 'complete') reveal(); else addEventListener('load', reveal);
  setTimeout(reveal, 2500);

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

  /* 4. button to progress, then open in a new tab */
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

  /* 5. keep the search open while it holds text */
  const input = $('#searchInput');
  const box = $('.search-container');
  const sync = () => box.classList.toggle('has-text', input.value !== '');
  input.setAttribute('aria-label', 'Search simulations');
  input.addEventListener('input', sync);
  input.addEventListener('keydown', e => { if (e.key === 'Escape') input.blur(); });
  sync();
})();
