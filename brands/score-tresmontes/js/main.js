/* =====================================================
   SCORE × TRESMONTES — Animaciones GSAP por slide
   ===================================================== */

(function () {
  'use strict';

  // ---------- Helpers ----------
  function animateCounter(el, target, duration, decimal, useThousands) {
    if (!el) return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: duration || 1.2,
      ease: 'power2.out',
      onUpdate() {
        let v;
        if (decimal) {
          v = obj.val.toFixed(decimal).replace('.', ',');
        } else if (useThousands) {
          v = Math.round(obj.val).toLocaleString('es-CL');
        } else {
          v = Math.round(obj.val);
        }
        el.textContent = v;
      }
    });
  }

  function startCounter(el, duration) {
    if (!el) return;
    const target = parseFloat(el.dataset.count);
    const decimal = parseInt(el.dataset.decimal || '0', 10);
    if (isNaN(target)) return;
    const useThousands = !decimal && target >= 10000;
    animateCounter(el, target, duration || 1.2, decimal, useThousands);
  }

  function resetCounters(scope) {
    scope.querySelectorAll('[data-count]').forEach(el => {
      const decimal = parseInt(el.dataset.decimal || '0', 10);
      el.textContent = decimal ? '0,0' : '0';
    });
  }

  // =====================================================
  // SLIDE 1 — HERO
  // =====================================================
  const heroAnim = {
    enterSlide() {
      gsap.set(['#hero-logo', '#hero-tag', '#hero-year', '#hero-subtitle', '#hero-partner', '#slide-1 .hero-bg'], { opacity: 0 });

      const tl = gsap.timeline();

      tl.to('#slide-1 .hero-bg', { opacity: 0.08, duration: 0.8, ease: 'power2.out' });

      tl.fromTo('#hero-logo',
        { opacity: 0, scale: 1.4 },
        { opacity: 1, scale: 1, duration: 0.85, ease: 'power3.out' },
        '-=0.4'
      );

      tl.fromTo('#hero-tag',
        { opacity: 0, y: 12 },
        { opacity: 0.85, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      tl.fromTo('#hero-year',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
        '-=0.2'
      );

      tl.fromTo('#hero-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '-=0.3'
      );

      tl.fromTo('#hero-partner',
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );
    }
  };

  // =====================================================
  // SLIDE 2 — KPIs YTD vs AA
  // =====================================================
  const kpisAnim = {
    enterSlide() {
      const slide = document.getElementById('slide-2');
      const cards = slide.querySelectorAll('.kpi-card');
      resetCounters(slide);

      gsap.set(['#kpis-title', '#kpis-subtitle', '#kpis-insight'], { opacity: 0 });
      gsap.set(cards, { opacity: 0, y: 30 });

      const tl = gsap.timeline();

      tl.fromTo('#kpis-title',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });

      tl.fromTo('#kpis-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      tl.to(cards,
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.12,
          onStart() {
            // Lanzar contadores en cascada
            cards.forEach((c, i) => {
              const valEl = c.querySelector('.kpi-value');
              if (valEl) gsap.delayedCall(i * 0.12 + 0.2, () => startCounter(valEl, 1.2));
            });
          }
        },
        '-=0.1'
      );

      tl.fromTo('#kpis-insight',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '+=0.3'
      );
    }
  };

  // =====================================================
  // SLIDE 3 — EVOLUCIÓN MENSUAL (chart de barras)
  // =====================================================
  const evolucionAnim = {
    enterSlide() {
      const slide = document.getElementById('slide-3');
      const bars = slide.querySelectorAll('.evol-bar');
      const fills = slide.querySelectorAll('.evol-bar-fill');
      const values = slide.querySelectorAll('.evol-bar-value');
      const labels = slide.querySelectorAll('.evol-label');

      // Calcular el max para escalar las barras
      let max = 0;
      bars.forEach(b => {
        const u = parseInt(b.dataset.units || '0', 10);
        if (u > max) max = u;
      });
      // Usar el max como base; le doy un poco de aire arriba
      const ceiling = max * 1.05;

      gsap.set(['#evol-title', '#evol-subtitle', '#evol-legend'], { opacity: 0 });
      gsap.set(fills, { height: '0%' });
      gsap.set(values, { opacity: 0, y: 6 });
      gsap.set(labels, { opacity: 0, y: 6 });

      const tl = gsap.timeline();

      tl.fromTo('#evol-title',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });

      tl.fromTo('#evol-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      // Animar barras agrupadas (de izquierda a derecha)
      bars.forEach((bar, i) => {
        const u = parseInt(bar.dataset.units || '0', 10);
        const heightPct = ceiling > 0 ? (u / ceiling) * 100 : 0;
        const fill = bar.querySelector('.evol-bar-fill');
        const valEl = bar.querySelector('.evol-bar-value');

        const offset = i === 0 ? '-=0.1' : '-=0.45';
        tl.to(fill, { height: heightPct + '%', duration: 0.6, ease: 'power3.out' }, offset);
        tl.to(valEl, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.3');
      });

      // Mes labels en cascada
      tl.to(labels, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, '-=0.4');

      // Legend
      tl.fromTo('#evol-legend',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '+=0.1'
      );
    }
  };

  // =====================================================
  // SLIDE 4 — POSICIONAMIENTO
  // =====================================================
  const posicionamientoAnim = {
    enterSlide() {
      const nodes = ['#pos-node-1', '#pos-node-2', '#pos-node-3'];
      const arrows = ['#pos-arrow-1', '#pos-arrow-2'];
      const objList = document.querySelectorAll('#pos-objectives .pos-obj-list li');

      gsap.set(['#pos-title', '#pos-subtitle', '#pos-objectives'], { opacity: 0 });
      gsap.set(nodes, { opacity: 0, y: 30 });
      gsap.set(arrows, { opacity: 0, scaleX: 0, transformOrigin: 'left center' });
      gsap.set(objList, { opacity: 0, y: 12 });

      const tl = gsap.timeline();

      tl.fromTo('#pos-title',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });

      tl.fromTo('#pos-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      tl.to('#pos-node-1',  { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.1');
      tl.to('#pos-arrow-1', { opacity: 0.5, scaleX: 1, duration: 0.4, ease: 'power2.out' }, '-=0.2');
      tl.to('#pos-node-2',  { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.2');
      tl.to('#pos-arrow-2', { opacity: 0.5, scaleX: 1, duration: 0.4, ease: 'power2.out' }, '-=0.2');
      tl.to('#pos-node-3',  { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.2');

      tl.to('#pos-objectives', { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.2');
      tl.to(objList, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', stagger: 0.08 }, '-=0.2');
    }
  };

  // =====================================================
  // SLIDE 5 — PROYECCIÓN YTG (Caso 1 vs Caso 2)
  // =====================================================
  const proyeccionAnim = {
    enterSlide() {
      const slide = document.getElementById('slide-5');
      const cards = ['#proy-card-1', '#proy-card-2'];
      const stats1 = document.querySelectorAll('#proy-card-1 .proy-stat');
      const stats2 = document.querySelectorAll('#proy-card-2 .proy-stat');

      resetCounters(slide);

      gsap.set(['#proy-title', '#proy-subtitle', '#proy-tradeoff'], { opacity: 0 });
      gsap.set(cards, { opacity: 0, y: 30, scale: 0.98 });
      gsap.set([stats1, stats2], { opacity: 0, x: -10 });

      const tl = gsap.timeline();

      tl.fromTo('#proy-title',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });

      tl.fromTo('#proy-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      tl.to('#proy-card-1', { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, '-=0.1');
      tl.to('#proy-card-2', { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, '-=0.5');

      tl.to(stats1, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out', stagger: 0.06 }, '-=0.4');
      tl.to(stats2, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out', stagger: 0.06 }, '-=0.45');

      tl.add(() => {
        slide.querySelectorAll('[data-count]').forEach(el => startCounter(el, 1.4));
      }, '-=0.2');

      tl.fromTo('#proy-tradeoff',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '+=0.4'
      );
    }
  };

  // =====================================================
  // SLIDE 6 — CIERRE (lite)
  // =====================================================
  const cierreAnim = {
    enterSlide() {
      gsap.set(['#cierre-logo', '#cierre-phrase', '#slide-6 .cierre-partner'], { opacity: 0 });

      const tl = gsap.timeline();
      tl.fromTo('#cierre-logo',
        { opacity: 0, scale: 1.3 },
        { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' });
      tl.fromTo('#cierre-phrase',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
        '-=0.3');
      tl.fromTo('#slide-6 .cierre-partner',
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power2.out' },
        '-=0.1');
    }
  };

  // =====================================================
  // Registry
  // =====================================================
  const animations = {
    0: heroAnim,
    1: kpisAnim,
    2: evolucionAnim,
    3: posicionamientoAnim,
    4: proyeccionAnim,
    5: cierreAnim
  };

  document.addEventListener('DOMContentLoaded', () => {
    SlideEngine.init({
      onEnterSlide(i) { animations[i] && animations[i].enterSlide && animations[i].enterSlide(); },
      onEnterStep(i, s) { animations[i] && animations[i].enterStep && animations[i].enterStep(s); },
      onLeaveSlide(i) { animations[i] && animations[i].leaveSlide && animations[i].leaveSlide(); }
    });
  });
})();
