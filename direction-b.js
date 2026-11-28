const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  navigation?.classList.toggle('is-open', open);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', '打开导航菜单');
  });
});

const dialog = document.querySelector('#qr-dialog');
const qrTriggers = document.querySelectorAll('#open-qr, .qr-preview');
let lastTrigger = null;

qrTriggers.forEach((trigger) => trigger.addEventListener('click', () => {
  lastTrigger = trigger;
  if (dialog?.showModal) dialog.showModal();
}));
document.querySelector('#close-qr')?.addEventListener('click', () => dialog?.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog?.addEventListener('close', () => lastTrigger?.focus());

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const revealItems = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
  revealItems.forEach((item) => observer.observe(item));
  document.documentElement.classList.add('js-motion');
}

const feedbackLinks = [...document.querySelectorAll('[data-feedback-image]')];
const feedbackDialog = document.querySelector('#feedback-dialog');
const feedbackLarge = document.querySelector('#feedback-large');
const feedbackCount = document.querySelector('#feedback-count');
let feedbackIndex = 0;
let feedbackTrigger = null;

function showFeedback(index) {
  feedbackIndex = (index + feedbackLinks.length) % feedbackLinks.length;
  const link = feedbackLinks[feedbackIndex];
  feedbackLarge.src = link.href;
  feedbackLarge.alt = link.querySelector('img')?.alt || '真实反馈截图';
  feedbackCount.textContent = `${feedbackIndex + 1} / ${feedbackLinks.length}`;
}

feedbackLinks.forEach((link, index) => link.addEventListener('click', (event) => {
  if (!feedbackDialog?.showModal) return;
  event.preventDefault();
  feedbackTrigger = link;
  showFeedback(index);
  feedbackDialog.showModal();
}));

document.querySelector('#feedback-prev')?.addEventListener('click', () => showFeedback(feedbackIndex - 1));
document.querySelector('#feedback-next')?.addEventListener('click', () => showFeedback(feedbackIndex + 1));
document.querySelector('#feedback-close')?.addEventListener('click', () => feedbackDialog?.close());
feedbackDialog?.addEventListener('click', (event) => {
  if (event.target === feedbackDialog) feedbackDialog.close();
});
feedbackDialog?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showFeedback(feedbackIndex - 1);
  if (event.key === 'ArrowRight') showFeedback(feedbackIndex + 1);
});
feedbackDialog?.addEventListener('close', () => feedbackTrigger?.focus());

// A tiny pointer parallax gives the real portrait a sense of depth without a generated map.
const hero = document.querySelector('.hero');
const heroImage = hero?.querySelector('.hero-image img');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
if (hero && heroImage && finePointer.matches && !motionPreference.matches) {
  let frame = 0;
  hero.addEventListener('pointermove', (event) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty('--hero-drift-x', `${(x * -5).toFixed(1)}px`);
      hero.style.setProperty('--hero-drift-y', `${(y * -4).toFixed(1)}px`);
      frame = 0;
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--hero-drift-x', '0px');
    hero.style.setProperty('--hero-drift-y', '0px');
  }, { passive: true });
}

// Keep the poster and archive link usable on touch devices and with reduced motion.
const filmWindow = document.querySelector('.film-window');
const film = filmWindow?.querySelector('.scroll-film');
const filmMode = matchMedia('(min-width:900px) and (hover:hover) and (prefers-reduced-motion:no-preference)');
if (film && 'IntersectionObserver' in window) {
  let near = false;
  let pending = false;
  function paintFilm() {
    pending = false;
    if (!near || !filmMode.matches || film.error) return;
    filmWindow.classList.add('is-scrubbing');
    if (!film.dataset.loading) {
      film.preload = 'auto';
      film.dataset.loading = 'true';
      fetch(film.dataset.src).then(response => {
        if (!response.ok) throw new Error('Film unavailable');
        return response.blob();
      }).then(blob => { film.src = URL.createObjectURL(blob); }).catch(() => filmWindow.classList.remove('is-scrubbing'));
    }
    const box = filmWindow.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * .2 - box.top) / (box.height - innerHeight * .6)));
    filmWindow.style.setProperty('--curtain', (12 * (1-progress)) + '%');
    if (Number.isFinite(film.duration) && !film.seeking) {
      const time = progress * Math.max(0, film.duration - .06);
      if (Math.abs(film.currentTime - time) > .04) film.currentTime = time;
    }
  }
  function scheduleFilm() {
    if (!near || !filmMode.matches || pending) return;
    pending = true;
    requestAnimationFrame(paintFilm);
  }
  new IntersectionObserver(([entry]) => { near = entry.isIntersecting; scheduleFilm(); }, {rootMargin:'35% 0px'}).observe(filmWindow);
  film.addEventListener('loadeddata', () => { film.classList.add('ready'); scheduleFilm(); });
  film.addEventListener('seeked', scheduleFilm);
  film.addEventListener('error', () => filmWindow.classList.remove('is-scrubbing'));
  filmMode.addEventListener('change', () => { filmWindow.classList.remove('is-scrubbing'); scheduleFilm(); });
  addEventListener('scroll', scheduleFilm, {passive:true});
  addEventListener('resize', scheduleFilm, {passive:true});
}
