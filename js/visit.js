/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — visit
   the poster (lines stretched to one width) · a real countdown to
   tuesday 6pm in sheffield · open now? · rsvp · take a shard
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, RM } = DW;
  const G = window.gsap, ST = window.ScrollTrigger;

  /* ═══════════ the poster: every line stretched to the same width ═══════════ */
  const type = $('.js-fit'), lines = $$('.ln', type), SKEW = [-3, 2, -2, 3, -4];
  const fit = () => {
    const W = type.clientWidth;
    lines.forEach((l, i) => { l.style.transform = 'none'; const k = W / l.scrollWidth; l.style.transform = `scaleX(${k.toFixed(3)}) skewY(${SKEW[i]}deg)`; });
  };
  addEventListener('resize', fit); fit();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
    fit();
    // the lines rise in a wrapper-free way: animate opacity + a clip, so the stretch stays put
    if (G && !RM) G.from(lines, { clipPath: 'inset(0 0 100% 0)', opacity: 0, duration: 1, ease: 'expo.out', stagger: .09 });
  });
  if (G && !RM) {
    $$('.burst').forEach((b, i) => G.to(b, { rotation: i % 2 ? -360 : 360, duration: 40 + i * 8, ease: 'none', repeat: -1 }));
    G.from('.burst', { scale: 0, duration: 1.2, ease: 'back.out(1.6)', stagger: .1, delay: .4 });
    if (ST) {
      G.to('.pst-img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.poster', start: 'top top', end: 'bottom top', scrub: true } });
      G.to('.b1,.b3', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.poster', start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ═══════════ sheffield time ═══════════ */
  const london = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second, wd };
  };
  // the next tuesday at 6pm, as a wall-clock date in sheffield
  const nextHammer = (L) => {
    const now = Date.UTC(L.y, L.m - 1, L.d, L.h, L.mi, L.s);
    let add = (2 - L.wd + 7) % 7;
    if (add === 0 && (L.h > 18 || (L.h === 18 && L.mi >= 30))) add = 7;
    const t = Date.UTC(L.y, L.m - 1, L.d + add, 18, 0, 0);
    return { now, t };
  };
  const cells = $$('.js-count b'), open = $('.js-open');
  const tick = () => {
    const L = london(), { now, t } = nextHammer(L);
    let s = Math.max(0, Math.floor((t - now) / 1000));
    const live = L.wd === 2 && L.h === 18 && L.mi < 30;
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    cells.forEach((c, i) => { const txt = String(v[i]).padStart(2, '0'); if (c.textContent !== txt) c.textContent = txt; });
    // open right now?
    const hrs = { 2: [10, 18], 3: [10, 18], 4: [10, 18], 5: [10, 18], 6: [10, 16] }[L.wd];
    const isOpen = hrs && L.h >= hrs[0] && L.h < hrs[1];
    open.classList.toggle('on', !!isOpen || live);
    $('span', open).textContent = live ? 'the hammer is happening right now' : isOpen ? `open now · closes at ${hrs[1] - 12}pm` : `closed now · it's ${String(L.h).padStart(2, '0')}:${String(L.mi).padStart(2, '0')} in sheffield`;
    return { L, t };
  };
  const first = tick(); setInterval(tick, 1000);
  const T = new Date(first.t);
  const tFmt = T.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).toLowerCase();
  $('.js-next-date').textContent = tFmt + ' · 6pm';
  $$('.js-hours li').forEach(li => li.classList.toggle('today', +li.dataset.d === first.L.wd));
  $('.js-pressed').textContent = DW.get('copy', 62) - 1;

  /* ═══════════ rsvp (just a number, nothing is sent) ═══════════ */
  {
    const key = T.toISOString().slice(0, 10), btn = $('.js-rsvp'), n = $('.js-rsvp-n'), t = $('.js-rsvp-t');
    const base = 28 + (T.getUTCDate() * 7) % 23;
    const paint = () => { const me = DW.get('rsvp', '') === key; btn.classList.toggle('going', me); t.textContent = me ? 'you’re coming ✓' : 'i’ll be there'; n.textContent = base + (me ? 1 : 0); };
    paint();
    btn.addEventListener('click', () => {
      const me = DW.get('rsvp', '') === key; DW.set('rsvp', me ? '' : key); paint();
      DW.toast(me ? 'ok, maybe next tuesday.' : `see you ${tFmt}, 6pm. earplugs at the door.`, me ? 'rsvp' : 'the hammer');
      if (!me) DW.sfx.needle();
    });
  }

  /* ═══════════ the shards ═══════════ */
  {
    const table = $('.js-shards'), count = $('.js-shard-n');
    const say = () => { const k = DW.get('shards', 0); count.textContent = k ? `you have ${k} shard${k > 1 ? 's' : ''} of mothers past` : 'you have 0 shards. click one.'; };
    const deal = () => {
      table.innerHTML = '';
      const W = table.clientWidth, H = table.clientHeight || 340;
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('button'); s.type = 'button'; s.className = 'shard'; s.setAttribute('aria-label', 'a shard'); s.dataset.cursor = 'keep it';
        const w = 30 + Math.random() * 70, h = 26 + Math.random() * 60, n = 4 + (Math.random() * 3 | 0);
        const pts = Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2 + Math.random() * .6, r = 38 + Math.random() * 12; return `${(50 + Math.cos(a) * r).toFixed(0)}% ${(50 + Math.sin(a) * r).toFixed(0)}%`; });
        const r = (Math.random() * 80 - 40).toFixed(0) + 'deg';
        Object.assign(s.style, { width: w + 'px', height: h + 'px', left: (Math.random() * (W - w)) + 'px', top: (20 + Math.random() * (H - h - 30)) + 'px', clipPath: `polygon(${pts.join(',')})`, transform: `rotate(${r})` });
        s.style.setProperty('--r', r);
        table.appendChild(s);
      }
      if (G && !RM) G.from($$('.shard', table), { y: -200, rotation: () => G.utils.random(-180, 180), opacity: 0, duration: .9, ease: 'bounce.out', stagger: .03 });
    };
    table.addEventListener('click', e => {
      const s = e.target.closest('.shard'); if (!s || s.dataset.taken) return; s.dataset.taken = 1;
      DW.set('shards', DW.get('shards', 0) + 1); say(); DW.sfx.scratch();
      const gone = () => { s.remove(); if (!$('.shard', table)) { DW.toast('the table is empty. there’s another mother next tuesday.', 'shards'); setTimeout(deal, 1400); } };
      if (G && !RM) G.to(s, { y: -160, x: G.utils.random(-80, 80), rotation: '+=200', scale: .3, opacity: 0, duration: .7, ease: 'power3.in', onComplete: gone }); else gone();
    });
    say();
    if (ST) ST.create({ trigger: table, start: 'top 85%', once: true, onEnter: deal }); else deal();
  }

  /* ═══════════ the rest arrives ═══════════ */
  if (G && ST && !RM) {
    G.from('.ck-num span', { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.clock', start: 'top 75%' } });
    $$('.in-b, .in-map').forEach(b => G.from(b, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 85%' } }));
  }
})();
