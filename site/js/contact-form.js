/* ============================================================
   Formulário de contato - aba Empresas
   Os envios vão para uma Planilha Google da aiCare (Apps Script),
   que também avisa cotacao@aicaresp.com.br por e-mail.
   Para ligar: cole a URL do app da Web do Apps Script (termina em /exec)
   em js/config.js. Enquanto ela estiver vazia, o formulário continua
   como antes: abre o WhatsApp com a mensagem pronta.
   ============================================================ */
(function(){
  const SHEETS_URL = window.AICARE_SHEETS_URL || '';
  const WHATSAPP_PHONE = '5511973454535';

  const form = document.getElementById('empContactForm');
  if (!form) return;

  // Obrigatórios: todos exceto Mensagem
  const REQUIRED = {
    name:    { id: 'empFormName',    msg: 'Informe seu nome.' },
    company: { id: 'empFormCompany', msg: 'Informe o nome da empresa.' },
    phone:   { id: 'empFormPhone',   msg: 'Informe um telefone para contato.' },
    email:   { id: 'empFormEmail',   msg: 'Informe seu e-mail corporativo.' },
    region:  { id: 'empFormRegion',  msg: 'Informe o país ou região da operação.' },
    service: { id: 'empFormService', msg: 'Selecione um serviço de interesse.' }
  };
  const el = id => document.getElementById(id);
  const message = el('empFormMessage');
  const submitBtn = el('empFormSubmit');
  const submitText = el('empFormSubmitText');
  const status = el('empFormStatus');
  const honeypot = form.querySelector('input[name="website"]');

  const T = (k, fb) => { try { const v = L().ui[k]; return v != null ? v : fb; } catch(e){ return fb; } };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[\d()+\-.\s]{8,20}$/;

  // Validação silenciosa: sem destaque vermelho e sem mensagens.
  // Se algum campo obrigatório estiver vazio (ou e-mail/telefone inválido),
  // o envio é bloqueado e o cursor vai para o primeiro campo pendente.
  function validate(){
    let firstInvalid = null;
    const v = { message: message.value.trim() };
    for (const [key, cfg] of Object.entries(REQUIRED)){
      v[key] = el(cfg.id).value.trim();
      let bad = !v[key];
      if (!bad && key === 'phone' && !PHONE_RE.test(v.phone)) bad = true;
      if (!bad && key === 'email' && !EMAIL_RE.test(v.email)) bad = true;
      if (bad && !firstInvalid) firstInvalid = el(cfg.id);
    }
    return { ok: !firstInvalid, v, firstInvalid };
  }

  function showStatus(kind, msg){
    status.textContent = msg;
    status.className = 'emp-form-status show ' + kind;
  }

  // Grava o contato na planilha. A resposta é { ok: true } quando a linha foi salva.
  function sendToSheet(v){
    const body = new URLSearchParams({
      name: v.name, company: v.company, phone: v.phone, email: v.email,
      region: v.region, service: v.service, message: v.message,
      lang: (typeof currentLang !== 'undefined' && currentLang) || 'pt',
      page: location.href,
      website: honeypot ? honeypot.value : ''   // campo isca: pessoas deixam vazio
    });
    const ctrl = ('AbortController' in window) ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : null;
    return fetch(SHEETS_URL, { method: 'POST', body, signal: ctrl ? ctrl.signal : undefined })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => { if (!d || d.ok !== true) throw new Error((d && d.erro) || 'recusado'); return true; })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  function submitLead(v){
    if (SHEETS_URL) return sendToSheet(v);
    // Sem planilha configurada: envia o lead via WhatsApp (comportamento anterior).
    return new Promise(resolve => {
      setTimeout(() => {
        let text = `Olá! Vim pelo formulário do site (Empresas).\nNome: ${v.name}\nEmpresa: ${v.company}\nTelefone: ${v.phone}\nE-mail: ${v.email}\nPaís/região: ${v.region}\nServiço de interesse: ${v.service}`;
        if (v.message) text += `\nMensagem: ${v.message}`;
        const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank', 'noopener');
        resolve(true);
      }, 500);
    });
  }

  let sending = false;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (sending) return;

    const { ok, v, firstInvalid } = validate();
    if (!ok){
      status.className = 'emp-form-status';
      firstInvalid.focus();
      return;
    }

    sending = true;
    submitBtn.disabled = true;
    submitText.textContent = T('formSending', 'Enviando...');
    status.className = 'emp-form-status';

    submitLead(v).then(() => {
      if (window.aicareEvento) window.aicareEvento('generate_lead', { method: 'formulario_contato' });
      showStatus('success', T('formSuccess', 'Recebemos suas informações. Nossa equipe entrará em contato em breve.'));
      form.reset();
    }).catch(() => {
      showStatus('error', T('formError', 'Não foi possível enviar agora. Tente novamente em alguns instantes.'));
    }).finally(() => {
      sending = false;
      submitBtn.disabled = false;
      submitText.textContent = T('formSubmit', 'Enviar solicitação');
    });
  });

  const formFloatBtn = el('formFloatBtn');
  if (formFloatBtn){
    formFloatBtn.addEventListener('click', () => {
      const target = el('emp-contact-form');
      const y = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  }
})();
