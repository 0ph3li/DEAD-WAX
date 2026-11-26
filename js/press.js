/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — press a run
   arcs of wax + sleeves · live record · details · job sheet with
   real dates counted back from your tuesday · the press closes
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, RM } = DW;
  const G = window.gsap;
  const WAX = window.DW_WAX || {};
  const WAXES = Object.entries(WAX).map(([slug, w]) => ({ id: slug, c: w.wax, name: w.name }));
  const SLEEVES = [
    { id: 'white', name: 'plain white', p: 0 }, { id: 'black', name: 'plain black', p: 40 }, { id: 'kraft', name: 'kraft card', p: 60 },
    { id: 'oxblood', name: 'oxblood', p: 80 }, { id: 'clear', name: 'clear pvc', p: 120 }, { id: 'diecut', name: 'die-cut hole', p: 90 }, { id: 'art', name: 'your art, printed', p: 240 }
  ];
  const DAYS = [[1, 'lacquer cut, one take'], [2, 'silver bath'], [3, 'the father (nickel)'], [4, 'the mother'], [5, 'stampers × 2'], [7, 'test press #1'], [8, 'you listen (or cry)'], [10, 'labels & sleeves'], [12, 'pressing 001 — 100'], [13, 'dead wax, etched by hand'], [14, 'the mother breaks · 6pm']];

  /* ═══════════ state ═══════════ */
  const def = { wax: 'evanescence-2011', sleeve: 'white', band: '', title: '', weight: '180', speed: '33', sides: '2', tuesday: '', etch: '', art: '', booked: false };
  const S = Object.assign({}, def, DW.get('order', {}));
  const save = () => { const o = { ...S }; if (o.art && o.art.length > 1500000) o.art = ''; DW.set('order', o); };

  /* ═══════════ the tuesdays (at least two weeks away: a run takes fourteen days) ═══════════ */
  const tues = [];
  { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 14); while (d.getDay() !== 2) d.setDate(d.getDate() + 1); for (let i = 0; i < 8; i++) { tues.push(new Date(d)); d.setDate(d.getDate() + 7); } }
  const iso = (d) => d.toISOString().slice(0, 10);
  const fmt = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', o).toLowerCase();
  if (!tues.some(t => iso(t) === S.tuesday)) S.tuesday = iso(tues[0]);
  const sel = $('.js-tues');
  sel.innerHTML = tues.map(t => `<option value="${iso(t)}">${fmt(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</option>`).join('');

  /* ═══════════ the arcs (art circles ref) ═══════════ */
  const screen = $('.bd-screen');
  const waxArc = $('.js-waxes'), slvArc = $('.js-sleeves');
  waxArc.innerHTML = WAXES.map(w => `<button type="button" data-id="${w.id}" style="--c:${w.c}" data-cursor="${w.name}" aria-label="${w.name} wax"><span class="tip">${w.name}</span></button>`).join('');
  slvArc.innerHTML = SLEEVES.map(s => `<button type="button" data-id="${s.id}" class="sl-${s.id}" data-cursor="${s.name}" aria-label="${s.name} sleeve"><span class="tip">${s.name}${s.p ? ' · +£' + s.p : ''}</span></button>`).join('');
  // place each choice on a curve that bulges toward the middle, with a gap where the feature sits
  const place = () => {
    if (innerWidth <= 900) { $$('.bd-arc>button').forEach(b => { b.style.left = b.style.top = ''; }); return; }
    const W = screen.clientWidth, H = screen.clientHeight;
    const lay = (arc, side) => {
      const bs = $$('button', arc), n = bs.length, top = Math.ceil(n / 2);
      bs.forEach((b, i) => {
        const half = i < top, k = half ? i / Math.max(1, top - 1) : (i - top) / Math.max(1, n - top - 1);
        const t = half ? -1 + k * .6 : .4 + k * .6; // -1..-.4 and .4..1
        const x = W * .07 + (1 - t * t) * W * .13, y = H * .5 + t * H * .42;
        b.style.left = (side === 'l' ? x : W - x) + 'px'; b.style.top = y + 'px';
        b.style.setProperty('--s', (side === 'l' ? 52 : 62) + 'px');
        if (!b.dataset.r) b.dataset.r = (Math.random() * 30 - 15).toFixed(1);
        b.style.transform = `rotate(${b.dataset.r}deg)`;
      });
    };
    lay(waxArc, 'l'); lay(slvArc, 'r');
  };
  place(); addEventListener('resize', place);

  /* ═══════════ painting the record, the sleeve, the sheet ═══════════ */
  const F = $('.js-form');
  const el = {
    sleeve: $('.js-sleeve'), sleeveT: $('.js-sleeve-t'), art: $('.js-art'), art2: $('.js-art2'), label: $('.js-label'), labelT: $('.js-label-t'),
    title: $('.js-p-title'), band: $('.js-p-band'), desc: $('.js-p-desc'), pkWax: $('.js-pk-wax'), pkSleeve: $('.js-pk-sleeve'), file: $('.js-file'),
    s: Object.fromEntries(['job', 'band', 'title', 'wax', 'sleeve', 'weight', 'speed', 'sides', 'etch', 'hammer', 'total', 'sig', 'days'].map(k => [k, $('.js-s-' + k)])),
    paper: $('.js-sheet-paper'), stampRun: $('.js-stamp-run')
  };
  const job = () => 'DW-' + DW.pad((S.booked ? 37 : 38) + DW.get('booked', 0));
  const price = () => {
    let p = 1480;
    if (S.weight === '140') p -= 120;
    if (S.sides === '2') p += 690;
    p += (SLEEVES.find(s => s.id === S.sleeve) || {}).p || 0;
    return p;
  };
  const paint = () => {
    const w = WAX[S.wax] || { wax: '#6b5a9e', name: 'smoke violet' }, sl = SLEEVES.find(s => s.id === S.sleeve) || SLEEVES[0];
    screen.style.setProperty('--wax', w.wax);
    $$('button', waxArc).forEach(b => b.classList.toggle('on', b.dataset.id === S.wax));
    $$('button', slvArc).forEach(b => b.classList.toggle('on', b.dataset.id === S.sleeve));
    el.sleeve.className = 'bd-sleeve js-sleeve sl-' + sl.id + (S.art && sl.id === 'art' ? ' has-art' : '');
    el.sleeveT.innerHTML = (S.title || 'your record').replace(/</g, '');
    [el.art, el.art2].forEach(i => { if (S.art) i.src = S.art; else i.removeAttribute('src'); });
    el.label.classList.toggle('has-art', !!S.art);
    el.labelT.textContent = job();
    el.title.textContent = S.title || 'Untitled';
    el.band.textContent = (S.band || 'your band').toUpperCase();
    el.desc.textContent = `one hundred copies in ${w.name} wax, ${S.weight} grams${S.sides === '2' ? ', a double' : ''}, at ${S.speed === '33' ? '33⅓' : '45'}, in a ${sl.name} sleeve. numbered by hand. then the hammer.`;
    el.pkWax.textContent = w.name; el.pkSleeve.textContent = sl.name;
    // the sheet
    const T = new Date(S.tuesday + 'T12:00:00');
    el.s.job.textContent = job();
    el.s.band.textContent = S.band || '—'; el.s.title.textContent = S.title || '—';
    el.s.wax.textContent = w.name; el.s.sleeve.textContent = sl.name;
    el.s.weight.textContent = S.weight + ' g'; el.s.speed.textContent = S.speed === '33' ? '33⅓ rpm' : '45 rpm';
    el.s.sides.textContent = S.sides === '2' ? 'two (a double)' : 'one';
    el.s.etch.textContent = `${job()}-A · ##/100${S.etch ? ' · ' + S.etch : ''}`;
    el.s.hammer.textContent = fmt(T, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', 6pm';
    el.s.total.textContent = '£' + price().toLocaleString('en-GB');
    el.s.sig.textContent = S.band || '…';
    el.s.days.innerHTML = DAYS.map(([n, t]) => { const d = new Date(T); d.setDate(d.getDate() - (14 - n)); return `<li class="${n === 14 ? 'hammer' : ''}"><i>day ${DW.pad(n, 2)}</i><span>${fmt(d)}</span><span>${t}</span></li>`; }).join('');
    el.paper.classList.toggle('booked', !!S.booked);
    el.stampRun.textContent = 'RUN ' + DW.pad(37 + DW.get('booked', 0));
    save();
  };

  /* fill the form from the saved order */
  F.band.value = S.band; F.title.value = S.title; F.etch.value = S.etch; sel.value = S.tuesday;
  $$('input[type=radio]', F).forEach(r => { r.checked = S[r.name] === r.value; });
  if (S.art) el.file.textContent = 'your image is on the label. choose another?';

  /* ═══════════ interactions ═══════════ */
  const unbook = () => { if (S.booked) { S.booked = false; } };
  waxArc.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; S.wax = b.dataset.id; unbook(); paint(); DW.sfx.tick();
    if (G && !RM) G.fromTo('.bd-record .wax', { rotation: -40, scale: .94 }, { rotation: 0, scale: 1, duration: .9, ease: 'expo.out' });
  });
  slvArc.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; S.sleeve = b.dataset.id; unbook(); paint(); DW.sfx.tick();
    if (S.sleeve === 'art' && !S.art) DW.toast('choose your image in the details below.', 'your art');
    if (G && !RM) G.fromTo('.bd-sleeve', { rotationY: -70 }, { rotationY: 0, duration: .8, ease: 'expo.out', transformPerspective: 800 });
  });
  F.addEventListener('input', e => {
    const t = e.target; if (!t.name || t.type === 'file') return;
    S[t.name] = t.value.replace(/[<>]/g, ''); unbook(); paint();
  });
  F.addEventListener('submit', e => e.preventDefault());
  F.art.addEventListener('change', () => {
    const f = F.art.files[0]; if (!f) return;
    if (!f.type.startsWith('image/')) { DW.toast('that isn’t an image.'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      // shrink it, so it fits in the browser's memory
      const im = new Image(); im.onload = () => {
        const c = document.createElement('canvas'), s = 600, k = Math.min(1, s / Math.max(im.width, im.height));
        c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        S.art = c.toDataURL('image/jpeg', .82); S.sleeve = 'art'; unbook(); paint();
        el.file.textContent = f.name.toLowerCase() + ' · on the label and the sleeve';
        DW.toast('your art is on the label. it stays on your computer.', 'label');
      }; im.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  $('.js-copies').addEventListener('click', () => DW.toast('one hundred. not 99, not 101. it’s the whole point.', 'no.'));
  $('.js-shuffle').addEventListener('click', () => {
    S.wax = WAXES[(Math.random() * WAXES.length) | 0].id;
    const sl = SLEEVES.filter(s => s.id !== 'art' || S.art); S.sleeve = sl[(Math.random() * sl.length) | 0].id;
    unbook(); paint(); DW.sfx.needle();
    if (G && !RM) G.fromTo('.bd-record .wax', { rotation: -360 }, { rotation: 0, duration: 1.2, ease: 'expo.out' });
  });

  /* ═══════════ send to the press ═══════════ */
  $('.js-send').addEventListener('click', () => {
    if (!S.band || !S.title) {
      DW.toast('the press needs a name and a title first.', 'job sheet');
      const target = !S.band ? F.band : F.title;
      if (DW.lenis) DW.lenis.scrollTo('#details', { offset: -80, duration: 1.2 }); setTimeout(() => target.focus({ preventScroll: true }), 900);
      return;
    }
    if (S.booked) { DW.toast('already booked. see you on the tuesday.', 'booked'); return; }
    const done = () => {
      S.booked = true; DW.set('booked', DW.get('booked', 0) + 1); paint();
      DW.toast(`booked. we break your mother on ${fmt(new Date(S.tuesday + 'T12:00:00'))}, 6pm.`, 'run ' + DW.pad(37 + DW.get('booked', 0)));
    };
    if (!G || RM) { DW.sfx.press(); done(); return; }
    const pl = $('.plates');
    G.timeline()
      .set(pl, { visibility: 'visible' })
      .to('.pt.top', { yPercent: 0, duration: .45, ease: 'power4.in' }, 0)
      .to('.pt.bot', { yPercent: 0, duration: .45, ease: 'power4.in' }, 0)
      .add(() => DW.sfx.press(), .4)
      .fromTo('.pt-t', { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: .25 }, .45)
      .to(pl, { x: 6, duration: .05, yoyo: true, repeat: 5 }, .45)
      .add(done, 1.1)
      .to('.pt-t', { opacity: 0, duration: .2 }, 1.3)
      .to('.pt.top', { yPercent: -100, duration: .8, ease: 'expo.inOut' }, 1.35)
      .to('.pt.bot', { yPercent: 100, duration: .8, ease: 'expo.inOut' }, 1.35)
      .set(pl, { visibility: 'hidden' })
      .fromTo('.ps-stamp', { scale: 2.4, opacity: 0 }, { scale: 1, opacity: .85, duration: .35, ease: 'power4.in', clearProps: 'all' }, 1.4);
  });
  $('.js-print').addEventListener('click', () => print());
  $('.js-reset').addEventListener('click', () => {
    Object.assign(S, def, { tuesday: iso(tues[0]) }); F.reset(); sel.value = S.tuesday;
    $$('input[type=radio]', F).forEach(r => { r.checked = S[r.name] === r.value; });
    el.file.textContent = 'choose an image · stays on your computer'; paint(); DW.toast('blank sheet. start again.');
  });

  paint();

  /* ═══════════ motion ═══════════ */
  if (G && !RM) {
    G.from('.bd-screen', { scale: .94, opacity: 0, duration: 1.2, ease: 'expo.out' });
    G.from('.bd-arc>button', { left: '50%', top: '52%', opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .03, delay: .2, clearProps: 'opacity' });
    G.from('.bd-feature>*', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, delay: .35 });
    G.from('.bd-logo>*', { y: -20, opacity: 0, duration: .9, stagger: .08, delay: .3 });
    G.to('.bd-record .wax', { rotation: '+=360', duration: 18, ease: 'none', repeat: -1 });
    if (window.ScrollTrigger) {
      G.from('.dt-form .f', { y: 30, opacity: 0, stagger: .05, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.dt', start: 'top 70%' } });
      G.from('.paper', { y: 120, rotation: 6, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.sheet', start: 'top 75%' } });
    }
  }
})();
