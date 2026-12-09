/* ============================================================
   aiCare — MOTOR DE ANIMAÇÃO (estilo Apple)
   Reveal escalonado · tilt 3D · parallax · spotlight · botão magnético
   · títulos palavra-a-palavra · showcase 3D pinado no scroll.
   Independente do main.js — não altera a lógica existente.
   Reveals são por posição (rect), não dependem de timing de Observer.
   ============================================================ */
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover:hover)').matches;
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

  /* ============================================================
     1. AUTO-ENHANCE — marca elementos existentes sem mexer no HTML
     ============================================================ */
  $$('.b2 .section-title, .sim-block .section-title').forEach(el=>{ if(!el.closest('.hero-wrapper')) el.setAttribute('data-anim','rise'); });
  $$('.sim-block .eyebrow, .b2 .eyebrow, .section-sub, .cf-intro, .qs-lead, .b2-cta-link').forEach(el=>{ el.setAttribute('data-anim','up'); });

  const tiltSel = '.review-card, .emp-diff-card, .cf-step, .emp-num-card, .qlink, .inf-card, .sg-card, .pf-contact-block';
  $$(tiltSel).forEach(el=>{ el.classList.add('tilt'); const g=document.createElement('div'); g.className='tilt-glare'; el.appendChild(g); });

  $$('.emp-cta-btn, .pf-contact-btn, .cf-cta-btn, .reviews-cta, .hero-cta-choice, .trade-banner').forEach(el=>el.classList.add('magnetic'));
  $$('#como-funciona, #depoimentos, #contato').forEach(el=>el.classList.add('spotlight'));

  // esconder a indicação de scroll do hero assim que o usuário rola
  const scrollCue = document.getElementById('scrollCue');
  if (scrollCue) window.addEventListener('scroll', ()=>{ scrollCue.classList.toggle('hidden', window.scrollY > 60); }, { passive:true });

  /* ---- 1b. PARCEIROS: monograma + espaço para a logo real (arrastar/clicar) ---- */
  $$('.brand-item').forEach(item=>{
    const ic = item.querySelector('i');
    const name = (item.querySelector('span')||{}).textContent || '';
    const initials = name.replace(/[^A-Za-z0-9\u00C0-\u00FF ]/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase() || '\u2022';
    if (ic){ const m=document.createElement('span'); m.className='brand-mono'; m.textContent=initials; ic.replaceWith(m); }
    const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    if (slug && !item.querySelector('image-slot')){
      const slot = document.createElement('image-slot');
      slot.id = 'logo-' + slug;                       // duplicatas do carrossel compartilham o mesmo id
      slot.className = 'brand-logo-slot';
      slot.setAttribute('shape','rect');
      slot.setAttribute('fit','contain');
      slot.setAttribute('placeholder', name);
      slot.title = 'Arraste ou clique para enviar a logo da ' + name;
      item.appendChild(slot);
      // marca o card quando a logo entra (mais compatível que :has)
      const sync = ()=> item.classList.toggle('has-logo', slot.hasAttribute('data-filled'));
      new MutationObserver(sync).observe(slot, { attributes:true, attributeFilter:['data-filled'] });
      setTimeout(sync, 400);
    }
  });

  /* ---- 1c. CARDS DE SERVI\u00c7O: foto tem\u00e1tica (gradiente + \u00edcone) ---- */
  const svcThemes = [
    { g:'linear-gradient(135deg,#1f4fd4,#0a2a8a)' },
    { g:'linear-gradient(135deg,#0e8a6b,#0a4f6e)' },
    { g:'linear-gradient(135deg,#6b3fd4,#2a1c8a)' },
    { g:'linear-gradient(135deg,#0d6ec9,#0a3a8a)' },
    { g:'linear-gradient(135deg,#2a6fd6,#1a3a7a)' },
    { g:'linear-gradient(135deg,#1aa06b,#0a5a4a)' }
  ];
  $$('.emp-svc-card').forEach((card,i)=>{
    const photo = card.querySelector('.emp-svc-photo');
    if (!photo) return;
    photo.style.background = svcThemes[i % svcThemes.length].g;
    const shine = document.createElement('div'); shine.className = 'svc-shine';
    photo.appendChild(shine);                  // brilho fica por cima (sweep no hover)
    const num = document.createElement('div'); num.className = 'emp-svc-num';
    num.textContent = ('0' + (i + 1)).slice(-2);
    photo.appendChild(num);                     // número do serviço (01..06)
  });
  // rótulo da foto = título do card (re-sincroniza quando o idioma muda)
  window.refreshSvcPhotoLabels = function(){
    $$('.emp-svc-card').forEach(card=>{
      const lbl = card.querySelector('.emp-svc-photo > span');
      const title = card.querySelector('.emp-svc-title');
      if (lbl && title) lbl.textContent = title.textContent;
    });
  };
  window.refreshSvcPhotoLabels();

  // imagens temáticas nos cards "Por que a aiCare para a sua empresa"
  $$('.emp-diff-card').forEach((card,i)=>{
    if (card.querySelector('.diff-photo')) return;
    const iconEl = card.querySelector('i.ti');
    const iconClass = iconEl ? iconEl.className : 'ti ti-photo';
    const photo = document.createElement('div'); photo.className = 'diff-photo';
    photo.style.background = svcThemes[i % svcThemes.length].g;
    const wm = document.createElement('i'); wm.className = 'svc-watermark ' + iconClass;
    photo.appendChild(wm);
    card.insertBefore(photo, card.firstChild);
  });

  /* ============================================================
     2. TÍTULOS palavra-a-palavra (só nos .split-anim)
     ============================================================ */
  if (!reduce){
    $$('.split-anim').forEach(el=>{
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map(w=>`<span class="split-word"><span>${w}</span></span>`).join(' ');
      $$('.split-word > span', el).forEach((s,i)=>{ s.style.transitionDelay = (i*0.06)+'s'; });
    });
  }

  /* ============================================================
     3. REVEAL determinístico por posição (rect)
     ============================================================ */
  const revealEls = $$('[data-anim], [data-stagger], .split-anim');
  function ensureVisible(el){
    // Failsafe: se a transição não completar (timeline pausada/erro), garante visível
    // — transition:none evita ficar congelado no meio de uma transição.
    el.style.transition = 'none'; el.style.opacity = '1'; el.style.filter = 'none'; el.style.transform = 'none';
    if (el.hasAttribute('data-stagger')) Array.from(el.children).forEach(c=>{ c.style.transition='none'; c.style.opacity='1'; c.style.filter='none'; c.style.transform='none'; });
    $$('.split-word > span', el).forEach(s=>{ s.style.transition='none'; s.style.opacity='1'; s.style.filter='none'; s.style.transform='none'; });
  }
  function revealInView(){
    const trigger = window.innerHeight * 0.92;
    for (let i=revealEls.length-1; i>=0; i--){
      const el = revealEls[i];
      const r = el.getBoundingClientRect();
      if (r.top < trigger && r.bottom > 0){
        if (el.hasAttribute('data-stagger')){
          Array.from(el.children).forEach((c,j)=>{ c.style.transitionDelay = (j*0.08)+'s'; });
        }
        el.classList.add('anim-in');
        setTimeout(()=>ensureVisible(el), 1500);   // trava o estado final
        revealEls.splice(i,1);
      }
    }
  }

  /* ============================================================
     4. TILT 3D — cartões reagem ao cursor
     ============================================================ */
  if (!reduce && canHover){
    const MAX = 9;
    $$('.tilt').forEach(card=>{
      let raf=null, ry=0, rx=0, gx=50, gy=50;
      function apply(){ card.style.setProperty('--ry', ry.toFixed(2)+'deg'); card.style.setProperty('--rx', rx.toFixed(2)+'deg'); card.style.setProperty('--gx', gx+'%'); card.style.setProperty('--gy', gy+'%'); raf=null; }
      card.addEventListener('pointermove', e=>{
        const r = card.getBoundingClientRect();
        const px = (e.clientX-r.left)/r.width, py = (e.clientY-r.top)/r.height;
        ry = (px-0.5)*2*MAX; rx = -(py-0.5)*2*MAX; gx = px*100; gy = py*100;
        card.classList.add('tilting');
        if (!raf) raf = requestAnimationFrame(apply);
      });
      card.addEventListener('pointerleave', ()=>{ card.classList.remove('tilting'); ry=rx=0; card.style.setProperty('--ry','0deg'); card.style.setProperty('--rx','0deg'); });
    });
  }

  /* ============================================================
     5. SPOTLIGHT que segue o cursor
     ============================================================ */
  if (!reduce){
    $$('.spotlight').forEach(sec=>{
      sec.addEventListener('pointermove', e=>{ const r=sec.getBoundingClientRect(); sec.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%'); sec.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%'); });
      sec.addEventListener('pointerenter', ()=>sec.classList.add('lit'));
      sec.addEventListener('pointerleave', ()=>sec.classList.remove('lit'));
    });
  }

  /* ============================================================
     6. BOTÃO MAGNÉTICO
     ============================================================ */
  if (!reduce && canHover){
    $$('.magnetic').forEach(btn=>{
      const STR = 0.26;
      btn.addEventListener('pointermove', e=>{ const r=btn.getBoundingClientRect(); btn.style.transform=`translate(${(e.clientX-(r.left+r.width/2))*STR}px, ${(e.clientY-(r.top+r.height/2))*STR}px)`; });
      btn.addEventListener('pointerleave', ()=>{ btn.style.transform=''; });
    });
  }

  /* ============================================================
     7. CONTADORES ao entrar na tela (data-count)
     ============================================================ */
  const counters = $$('[data-count]');
  // O HTML traz o número final (para buscadores sem JavaScript); a animação começa do zero, como antes.
  counters.forEach(el => { el.textContent = '0'; });
  function runCounters(){
    const trigger = window.innerHeight * 0.85;
    for (let i=counters.length-1; i>=0; i--){
      const el = counters[i], r = el.getBoundingClientRect();
      if (r.top < trigger && r.bottom > 0){
        const target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', dur = 1800, start = performance.now();
        (function tick(now){ const p=Math.min((now-start)/dur,1); el.textContent = Math.round((1-Math.pow(1-p,3))*target)+suffix; if(p<1) requestAnimationFrame(tick); })(start);
        counters.splice(i,1);
      }
    }
  }

  /* ============================================================
     8. SCROLL LOOP — reveals + parallax + showcase 3D pinado
     ============================================================ */
  const parallaxEls = $$('[data-parallax]');
  const showcase = document.querySelector('.showcase');
  const device   = document.querySelector('.showcase-device');
  const stage    = document.querySelector('.showcase-stage');
  const svcCards = $$('.emp-svc-card');

  /* ---- COMO FUNCIONA (PF): iPhone 3D pinado ---- */
  const cfScroll   = document.getElementById('cfPhoneScroll');
  const cfPin      = cfScroll && cfScroll.querySelector('.cf-phone-pin');
  const cfWrap     = document.getElementById('cfIphoneWrap');
  const cfPhone    = document.getElementById('cfIphone');
  const cfGlow     = cfScroll && cfScroll.querySelector('.cf-phone-glow');
  const cfPanels   = cfScroll ? $$('.cf-panel', cfScroll) : [];
  const cfScreens  = cfScroll ? $$('.cf-screen', cfScroll) : [];
  const cfProgress = cfScroll ? $$('#cfProgress span') : [];
  const cfSides = [1, -1, 1];          // passo 1 direita, 2 esquerda, 3 direita
  let cfActiveIdx = -1;
  function cfSideAt(t){
    const dwell = 0.6;
    const i = Math.min(Math.floor(t), 2);
    const f = Math.min(Math.max(t - i, 0), 1);
    const cur = cfSides[i], nxt = cfSides[Math.min(i + 1, 2)];
    if (f < dwell) return cur;
    const k = (f - dwell) / (1 - dwell), e = k * k * (3 - 2 * k);
    return cur + (nxt - cur) * e;
  }
  function cfSetActive(idx){
    if (idx === cfActiveIdx) return;
    cfActiveIdx = idx;
    cfPanels.forEach(p => p.classList.toggle('active', +p.dataset.step === idx));
    cfScreens.forEach((s, i) => s.classList.toggle('active', i === idx));
    cfProgress.forEach((s, i) => s.classList.toggle('active', i === idx));
  }
  function paintCfPhone(){
    if (!cfScroll || !cfWrap || !cfPhone) return;
    if (cfScroll.offsetParent === null) return;          // escondido (aba Empresa)
    const staticMode = reduce || window.matchMedia('(max-width:820px)').matches;
    cfScroll.classList.toggle('cf-static', staticMode);
    if (staticMode){
      cfWrap.style.transform = ''; cfPhone.style.transform = '';
      cfPanels.forEach(p => p.classList.add('active'));
      cfScreens.forEach((s, i) => s.classList.toggle('active', i === 0));
      cfProgress.forEach((s, i) => s.classList.toggle('active', i === 0));
      cfActiveIdx = -1;
      return;
    }
    const vh = window.innerHeight;
    const rect = cfScroll.getBoundingClientRect();
    const total = Math.max(cfScroll.offsetHeight - vh, 1);
    const p = Math.min(Math.max(-rect.top / total, 0), 1);
    const seg = p * 3;
    const side = cfSideAt(seg);
    const w = cfPin ? cfPin.clientWidth : vh;
    const maxShift = Math.min(w * 0.27, 300);
    const tx = side * maxShift;
    const ry = -side * 15;
    const rx = 3 + Math.sin(p * Math.PI * 2) * 1.5;
    cfWrap.style.transform = `translateX(${tx.toFixed(1)}px)`;
    cfPhone.style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    if (cfGlow) cfGlow.style.transform = `translateX(${(tx * 0.55).toFixed(1)}px)`;
    cfSetActive(Math.min(2, Math.floor(seg + 0.0001)));
  }

  /* ---- COMO FUNCIONA (EMPRESA): notebook 3D que abre ---- */
  const ltScroll  = document.getElementById('cfLaptopScroll');
  const ltPin     = ltScroll && ltScroll.querySelector('.cf-laptop-pin');
  const ltLaptop  = document.getElementById('cfLaptop');
  const ltLid     = document.getElementById('cfLtLid');
  const ltScene   = ltScroll && ltScroll.querySelector('.cf-lt-scene');
  const ltGlow    = ltScroll && ltScroll.querySelector('.cf-laptop-glow');
  const ltScreens = ltScroll ? $$('.cf-lt-screen', ltScroll) : [];
  const ltProg    = ltScroll ? $$('#cfLtProgress span') : [];
  let ltActiveIdx = -1;
  function ltSetActive(idx){
    if (idx === ltActiveIdx) return;
    ltActiveIdx = idx;
    ltScreens.forEach((s,i)=> s.classList.toggle('active', i === idx));
    ltProg.forEach((s,i)=> s.classList.toggle('active', i === idx));
  }
  function paintCfLaptop(){
    if (!ltScroll || !ltLaptop || !ltLid) return;
    if (ltScroll.offsetParent === null) return;              // escondido (aba PF)
    const staticMode = reduce || window.matchMedia('(max-width:760px)').matches;
    ltScroll.classList.toggle('cf-static', staticMode);
    if (staticMode){
      ltLid.style.transform = ''; ltLaptop.style.transform = '';
      ltSetActive(0);
      return;
    }
    const vh = window.innerHeight;
    const rect = ltScroll.getBoundingClientRect();
    const total = Math.max(ltScroll.offsetHeight - vh, 1);
    // começa a contar assim que o notebook entra no centro da viewport (não só quando gruda no topo)
    const start = vh * 0.9;
    const p = Math.min(Math.max((start - rect.top) / (total + start), 0), 1);
    // fase 1: abrir a tampa (0 → 0.26)
    const openRaw = Math.min(p / 0.26, 1);
    const open = openRaw * openRaw * (3 - 2 * openRaw);       // smoothstep
    const lidAngle = -90 + 90 * open;                         // -90 (fechado) → 0 (aberto)
    ltLid.style.transform = `rotateX(${lidAngle.toFixed(2)}deg)`;
    const lift = (1 - open) * 40;
    ltLaptop.style.transform = `translateY(${lift.toFixed(1)}px)`;
    if (ltGlow) ltGlow.style.opacity = (0.25 + open * 0.75).toFixed(2);
    // fase 2: passos (0.30 → 1.0)
    const stepP = Math.min(Math.max((p - 0.30) / 0.70, 0), 1);
    ltSetActive(Math.min(2, Math.floor(stepP * 2.999)));
  }

  /* ---- visibilidade por público (PF x Empresa) ---- */
  function applyAudienceSections(tab){
    $$('[data-audience]').forEach(el=>{ el.style.display = (el.dataset.audience===tab) ? '' : 'none'; });
  }
  // estado inicial: lê qual painel está visível
  const initTab = (document.getElementById('panel-pf') && document.getElementById('panel-pf').classList.contains('visible')) ? 'pf' : 'emp';
  applyAudienceSections(initTab);
  // intercepta a troca de aba do site
  if (typeof window.switchTab === 'function'){
    const _switchTab = window.switchTab;
    window.switchTab = function(tab){ _switchTab(tab); applyAudienceSections(tab); setTimeout(onScroll,40); };
  }

  function paintShowcase(){
    const vh = window.innerHeight;
    parallaxEls.forEach(el=>{ const speed=parseFloat(el.dataset.parallax)||0.2; const r=el.getBoundingClientRect(); const center=r.top+r.height/2-vh/2; el.style.transform=`translate3d(0, ${(-center*speed).toFixed(1)}px, 0)`; });
    if (showcase && device){
      const rect = showcase.getBoundingClientRect();
      const total = Math.max(showcase.offsetHeight - vh, 1);
      let p = Math.min(Math.max((-rect.top)/total, 0), 1);
      const rotY = (p-0.5)*48, rotX = (0.5-p)*12, scale = 0.84 + Math.sin(Math.min(p,1)*Math.PI*0.92)*0.3;
      device.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      if (stage) stage.classList.toggle('lit', p>0.04 && p<0.98);
    }
    // entrada escalonada dos cards "O que fazemos" (uma vez só, sem onda)
    if (svcCards.length){
      const tg = vh * 0.9;
      svcCards.forEach((card,i)=>{
        if (card.classList.contains('svc-in')) return;
        const r = card.getBoundingClientRect();
        if (r.top < tg && r.bottom > 0){
          card.style.transitionDelay = (i*0.09)+'s';
          card.classList.add('svc-in');
        }
      });
    }
  }

  let ticking = false;
  function onScroll(){
    revealInView();            // determinístico, fora do rAF
    runCounters();
    if (reduce || ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{ paintShowcase(); paintCfPhone(); paintCfLaptop(); ticking=false; });
  }

  window.addEventListener('scroll', onScroll, { passive:true });
  window.addEventListener('resize', onScroll, { passive:true });
  // execuções iniciais (cobre conteúdo já visível e capturas)
  onScroll();
  setTimeout(onScroll, 60);
  setTimeout(onScroll, 300);
  window.addEventListener('load', onScroll);
  // failsafe: garante que os cards apareçam mesmo se o scroll não disparar
  setTimeout(()=>svcCards.forEach(c=>c.classList.add('svc-in')), 1800);
})();
