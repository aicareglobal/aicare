/* ============================================================
   aiCare — banner "Novidades da aiCare no seu e-mail"
   • Aparece quando a pessoa rola um quarto da página ou depois de
     8 segundos no site (nunca durante a abertura da logo). Se o aviso de
     cookies ainda não foi respondido, espera a resposta e aparece 5 s depois.
   • Abre como janela (<dialog> com showModal): enquanto estiver aberto, o resto
     do site não recebe clique nem Tab e a página não rola. Libera quando a pessoa
     fecha (X ou Esc) ou se inscreve.
   • Quem fecha não vê de novo por 30 dias; quem se inscreve, nunca mais.
   • O e-mail vai para a aba "Novidades" da planilha (URL em js/config.js).
   • Sem a planilha configurada o banner não aparece, para não perder e-mails.
     Na prévia, AICARE_NOVIDADES_DEMO mostra o banner sem enviar nada e sem lembrar.
   • Em dezembro até 6 de janeiro, a logo do banner ganha uma touca de Papai Noel.
   ============================================================ */
(function(){
  const box = document.getElementById('novidades');
  if (!box) return;
  const URL_PLANILHA = window.AICARE_SHEETS_URL || '';
  const DEMO = !URL_PLANILHA && !!window.AICARE_NOVIDADES_DEMO;
  if (!URL_PLANILHA && !DEMO){ box.remove(); return; }

  const CHAVE = 'aicare_novidades';
  const DIAS_SEM_MOSTRAR = 30;
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch(e){ return null; } };
  // na demonstração (prévia) nada é lembrado: o banner aparece a cada visita, para dar para ver de novo
  const guardar = (s) => { if (DEMO) return; try { localStorage.setItem(CHAVE, JSON.stringify({ s, t: Date.now() })); } catch(e){} };
  const antes = DEMO ? null : ler();
  if (antes && (antes.s === 'inscrito' || (antes.s === 'fechado' && Date.now() - antes.t < DIAS_SEM_MOSTRAR * 864e5))){
    box.remove(); return;
  }

  // Natal: touca de Papai Noel na logo do banner de 1º de dezembro a 6 de janeiro (Dia de Reis); some sozinha depois
  const hoje = new Date();
  if (hoje.getMonth() === 11 || (hoje.getMonth() === 0 && hoje.getDate() <= 6)) box.classList.add('natal');

  const $ = (id) => document.getElementById(id);
  const form = $('novidadesForm'), input = $('novidadesEmail'), botao = $('novidadesEnviar');
  const textoBotao = botao.querySelector('span'), erro = $('novidadesErro'), feito = $('novidadesFeito');
  const isca = form.querySelector('input[name="website"]');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const T = (k, padrao) => { try { const v = L().ui[k]; return v != null ? v : padrao; } catch(e){ return padrao; } };
  const idioma = () => (typeof currentLang !== 'undefined' && currentLang) || 'pt';

  /* ---------- aparecer ---------- */
  const raiz = document.documentElement;
  const MODAL = typeof box.showModal === 'function';
  const aberto = () => box.hasAttribute('open');
  // trava a rolagem da página por baixo da janela (cliques e Tab o próprio showModal já bloqueia)
  const travar = (sim) => raiz.classList.toggle('novidades-travado', sim);
  let mostrado = false, esperaCookies = false;
  // respondeu o aviso de cookies: o banner aparece uns segundos depois, se já era a hora dele
  document.addEventListener('aicare-cookies', () => { if (esperaCookies) setTimeout(mostrar, 5000); });
  function mostrar(){
    if (mostrado) return;
    if (raiz.classList.contains('intro-on')){ setTimeout(mostrar, 800); return; }
    // um aviso por vez: se o de cookies ainda não foi respondido, espera a resposta
    if (window.aicareCookiesPendente && window.aicareCookiesPendente()){ esperaCookies = true; return; }
    mostrado = true;
    window.removeEventListener('scroll', aoRolar);
    if (MODAL) box.showModal(); else box.setAttribute('open', '');
    box.focus({ preventScroll: true });        // o foco fica na janela (não acende o X); o Tab segue para X, campo e botão
    travar(true);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('aberto')));
  }
  function aoRolar(){
    const total = document.documentElement.scrollHeight - window.innerHeight;
    if (total > 0 && window.scrollY / total >= 0.25) mostrar();
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  // ao recarregar, o navegador volta a página para onde a pessoa estava sem disparar rolagem: confere a posição também
  window.addEventListener('load', () => setTimeout(aoRolar, 300));
  setTimeout(aoRolar, 1200);
  setTimeout(mostrar, DEMO ? 6000 : 8000);

  /* ---------- fechar ---------- */
  let fechando = false;
  function fechar(lembrar){
    if (!aberto() || fechando) return;
    fechando = true;
    if (lembrar) guardar('fechado');
    box.classList.remove('aberto');            // some com animação e só depois sai da tela
    setTimeout(() => {
      if (!aberto()) return;
      if (MODAL) box.close(); else { box.removeAttribute('open'); liberar(); }
    }, 450);
  }
  function liberar(){ fechando = false; box.classList.remove('aberto'); travar(false); }
  box.addEventListener('close', liberar);
  $('novidadesFechar').addEventListener('click', () => fechar(true));
  // Esc: o navegador avisa com "cancel"; seguramos para fechar com animação (se não der, ele fecha e o "close" libera)
  box.addEventListener('cancel', (e) => { e.preventDefault(); fechar(true); });
  if (!MODAL) document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(true); });
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); erro.hidden = true; });

  /* ---------- inscrever ---------- */
  function enviar(email){
    if (DEMO) return new Promise((ok) => setTimeout(ok, 500));      // prévia: não envia nada
    const ctrl = ('AbortController' in window) ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : null;
    const body = new URLSearchParams({ tipo: 'novidades', email, lang: idioma(), page: location.href, website: isca ? isca.value : '' });
    return fetch(URL_PLANILHA, { method: 'POST', body, signal: ctrl ? ctrl.signal : undefined })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((d) => { if (!d || d.ok !== true) throw new Error('recusado'); })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  let enviando = false;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (enviando) return;
    const email = input.value.trim();
    if (!EMAIL_RE.test(email)){ input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    enviando = true; botao.disabled = true; erro.hidden = true;
    textoBotao.textContent = T('newsSending', 'Enviando...');
    enviar(email).then(() => {
      guardar('inscrito');
      if (!DEMO && window.aicareEvento) window.aicareEvento('generate_lead', { method: 'novidades' });
      const msg = document.createElement('span');
      msg.textContent = T('newsDone', 'Pronto! As novidades vão chegar em {email}.').replace('{email}', email);
      feito.replaceChildren(Object.assign(document.createElement('i'), { className: 'ti ti-circle-check' }), msg);
      box.classList.add('enviado');
      setTimeout(() => fechar(false), 3500);      // agradece e libera o site
    }).catch(() => {
      erro.hidden = false;
    }).finally(() => {
      enviando = false; botao.disabled = false;
      textoBotao.textContent = T('newsBtn', 'Quero receber');
    });
  });
})();
