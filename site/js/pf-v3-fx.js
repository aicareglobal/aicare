/* Rede de segurança das animações: nenhum bloco fica invisível se a animação de entrada falhar.
   (Os efeitos da antiga aba Pessoa Física saíram junto com ela.) */
(function(){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stuck = document.querySelectorAll('.reveal, [data-anim], [data-stagger]');
  const safe = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible', 'anim-in'); safe.unobserve(e.target);
  }), { threshold:0, rootMargin:'0px 0px -10% 0px' });
  stuck.forEach(el => safe.observe(el));
})();
