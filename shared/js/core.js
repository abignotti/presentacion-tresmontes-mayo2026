/* =====================================================
   SCORE — SlideEngine
   Motor de navegación de slides con sub-steps y callbacks.
   ===================================================== */

window.SlideEngine = (function () {
  'use strict';

  let slides = [];
  let current = 0;
  let currentStep = 0;
  let totalSteps = 0;
  let isTransitioning = false;
  let callbacks = {};

  function getStepsFor(idx) {
    const s = slides[idx];
    if (!s) return 0;
    const v = parseInt(s.dataset.steps || '0', 10);
    return isNaN(v) ? 0 : v;
  }

  function updateProgress() {
    const total = slides.length;
    const pct = total > 1 ? (current / (total - 1)) * 100 : 0;
    const bar = document.getElementById('progress-bar');
    if (bar) bar.style.width = pct + '%';
    const counter = document.getElementById('slide-counter');
    if (counter) counter.textContent = (current + 1) + ' / ' + total;
  }

  function activate(idx) {
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    updateProgress();
  }

  function goToSlide(idx, dir) {
    if (idx < 0 || idx >= slides.length || idx === current) return;
    isTransitioning = true;
    const leaving = slides[current];
    const entering = slides[idx];
    const direction = (dir === undefined) ? (idx > current ? 1 : -1) : dir;

    if (callbacks.onLeaveSlide) callbacks.onLeaveSlide(current);

    gsap.to(leaving, {
      opacity: 0,
      x: -30 * direction,
      duration: 0.3,
      ease: 'power2.in',
      onComplete() {
        leaving.classList.remove('active');
        gsap.set(leaving, { clearProps: 'all' });

        current = idx;
        currentStep = 0;
        totalSteps = getStepsFor(idx);

        // Pre-set entering element to from-state via callback (avoids flash)
        if (callbacks.onEnterSlide) callbacks.onEnterSlide(current);

        entering.classList.add('active');
        gsap.fromTo(entering,
          { opacity: 0, x: 30 * direction },
          { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out',
            onComplete() {
              gsap.set(entering, { clearProps: 'all' });
              isTransitioning = false;
            }
          }
        );
        updateProgress();
      }
    });
  }

  function advance() {
    if (isTransitioning) return;
    if (currentStep < totalSteps) {
      currentStep++;
      if (callbacks.onEnterStep) callbacks.onEnterStep(current, currentStep);
      return;
    }
    if (current < slides.length - 1) goToSlide(current + 1, 1);
  }

  function retreat() {
    if (isTransitioning) return;
    if (current > 0) goToSlide(current - 1, -1);
  }

  function bindKeys() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        advance();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        retreat();
      }
    });
  }

  function bindClicks() {
    const prev = document.getElementById('click-prev');
    const next = document.getElementById('click-next');
    if (prev) prev.addEventListener('click', retreat);
    if (next) next.addEventListener('click', advance);
    const navPrev = document.getElementById('nav-prev');
    const navNext = document.getElementById('nav-next');
    if (navPrev) navPrev.addEventListener('click', retreat);
    if (navNext) navNext.addEventListener('click', advance);
  }

  function init(opts) {
    callbacks = opts || {};
    slides = Array.from(document.querySelectorAll('.slide'));
    if (!slides.length) return;
    current = 0;
    currentStep = 0;
    totalSteps = getStepsFor(0);
    activate(0);
    bindKeys();
    bindClicks();
    if (callbacks.onEnterSlide) callbacks.onEnterSlide(0);
  }

  return {
    init: init,
    goToSlide: goToSlide,
    getCurrent: function () { return current; }
  };
})();
