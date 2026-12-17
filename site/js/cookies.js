/* ============================================================
   aiCare — aviso de cookies + Google Analytics (via tag do Google)
   • O código do Google (window.AICARE_GTM_ID, em js/config.js) só carrega
     depois que a pessoa clica em "Aceitar". Sem resposta ou com "Recusar",
     nada do Google Analytics roda e nenhum cookie de análise é criado.
   • A escolha fica guardada no navegador por 12 meses. O link "Cookies"
     do rodapé abre o aviso de novo para mudar a escolha.
   • Mede como lead (evento generate_lead): clique em qualquer link do
     WhatsApp, formulário de contato enviado e inscrição em novidades.
   ============================================================ */
(function(){
  const ID = window.AICARE_GTM_ID || '';
  if (!ID) return;
  const CHAVE = 'aicare_cookies';
  const VALIDADE = 365 * 864e5;
  const ler = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return v && Date.now() - v.t < VALIDADE ? v.s : null; } catch(e){ return null; } };
  const guardar = (s) => { try { localStorage.setItem(CHAVE, JSON.stringify({ s, t: Date.now() })); } catch(e){} document.dispatchEvent(new CustomEvent('aicare-cookies', { detail: s })); };
  // o banner de novidades espera enquanto este aviso não foi respondido
  window.aicareCookiesPendente = () => !ler();
  const T = (k, p) => { try { const v = L().ui[k]; return v != null ? v : p; } catch(e){ return p; } };

  /* ---------- Google ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  let carregado = false;
  function carregar(){
    if (carregado) return;
    carregado = true;
    window.gtag = gtag;
    // só análise de visitas: anúncios e personalização ficam desligados
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }
  function desligar(){
    if (carregado) gtag('consent', 'update', { analytics_storage: 'denied' });
    // apaga os cookies do Google Analytics deste domínio
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => {
      ['', '; domain=.' + location.hostname, '; domain=' + location.hostname].forEach(d => {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  // eventos: só saem se a pessoa aceitou
  window.aicareEvento = function(nome, params){ if (carregado) gtag('event', nome, params || {}); };

  // clique em qualquer link do WhatsApp
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    const onde = a.classList.contains('wa-float') ? 'botao_flutuante' : ((a.closest('[id]') || {}).id || 'site');
    window.aicareEvento('generate_lead', { method: 'whatsapp', link_location: onde });
  }, true);

  /* ---------- aviso ---------- */
  const css = `
  .ck-aviso{position:fixed;left:20px;bottom:20px;z-index:96;width:min(400px,calc(100vw - 112px));padding:18px 20px 16px;border-radius:18px;background:#fff;color:#0d1f6e;font-family:Inter,system-ui,sans-serif;font-size:13.5px;line-height:1.5;box-shadow:0 18px 48px rgba(6,14,61,.22),0 0 0 1px rgba(13,31,110,.08);opacity:0;transform:translateY(16px);transition:opacity .35s,transform .45s cubic-bezier(.22,1,.36,1)}
  .ck-aviso.aberto{opacity:1;transform:none}
  .ck-aviso p{margin:0 0 12px}
  .ck-aviso a{color:#185fa5;text-decoration:underline;text-underline-offset:2px}
  .ck-botoes{display:flex;gap:8px;justify-content:flex-end}
  .ck-botoes button{min-height:40px;padding:0 18px;border-radius:999px;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}
  .ck-recusar{background:transparent;color:#0d1f6e;border:1px solid rgba(13,31,110,.25)}
  .ck-aceitar{background:#0d1f6e;color:#fff;border:1px solid #0d1f6e}
  .ck-botoes button:focus-visible{outline:2px solid #185fa5;outline-offset:2px}
  @media (max-width:640px){.ck-aviso{left:12px;bottom:12px;width:calc(100vw - 88px);padding:16px}}
  @media (prefers-reduced-motion:reduce){.ck-aviso{transition:opacity .2s;transform:none}}`;

  let caixa = null;
  function montar(){
    if (caixa) return caixa;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    caixa = document.createElement('div');
    caixa.className = 'ck-aviso';
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Cookies');
    caixa.innerHTML = '<p data-t-html="ckTextHtml"></p><div class="ck-botoes"><button type="button" class="ck-recusar" data-t="ckDecline"></button><button type="button" class="ck-aceitar" data-t="ckAccept"></button></div>';
    caixa.querySelector('p').innerHTML = T('ckTextHtml', 'Usamos cookies do Google Analytics para entender como o site é usado e melhorá-lo. Saiba mais na nossa <a href="politica-de-privacidade.html">política de privacidade</a>.');
    caixa.querySelector('.ck-recusar').textContent = T('ckDecline', 'Recusar');
    caixa.querySelector('.ck-aceitar').textContent = T('ckAccept', 'Aceitar');
    caixa.querySelector('.ck-aceitar').addEventListener('click', () => { guardar('aceito'); carregar(); fechar(); });
    caixa.querySelector('.ck-recusar').addEventListener('click', () => { guardar('recusado'); desligar(); fechar(); });
    document.body.appendChild(caixa);
    return caixa;
  }
  function abrir(){
    const c = montar();
    c.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('aberto')));
  }
  function fechar(){
    if (!caixa) return;
    caixa.classList.remove('aberto');
    setTimeout(() => { if (caixa && !caixa.classList.contains('aberto')) caixa.hidden = true; }, 400);
  }
  // o rodapé tem um link "Cookies" para mudar a escolha
  document.addEventListener('click', (e) => {
    const l = e.target.closest && e.target.closest('[data-ck-abrir]');
    if (!l) return;
    e.preventDefault();
    abrir();
  });

  const escolha = ler();
  if (escolha === 'aceito') carregar();
  else if (escolha !== 'recusado'){
    // espera a abertura da logo terminar antes de mostrar o aviso
    const raiz = document.documentElement;
    const tentar = () => { if (raiz.classList.contains('intro-on')) return setTimeout(tentar, 600); setTimeout(abrir, 900); };
    if (document.readyState === 'complete') tentar(); else window.addEventListener('load', tentar);
  }
})();
