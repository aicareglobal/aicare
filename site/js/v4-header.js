/* ============================================================
   V4 — barra do topo fixa (logo, Entrar, idiomas e menu)
   Acompanha a pessoa enquanto ela desce a página. Ao sair do topo,
   ganha um fundo claro translúcido para continuar legível sobre
   qualquer seção (clara ou escura).
   ============================================================ */
(function(){
  const nav = document.querySelector('.hero-wrapper > .hero-nav');
  if (!nav) return;
  const root = document.documentElement;
  function measure(){ if (nav.classList.contains('v4-nav-solid')) return; root.style.setProperty('--v4-navh', nav.offsetHeight + 'px'); }
  let ticking = false;
  function update(){ ticking = false; nav.classList.toggle('v4-nav-solid', window.scrollY > 12); }
  window.addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive:true });
  window.addEventListener('resize', measure, { passive:true });
  document.body.classList.add('v4-fixed-nav');
  measure(); update();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
})();
