/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — runs
   the stack (scroll flies you through the runs) · the index ·
   the shelves (filters) · a run (record / tracks / 100 copies)
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, RM } = DW;
  const G = window.gsap, ST = window.ScrollTrigger;
  const META = DW.meta, WAX = window.DW_WAX || {};
  const ALL = [...DW.runs].sort((a, b) => (META[a.slug].run) - (META[b.slug].run));
  const info = (r) => ({ ...META[r.slug], ...(WAX[r.slug] || { wax: '#333', name: 'black', tags: [] }) });
  const firstAudio = (r) => r.tracks.find(t => t.audio);
  const pressingNow = (r) => info(r).tags.includes('pressing');

  /* ═══════════ the shelves ═══════════ */
  const SHELVES = [['all', 'all'], ['fav', '♥ her five'], ['gothic', 'gothic'], ['symphonic', 'symphonic'], ['punk & pop', 'punk & pop'], ['nu metal', 'nu metal'], ['pressing', 'still pressing']];
  let shelf = 'all';
  let list = ALL;
  const shelvesEl = $('.js-shelves');
  shelvesEl.innerHTML = SHELVES.map(([k, l]) => {
    const n = k === 'all' ? ALL.length : ALL.filter(r => info(r).tags.includes(k)).length;
    return `<button type="button" data-k="${k}" class="${k === 'all' ? 'on' : ''}" data-cursor="filter">${l}<sup>${n}</sup></button>`;
  }).join('');

  /* ═══════════ the stack ═══════════ */
  const stack = $('.js-stack'), stage = $('.js-stage');
  stage.innerHTML = ALL.map(r => `<div class="pl" data-slug="${r.slug}"><div class="pl-in"><img src="${r.cover}" alt="${r.artist}, ${r.album}" draggable="false"></div><span class="pl-no">${DW.pad(META[r.slug].run)}</span></div>`).join('');
  const planes = Object.fromEntries($$('.pl', stage).map(p => [p.dataset.slug, p]));
  const STEP = 0.5; // screens of scroll per run
  let pos = 0, active = -1, trig = null;

  const C = { run: $('.js-c-run'), album: $('.js-c-album'), artist: $('.js-c-artist'), dot: $('.js-c-dot'), wax: $('.js-c-wax'), meter: $('.js-meter'), mt: $('.js-meter-t'), count: $('.js-count') };
  const setCard = (i) => {
    const r = list[i]; if (!r) return; const m = info(r);
    C.run.textContent = 'run ' + DW.pad(m.run) + ' · ' + m.status;
    DW.scramble(C.album, r.album.toUpperCase(), .45);
    C.artist.textContent = r.artist + ' · ' + r.year;
    C.dot.style.setProperty('--wax', m.wax); C.wax.textContent = m.name + ' wax';
    C.mt.textContent = DW.pad(i + 1, 2) + ' / ' + DW.pad(list.length, 2);
    DW.sfx.tick();
  };
  const render = () => {
    const sx = Math.min(innerWidth * .06, 90), sy = innerHeight * .062, sz = 190;
    ALL.forEach(r => {
      const p = planes[r.slug], i = list.indexOf(r);
      if (i < 0) { p.style.opacity = 0; p.classList.add('off'); return; }
      p.classList.remove('off');
      const d = i - pos;
      let tx, ty, tz, op;
      if (d >= 0) { tx = d * sx; ty = -d * sy; tz = -d * sz; op = d > 10 ? 0 : 1 - d * .045; }
      else { tx = d * sx * 3; ty = -d * sy * .6; tz = -d * 700; op = Math.max(0, 1 + d * 1.5); }
      p.style.transform = `translate3d(${tx}px,${ty}px,${tz}px) rotateY(-36deg) rotateX(5deg)`;
      p.style.opacity = op; p.style.zIndex = 500 - Math.round(d * 10);
      p.classList.toggle('far', d > 2.5);
    });
    const a = Math.max(0, Math.min(list.length - 1, Math.round(pos)));
    if (a !== active) { active = a; setCard(a); }
    C.meter.style.transform = `scaleX(${list.length > 1 ? pos / (list.length - 1) : 1})`;
  };
  const buildStack = () => {
    stack.style.height = `calc(100vh + ${(list.length - 1) * STEP * 100}vh)`;
    C.count.textContent = list.length;
    if (trig) trig.kill();
    if (ST) trig = ST.create({ trigger: stack, start: 'top top', end: 'bottom bottom', onUpdate: s => { pos = s.progress * (list.length - 1); render(); } });
    active = -1; pos = 0; render();
  };
  const scrollToRun = (i) => {
    const y = stack.offsetTop + i * STEP * innerHeight;
    if (DW.lenis) DW.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: 'smooth' });
  };
  stage.addEventListener('click', e => {
    const p = e.target.closest('.pl'); if (!p) return;
    const i = list.findIndex(r => r.slug === p.dataset.slug);
    if (i === active) open(i); else scrollToRun(i);
  });
  $('.js-c-open').addEventListener('click', () => open(active));

  /* ═══════════ the index ═══════════ */
  const index = $('.js-index'), ix = $('.js-ix'), float = $('.js-float');
  const buildIndex = () => {
    ix.innerHTML = list.map((r, i) => { const m = info(r); return `<li data-i="${i}" class="${pressingNow(r) ? 'now' : ''}" data-cursor="open the run">
      <span>${DW.pad(m.run)}</span><b>${r.album}</b><span class="ar">${r.artist}</span><span class="yr">${r.year}</span>
      <span class="wx"><i style="background:${m.wax}"></i>${m.name}</span><span class="st">${m.status}</span><span class="go">→</span></li>`; }).join('');
    if (G && !RM) G.from($$('li', ix), { y: 20, opacity: 0, stagger: .03, duration: .6, ease: 'power3.out' });
  };
  ix.addEventListener('click', e => { const li = e.target.closest('li'); if (li) open(+li.dataset.i); });
  if (G) {
    const fx = G.quickTo(float, 'x', { duration: .5, ease: 'power3' }), fy = G.quickTo(float, 'y', { duration: .5, ease: 'power3' });
    ix.addEventListener('pointermove', e => { fx(e.clientX + 140); fy(e.clientY); });
    ix.addEventListener('pointerover', e => { const li = e.target.closest('li'); if (!li) return; float.src = list[+li.dataset.i].cover; G.to(float, { opacity: 1, scale: 1, rotation: G.utils.random(-6, 6), duration: .4 }); });
    ix.addEventListener('pointerleave', () => G.to(float, { opacity: 0, scale: .8, duration: .3 }));
  }

  /* ═══════════ views + shelves ═══════════ */
  let view = 'overview';
  const setView = (v) => {
    view = v;
    $$('.views button').forEach(b => { const on = b.dataset.view === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    stack.hidden = v !== 'overview'; index.hidden = v !== 'index';
    if (DW.lenis) DW.lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    if (v === 'index') buildIndex();
    if (ST) ST.refresh();
  };
  $$('.views button').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  shelvesEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    shelf = b.dataset.k;
    $$('button', shelvesEl).forEach(x => x.classList.toggle('on', x === b));
    list = shelf === 'all' ? ALL : ALL.filter(r => info(r).tags.includes(shelf));
    if (DW.lenis) DW.lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    buildStack(); if (view === 'index') buildIndex();
    if (ST) ST.refresh();
    if (shelf === 'fav') DW.toast('evanescence, lacuna coil, nightwish, him, avril. her five.', '♥');
  });

  /* ═══════════ a run ═══════════ */
  const run = $('.js-run'), R = {
    run: $('.js-r-run'), run2: $('.js-r-run2'), no: $('.js-r-no'), album: $('.js-r-album'), artist: $('.js-r-artist'),
    wax: $('.js-r-wax'), status: $('.js-r-status'), cover: $('.js-r-cover'), disc: $('.js-r-disc'), tracks: $('.js-r-tracks'),
    grid: $('.js-r-grid'), read: $('.js-r-read'), dots: $('.js-r-dots'), play: $('.js-r-play')
  };
  let cur = -1, spin = null;
  // a seeded random, so copy 42 always lives in the same place
  const seed = (s) => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  const CITIES = ['sheffield', 'leeds', 'manchester', 'glasgow', 'belfast', 'bristol', 'cardiff', 'norwich', 'hull', 'york', 'london', 'brighton', 'dublin', 'milan', 'turin', 'naples', 'helsinki', 'oulu', 'tampere', 'stockholm', 'oslo', 'berlin', 'leipzig', 'amsterdam', 'lisbon', 'paris', 'lyon', 'tokyo', 'osaka', 'little rock', 'brooklyn', 'toronto', 'melbourne', 'são paulo', 'mexico city'];
  const SPOTS = ['on a shelf above the bed', 'in a frame in the hallway', 'still in the shrink wrap', 'played every sunday', 'in a car boot, warped a little', 'lost in a move, 2023', 'signed, then cried on', 'next to the cat bowl', 'in a record shop window', 'given away after a breakup', 'under a stack of magazines', 'spinning right now, probably', 'in a teenager’s room, loud', 'with a pressed flower inside the sleeve', 'sold for too much. regretted.', 'in a goth club booth', 'on the wall of a tattoo shop', 'buried with nothing. it’s fine.'];
  const copies = (r) => {
    const m = info(r), rnd = seed(r.slug), now = pressingNow(r);
    const pressed = now ? DW.get('copy', 62) - 1 : 100;
    return Array.from({ length: 100 }, (_, k) => {
      const n = k + 1;
      if (n === 1) return { n, cls: 'kept', txt: `copy <b>001</b> · sheffield · on the wall at dead wax, next to the hammer` };
      if (n > pressed) return { n, cls: 'empty', txt: `copy <b>${DW.pad(n)}</b> · not pressed yet. it could be yours.` };
      if (now && n >= 62) return { n, cls: 'yours', txt: `copy <b>${DW.pad(n)}</b> · yours · etched “${DW.get('etch', '') || '…'}”` };
      const c = CITIES[(rnd() * CITIES.length) | 0], s = SPOTS[(rnd() * SPOTS.length) | 0];
      return { n, cls: '', txt: `copy <b>${DW.pad(n)}</b> · ${c} · ${s}` };
    });
  };
  const tab = (t) => {
    $$('.rn-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    $$('.rn-pane', run).forEach(p => p.classList.toggle('on', p.dataset.pane === t));
    if (t === 'copies' && G && !RM) G.from($$('.cp', R.grid), { scale: 0, duration: .5, ease: 'back.out(2)', stagger: { each: .006, from: 'center', grid: [10, 10] } });
  };
  $$('.rn-tabs button').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  const fill = (i) => {
    const r = list[i], m = info(r); cur = i;
    run.style.setProperty('--wax', m.wax);
    R.run.textContent = 'RUN ' + DW.pad(m.run); R.run2.textContent = 'RUN ' + DW.pad(m.run);
    R.no.textContent = DW.pad(i + 1, 2);
    R.album.textContent = r.album.toUpperCase(); R.artist.textContent = r.artist.toUpperCase();
    R.wax.innerHTML = m.name.toUpperCase() + '<br>WAX';
    R.status.innerHTML = m.status.toUpperCase().replace(' · ', '<br>');
    R.cover.src = r.cover; R.cover.alt = r.artist + ', ' + r.album;
    R.tracks.innerHTML = r.tracks.map(t => `<li class="${t.audio ? 'has' : ''}" ${t.audio ? `data-a="${t.audio}" data-cursor="play"` : ''}><span>${DW.pad(t.n, 2)}</span><span>${t.title.toLowerCase()}</span><span>${DW.mmss(t.ms / 1000)}</span></li>`).join('');
    const cs = copies(r);
    R.grid.innerHTML = cs.map(c => `<i class="cp ${c.cls}" data-n="${c.n}"></i>`).join('');
    R.grid._c = cs;
    const left = cs.filter(c => c.cls === 'empty').length;
    R.read.innerHTML = left ? `${100 - left} pressed, ${left} still in the wax. hover a copy.` : 'all one hundred are out there. hover a copy to see where.';
    R.dots.innerHTML = list.map((x, k) => `<button type="button" class="${k === i ? 'on' : ''}" data-k="${k}" aria-label="${x.album}"></button>`).join('');
    history.replaceState(null, '', '?r=' + r.slug);
  };
  R.grid.addEventListener('pointerover', e => { const c = e.target.closest('.cp'); if (!c) return; R.read.innerHTML = R.grid._c[+c.dataset.n - 1].txt; DW.sfx.tick(); });
  R.tracks.addEventListener('click', e => { const li = e.target.closest('li.has'); if (li) DW.play(li.dataset.a, 'runs-' + list[cur].slug); });
  R.dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.k); });
  const go = (i) => {
    if (!list.length) return;
    i = (i + list.length) % list.length;
    if (G && !RM) {
      G.timeline()
        .to('.rn-disc', { x: i > cur ? -120 : 120, opacity: 0, rotation: '+=60', duration: .35, ease: 'power2.in' })
        .to('.rn-name, .rn-side', { opacity: 0, y: 10, duration: .25 }, 0)
        .add(() => fill(i))
        .fromTo('.rn-disc', { x: i > cur ? 120 : -120, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: 'expo.out' })
        .to('.rn-name, .rn-side', { opacity: 1, y: 0, duration: .5 }, '<.1');
    } else fill(i);
  };
  const open = (i) => {
    if (i < 0 || !list[i]) return;
    fill(i); tab('record');
    run.classList.add('open'); run.setAttribute('aria-hidden', 'false');
    if (DW.lenis) DW.lenis.stop();
    if (G && !RM) {
      if (!spin) spin = G.to('.rn-disc .wax', { rotation: 360, duration: 14, ease: 'none', repeat: -1 });
      G.fromTo('.rn-disc', { scale: .6, rotation: -90, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: .15 });
    }
    DW.sfx.needle();
  };
  const close = () => {
    run.classList.remove('open'); run.setAttribute('aria-hidden', 'true');
    if (DW.lenis) DW.lenis.start();
    history.replaceState(null, '', location.pathname);
  };
  $('.js-r-x').addEventListener('click', close);
  run.addEventListener('click', e => { if (e.target === run) close(); });
  $('.js-r-prev').addEventListener('click', () => go(cur - 1));
  $('.js-r-next').addEventListener('click', () => go(cur + 1));
  R.play.addEventListener('click', () => { const r = list[cur], a = firstAudio(r); if (a) { DW.play(a.audio, 'runs-' + r.slug); DW.toast(`${r.artist.toLowerCase()} — ${a.title.toLowerCase()}`, 'needle down'); } });
  DW.on('audio', ({ id, playing }) => { R.play.textContent = playing && id && id.startsWith('runs-') ? '❚❚' : '▶'; if (spin) spin.timeScale(playing ? 6 : 1); });
  R.disc.addEventListener('click', () => { if (spin && G) { spin.timeScale(12); G.to(spin, { timeScale: DW.deck.playing ? 6 : 1, duration: 2.5, ease: 'power2.out' }); } DW.sfx.needle(); });
  addEventListener('keydown', e => {
    const isOpen = run.classList.contains('open');
    if (isOpen) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); return; }
    if (view !== 'overview') return;
    if (e.key === 'Enter') open(active);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); scrollToRun(Math.min(list.length - 1, active + 1)); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); scrollToRun(Math.max(0, active - 1)); }
  });
  addEventListener('resize', render);

  /* go */
  buildStack();
  if (G && !RM) {
    G.from('.st-head h1', { yPercent: 100, opacity: 0, duration: 1.2, ease: 'expo.out' });
    G.from($$('.pl-in', stage), { opacity: 0, scale: .5, y: -160, duration: 1.4, ease: 'expo.out', stagger: .05 });
    G.from('.st-card, .views, .shelves button', { y: 20, opacity: 0, duration: .8, ease: 'power3.out', stagger: .04, delay: .4 });
  }
  // a link like runs.html?r=comalies opens that run
  const q = new URLSearchParams(location.search).get('r');
  if (q) { const i = list.findIndex(r => r.slug === q); if (i > -1) setTimeout(() => open(i), RM ? 0 : 500); }
})();
