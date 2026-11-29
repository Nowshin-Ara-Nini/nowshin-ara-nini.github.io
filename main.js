(() => {
  const intro = document.getElementById('intro');
  const body = document.body;
  const waveLines = document.querySelectorAll('.wave-line');

  const originalStar = document.querySelector('.accent-name .heading-star');
  if (originalStar) originalStar.remove();
  waveLines.forEach((line) => {
    const text = line.textContent;
    line.textContent = '';
    [...text].forEach((letter, index) => {
      const span = document.createElement('span');
      span.textContent = letter === ' ' ? '\u00a0' : letter;
      span.style.setProperty('--i', index);
      line.append(span);
    });
  });
  const headingStar = document.createElement('span');
  headingStar.className = 'heading-star';
  headingStar.textContent = '✳';
  headingStar.setAttribute('aria-hidden', 'true');
  document.querySelector('.accent-name').append(headingStar);
  const hero = document.querySelector('.hero');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const directLink = document.documentElement.classList.contains('direct-link');
  const introTimers = [];
  let settledForRestoredScroll = false;
  const mainEl = document.getElementById('main');
  let tugging = false;
  let tugCat = null;
  const finishPortfolioEntrance = () => {
    tugging = false;
    tugCat?.remove();
    mainEl.style.transform = '';
    body.classList.remove('tug', 'intro-lock');
    document.documentElement.classList.remove('intro-lock');
    intro?.remove();
    hero.classList.add('name-enter');
    body.classList.add('body-ready', 'portfolio-dropped');
  };
  const scheduleIntro = (callback, delay) => {
    introTimers.push(window.setTimeout(callback, delay));
  };
  const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const tween = (ms, fn) => new Promise((done) => {
    const t0 = performance.now();
    const step = (now) => {
      if (!tugging) return done();
      const k = Math.min(1, (now - t0) / ms);
      fn(k);
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  // The cat runs to the upper-right corner, bites the page corner and drags the portfolio in diagonally.
  const startTug = async () => {
    const introCat = intro.querySelector('.intro-cat');
    const from = introCat.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.min(210, W * .36);
    tugging = true;
    tugCat = document.createElement('div');
    tugCat.className = 'cat-sprite pull-cat';
    tugCat.setAttribute('aria-hidden', 'true');
    tugCat.style.width = cw + 'px';
    body.append(tugCat);
    const ch = tugCat.getBoundingClientRect().height;
    intro.classList.add('pulling');
    introCat.style.visibility = 'hidden';
    body.classList.add('tug', 'body-ready', 'portfolio-dropped');
    const grab = (p) => ({ x: (1 - p) * W - cw * .93, y: H * (.2 + .8 * p) - ch * .42 });
    const page = (p) => { mainEl.style.transform = `translate3d(${(1 - p) * W}px,${-(1 - p) * .8 * H}px,0) rotate(${(1 - p) * 9}deg)`; };
    const p0 = .05;
    page(p0);
    const sx = from.left + from.width / 2 - cw / 2;
    const sy = from.bottom - ch;
    const g0 = grab(p0);
    await tween(1000, (k) => {
      const e = ease(k);
      tugCat.style.transform = `translate3d(${sx + (g0.x - sx) * e}px,${sy + (g0.y - sy) * e - Math.sin(Math.PI * k) * 70}px,0)`;
    });
    await tween(2300, (k) => {
      const p = p0 + (1 - p0) * ease(k);
      page(p);
      const g = grab(p);
      tugCat.style.transform = `translate3d(${g.x}px,${g.y + Math.sin(k * 60) * 3}px,0) rotate(${-5 * (1 - k)}deg)`;
    });
    if (tugging) finishPortfolioEntrance();
  };
  const skipIntroForRestoredScroll = () => {
    if (window.scrollY <= 0 || settledForRestoredScroll) return;
    settledForRestoredScroll = true;
    document.documentElement.classList.add('direct-link');
    introTimers.forEach(window.clearTimeout);
    finishPortfolioEntrance();
  };

  if (reducedMotion || directLink || window.scrollY > 0) {
    finishPortfolioEntrance();
  } else {
    window.addEventListener('pageshow', skipIntroForRestoredScroll, { once: true });
    window.addEventListener('load', skipIntroForRestoredScroll, { once: true });
    window.requestAnimationFrame(skipIntroForRestoredScroll);
    body.classList.add('intro-lock');
    document.documentElement.classList.add('intro-lock');
    scheduleIntro(() => intro.classList.add('awake'), 1100);
    scheduleIntro(() => intro.classList.add('hello'), 1900);
    scheduleIntro(startTug, 3700);
  }
  intro.addEventListener('click', () => {
    introTimers.forEach(window.clearTimeout);
    intro.classList.add('awake', 'hello', 'pulling', 'open');
    finishPortfolioEntrance();
  });

  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    nav.classList.toggle('open', !isOpen);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  const revealItems = [...document.querySelectorAll('.reveal')];
  const aboutSection = document.getElementById('about');
  const aboutGrid = aboutSection.querySelector('.about-grid');
  const heroCat = document.querySelector('.hero-cat');
  let revealScheduled = false;
  const revealInView = () => {
    if (revealScheduled) return;
    revealScheduled = true;
    window.requestAnimationFrame(() => {
      const clamp = (number) => Math.min(1, Math.max(0, number));
      const aboutRect = aboutSection.getBoundingClientRect();
      const aboutProgress = reducedMotion ? 1 : clamp((window.innerHeight * 0.84 - aboutRect.top) / (window.innerHeight * 0.68));
      const maxTitleShift = window.innerWidth < 650
        ? Math.min(120, window.innerWidth * 0.18)
        : Math.min(420, window.innerWidth * 0.32);
      aboutGrid.style.setProperty('--title-shift', `${maxTitleShift * (1 - aboutProgress)}px`);
      aboutGrid.style.setProperty('--copy-shift', `${95 * (1 - aboutProgress)}px`);
      aboutGrid.style.setProperty('--copy-opacity', `${0.15 + aboutProgress * 0.85}`);

      const heroRect = hero.getBoundingClientRect();
      const catExit = reducedMotion ? 0 : clamp((window.innerHeight * 0.64 - heroRect.bottom) / (window.innerHeight * 0.52));
      const catExitDistance = Math.max(window.innerWidth * 0.46, 520);
      heroCat.style.transform = `translateX(${catExit * catExitDistance}px) scale(${1 - catExit * 0.1})`;
      heroCat.style.opacity = String(1 - clamp((catExit - 0.72) / 0.28));
      heroCat.classList.toggle('leaving', catExit > 0.04);

      revealItems.forEach((item) => {
        if (item.classList.contains('visible')) return;
        const rect = item.getBoundingClientRect();
        const intersects = rect.bottom > 0 && rect.top < window.innerHeight * 0.88
          && rect.right > 0 && rect.left < window.innerWidth;
        if (intersects) item.classList.add('visible');
      });
      revealScheduled = false;
    });
  };
  window.addEventListener('scroll', revealInView, { passive: true });
  window.addEventListener('resize', revealInView, { passive: true });
  revealInView();

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
  window.setTimeout(revealInView, 900);
  window.setTimeout(revealInView, 4900);

  const progressFill = document.querySelector('.scroll-progress span');
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressFill.style.width = `${Math.min(100,Math.max(0,progress * 100))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const rail = document.getElementById('project-rail');
  const projectScroll = (direction) => {
    const card = rail.querySelector('.project-card');
    const gap = 18;
    rail.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
  };
  document.getElementById('work-prev').addEventListener('click', () => projectScroll(-1));
  document.getElementById('work-next').addEventListener('click', () => projectScroll(1));

  const addWildflowers = (container, count, className, minHeight, maxHeight) => {
    if (!container) return;
    const petals = ['#f4e4fa', '#ffe8ba', '#e6c9f1', '#f7d5e0'];
    for (let i = 0; i < count; i += 1) {
      const flower = document.createElement('span');
      flower.className = className;
      flower.setAttribute('aria-hidden', 'true');
      flower.innerHTML = '<i class="flower-stem"></i><b class="flower-head"></b>';
      flower.style.setProperty('--x', `${(i * 43 + Math.random() * 14) % 100}%`);
      flower.style.setProperty('--stem-height', `${minHeight + Math.random() * (maxHeight - minHeight)}px`);
      flower.style.setProperty('--petal', petals[i % petals.length]);
      flower.style.setProperty('--sway', `${-7 + Math.random() * 14}deg`);
      flower.style.setProperty('--delay', `${-Math.random() * 5}s`);
      flower.style.setProperty('--duration', `${3.4 + Math.random() * 3.8}s`);
      container.append(flower);
    }
  };
  addWildflowers(document.querySelector('.hero-flowers'), window.innerWidth < 650 ? 14 : 23, 'wind-flower', 16, 47);
  addWildflowers(document.querySelector('.flowers'), window.innerWidth < 650 ? 16 : 27, 'meadow-flower', 18, 58);

  const grass = document.querySelector('.grass-back');
  if (grass) {
    const bladeCount = window.innerWidth < 650 ? 65 : 120;
    for (let i = 0; i < bladeCount; i += 1) {
      const blade = document.createElement('i');
      blade.className = 'grass-blade';
      blade.style.setProperty('--left', `${Math.random() * 100}%`);
      blade.style.setProperty('--height', `${24 + Math.random() * 88}px`);
      blade.style.setProperty('--tilt', `${-18 + Math.random() * 36}deg`);
      blade.style.setProperty('--delay', `${-Math.random() * 5}s`);
      blade.style.setProperty('--tone', Math.random() > 0.76 ? '#c2c98b' : '#86ae79');
      grass.append(blade);
    }
  }

  const endCat = document.querySelector('.end-cat-cat');
  const goodbye = document.querySelector('.goodbye-bubble');
  if (endCat && goodbye) {
    const sleepObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      const scene = document.querySelector('.end-cat-scene');
      window.setTimeout(() => {
        endCat.classList.add('drowsy');
        goodbye.textContent = 'Okay… nap time. Goodnight!';
      }, 3400);
      window.setTimeout(() => {
        endCat.classList.remove('drowsy');
        endCat.classList.add('sleeping');
        endCat.setAttribute('aria-label', 'A white and warm-brown cat curled up asleep');
        goodbye.textContent = 'zzz…';
        ['z', 'z', 'Z'].forEach((letter, i) => {
          const z = document.createElement('span');
          z.className = 'end-z';
          z.textContent = letter;
          z.setAttribute('aria-hidden', 'true');
          z.style.animationDelay = `${i * .9}s`;
          scene.append(z);
        });
      }, 5400);
      observer.disconnect();
    }, { threshold: 0.45 });
    sleepObserver.observe(document.querySelector('.end-cat-scene'));
  }
})();
