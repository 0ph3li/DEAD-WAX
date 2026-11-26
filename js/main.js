/* ═══════════════════════════════════════════════════════════════
   DEAD WAX — shared engine (window.DW)
   concept, design & code by ghostly.grl ♥

   image slots, lenis, the little-record cursor, magnetic buttons,
   scramble, the turntable (one preview at a time), synth sounds
   (crackle, the press, the hammer, the steel pen), toast, pages
   still in the press, tab title, konami (the hidden track), console
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const DW = (window.DW = {});
  const RM = (DW.RM = matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE = (DW.FINE = matchMedia('(hover: hover) and (pointer: fine)').matches);
  const $ = (DW.$ = (s, r = document) => r.querySelector(s));
  const $$ = (DW.$$ = (s, r = document) => [...r.querySelectorAll(s)]);
  DW.get = (k, d) => { try { const v = localStorage.getItem('dw-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  DW.set = (k, v) => { try { localStorage.setItem('dw-' + k, JSON.stringify(v)); } catch (e) {} };
  DW.runs = window.DW_RUNS || [];
  DW.meta = window.DW_META || {};
  DW.run = (slug) => DW.runs.find(r => r.slug === slug);
  DW.pad = (n, l = 3) => String(n).padStart(l, '0');
  DW.mmss = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  if (window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ═══════════ tiny event bus ═══════════ */
  const bus = {};
  DW.on = (n, f) => (bus[n] = bus[n] || []).push(f);
  DW.emit = (n, d) => (bus[n] || []).forEach(f => f(d));

  /* ═══════════ image slots: drop a file in img/ and it appears ═══════════ */
  DW.fillSlot = (el) => {
    const path = el.dataset.img;
    el.dataset.label = 'img/' + path + (el.dataset.note ? ' — ' + el.dataset.note : '');
    const base = path.replace(/\.(jpe?g|png|webp)$/i, '');
    const tries = [path, base + '.png', base + '.webp', base + '.jpg', base + '.jpeg'].filter((v, i, a) => a.indexOf(v) === i);
    const go = (i) => {
      if (i >= tries.length) return;
      const im = new Image(); im.alt = ''; im.decoding = 'async';
      im.onload = () => { el.prepend(im); el.classList.add('has-img'); };
      im.onerror = () => go(i + 1);
      im.src = 'img/' + tries[i];
    };
    go(0);
  };
  $$('.slot[data-img]').forEach(DW.fillSlot);

  /* ═══════════ lenis ═══════════ */
  if (window.Lenis && !RM) {
    const lenis = (DW.lenis = new Lenis({ duration: 1.25, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true }));
    if (window.ScrollTrigger) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 2 }); } }));
  }
  DW.lock = (on) => { document.body.classList.toggle('is-loading', on); if (DW.lenis) on ? DW.lenis.stop() : DW.lenis.start(); };

  /* ═══════════ top bar + menu ═══════════ */
  const top = $('.top');
  DW.showTop = () => top && top.classList.add('show');
  if (top) {
    if (!document.body.classList.contains('home')) DW.showTop();
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('.top-nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === here));
    // the same links, big, for small screens
    const menu = document.createElement('nav'); menu.className = 'menu'; menu.setAttribute('aria-label', 'menu');
    menu.innerHTML = '<a href="index.html"><i>00</i>home</a>' + $$('.top-nav a').map(a => a.outerHTML).join('') + '<p>dead wax · kelham island, sheffield<br>one hundred copies, then the hammer.</p>';
    top.after(menu);
    $$('a', menu).forEach(a => a.classList.toggle('on', a.getAttribute('href') === here));
    const burger = $('.top-burger', top);
    const setMenu = (on) => { document.body.classList.toggle('menu-open', on); burger && burger.setAttribute('aria-expanded', on); if (DW.lenis) on ? DW.lenis.stop() : DW.lenis.start(); };
    burger && burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    // the bar turns dark over the dark rooms
    const st = () => {
      const y = 36; let dark = false;
      $$('[data-dark]').forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) dark = true; });
      top.classList.toggle('on-dark', dark);
    };
    addEventListener('scroll', st, { passive: true }); st();
    DW.topCheck = st;
  }

  /* ═══════════ cursor: a little record that grows and says things ═══════════ */
  const cur = $('.cur');
  if (cur && FINE && !RM) {
    document.body.classList.add('has-cur');
    const t = $('.cur-t', cur);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-cursor],a,button');
      if (el) { t.textContent = el.dataset.cursor || (el.tagName === 'A' ? 'open' : 'click'); cur.classList.add('big'); }
      else cur.classList.remove('big');
      cur.classList.toggle('dark', !!e.target.closest('[data-dark]'));
    });
    document.addEventListener('pointerleave', () => cur.classList.remove('big'));
  }

  /* ═══════════ magnetic ═══════════ */
  DW.magnet = (el, k = .3) => {
    if (!FINE || RM || !window.gsap) return;
    const qx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * k); qy((e.clientY - r.top - r.height / 2) * k); });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  };
  $$('.mag').forEach(el => DW.magnet(el));

  /* ═══════════ scramble ═══════════ */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/·—';
  DW.scramble = (el, text, dur = .7) => {
    if (!el) return;
    text = text == null ? el.textContent : text;
    if (RM) { el.textContent = text; return; }
    const start = performance.now(), len = text.length;
    cancelAnimationFrame(el._scr);
    const tick = (now) => {
      const p = Math.min(1, (now - start) / (dur * 1000));
      let out = '';
      for (let i = 0; i < len; i++) {
        const c = text[i];
        out += (i / len < p || c === ' ') ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) el._scr = requestAnimationFrame(tick);
    };
    el._scr = requestAnimationFrame(tick);
  };
  $$('.scr').forEach(el => {
    if (!window.ScrollTrigger) return;
    const txt = el.textContent;
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => DW.scramble(el, txt, 1) });
  });

  /* ═══════════ the turntable: one record playing at a time ═══════════ */
  const deck = (DW.deck = { el: new Audio(), id: null, playing: false });
  deck.el.preload = 'none';
  let raf = 0;
  const report = () => {
    const a = deck.el;
    DW.emit('audio', { id: deck.id, playing: deck.playing, t: a.currentTime || 0, d: a.duration || 30, p: a.duration ? a.currentTime / a.duration : 0 });
    if (deck.playing) raf = requestAnimationFrame(report);
  };
  const fade = (to, ms, then) => {
    const a = deck.el, from = a.volume, s = performance.now();
    const f = (n) => { const k = Math.min(1, (n - s) / ms); a.volume = from + (to - from) * k; if (k < 1) requestAnimationFrame(f); else then && then(); };
    requestAnimationFrame(f);
  };
  DW.play = (src, id) => {
    const a = deck.el;
    if (deck.id === id && deck.playing) { DW.pause(); return; }
    if (deck.id !== id) { a.src = src; deck.id = id; a.currentTime = 0; }
    a.volume = 0;
    DW.sfx.needle();
    a.play().then(() => { deck.playing = true; fade(.9, 600); cancelAnimationFrame(raf); report(); }).catch(() => DW.toast('your browser held the needle. click again.'));
  };
  DW.pause = () => { const a = deck.el; deck.playing = false; fade(0, 300, () => a.pause()); cancelAnimationFrame(raf); report(); };
  deck.el.addEventListener('ended', () => { deck.playing = false; report(); DW.emit('ended', deck.id); });

  /* ═══════════ synth sounds (web audio, nothing to download) ═══════════ */
  let ctx = null, noise = null, humN = null;
  const ac = () => {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C();
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const burst = (t0, dur, type, freq, q, gain, out) => {
    const c = ctx, s = c.createBufferSource(); s.buffer = noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(f).connect(g).connect(out || c.destination); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
  };
  const tone = (t0, f0, f1, dur, gain, type = 'sine') => {
    const c = ctx, o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + .05);
  };
  DW.sfx = {
    needle() { if (!ac()) return; const t = ctx.currentTime; tone(t, 90, 40, .12, .25); for (let i = 0; i < 6; i++) burst(t + .05 + Math.random() * .4, .012, 'highpass', 2500, 1, .18); },
    press() { if (!ac()) return; const t = ctx.currentTime;
      burst(t, .35, 'lowpass', 300, 1, .5); tone(t, 70, 28, .9, .9); tone(t + .02, 140, 50, .4, .3, 'triangle');
      burst(t + .25, 1.8, 'highpass', 1800, .5, .16); /* the hiss */
      burst(t + .9, .12, 'bandpass', 900, 3, .25); /* the clunk back */ },
    crack() { if (!ac()) return; const t = ctx.currentTime;
      burst(t, .25, 'highpass', 1500, .7, .9); tone(t, 120, 40, .3, .6);
      [1180, 1873, 2641, 3420].forEach((f, i) => tone(t + .005, f, f * .99, 1.6 - i * .25, .12 / (i + 1), 'sine'));
      for (let i = 0; i < 10; i++) burst(t + .3 + Math.random() * .9, .02, 'highpass', 3000, 1, .2); /* shards */ },
    scratch() { if (!ac()) return; const t = ctx.currentTime; burst(t, .05 + Math.random() * .04, 'bandpass', 2600 + Math.random() * 1600, 6, .35); },
    tick() { if (!DW.sound || !ac()) return; burst(ctx.currentTime, .01, 'highpass', 4000, 1, .08); },
    hum(on) { if (!ac()) return; if (on && !humN) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 110; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; g.gain.linearRampToValueAtTime(.07, ctx.currentTime + .15); o.connect(f).connect(g).connect(ctx.destination); o.start(); humN = { o, g }; } else if (!on && humN) { const h = humN; humN = null; h.g.gain.linearRampToValueAtTime(0, ctx.currentTime + .15); h.o.stop(ctx.currentTime + .2); } }
  };

  /* ambient crackle (only with sound on) */
  DW.sound = false;
  let crackleT = 0, hissNode = null;
  const crackle = (on) => {
    if (!ac()) return;
    clearInterval(crackleT);
    if (hissNode) { try { hissNode.stop(); } catch (e) {} hissNode = null; }
    if (!on) return;
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5000; f.Q.value = .6;
    const g = ctx.createGain(); g.gain.value = .012;
    s.connect(f).connect(g).connect(ctx.destination); s.start(); hissNode = s;
    crackleT = setInterval(() => { const t = ctx.currentTime; const n = Math.random() * 4 | 0; for (let i = 0; i < n; i++) burst(t + Math.random() * .25, .006 + Math.random() * .01, 'highpass', 1800 + Math.random() * 3000, 1, .05 + Math.random() * .12); }, 260);
  };
  const snd = $('.snd');
  if (snd) {
    const set = (on) => { DW.sound = on; snd.classList.toggle('on', on); snd.setAttribute('aria-pressed', on); $('span', snd).textContent = on ? 'sound on' : 'sound off'; };
    set(false);
    snd.addEventListener('click', () => { const on = !DW.sound; set(on); crackle(on); DW.set('sound', on); if (on) DW.toast('crackle on. the room is listening.'); });
  }
  $$('a,button').forEach(el => el.addEventListener('pointerenter', () => DW.sfx.tick()));

  /* ═══════════ toast ═══════════ */
  const toast = $('.toast'); let toT = 0;
  DW.toast = (msg, k) => {
    if (!toast) return;
    $('.toast-t', toast).textContent = msg; $('.toast-k', toast).textContent = k || 'dead wax';
    toast.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => toast.classList.remove('on'), 3600);
  };

  /* ═══════════ pages still in the press ═══════════ */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a || a.target || e.metaKey || e.ctrlKey) return;
    const href = a.getAttribute('href');
    if (location.protocol === 'file:') return;
    e.preventDefault();
    fetch(href, { method: 'HEAD', cache: 'no-store' }).then(r => {
      if (r.ok) location.href = href;
      else DW.toast(`“${a.textContent.trim().toLowerCase()}” is still in the press. soon.`, 'test press');
    }).catch(() => { location.href = href; });
  });

  /* newsletter: we don't keep anything, it's a concept */
  $$('.js-news').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const i = $('input', f); if (!i.value.includes('@')) { DW.toast('that doesn\u2019t look like an email.'); return; } i.value = ''; DW.toast('noted. we\u2019ll write before the next mother breaks.'); }));

  /* ═══════════ tab title ═══════════ */
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? (deck.playing ? '♪ the needle\u2019s still down…' : 'come back, the press is warm') : title; });

  /* ═══════════ konami: the hidden track ═══════════ */
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ki = 0;
  addEventListener('keydown', e => {
    ki = (e.key === K[ki] || e.key.toLowerCase() === K[ki]) ? ki + 1 : (e.key === K[0] ? 1 : 0);
    if (ki === K.length) {
      ki = 0; document.body.classList.remove('hidden-track'); void document.body.offsetWidth; document.body.classList.add('hidden-track');
      DW.sfx.needle(); DW.toast('you found the hidden track. it\u2019s just us, humming.', 'track 13');
      setTimeout(() => document.body.classList.remove('hidden-track'), 6200);
    }
  });

  /* ═══════════ console ═══════════ */
  console.log(`%c
            _______________
          /  ___________  \\
         /  /  _______  \\  \\        DEAD WAX · pressing plant
        |  |  /  ___  \\  |  |       kelham island, sheffield
        |  |  | ( o ) |  |  |       one hundred copies.
        |  |  \\_______/  |  |       then the hammer.
         \\  \\___________/  /
          \\_______________/          /\\_/\\
                                    ( -.- )  zzz on the warm press
                                     > ^ <
   concept, design & code by ghostly.grl ♥`, 'font-family:monospace;color:#8e2b22');
  console.log('%ctry DW.help()', 'font:12px monospace;color:#6d6862');
  DW.help = () => {
    console.log([
      'DW.runs ............ every run we pressed (real covers, real previews)',
      'DW.play(src, id) ... drop the needle',
      'DW.pause() ......... lift it',
      'DW.sfx.press() ..... 150 tonnes',
      'DW.sfx.crack() ..... the mother breaks',
      'DW.toast("hi") ..... say something',
      '↑↑↓↓←→←→ b a ....... the hidden track'
    ].join('\n'));
    return 'there will never be a copy 101.';
  };
})();
