// Fief & Field site: header shrink, drawer menu, section reveal, number count-up, lantern sliders.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beam = document.getElementById('beam');
  const onScroll = () => beam.classList.toggle('slim', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = beam.querySelector('.menu'), drawer = document.getElementById('drawer');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', drawer.classList.toggle('open')));
  drawer.addEventListener('click', e => {
    if (e.target.tagName === 'A') { drawer.classList.remove('open'); menu.setAttribute('aria-expanded', false); }
  });

  if (still) document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  // Sections rise in once; numbers count up once.
  const count = el => {
    const end = +el.dataset.count, t0 = performance.now(), ms = 1200;
    const step = t => {
      const k = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (!still) e.target.querySelectorAll('[data-count]').forEach(count);
    seen.unobserve(e.target);
  }), { threshold: 0.18 });
  document.querySelectorAll('.reveal').forEach(el => seen.observe(el));

  // The Adventure card's clip plays while it is on screen.
  const play = new IntersectionObserver(entries => entries.forEach(e => {
    if (still) return;
    e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
  }), { threshold: 0.4 });
  document.querySelectorAll('video.hover-play').forEach(v => play.observe(v));

  // Lantern sliders: the value runs 0..n-1; each layer fades in over the one below as the lantern passes its stop.
  document.querySelectorAll('.slider').forEach(slider => {
    const layers = [...slider.querySelectorAll('.layers img')];
    const input = slider.querySelector('input');
    const stops = slider.querySelector('.stops');
    const labels = slider.dataset.labels.split(',');
    const buttons = labels.map((name, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.addEventListener('click', () => glide(i));
      stops.appendChild(b);
      return b;
    });
    const show = v => {
      layers.forEach((img, i) => { img.style.opacity = i === 0 ? 1 : Math.min(1, Math.max(0, v - (i - 1))); });
      const near = Math.round(v);
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === near));
      input.setAttribute('aria-valuetext', labels[near]);
    };
    let anim = 0;
    const glide = to => {
      cancelAnimationFrame(anim);
      const from = +input.value;
      if (still) { input.value = to; show(to); return; }
      const t0 = performance.now(), ms = 450;
      const step = t => {
        const k = Math.min(1, (t - t0) / ms), e = k * (2 - k);
        input.value = from + (to - from) * e;
        show(+input.value);
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };
    input.addEventListener('input', () => { cancelAnimationFrame(anim); show(+input.value); });
    input.addEventListener('change', () => glide(Math.round(+input.value)));
    show(0);
  });
})();
