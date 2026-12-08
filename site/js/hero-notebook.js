/* ============================================================
   aiCare — Hero: ativo de TI + rede holográfica de serviços
   Notebook montado no centro. Ciclo infinito destacando cada
   serviço, com pulso de luz até o notebook e painel flutuante.
   ============================================================ */
(function(){
  if (document.querySelector('.hero-cine')) return; /* hero cinematográfico: rede holográfica desativada */
  const net = document.getElementById('holoNet');
  const nodesWrap = document.getElementById('holoNodes');
  const svg = document.getElementById('holoLinks');
  const nb = document.getElementById('holoNb');
  if (!net || !nodesWrap || !svg || !nb) return;

  const wrapper = document.querySelector('.hero-wrapper');
  const panel   = document.getElementById('holoPanel');
  const hpIcon  = document.getElementById('hpIcon');
  const hpName  = document.getElementById('hpName');
  const hpDesc  = document.getElementById('hpDesc');
  const finale  = document.getElementById('holoFinale');
  const particlesWrap = document.getElementById('holoParticles');
  const kbd = document.getElementById('nbKeyboard');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // teclado
  if (kbd && !kbd.childElementCount){
    let html = ''; [14,14,13,12,10].forEach(n=>{ for(let i=0;i<n;i++) html += '<span class="nb-key"></span>'; });
    kbd.innerHTML = html;
  }

  // ---- serviços (i18n interno) ----
  const SERVICES = [
    { icon:'ti-world-search',   short:'Procurement',    reaction:'',          pt:['Global IT Procurement','Sourcing internacional e multimarcas.'],            en:['Global IT Procurement','International, multi-brand sourcing.'],        es:['Global IT Procurement','Sourcing internacional y multimarca.'] },
    { icon:'ti-truck-delivery', short:'Supply Chain',   reaction:'',          pt:['Supply Chain','Operações corporativas globais.'],                            en:['Supply Chain','Global corporate operations.'],                        es:['Supply Chain','Operaciones corporativas globales.'] },
    { icon:'ti-user-plus',      short:'Onboarding',     reaction:'ready',     pt:['Employee Onboarding','Configuração para novo colaborador.'],                 en:['Employee Onboarding','Setup for a new employee.'],                     es:['Employee Onboarding','Configuración para nuevo colaborador.'] },
    { icon:'ti-refresh',        short:'Lifecycle',      reaction:'lifecycle', pt:['Lifecycle Management','Gestão completa do ativo.'],                          en:['Lifecycle Management','Full asset management.'],                       es:['Lifecycle Management','Gestión completa del activo.'] },
    { icon:'ti-database',       short:'Storage',        reaction:'',          pt:['Storage & Inventory','Estoque e inventário inteligente.'],                   en:['Storage & Inventory','Smart storage and inventory.'],                  es:['Storage & Inventory','Almacenamiento e inventario inteligente.'] },
    { icon:'ti-shield-lock',    short:'Secure Erase',   reaction:'erase',     pt:['Secure Data Erasure','Blancco Certified.'],                                  en:['Secure Data Erasure','Blancco Certified.'],                            es:['Secure Data Erasure','Blancco Certified.'] },
    { icon:'ti-certificate-2',  short:'Certificates',   reaction:'cert',      pt:['Certificados','Laudos e certificados auditáveis.'],                          en:['Certificates','Auditable reports and certificates.'],                  es:['Certificados','Informes y certificados auditables.'] },
    { icon:'ti-arrow-back-up',  short:'Recovery',       reaction:'restore',   pt:['Device Recovery','Recuperação e reintegração de ativos.'],                   en:['Device Recovery','Asset recovery and reintegration.'],                 es:['Device Recovery','Recuperación y reintegración de activos.'] },
    { icon:'ti-recycle',        short:'Recycling',      reaction:'recycle',   pt:['Responsible Recycling','Descarte responsável e seguro.'],                    en:['Responsible Recycling','Responsible, secure disposal.'],               es:['Responsible Recycling','Descarte responsable y seguro.'] },
    { icon:'ti-leaf',           short:'Sustainability', reaction:'sustain',   pt:['Sustainability','Economia circular e ESG.'],                                 en:['Sustainability','Circular economy and ESG.'],                          es:['Sustainability','Economía circular y ESG.'] },
    { icon:'ti-shredder',       short:'Destruction',    reaction:'',          pt:['Secure Destruction','Destruição segura de ativos.'],                         en:['Secure Destruction','Secure asset destruction.'],                      es:['Secure Destruction','Destrucción segura de activos.'] },
    { icon:'ti-world',          short:'Global Support', reaction:'global',    pt:['Global Support','Operação e suporte em escala global.'],                     en:['Global Support','Operations and support at global scale.'],            es:['Global Support','Operación y soporte a escala global.'] },
  ];
  const FINALE = { pt:'Um parceiro. Todas as etapas do ciclo de vida dos seus ativos de TI.',
                   en:'One partner. Every stage of your IT asset lifecycle.',
                   es:'Un socio. Cada etapa del ciclo de vida de tus activos de TI.' };

  function lang(){ const b = document.querySelector('.lang-btn.active'); return (b && b.dataset.lang) || 'pt'; }
  function txt(s){ return s[lang()] || s.pt; }

  // ---- construir nós + linhas ----
  const nodeEls = [];
  const baseLines = [];
  let glowLine, pulseDot;

  function buildDom(){
    nodesWrap.innerHTML = '';
    svg.innerHTML = '';
    nodeEls.length = 0; baseLines.length = 0;

    SERVICES.forEach((s,i)=>{
      const line = document.createElementNS(NS,'line');
      line.setAttribute('class','holo-link-base');
      svg.appendChild(line); baseLines.push(line);

      const node = document.createElement('div');
      node.className = 'holo-node';
      node.innerHTML = `<span class="hn-dot"><i class="ti ${s.icon}"></i></span><span class="hn-label">${s.short}</span>`;
      nodesWrap.appendChild(node); nodeEls.push(node);
    });

    glowLine = document.createElementNS(NS,'line');
    glowLine.setAttribute('class','holo-link-glow');
    svg.appendChild(glowLine);
    pulseDot = document.createElementNS(NS,'circle');
    pulseDot.setAttribute('class','holo-pulse');
    pulseDot.setAttribute('r','3.4');
    svg.appendChild(pulseDot);
  }

  let cx, cy, pos = [];
  function layout(){
    const w = net.clientWidth, h = net.clientHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    cx = w/2; cy = h/2;
    const rx = Math.min(w*0.42, 320);
    const ry = Math.min(h*0.45, 250);
    pos = [];
    const N = SERVICES.length;
    for (let i=0;i<N;i++){
      const ang = (-90 + i*(360/N)) * Math.PI/180;
      const x = cx + rx*Math.cos(ang);
      const y = cy + ry*Math.sin(ang);
      pos.push({x,y});
      const node = nodeEls[i];
      node.style.left = x+'px';
      node.style.top  = y+'px';
      const line = baseLines[i];
      // linha em "L" (circuito): do nó, horizontal até perto do centro, depois vertical
      line.setAttribute('x1', x); line.setAttribute('y1', y);
      line.setAttribute('x2', cx); line.setAttribute('y2', cy);
    }
  }

  buildDom();
  layout();
  requestAnimationFrame(()=>{ layout(); requestAnimationFrame(layout); });
  window.addEventListener('load', layout);
  window.addEventListener('resize', layout);
  if (window.ResizeObserver){
    const ro = new ResizeObserver(()=> layout());
    ro.observe(net);
  }

  // ---- partículas ESG ----
  if (particlesWrap && !particlesWrap.childElementCount){
    for (let i=0;i<16;i++){
      const p = document.createElement('span');
      p.style.left = '50%'; p.style.top = '50%'; p.style.marginLeft='-3.5px'; p.style.marginTop='-3.5px';
      particlesWrap.appendChild(p);
      const r = 70 + Math.random()*90;
      const dur = 5000 + Math.random()*5000;
      const dir = Math.random()>.5 ? 1 : -1;
      const start = Math.random()*360;
      if (p.animate){
        p.animate(
          [{transform:`rotate(${start}deg) translateX(${r}px)`},{transform:`rotate(${start+360*dir}deg) translateX(${r}px)`}],
          {duration:dur, iterations:Infinity, easing:'linear'}
        );
      }
    }
  }

  // ---- rótulos re-render em troca de idioma ----
  document.querySelectorAll('.lang-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> setTimeout(()=>{
      SERVICES.forEach((s,i)=>{ const lbl = nodeEls[i].querySelector('.hn-label'); if (lbl) lbl.textContent = s.short; });
    }, 30));
  });

  // ---- notebook: sway idle + parallax ----
  let ry = -16, swayT = 0, swayAmp = 6, swayAmpTarget = 6;
  let mx = 0, my = 0, cmx = 0, cmy = 0;
  function compose(){
    const rx = 8 + cmy*7;
    const sway = Math.sin(swayT/2000) * swayAmp;
    nb.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + sway + cmx*8).toFixed(2)}deg)`;
  }
  net.addEventListener('pointermove', e=>{
    const r = net.getBoundingClientRect();
    mx = ((e.clientX-r.left)/r.width - 0.5)*2;
    my = -((e.clientY-r.top)/r.height - 0.5)*2;
  });
  net.addEventListener('pointerleave', ()=>{ mx=0; my=0; });

  // ---- ciclo de destaque ----
  const HOLD = 3200, GAP = 260, FINALE_MS = 4200;
  let phase = 'run', idx = -1, tPhase = 0, last = performance.now();
  let activeReaction = '';

  function setActive(i){
    nodeEls.forEach((n,k)=> n.classList.toggle('active', k===i));
    const s = SERVICES[i], t = txt(s);
    if (hpIcon){ hpIcon.className = 'ti ' + s.icon; }
    if (hpName) hpName.textContent = t[0];
    if (hpDesc) hpDesc.textContent = t[1];
    if (panel) panel.classList.add('show');
    // reação do notebook
    activeReaction = s.reaction;
    net.setAttribute('data-reaction', s.reaction || '');
    swayAmpTarget = (s.reaction === 'lifecycle') ? 26 : 6;
    // linha ativa acesa
    baseLines.forEach((l,k)=> l.style.stroke = k===i ? 'rgba(79,124,255,.5)' : '');
    if (glowLine){
      glowLine.setAttribute('x1', pos[i].x); glowLine.setAttribute('y1', pos[i].y);
      glowLine.setAttribute('x2', cx);       glowLine.setAttribute('y2', cy);
      glowLine.style.opacity = '.9';
    }
  }
  function clearActive(){
    nodeEls.forEach(n=> n.classList.remove('active'));
    if (panel) panel.classList.remove('show');
    if (glowLine) glowLine.style.opacity = '0';
    if (pulseDot) pulseDot.style.opacity = '0';
    net.setAttribute('data-reaction','');
    swayAmpTarget = 6;
    baseLines.forEach(l=> l.style.stroke = '');
  }
  function showFinale(on){
    nodeEls.forEach(n=> n.classList.toggle('lit', on));
    baseLines.forEach(l=> l.style.stroke = on ? 'rgba(79,124,255,.4)' : '');
    if (finale){ finale.textContent = txt({pt:FINALE.pt,en:FINALE.en,es:FINALE.es}); finale.classList.toggle('show', on); }
  }

  // estado estático
  if (reduce){
    setActive(0);
    compose();
    return;
  }

  function visible(){
    if (!wrapper) return true;
    const r = wrapper.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }

  function tick(now){
    const dt = Math.min(now - last, 60); last = now;
    if (visible()){
      // sway + parallax suavizados
      swayT += dt;
      swayAmp += (swayAmpTarget - swayAmp)*0.04;
      cmx += (mx - cmx)*0.06; cmy += (my - cmy)*0.06;
      compose();

      tPhase += dt;
      if (phase === 'run'){
        if (idx < 0){ idx = 0; setActive(0); tPhase = 0; }
        // pulso viajando do nó ao centro
        if (pulseDot && idx >= 0){
          const k = ((tPhase % 1100) / 1100);
          const p = pos[idx];
          pulseDot.setAttribute('cx', (p.x + (cx-p.x)*k).toFixed(1));
          pulseDot.setAttribute('cy', (p.y + (cy-p.y)*k).toFixed(1));
          pulseDot.style.opacity = '1';
        }
        if (tPhase >= HOLD){
          clearActive();
          idx++;
          if (idx >= SERVICES.length){ phase='finale'; tPhase=0; showFinale(true); }
          else { phase='gap'; tPhase=0; }
        }
      } else if (phase === 'gap'){
        if (tPhase >= GAP){ setActive(idx); phase='run'; tPhase=0; }
      } else if (phase === 'finale'){
        if (tPhase >= FINALE_MS){ showFinale(false); idx=-1; phase='run'; tPhase=0; }
      }
    } else { last = now; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  window.__holoNet = { setActive, clearActive, showFinale, layout };
})();
