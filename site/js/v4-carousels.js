/* ============================================================
   V4 — movimento automático
   1. "Quem vive a experiência aiCare": os cards rodam sozinhos,
      em loop contínuo. Pausa ao passar o mouse, ao arrastar ou
      tocar, e quando a seção não está na tela.
   Quem pede "reduzir movimento" no sistema não tem rolagem automática.
   ============================================================ */
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. carrossel de influenciadores ---------- */
  (function(){
    const car = document.getElementById('infCarousel');
    const track = document.getElementById('infTrack');
    if (!car || !track || !track.children.length || reduce) return;

    // duplica os cards para o loop não ter emenda
    const originals = Array.from(track.children);
    originals.forEach(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('a, button, [tabindex]').forEach(el => el.setAttribute('tabindex', '-1'));
      track.appendChild(copy);
    });
    car.classList.add('v4-auto');

    const SPEED = 38;               // pixels por segundo
    let pos = car.scrollLeft, last = 0, paused = false, visible = false, raf = 0;
    const half = () => track.scrollWidth / 2;

    function frame(t){
      raf = 0;
      if (!last) last = t;
      const dt = Math.min(t - last, 50) / 1000; last = t;
      if (!paused && visible){
        pos += SPEED * dt;
        const h = half();
        if (h > 0 && pos >= h) pos -= h;
        car.scrollLeft = pos;
      }
      if (visible) raf = requestAnimationFrame(frame);
    }
    function start(){ if (!raf){ last = 0; raf = requestAnimationFrame(frame); } }
    function sync(){ pos = car.scrollLeft; const h = half(); if (h > 0 && pos >= h) { pos -= h; car.scrollLeft = pos; } }

    // pausas
    const pause  = () => { paused = true; };
    const resume = () => { sync(); paused = false; };
    car.addEventListener('mouseenter', pause);
    car.addEventListener('mouseleave', resume);
    car.addEventListener('focusin', pause);
    car.addEventListener('focusout', resume);
    car.addEventListener('touchstart', pause, { passive:true });
    car.addEventListener('touchend', () => setTimeout(resume, 1500), { passive:true });
    document.querySelectorAll('.inf-nav .inf-arrow').forEach(a => a.addEventListener('click', () => {
      paused = true; setTimeout(() => { sync(); if (!car.matches(':hover')) paused = false; }, 900);
    }));

    // só roda com a seção na tela e a aba do navegador ativa
    if ('IntersectionObserver' in window){
      new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; if (visible) start(); }, { threshold:0 }).observe(car);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) visible = false; else { visible = car.offsetParent !== null; if (visible) start(); } });
  })();

  /* ---------- 2. numeração dos cards (01, 02...) recomeça em cada carrossel ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.emp-svc-track').forEach(track => {
      Array.from(track.querySelectorAll('.emp-svc-num')).forEach((n, i) => { n.textContent = String(i + 1).padStart(2, '0'); });
    });
  });
})();
