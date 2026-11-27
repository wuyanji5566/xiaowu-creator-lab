(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const dialog = document.querySelector('.qr-dialog');
  const closeButton = document.querySelector('.dialog-close');
  let lastTrigger = null;

  const closeMenu = () => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
  });

  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const openDialog = (event) => {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    lastTrigger = event.currentTarget;
    dialog.showModal();
    closeButton?.focus();
  };

  document.querySelectorAll('[data-open-qr]').forEach((button) => button.addEventListener('click', openDialog));
  closeButton?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener('close', () => lastTrigger?.focus());

  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const targets = document.querySelectorAll('.manifesto-layout, .section-heading, .film-feature, .work-pair article, .method-steps li, .service-list article, .about-image, .about-copy, .contact-copy, .qr-trigger');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal', 'is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    targets.forEach((target) => {
      target.classList.add('reveal');
      observer.observe(target);
    });
  }
})();
