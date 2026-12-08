/* ============================================================
   aiCare — abertura com a logo
   O ponto da logo aparece, emite duas ondas (a rede global), o nome
   "aiCare" sai de dentro dele e a pílula se forma. Depois a logo voa
   até o lugar dela no topo do site e o fundo se desfaz.
   A animação de entrada é toda em CSS (no <head> do index.html);
   aqui fica só a saída. Clique ou qualquer tecla pula a abertura.
   ============================================================ */
(function(){
  const root = document.documentElement;

  // Clique na logo do topo: volta ao início e recarrega o site do começo, com a abertura.
  const logoTopo = document.querySelector('.hero-wrapper > .hero-nav .hero-logo');
  if (logoTopo) logoTopo.addEventListener('click', e => {
    e.preventDefault();
    try { sessionStorage.removeItem('aicare_intro'); } catch(err){}
    try { history.scrollRestoration = 'manual'; } catch(err){}
    window.scrollTo(0, 0);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  });

  const intro = document.getElementById('intro');
  if (!intro) return;
  if (!root.classList.contains('intro-on')){ intro.remove(); return; }

  const MINIMO = 3400;            // tempo da animação de entrada (ms), contado da abertura da página
  const inicio = 0;               // a animação em CSS começa no primeiro quadro, não quando este arquivo carrega
  let saiu = false;

  function sair(pulou){
    if (saiu) return;
    saiu = true;
    const pilula = intro.querySelector('.intro-logo');
    const alvo = document.querySelector('.hero-wrapper > .hero-nav .hero-logo');
    const cedo = performance.now() - inicio < 2600;   // pulou antes de a logo se formar

    if (pulou && cedo || !pilula || !alvo){
      intro.classList.add('intro-rapido');
      setTimeout(fim, 360);
    } else {
      // leva a pílula grande exatamente até a logo do topo (centro com centro, mesma largura)
      const a = pilula.getBoundingClientRect(), b = alvo.getBoundingClientRect();
      const escala = b.width / a.width;
      const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      pilula.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + escala.toFixed(4) + ')';
      intro.classList.add('intro-saindo');
      setTimeout(fim, 1150);
    }
    recomecarTopo();
  }

  function fim(){
    root.classList.remove('intro-on');   // a logo do topo aparece no mesmo lugar em que a pílula pousou
    intro.remove();
    document.removeEventListener('keydown', pular);
    window.dispatchEvent(new Event('scroll'));
  }

  // O título digitado e os contadores do topo recomeçam para quem acabou de ver a abertura.
  function recomecarTopo(){
    try {
      if (typeof typeTitle === 'function' && typeof L === 'function') typeTitle(L().hero.title);
      if (typeof initCounters === 'function') initCounters();
    } catch(e){}
  }

  function pular(){ sair(true); }
  intro.addEventListener('click', pular);
  document.addEventListener('keydown', pular);

  function quandoPronto(){
    const falta = Math.max(0, MINIMO - (performance.now() - inicio));
    setTimeout(() => sair(false), falta);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', quandoPronto);
  else quandoPronto();
  setTimeout(() => sair(false), 6500);    // segurança: nunca prende a pessoa na abertura
})();
