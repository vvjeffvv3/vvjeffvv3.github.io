(function () {
  'use strict';

  // 1. Reading progress bar & active section tracking
  const progressBar = document.getElementById('readingProgress');
  const sections = ['intro', 'approach', 'projects', 'impact', 'solo', 'stack', 'timeline']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll('[data-nav]');
  const rulerTicks = document.querySelectorAll('[data-ruler]');

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    let currentId = sections[0]?.id || 'intro';
    const offset = 140;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= offset) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((a) => a.classList.toggle('active', a.dataset.nav === currentId));
    rulerTicks.forEach((a) => a.classList.toggle('active', a.dataset.ruler === currentId));
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // 2. Mobile drawer toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const open = !mobileDrawer.hidden;
      mobileDrawer.hidden = open;
      mobileBtn.setAttribute('aria-expanded', String(!open));
      mobileBtn.textContent = open ? 'Menu +' : 'Menu −';
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileBtn.textContent = 'Menu +';
      });
    });
  }

  // 3. Accordions (troubleshooting deep-dive cards)
  function setAccordionState(item, open) {
    const trigger = item.querySelector('.acc-trigger');
    const panel = item.querySelector('.acc-panel');
    const icon = item.querySelector('.acc-icon');
    if (!trigger || !panel) return;
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (icon) icon.textContent = open ? '−' : '+';
  }

  document.querySelectorAll('.acc-item').forEach((item) => {
    const trigger = item.querySelector('.acc-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setAccordionState(item, !isOpen);
    });
  });

  // Expand / collapse all buttons
  document.getElementById('expandAllBtn')?.addEventListener('click', () => {
    document.querySelectorAll('.acc-item').forEach((item) => setAccordionState(item, true));
  });
  document.getElementById('collapseAllBtn')?.addEventListener('click', () => {
    document.querySelectorAll('.acc-item').forEach((item) => setAccordionState(item, false));
  });

  // Evidence anchor links in "How I Work" auto-open target troubleshooting card
  document.querySelectorAll('[data-open-target]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('data-open-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target && target.classList.contains('acc-item')) {
        setAccordionState(target, true);
        target.classList.add('flash');
        setTimeout(() => target.classList.remove('flash'), 1200);
      }
    });
  });

  // 4. Interactive Tech Stack Pills
  document.querySelectorAll('[data-pill-container]').forEach((container) => {
    const pills = container.querySelectorAll('.tech-pill');
    const output = container.querySelector('.pill-output');
    if (!output) return;

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const wasActive = pill.classList.contains('active');
        pills.forEach((p) => p.classList.remove('active'));
        if (wasActive) {
          output.hidden = true;
          output.textContent = '';
        } else {
          pill.classList.add('active');
          output.hidden = false;
          output.innerHTML = `<strong>${pill.textContent}:</strong> ${pill.dataset.rationale || ''}`;
        }
      });
    });
  });

  // 5. Screenshot Carousel & Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // 5b. Event Teaser Video Modal (on-demand playback)
  const videoModal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideo');
  const videoModalCaption = document.getElementById('videoModalCaption');
  const videoModalClose = document.getElementById('videoModalClose');

  function openVideoModal(src, title) {
    if (!videoModal || !modalVideo) return;
    modalVideo.src = src;
    if (videoModalCaption) videoModalCaption.textContent = title;
    videoModal.hidden = false;
    modalVideo.play().catch(() => {});
  }

  function closeVideoModal() {
    if (!videoModal || !modalVideo) return;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    videoModal.hidden = true;
  }

  videoModalClose?.addEventListener('click', closeVideoModal);
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });
  document.querySelectorAll('[data-video-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openVideoModal(btn.dataset.videoSrc, btn.dataset.videoTitle || '');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeVideoModal();
    }
  });

  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const imgs = Array.from(carousel.querySelectorAll('.carousel-stage img'));
    const counter = carousel.querySelector('[data-counter]');
    const captionOut = carousel.querySelector('[data-caption-out]');
    const prevBtn = carousel.querySelector('[data-prev]');
    const nextBtn = carousel.querySelector('[data-next]');
    const zoomBtn = carousel.querySelector('[data-zoom]');
    let index = 0;

    function render(nextIdx) {
      index = (nextIdx + imgs.length) % imgs.length;
      imgs.forEach((img, i) => img.classList.toggle('active', i === index));
      if (counter) {
        counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
      }
      if (captionOut) {
        captionOut.textContent = imgs[index].dataset.caption || imgs[index].alt || '';
      }
    }

    prevBtn?.addEventListener('click', () => render(index - 1));
    nextBtn?.addEventListener('click', () => render(index + 1));
    zoomBtn?.addEventListener('click', () => {
      const cur = imgs[index];
      openLightbox(cur.src, cur.dataset.caption || cur.alt || '');
    });
    imgs.forEach((img) => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openLightbox(img.src, img.dataset.caption || img.alt || ''));
    });
  });

  // 6. Timeline filter toggle
  const tlButtons = document.querySelectorAll('[data-tl-filter]');
  const tlItems = document.querySelectorAll('#timelineList .tl-item');
  tlButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.tlFilter;
      tlButtons.forEach((b) => b.classList.toggle('active', b === btn));
      tlItems.forEach((item) => {
        item.hidden = mode === 'major' && item.dataset.tier !== 'major';
      });
    });
  });

  // 7. Print / PDF button (expands all accordions cleanly before printing)
  document.getElementById('printBtn')?.addEventListener('click', () => {
    document.querySelectorAll('.acc-item').forEach((item) => setAccordionState(item, true));
    window.print();
  });
})();
