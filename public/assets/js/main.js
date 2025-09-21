(function () {
  // Mobile nav
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('navMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const x = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!x));
      menu.setAttribute('aria-expanded', String(!x));
    });
  }

  // Year
  const y = document.getElementById('year');
  if (y) { y.textContent = new Date().getFullYear(); }

  // Reveal-on-scroll
  const r = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: .2 });
    r.forEach(el => io.observe(el));
  } else { r.forEach(el => el.classList.add('is-visible')); }

  // FAQ: single open at a time
  document.querySelectorAll('details.faq').forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) document.querySelectorAll('details.faq').forEach(o => { if (o !== d) o.removeAttribute('open'); });
    });
  });

  // ===== Tutor flip cards =====
  function flip(card, toFlipped) {
    const isFlipped = toFlipped != null ? toFlipped : !card.classList.contains('is-flipped');
    card.classList.toggle('is-flipped', isFlipped);
    const button = card.querySelector('.flip');
    if (button) button.setAttribute('aria-pressed', String(isFlipped));
  }

  // Click to flip
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.flip-close');
    if (closeBtn) {
      const card = closeBtn.closest('.tutor-card');
      if (card) flip(card, false);
      return;
    }
    const flipEl = e.target.closest('.tutor-card .flip');
    if (flipEl) {
      flip(flipEl.closest('.tutor-card'));
    }
  });

  // Keyboard: Enter/Space flips
  document.addEventListener('keydown', (e) => {
    if (!e.target.closest('.tutor-card .flip')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip(e.target.closest('.tutor-card'));
    }
    if (e.key === 'Escape') {
      const card = e.target.closest('.tutor-card');
      if (card) flip(card, false);
    }
  });
})();
