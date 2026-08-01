(() => {
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const navLinks = nav?.querySelectorAll('a') || [];

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 30);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    nav?.classList.remove('open');
    document.body.classList.remove('menu-open');
  };

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav?.classList.toggle('open', !open);
    document.body.classList.toggle('menu-open', !open);
  });
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    const menuOpen = menuButton?.getAttribute('aria-expanded') === 'true';
    if (!menuOpen) return;
    if (nav?.contains(target) || menuButton?.contains(target)) return;
    closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1050) closeMenu();
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -45px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count || 0);
      const suffix = target >= 25 ? '+' : '';
      const duration = 1100;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(el => counterObserver.observe(el));

  const filterButtons = document.querySelectorAll('.filter-button');
  const awardItems = document.querySelectorAll('.award-item');
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      awardItems.forEach(item => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.hidden = !show;
      });
    });
  });

  const galleryItems = [...document.querySelectorAll('[data-gallery-item]')];
  const marqueeTracks = [...document.querySelectorAll('[data-marquee-track]')];

  const hydrateGalleryItem = (item) => {
    const image = item.querySelector('img');
    if (!image || image.getAttribute('src')) return;
    image.src = image.dataset.src || '';
  };

  galleryItems.forEach(hydrateGalleryItem);

  const setupMarqueeTrack = (track) => {
    const originalItems = [...track.children].filter(item => item.dataset.clone !== 'true');
    if (!originalItems.length) return;

    const computed = getComputedStyle(track);
    const gap = Number.parseFloat(computed.columnGap || computed.gap || '0') || 0;
    const loopDistance =
      originalItems.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0) +
      gap * Math.max(originalItems.length - 1, 0);

    track.style.setProperty('--loop-distance', `${loopDistance}px`);

    if (track.dataset.marqueeReady === 'true') return;

    originalItems.forEach(item => {
      const clone = item.cloneNode(true);
      clone.dataset.clone = 'true';
      hydrateGalleryItem(clone);
      track.appendChild(clone);
    });

    track.dataset.marqueeReady = 'true';
  };

  const syncMarqueeTracks = () => marqueeTracks.forEach(setupMarqueeTrack);
  requestAnimationFrame(syncMarqueeTracks);

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxCaption = lightbox?.querySelector('figcaption');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  let lastFocused = null;

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lightboxImage) lightboxImage.src = '';
    lastFocused?.focus();
  };

  document.addEventListener('click', (event) => {
    const item = event.target instanceof Element ? event.target.closest('.gallery-item') : null;
    if (!item) return;
    lastFocused = item;
    if (lightboxImage) {
      lightboxImage.src = item.dataset.image || '';
      lightboxImage.alt = item.querySelector('img')?.alt || '';
    }
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || '';
    lightbox?.classList.add('open');
    lightbox?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    lightboxClose?.focus();
  });
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeLightbox();
      closeMenu();
    }
  });
  window.addEventListener('resize', syncMarqueeTracks);

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
