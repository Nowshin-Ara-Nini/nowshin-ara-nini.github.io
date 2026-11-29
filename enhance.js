(() => {
  const fine = matchMedia('(pointer:fine)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const rail = document.getElementById('project-rail');
  const cards = [...rail.querySelectorAll('.project-card')];
  let dragging = false;

  /* Coverflow: each card leans, scales and sinks by its distance from the centre */
  const flow = () => {
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = null, bestD = 9;
    cards.forEach((k) => {
      const d = Math.max(-1.6, Math.min(1.6, (k.offsetLeft + k.offsetWidth / 2 - mid) / k.offsetWidth));
      k.style.setProperty('--ry', (-d * 16).toFixed(2) + 'deg');
      k.style.setProperty('--s', (1 - Math.abs(d) * .07).toFixed(3));
      k.style.setProperty('--tz', (-Math.abs(d) * 60).toFixed(0) + 'px');
      k.style.setProperty('--o', (1 - Math.abs(d) * .28).toFixed(2));
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = k; }
    });
    cards.forEach((k) => k.classList.toggle('is-active', k === best));
  };
  let queued = false;
  const queueFlow = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; flow(); }); };
  cards.forEach((k, i) => k.style.setProperty('--i', i));
  rail.addEventListener('scroll', queueFlow, { passive: true });
  addEventListener('resize', queueFlow, { passive: true });
  flow();
  new IntersectionObserver((es, o) => {
    if (!es.some((e) => e.isIntersecting)) return;
    rail.classList.add('in');
    setTimeout(() => rail.classList.add('settled'), 1500);
    o.disconnect();
  }, { threshold: .2 }).observe(rail);

  /* Mouse drag (touch already scrolls natively) */
  let down = false, sx = 0, sl = 0;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('a')) return; down = true; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 4) { dragging = true; rail.classList.add('drag'); }
    if (dragging) rail.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => { down = false; dragging = false; rail.classList.remove('drag'); });
  rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') document.getElementById('work-next').click(); if (e.key === 'ArrowLeft') document.getElementById('work-prev').click(); });
  rail.tabIndex = 0;

  /* Cursor tilt + glare on cards */
  const tilt = (el, max) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || dragging) return;
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--tx', ((.5 - py) * max).toFixed(2) + 'deg');
      el.style.setProperty('--ty', ((px - .5) * max).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (px * 100) + '%'); el.style.setProperty('--gy', (py * 100) + '%');
      el.style.setProperty('--lift', '-10px');
      el.classList.add('tilt-ready');
    });
    el.addEventListener('pointerleave', () => ['--tx', '--ty', '--lift'].forEach((p) => el.style.removeProperty(p)));
  };
  if (fine && !still) {
    cards.forEach((k) => tilt(k, 9));
    document.querySelectorAll('.activity-card,.education-strip').forEach((k) => tilt(k, 6));
  }

  /* Hero parallax, scroll depth and sparkle trail */
  if (hero && fine && !still) {
    let last = 0;
    addEventListener('pointermove', (e) => {
      if (scrollY > innerHeight) return;
      hero.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3));
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const s = document.createElement('span');
      s.className = 'trail'; s.textContent = '✳'; s.setAttribute('aria-hidden', 'true');
      s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
      s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px');
      document.body.append(s);
      setTimeout(() => s.remove(), 1000);
    }, { passive: true });
  }
  if (hero && !still) addEventListener('scroll', () => hero.style.setProperty('--sy', Math.min(scrollY, innerHeight)), { passive: true });

  /* Spinning 3D tech cube in the toolkit section */
  const intro = document.querySelector('.toolkit-intro');
  if (intro) {
    const wrap = document.createElement('div');
    wrap.className = 'cube-wrap'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<div class="cube">' + ['PYTHON', 'SQL', 'ML', 'NLP', 'SHAP', 'PYTORCH'].map((t) => `<b>${t}</b>`).join('') + '</div>';
    intro.append(wrap);
    if (fine && !still) {
      const cube = wrap.firstChild;
      wrap.addEventListener('pointermove', (e) => {
        const r = wrap.getBoundingClientRect();
        cube.style.setProperty('--cy', (((e.clientY - r.top) / r.height - .5) * -50) + 'deg');
      });
    }
  }
})();
