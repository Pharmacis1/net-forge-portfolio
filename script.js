document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      });
    });
  }

  // Copy Telegram handle
  const copyBtn = document.getElementById('copy-tg');
  if (copyBtn) {
    const originalText = copyBtn.textContent;
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || '@an_stelmakh';
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = 'Скопировано: ' + value;
      } catch {
        copyBtn.textContent = 'Telegram: ' + value;
      }
      window.setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 2200);
    });
  }

  // Portfolio category filter
  const filterTabs = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('[data-category]'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const selected = tab.getAttribute('data-filter');
      filterTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const visible = selected === 'all' || categories.includes(selected);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  // Featured "Багет ДВ" video / mobile view switcher
  const bagetTabs = Array.from(document.querySelectorAll('[data-baget-tab]'));
  const bagetPanels = Array.from(document.querySelectorAll('[data-baget-panel]'));
  const bagetFrame = document.getElementById('baget-media-frame');
  const bagetZoomBtn = document.getElementById('baget-zoom-btn');

  bagetTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-baget-tab');
      bagetTabs.forEach((btn) => btn.classList.toggle('is-active', btn === tab));
      bagetPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.getAttribute('data-baget-panel') === target);
      });

      if (bagetFrame) {
        bagetFrame.classList.toggle('is-mobile-view', target === 'mobile');
      }

      if (bagetZoomBtn) {
        if (target === 'mobile') {
          bagetZoomBtn.setAttribute('data-lightbox-type', 'image');
          bagetZoomBtn.setAttribute('data-src', 'assets/mobile-bagetdv.png');
          bagetZoomBtn.removeAttribute('data-poster');
          bagetZoomBtn.setAttribute('data-caption', 'Багет ДВ — мобильный интерфейс конструктора');
        } else {
          bagetZoomBtn.setAttribute('data-lightbox-type', 'video');
          bagetZoomBtn.setAttribute('data-src', 'assets/bagetdv-demo.mp4?v=3');
          bagetZoomBtn.setAttribute('data-poster', 'assets/bagetdv-poster.jpg?v=3');
          bagetZoomBtn.setAttribute('data-caption', 'Багет ДВ — живая примерка рамы и пересчёт стоимости');
        }
      }
    });
  });

  // Unified Image + Video Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  // Deduplicate media items by (type + src) so toolbar & stage trigger share one slide entry
  const triggerButtons = Array.from(document.querySelectorAll('[data-lightbox]'));
  const slides = [];
  const slideIndexByKey = new Map();

  triggerButtons.forEach((btn) => {
    const type = btn.getAttribute('data-lightbox-type') || 'image';
    const src = btn.getAttribute('data-src') || '';
    const poster = btn.getAttribute('data-poster') || '';
    const caption = btn.getAttribute('data-caption') || '';
    const key = type + '|' + src;
    if (!slideIndexByKey.has(key)) {
      slideIndexByKey.set(key, slides.length);
      slides.push({ type, src, poster, caption });
    }
  });

  let currentIndex = 0;

  function renderSlide(index) {
    if (!slides.length || !lightbox || !lightboxImg || !lightboxVideo) return;
    currentIndex = (index + slides.length) % slides.length;
    const item = slides[currentIndex];

    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption;
    }

    if (item.type === 'video') {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute('src');
      lightboxVideo.hidden = false;
      if (item.poster) {
        lightboxVideo.setAttribute('poster', item.poster);
      } else {
        lightboxVideo.removeAttribute('poster');
      }
      lightboxVideo.src = item.src;
      lightboxVideo.load();
      lightboxVideo.play().catch(() => {});
    } else {
      lightboxVideo.pause();
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute('src');
      lightboxVideo.removeAttribute('poster');
      lightboxVideo.load();
      lightboxImg.hidden = false;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption;
    }
  }

  function openLightbox(trigger) {
    if (!lightbox) return;
    const type = trigger.getAttribute('data-lightbox-type') || 'image';
    const src = trigger.getAttribute('data-src') || '';
    const idx = slideIndexByKey.get(type + '|' + src);
    renderSlide(typeof idx === 'number' ? idx : 0);
    lightbox.hidden = false;
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || !lightboxVideo || !lightboxImg) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.removeAttribute('poster');
    lightboxVideo.load();
    lightboxVideo.hidden = true;
    lightboxImg.removeAttribute('src');
    lightboxImg.hidden = true;
    lightbox.classList.remove('is-open');
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  triggerButtons.forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
});
