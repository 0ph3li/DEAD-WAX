/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — the plant
   things on the table you can push · the line (pinned photo that
   changes with the step) · hold to cut · flip the father · press
   one · lift the hammer · numbers
   concept, design & code by ghostly.grl ♥
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const { $, $$, RM } = DW;
  const G = window.gsap, ST = window.ScrollTrigger;

  /* ═══════════ push things around the table ═══════════ */
  $$('.obj').forEach(o => {
    let x = 0, y = 0, sx = 0, sy = 0, down = false;
    o.addEventListener('pointerdown', e => { if (e.button) return; down = true; sx = e.clientX - x; sy = e.clientY - y; o.setPointerCapture(e.pointerId); o.classList.add('lifted'); DW.sfx.tick(); });
    o.addEventListener('pointermove', e => { if (!down) return; x = e.clientX - sx; y = e.clientY - sy; o.style.translate = `${x}px ${y}px`; });
    const up = () => { if (!down) return; down = false; o.classList.remove('lifted'); };
    o.addEventListener('pointerup', up); o.addEventListener('pointercancel', up);
  });

  /* ═══════════ the line: the photo follows the step you're reading ═══════════ */
  const imgs = $$('.ln-img'), no = $('.js-ln-no'), day = $('.js-ln-day');
  let curStep = 1;
  const show = (n, d) => {
    if (n === curStep) return; curStep = n;
    const nx = imgs.find(i => +i.dataset.step === n);
    imgs.forEach(i => { i.style.zIndex = i === nx ? 2 : (i.classList.contains('on') ? 1 : 0); });
    nx.classList.add('on');
    clearTimeout(show.t); show.t = setTimeout(() => imgs.forEach(i => { if (i !== nx) i.classList.toggle('on', false); }), 950);
    DW.scramble(no, DW.pad(n, 2), .4); day.textContent = d; DW.sfx.tick();
  };
  $$('.st').forEach(s => {
    if (ST) ST.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: t => { if (t.isActive) show(+s.dataset.step, s.dataset.day); } });
  });
  $$('.stickers a').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t && DW.lenis) { e.preventDefault(); DW.lenis.scrollTo(t, { offset: -40, duration: 1.8 }); } }));

  /* ═══════════ 01 · hold to cut (the spiral is cut while you hold) ═══════════ */
  {
    const path = $('.js-cut-path'), btn = $('.js-cut-btn'), t = $('.js-cut-t');
    let d = '', turns = 14, steps = turns * 60;
    for (let i = 0; i <= steps; i++) { const a = i / 60 * Math.PI * 2, r = 92 - (i / steps) * 58; d += (i ? 'L' : 'M') + (100 + Math.cos(a) * r).toFixed(2) + ',' + (100 + Math.sin(a) * r).toFixed(2); }
    path.setAttribute('d', d);
    const L = path.getTotalLength(); path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    let p = 0, holding = false, last = 0, done = false;
    const SIDE = 18 * 60 + 40;
    const loop = (now) => {
      if (!holding) return;
      p = Math.min(1, p + (now - last) / 7000); last = now;
      path.style.strokeDashoffset = L * (1 - p);
      const s = Math.round(p * SIDE); t.textContent = `side a · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (p >= 1) { holding = false; btn.classList.remove('down'); DW.sfx.hum(false); if (!done) { done = true; t.textContent = 'cut. 18:40. no second take.'; DW.toast('side a is cut. one take, as always.', 'lacquer'); } return; }
      requestAnimationFrame(loop);
    };
    const start = (e) => { e.preventDefault(); if (p >= 1) { p = 0; done = false; } holding = true; last = performance.now(); btn.classList.add('down'); DW.sfx.hum(true); requestAnimationFrame(loop); };
    const stop = () => { if (!holding) return; holding = false; btn.classList.remove('down'); DW.sfx.hum(false); if (p < 1 && p > .02) { DW.toast('you let go. that lacquer is ruined. start again.', 'one take'); p = 0; path.style.strokeDashoffset = L; t.textContent = 'side a · 0:00'; } };
    btn.addEventListener('pointerdown', start); addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop);
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !holding) start(e); });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  }

  /* ═══════════ 03 · flip: grooves become ridges become grooves ═══════════ */
  {
    const fl = $('.js-fl'), btn = $('.js-flip-btn'), t = $('.js-flip-t');
    const shape = (dir) => { // dir 1 = grooves cut down, -1 = ridges standing up
      let d = 'M0,90 L0,45'; const n = 16, w = 400 / n;
      for (let i = 0; i < n; i++) { const x = i * w; d += ` L${(x + w * .3).toFixed(1)},45 L${(x + w * .5).toFixed(1)},${45 + dir * 30} L${(x + w * .7).toFixed(1)},45 L${(x + w).toFixed(1)},45`; }
      return d + ' L400,90 Z';
    };
    const STATES = [[1, 'lacquer: grooves'], [-1, 'father: ridges (a negative)'], [1, 'mother: grooves again'], [-1, 'stamper: ridges, ready to press']];
    let k = 0; fl.setAttribute('d', shape(1));
    btn.addEventListener('click', () => {
      k = (k + 1) % STATES.length; const [dir, label] = STATES[k];
      if (G && !RM) G.to(fl, { attr: { d: shape(dir) }, duration: .8, ease: 'expo.inOut' }); else fl.setAttribute('d', shape(dir));
      t.textContent = label; DW.sfx.tick();
    });
  }

  /* ═══════════ 06 · press one (twenty-eight seconds, sped up ten times) ═══════════ */
  {
    const btn = $('.js-press-btn'), ring = $('.js-po'), t = $('.js-press-t');
    const say = () => { t.textContent = `${DW.get('pressed', 0)} pressed by you`; };
    say(); let busy = false;
    btn.addEventListener('click', () => {
      if (busy) return; busy = true; btn.classList.add('down');
      const end = () => { busy = false; btn.classList.remove('down'); DW.sfx.press(); DW.set('pressed', DW.get('pressed', 0) + 1); say(); ring.style.strokeDashoffset = 1; DW.toast('one record. 180 grams. still warm.', '28 s'); };
      if (G && !RM) G.fromTo(ring, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.8, ease: 'none', onComplete: end });
      else end();
    });
  }

  /* ═══════════ 07 · your number in the dead wax ═══════════ */
  { const e = DW.get('etch', ''); $('.js-etched').textContent = `DW-037-A · ${DW.get('copy', 62)}/100${e ? ' · ' + e.toUpperCase() : ''}`; }

  /* ═══════════ 08 · lift the hammer, let it fall ═══════════ */
  {
    const btn = $('.js-ham-btn'), bar = $('.js-ham-bar'), t = $('.js-ham-t'), line = $('.line');
    const say = () => { t.textContent = `mothers broken: ${13 + DW.get('broken', 0)}`; };
    say(); let p = 0, holding = false, last = 0;
    const loop = (now) => { if (!holding) return; p = Math.min(1, p + (now - last) / 1400); last = now; bar.style.transform = `scaleX(${p})`; requestAnimationFrame(loop); };
    const start = (e) => { e.preventDefault(); holding = true; p = 0; last = performance.now(); btn.classList.add('down'); requestAnimationFrame(loop); };
    const drop = () => {
      if (!holding) return; holding = false; btn.classList.remove('down');
      if (p > .65) {
        DW.sfx.crack(); DW.set('broken', DW.get('broken', 0) + 1); say();
        line.classList.remove('crack'); void line.offsetWidth; line.classList.add('crack');
        DW.toast('the mother is broken. there will never be a copy 101.', 'tuesday');
      } else DW.toast('not high enough. lift it all the way.', 'hammer');
      if (G) G.to(bar, { scaleX: 0, duration: .5, ease: 'power2.out' }); else bar.style.transform = 'scaleX(0)';
    };
    btn.addEventListener('pointerdown', start); addEventListener('pointerup', drop); btn.addEventListener('pointercancel', drop);
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !holding) start(e); });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') drop(); });
  }

  /* ═══════════ numbers ═══════════ */
  $$('.nums b').forEach(b => {
    const n = +b.dataset.n;
    if (!G || !ST || RM) { b.textContent = n; return; }
    const o = { v: 0 };
    G.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v)), scrollTrigger: { trigger: '.nums', start: 'top 75%' } });
  });

  /* ═══════════ the table arrives ═══════════ */
  if (G && !RM) {
    G.from('.tb-title span', { y: 80, rotation: () => G.utils.random(-30, 30), opacity: 0, duration: 1.1, ease: 'back.out(1.6)', stagger: .05, delay: .1 });
    G.from('.stickers a', { x: -60, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .06, delay: .3 });
    G.from('.tb .obj', { y: -window.innerHeight * .6, rotation: () => G.utils.random(-60, 60), opacity: 0, duration: 1.2, ease: 'bounce.out', stagger: .08, delay: .5 });
    if (ST) {
      G.from('.ppl .card', { y: 80, rotation: () => G.utils.random(-15, 15), opacity: 0, duration: 1, ease: 'back.out(1.4)', stagger: .12, scrollTrigger: { trigger: '.ppl', start: 'top 70%' } });
      $$('.st').forEach(s => G.from(s.children, { y: 30, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: s, start: 'top 75%' } }));
    }
  }
})();
