/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — home
   loader (credits come into focus) · hero (the page grows out of
   the pressing room) · now pressing (real previews) · the runs
   (picture discs on a horizontal scroll) · the press (150 tonnes)
   · the mother (stickers + the hammer) · the shelf (cover flow)
   · your run (the schedule) · etch (your words in the dead wax)
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, RM } = DW;
  const G = window.gsap, ST = window.ScrollTrigger;
  const RUN = DW.run('evanescence-2011');
  const META = DW.meta;
  const withAudio = (r) => r.tracks.filter(t => t.audio);

  /* ═══════════ LOADER ═══════════ */
  const loader = () => new Promise(done => {
    const ld = $('.ld');
    if (!ld || !G || RM) { ld && ld.remove(); DW.showTop(); done(); return; }
    DW.lock(true);
    const seen = sessionStorage.getItem('dw-seen'); sessionStorage.setItem('dw-seen', 1);
    const sp = seen ? .45 : 1;
    const num = $('.ld-count i'), letters = $$('.ld-p b', ld), words = $$('.ld-p span, .ld-p small', ld), name = $$('.ld-name span', ld);
    const c = { v: 0 };
    const tl = G.timeline({ defaults: { ease: 'power2.out' }, timeScale: 1 });
    tl.timeScale(1 / sp);
    tl.from($$('.ld-p', ld), { opacity: 0, duration: .5, stagger: { each: .07, from: 'random' } })
      .from(letters, { x: () => G.utils.random(-120, 120), filter: 'blur(30px)', duration: 2.2, ease: 'power3.out', stagger: .05 }, 0)
      .from(words, { opacity: 0, y: 8, duration: .5, stagger: .12 }, .35)
      .to(c, { v: 100, duration: 2.1, ease: 'power1.inOut', onUpdate: () => { num.textContent = DW.pad(Math.round(c.v)); } }, 0)
      .to($$('.ld-p', ld), { opacity: 0, duration: .45, stagger: { each: .05, from: 'center' } }, 1.9)
      .fromTo($('.ld-name', ld), { opacity: 0 }, { opacity: 1, duration: .1 }, 2.15)
      .fromTo(name, { filter: 'blur(28px)', letterSpacing: '.2em', opacity: 0 }, { filter: 'blur(0px)', letterSpacing: '-0.04em', opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .08 }, 2.15)
      .to(ld, { yPercent: -100, duration: 1, ease: 'expo.inOut', onStart: () => { DW.lock(false); DW.showTop(); done(); } }, 3.25)
      .add(() => ld.remove());
  });

  /* ═══════════ HERO: the page grows out of the room ═══════════ */
  const hero = () => {
    const sec = $('.hero'), card = $('.hero-card'), rec = $('.hero-record');
    // the record always turns a little, faster when you scroll
    let spin = 0, vel = 0;
    if (G && !RM) G.ticker.add(() => { spin += .12 + vel; vel *= .92; G.set(rec, { rotation: spin }); });
    if (DW.lenis) DW.lenis.on('scroll', ({ velocity }) => { vel += Math.abs(velocity) * .02; });
    rec.addEventListener('click', () => { vel += 14; DW.sfx.needle(); });

    if (!G || !ST || RM) { DW.showTop(); return; }
    const size = () => { const w = Math.min(innerWidth * (innerWidth < 900 ? .92 : .64), innerHeight * 1.04); return { w, h: w / 1.45 }; };
    const s0 = size(); card.style.aspectRatio = 'auto'; G.set(card, { width: s0.w, height: s0.h });
    const intro = G.timeline({ paused: true })
      .from(card, { y: 80, scale: .94, opacity: 0, duration: 1.4, ease: 'expo.out', clearProps: 'scale,y,opacity' }, 0)
      .from('.hero-title .ht-l', { xPercent: -30, opacity: 0, duration: 1.4, ease: 'expo.out' }, .25)
      .from('.hero-title .ht-r', { xPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out' }, .25)
      .from('.hero-row li', { y: 30, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out' }, .5)
      .from(rec, { yPercent: -40, duration: 1.6, ease: 'expo.out' }, .1);
    DW.heroIntro = () => intro.play();

    G.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=110%', pin: true, scrub: .6, invalidateOnRefresh: true,
      onUpdate: (st) => { if (st.progress > .5) sec.removeAttribute('data-dark'); else sec.setAttribute('data-dark', ''); } } })
      .fromTo(card, { width: () => size().w, height: () => size().h, borderWidth: 7, borderRadius: 22 },
                    { width: () => innerWidth, height: () => innerHeight, borderWidth: 0, borderRadius: 0, ease: 'power2.inOut' }, 0)
      .to('.hero-room', { scale: 1.12, ease: 'none' }, 0)
      .to('.hero-foot', { opacity: 0, y: 20, duration: .3 }, 0)
      .to('.hero-mini, .hero-lang', { opacity: 0, duration: .15 }, .1);
  };

  /* ═══════════ NOW PRESSING ═══════════ */
  const nowPressing = () => {
    const sec = $('.np'), list = $('.js-np-list'), vinyl = $('.js-np-vinyl'), now = $('.js-np-now'), time = $('.js-np-t');
    const arc = $('.arc-fg'), dot = $('.np-dot'), lab = $('.np-label');
    const tracks = withAudio(RUN).sort((a, b) => a.n - b.n).slice(0, 4);
    list.innerHTML = tracks.map((t, i) => `<li data-i="${i}" data-cursor="play"><span class="n">${DW.pad(i + 1, 2)}</span><img src="${RUN.cover}" alt=""><span class="t">${t.title}<small>evanescence · track ${t.n}</small></span><span class="d">${DW.mmss(t.ms / 1000)}</span></li>`).join('');
    let cur = 0, rot = 0, spd = 0;
    const id = (i) => 'np-' + i;
    const label = (i) => { now.textContent = DW.pad(i + 1, 2) + '.' + tracks[i].title.toUpperCase(); };
    const setP = (p) => {
      arc.style.strokeDashoffset = 1 - Math.max(.004, p);
      const a = (-90 + 360 * p) * Math.PI / 180, r = 51.84;
      dot.style.left = (50 + Math.cos(a) * r) + '%'; dot.style.top = (50 + Math.sin(a) * r) + '%';
    };
    setP(.25); label(0);
    const play = (i) => { cur = i; label(i); $$('li', list).forEach((li, k) => li.classList.toggle('on', k === i)); DW.play(tracks[i].audio, id(i)); };
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) play(+li.dataset.i); });
    vinyl.addEventListener('click', () => play(cur));
    DW.on('audio', ({ id: aid, playing, t, p }) => {
      const mine = aid && aid.startsWith('np-');
      sec.classList.toggle('playing', mine && playing);
      if (!mine) { if (!playing) return; $$('li', list).forEach(li => li.classList.remove('on')); return; }
      time.textContent = DW.mmss(t); setP(p);
    });
    DW.on('ended', (aid) => { if (aid && aid.startsWith('np-')) play((cur + 1) % tracks.length); });
    if (G) G.ticker.add(() => { const target = sec.classList.contains('playing') ? 3.3 : .15; spd += (target - spd) * .04; rot += spd; vinyl.style.transform = `rotate(${rot}deg)`; lab.style.transform = `rotate(${-rot}deg)`; });
    if (G && ST && !RM) {
      G.from('.np-card', { y: 120, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 75%' } });
      G.from('.np-artist', { yPercent: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 55%' } });
      G.from('.np-list li', { x: 40, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 50%' } });
      G.from('.np-disc', { xPercent: -40, rotation: -120, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 60%' } });
    }
  };

  /* ═══════════ THE RUNS: picture discs on a horizontal scroll ═══════════ */
  const runs = () => {
    const sec = $('.runs'), track = $('.js-runs-track');
    const order = ['evanescence-2011', 'comalies', 'once', 'razorblade-romance', 'let-go', 'fallen', 'the-silent-force', 'the-black-parade', 'riot'];
    const list = order.map(DW.run).filter(Boolean);
    track.innerHTML = list.map((r, i) => {
      const m = META[r.slug] || {};
      return `<div class="disc" data-i="${i}" data-cursor="drop the needle">
        <div class="disc-in"><img src="${r.cover}" alt="${r.artist}, ${r.album}" loading="lazy"></div>
        <svg class="disc-cap" viewBox="0 0 200 200"><defs><path id="dc${i}" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0"/></defs><text><textPath href="#dc${i}">${r.artist} · ${r.album} · run ${DW.pad(m.run || 0)} · dead wax sheffield ·</textPath></text></svg>
        <svg class="circle-mark" viewBox="0 0 200 200"><path d="M40,58 C70,8 160,12 186,78 C205,135 150,196 88,188 C30,180 4,120 22,80 C38,46 92,20 140,34"/></svg>
      </div>`;
    }).join('');
    const discs = $$('.disc', track);
    const marks = discs.map(d => { const p = $('.circle-mark path', d); const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; return { p, L }; });
    const T = { title: $('.js-ri-title'), artist: $('.js-ri-artist'), year: $('.js-ri-year'), run: $('.js-ri-run'), status: $('.js-ri-status'), q1: $('.js-q1'), q1s: $('.js-q1s'), q2: $('.js-q2'), q2s: $('.js-q2s') };
    let active = -1;
    const setActive = (i) => {
      if (i === active) return;
      if (active > -1 && G) G.to(marks[active].p, { strokeDashoffset: marks[active].L, duration: .4 });
      active = i; const r = list[i], m = META[r.slug] || { q: [['', ''], ['', '']] };
      DW.scramble(T.title, r.album.toUpperCase(), .5); T.artist.textContent = r.artist; T.year.textContent = r.year;
      T.run.textContent = DW.pad(m.run) + ' · 100 copies'; T.status.textContent = m.status;
      T.q1s.textContent = m.q[0][0]; T.q1.textContent = '“' + m.q[0][1] + '”'; T.q2s.textContent = m.q[1][0]; T.q2.textContent = '“' + m.q[1][1] + '”';
      if (G) { G.to(marks[i].p, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }); G.fromTo('.runs-quotes blockquote', { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: .08, duration: .5 }); }
      DW.sfx.tick();
    };
    // each disc tilts like it's lying on a table, more the further it is from the middle
    const tilt = () => {
      const mid = innerWidth / 2; let best = 0, bd = 1e9;
      discs.forEach((d, i) => {
        const r = d.getBoundingClientRect(), c = r.left + r.width / 2, k = (c - mid) / innerWidth;
        if (Math.abs(c - mid) < bd) { bd = Math.abs(c - mid); best = i; }
        d.style.transform = `rotateY(${(-k * 40).toFixed(2)}deg) rotateX(${(16 + Math.abs(k) * 10).toFixed(2)}deg) rotateZ(${(-10 + k * 26).toFixed(2)}deg) translateY(${(Math.abs(k) * 60).toFixed(1)}px)`;
        $('img', d).style.transform = `rotate(${(k * -140).toFixed(1)}deg)`;
      });
      setActive(best);
    };
    discs.forEach((d, i) => d.addEventListener('dblclick', () => { location.href = 'runs.html?r=' + list[i].slug; }));
    discs.forEach((d, i) => d.addEventListener('click', () => {
      const r = list[i], a = withAudio(r)[0]; if (!a) return;
      DW.play(a.audio, 'run-' + r.slug);
      DW.toast(`${r.artist} — ${a.title.toLowerCase()} · run ${DW.pad((META[r.slug] || {}).run || 0)}`, 'needle down');
    }));
    DW.on('audio', ({ id, playing }) => discs.forEach((d, i) => d.classList.toggle('playing', playing && id === 'run-' + list[i].slug)));

    if (!G || !ST || RM) { sec.querySelector('.runs-frame').style.overflowX = 'auto'; tilt(); return; }
    G.to(track, {
      x: () => -(track.scrollWidth - innerWidth), ease: 'none', onUpdate: tilt,
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth) * 1.1, pin: '.runs-pin', scrub: .8, invalidateOnRefresh: true, onRefresh: tilt }
    });
    tilt();
  };

  /* ═══════════ THE PRESS ═══════════ */
  const press = () => {
    const sec = $('.press'), btn = $('.press-btn');
    const flash = document.createElement('div'); flash.className = 'press-flash'; sec.appendChild(flash);
    btn.addEventListener('click', () => {
      DW.sfx.press();
      sec.classList.remove('thump'); void sec.offsetWidth; sec.classList.add('thump');
      if (G) { G.fromTo(flash, { opacity: .7 }, { opacity: 0, duration: .9, ease: 'power2.out' }); G.fromTo('.press-w', { y: 0 }, { y: 10, duration: .08, yoyo: true, repeat: 3 }); }
      const n = DW.get('pressed', 0) + 1; DW.set('pressed', n);
      DW.toast(`one record. 180 grams. you pressed ${n}.`, '150 tonnes');
    });
    if (!G || !ST || RM) return;
    G.from('.press-line', { scaleX: 0, duration: 1.4, ease: 'expo.inOut', stagger: .2, scrollTrigger: { trigger: sec, start: 'top 60%' } });
    G.fromTo('.w1', { xPercent: -30 }, { xPercent: 12, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('.w2', { xPercent: 30 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('.press-img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
  };

  /* ═══════════ THE MOTHER: stickers + the hammer ═══════════ */
  const mother = () => {
    // stickers you can peel and move
    $$('.stk').forEach((s, i) => {
      let x = 0, y = 0, sx = 0, sy = 0, down = false;
      const rot = (Math.random() * 30 - 15);
      s.style.transform = `rotate(${rot}deg)`;
      s.addEventListener('pointerdown', e => { down = true; sx = e.clientX - x; sy = e.clientY - y; s.setPointerCapture(e.pointerId); s.style.zIndex = 9; if (G) G.to(s, { scale: 1.15, duration: .2 }); DW.sfx.scratch(); });
      s.addEventListener('pointermove', e => { if (!down) return; x = e.clientX - sx; y = e.clientY - sy; s.style.translate = `${x}px ${y}px`; });
      const up = () => { if (!down) return; down = false; if (G) G.to(s, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); };
      s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    });
    if (G && ST && !RM) {
      G.from('.stk', { scale: 0, duration: .7, ease: 'back.out(2)', stagger: { each: .07, from: 'random' }, scrollTrigger: { trigger: '.mo-a', start: 'top 60%' } });
      G.from('.mo-text', { opacity: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.mo-a', start: 'top 70%' } });
      G.fromTo('.mo-sun', { scale: .7 }, { scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.mo-b', start: 'top bottom', end: 'bottom 40%', scrub: true } });
      G.fromTo('.m1', { xPercent: 18 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.mo-b', start: 'top bottom', end: 'bottom top', scrub: true } });
      G.fromTo('.m2', { xPercent: -18 }, { xPercent: 18, ease: 'none', scrollTrigger: { trigger: '.mo-b', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    // break the mother
    const sun = $('.js-sun'), t1 = $('.js-sun-t1'), t2 = $('.js-sun-t2'), note = $('.js-sun-note');
    let broken = false;
    sun.addEventListener('click', () => {
      if (broken) return; broken = true;
      DW.sfx.crack();
      const n = DW.get('broken', 0) + 1; DW.set('broken', n);
      t1.textContent = 'NO COPY'; t2.textContent = '101';
      note.textContent = `mothers you broke: ${n}. a new run begins.`;
      if (G && !RM) {
        G.timeline({ onComplete: () => { broken = false; t1.textContent = 'THE'; t2.textContent = 'MOTHER'; note.textContent = 'tuesdays, 6pm. bring earplugs. click to break it.'; } })
          .to('.mo-b', { x: 8, duration: .05, yoyo: true, repeat: 5 }, 0)
          .to('.h1', { xPercent: -16, yPercent: 10, rotation: -9, duration: 1.1, ease: 'expo.out' }, 0)
          .to('.h2', { xPercent: 16, yPercent: 14, rotation: 11, duration: 1.1, ease: 'expo.out' }, 0)
          .to('.sun-half', { opacity: .25, duration: 1.4 }, .9)
          .to('.sun-half', { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: 1.4, ease: 'expo.inOut' }, 3.2);
      } else setTimeout(() => (broken = false), 2000);
    });
  };

  /* ═══════════ THE SHELF: cover flow ═══════════ */
  const shelf = () => {
    const stage = $('.js-shelf');
    const list = [...DW.runs].sort((a, b) => ((META[a.slug] || {}).run || 0) - ((META[b.slug] || {}).run || 0));
    // the record we're pressing now sits in the middle of the shelf
    const nowI = list.findIndex(r => r.slug === RUN.slug), mid = Math.floor(list.length / 2);
    list.splice(mid, 0, ...list.splice(nowI, 1));
    stage.innerHTML = list.map((r, i) => `<div class="sh-it" data-i="${i}"><div class="f"><img src="${r.cover}" alt="${r.artist}, ${r.album}" loading="lazy" draggable="false"></div><div class="s"><span>• ${r.album.toLowerCase()} •</span></div></div>`).join('');
    const items = $$('.sh-it', stage);
    const name = $('.js-sh-name'), meta = $('.js-sh-meta'), openA = $('.js-sh-open');
    let pos = mid, mode = 'covers', shown = -1;
    const W = () => items[0].offsetWidth;
    const render = () => {
      const w = W(), sp = mode === 'covers';
      items.forEach((it, i) => {
        const d = i - pos, ad = Math.abs(d), sg = Math.sign(d), near = Math.min(ad, 1), far = Math.max(ad - 1, 0);
        const x = sg * (near * w * (sp ? .62 : .34) + far * w * (sp ? .2 : .1));
        const ry = sg * near * (sp ? 62 : 82);
        const z = -near * (sp ? 220 : 120) - far * 6;
        it.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${-ry}deg)`;
        it.style.zIndex = 100 - Math.round(ad * 10);
        it.style.setProperty('--shade', (near * .9).toFixed(2));
        it.style.opacity = ad > 7 ? 0 : 1;
      });
      const c = Math.round(pos);
      if (c !== shown && list[c]) { shown = c; const r = list[c], m = META[r.slug] || {}; name.textContent = r.album; openA.href = 'runs.html?r=' + r.slug; meta.textContent = `${r.artist.toLowerCase()} · ${r.year} · run ${DW.pad(m.run || 0)}`; DW.sfx.tick(); }
    };
    // spine on the inner side: right-hand records show it on their left, left-hand ones on their right
    const flip = () => items.forEach((it, i) => { const s = $('.s', it); const left = i < pos; s.style.left = left ? 'auto' : '0'; s.style.right = left ? '0' : 'auto'; s.style.transformOrigin = left ? 'right center' : 'left center'; s.style.transform = `rotateY(${left ? -90 : 90}deg)`; });
    const to = (p, d = .8) => { p = Math.max(0, Math.min(list.length - 1, p)); if (G) G.to(st, { v: p, duration: d, ease: 'power3.out', onUpdate: () => { pos = st.v; flip(); render(); } }); else { pos = p; render(); } };
    const st = { v: pos };
    flip(); render();
    // drag
    let dn = false, sx = 0, sp0 = 0, moved = 0;
    stage.addEventListener('pointerdown', e => { dn = true; sx = e.clientX; sp0 = pos; moved = 0; if (G) G.killTweensOf(st); stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); pos = Math.max(-.4, Math.min(list.length - .6, sp0 - dx / (W() * .35))); st.v = pos; flip(); render(); });
    const up = (e) => {
      if (!dn) return; dn = false;
      if (moved < 6) { const it = document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest && el.closest('.sh-it')).find(Boolean); if (it) { const i = +it.dataset.i; if (i === Math.round(pos)) playC(); else to(i); return; } }
      to(Math.round(pos));
    };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    let wt = 0;
    stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (G) G.killTweensOf(st); pos = Math.max(0, Math.min(list.length - 1, pos + e.deltaX / 220)); st.v = pos; flip(); render(); clearTimeout(wt); wt = setTimeout(() => to(Math.round(pos), .5), 120); }, { passive: false });
    let inView = false;
    if (ST) ST.create({ trigger: '.shelf', start: 'top 50%', end: 'bottom 50%', onToggle: s => (inView = s.isActive) });
    addEventListener('keydown', e => { if (!inView) return; if (e.key === 'ArrowRight') to(Math.round(pos) + 1); if (e.key === 'ArrowLeft') to(Math.round(pos) - 1); });
    $('.js-sh-prev').addEventListener('click', () => to(Math.round(pos) - 1));
    $('.js-sh-next').addEventListener('click', () => to(Math.round(pos) + 1));
    const playBtn = $('.js-sh-play');
    const playC = () => { const r = list[Math.round(pos)], a = withAudio(r)[0]; if (a) DW.play(a.audio, 'shelf-' + r.slug); };
    playBtn.addEventListener('click', playC);
    DW.on('audio', ({ id, playing }) => { playBtn.textContent = playing && id && id.startsWith('shelf-') ? '❚❚' : '▶'; });
    $$('.sh-pill button').forEach(b => b.addEventListener('click', () => {
      $$('.sh-pill button').forEach(x => x.classList.toggle('on', x === b)); mode = b.dataset.mode;
      if (G) { const o = { k: 0 }; G.to(o, { k: 1, duration: .8, ease: 'power3.inOut', onUpdate: render }); } else render();
    }));
    addEventListener('resize', render);
    if (G && ST && !RM) {
      G.from(items, { opacity: 0, rotateY: -90, x: 400, duration: 1.2, ease: 'expo.out', stagger: { each: .04, from: 'end' }, scrollTrigger: { trigger: '.shelf', start: 'top 55%' }, clearProps: 'opacity', onComplete: render });
    }
    // start in the middle of the shelf, on the one we're pressing now
    to(mid, 0);
  };

  /* ═══════════ YOUR RUN: the schedule ═══════════ */
  const sched = () => {
    const lis = $$('.js-sched li');
    // today's step, from the real date (a run takes two weeks)
    const day = (new Date().getDate() % 14) + 1;
    let onLi = null;
    lis.forEach(li => { const m = (li.querySelector('i') || {}).textContent; const d = m && parseInt(m.replace(/\D/g, ''), 10); if (d && d <= day) onLi = li; });
    if (onLi) { onLi.classList.add('on'); onLi.title = 'we are here today'; }
    if (!G || !ST || RM) { lis.forEach(li => li.style.setProperty('--x', li.dataset.x)); return; }
    lis.forEach(li => li.style.setProperty('--x', 0));
    G.to(lis, { '--x': (i, el) => +el.dataset.x, ease: 'power3.out', stagger: .035, duration: 1.2, scrollTrigger: { trigger: '.sched', start: 'top 70%', end: 'top 10%', scrub: 1 } });
    G.from('.sc-title h2', { filter: 'blur(14px)', opacity: 0, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: '.sched', start: 'top 55%' } });
  };

  /* ═══════════ ETCH: your words in the dead wax ═══════════ */
  const etch = () => {
    const svg = $('.js-etch-svg'), g = $('.et-grooves', svg), path = $('.js-etch-path'), num = $('.js-etch-no'), form = $('.js-etch'), input = $('#etchIn');
    const NS = 'http://www.w3.org/2000/svg';
    for (let r = 176; r < 296; r += 2.2) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 300); c.setAttribute('cy', 300); c.setAttribute('r', r); c.setAttribute('stroke', Math.random() > .5 ? '#1c1c1c' : '#0a0a0a'); c.setAttribute('stroke-width', 1.1); g.appendChild(c); }
    // track gaps: thin bright rings between songs
    [204, 231, 262].forEach(r => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 300); c.setAttribute('cy', 300); c.setAttribute('r', r); c.setAttribute('stroke', '#2c2c2c'); c.setAttribute('stroke-width', 2.4); g.appendChild(c); });
    let copy = DW.get('copy', 62);
    const line = DW.get('etch', '');
    const left = $('.js-left');
    const compose = (no, txt) => { let s = `DW-037-A · ${no}/100 · ${txt ? txt.toUpperCase() + ' · ' : ''}`; while (s.length < 84) s += '· '; return s; };
    const paint = () => { num.textContent = copy; if (left) left.textContent = Math.max(0, 100 - copy); };
    path.textContent = compose(copy, line); paint();
    if (G && !RM) G.to('.et-spin', { rotation: 360, duration: 40, ease: 'none', repeat: -1, transformOrigin: '300px 300px' });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const txt = input.value.trim().replace(/[<>]/g, '');
      if (!txt) { input.focus(); DW.toast('write something first. one line.'); return; }
      if (copy >= 100) { DW.toast('copy 100 is gone. the mother is broken. see you next run.', 'sold out'); return; }
      copy++; DW.set('copy', copy); DW.set('etch', txt); paint();
      const full = compose(copy, txt); let i = 0;
      path.textContent = '';
      clearInterval(form._t);
      form._t = setInterval(() => { path.textContent = full.slice(0, ++i); if (i % 2) DW.sfx.scratch(); if (i >= full.length) clearInterval(form._t); }, RM ? 0 : 28);
      DW.toast(`etched in copy ${copy}/100. it won’t come off.`, 'steel pen');
      input.value = '';
    });
    if (G && ST && !RM) {
      G.from('.et-disc', { rotation: -90, scale: .8, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.etch', start: 'top 65%' } });
      G.from('.et-copy h2', { y: 40, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.etch', start: 'top 65%' } });
    }
  };

  /* ═══════════ footer ═══════════ */
  const foot = () => {
    if (!G || !ST || RM) return;
    G.from('.ft-big span', { yPercent: 100, duration: 1.4, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.ft', start: 'top 60%' } });
  };

  /* go */
  hero(); nowPressing(); runs(); press(); mother(); shelf(); sched(); etch(); foot();
  loader().then(() => { DW.heroIntro && DW.heroIntro(); if (ST) ST.refresh(); });
  addEventListener('load', () => ST && ST.refresh());
})();
