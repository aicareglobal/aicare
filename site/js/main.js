/* ============================================================
   aiCare - LÓGICA DO SITE
   Tradução (pt/en/es) × público (pf/emp) - dados em js/i18n.js (window.I18N)
   ============================================================ */
// localStorage pode não existir ou dar erro (navegação privada, página dentro de iframe): o site segue funcionando
let currentLang = (function(){ try { return localStorage.getItem('aicare_lang'); } catch(e){ return null; } })() || 'pt';
if (!window.I18N[currentLang]) currentLang = 'pt';
let currentTab  = 'emp';
function L(){ return window.I18N[currentLang]; }

/* ===================== CONTEÚDO POR PÚBLICO ===================== */
function applyAudience(tab){
  currentTab = tab;
  document.body.classList.toggle('aud-emp', tab === 'emp');
  requestAnimationFrame(updateEmpBand);
  const aud = L().audience;
  Object.keys(aud).forEach(id=>{
    const el = document.getElementById(id);
    if (el) el.textContent = aud[id][tab];
  });
  renderComoFunciona(tab);
  renderFaq(tab);
}

/* ===================== STRINGS ESTÁTICAS (data-t / data-t-html) ===================== */
function applyStaticStrings(){
  const ui = L().ui;
  document.querySelectorAll('[data-t]').forEach(el=>{
    const k = el.getAttribute('data-t');
    if (ui[k] != null) el.textContent = ui[k];
  });
  document.querySelectorAll('[data-t-html]').forEach(el=>{
    const k = el.getAttribute('data-t-html');
    if (ui[k] != null) el.innerHTML = ui[k];
  });
  document.querySelectorAll('[data-t-ph]').forEach(el=>{
    const k = el.getAttribute('data-t-ph');
    if (ui[k] != null) el.setAttribute('placeholder', ui[k]);
  });
  document.querySelectorAll('[data-t-aria]').forEach(el=>{
    const k = el.getAttribute('data-t-aria');
    if (ui[k] != null) el.setAttribute('aria-label', ui[k]);
  });
}

/* ===================== COMO FUNCIONA ===================== */
function renderComoFunciona(tab){
  const data = L().cf[tab];
  if (!data) return;
  const intro = document.getElementById('cfIntro');
  const steps = document.getElementById('cfSteps');
  const cta = document.getElementById('cfCta');
  if (intro) intro.textContent = data.intro;
  if (steps) steps.innerHTML = data.steps.map((s,i)=>`
    <div class="cf-step reveal visible">
      <div class="cf-step-num">0${i+1}</div>
      <div class="cf-step-icon"><i class="ti ${s.icon}"></i></div>
      <h3 class="cf-step-title">${s.title}</h3>
      <p class="cf-step-desc">${s.desc}</p>
    </div>`).join('');
  if (cta) cta.innerHTML = `<i class="ti ti-brand-whatsapp"></i> ${data.cta}`;

  // Painéis do iPhone 3D (sempre conteúdo PF, no idioma atual)
  const pfSteps = L().cf.pf.steps;
  document.querySelectorAll('#cfPhoneScroll .cf-panel').forEach((panel,i)=>{
    const s = pfSteps[i]; if (!s) return;
    const t = panel.querySelector('.cf-panel-title');
    const d = panel.querySelector('.cf-panel-desc');
    if (t) t.textContent = s.title;
    if (d) d.textContent = s.desc;
  });

  // Telas + legenda do notebook 3D (conteúdo EMPRESA, idioma atual)
  const empSteps = L().cf.emp.steps;
  document.querySelectorAll('#cfJourney .cfj-step').forEach((el,i)=>{
    const s = empSteps[i]; if (!s) return;
    el.querySelector('.cfj-title').textContent = s.title;
    el.querySelector('.cfj-desc').textContent = s.desc;
  });
  document.querySelectorAll('#cfLaptopScroll .cf-lt-screen').forEach((scr,i)=>{
    const s = empSteps[i]; if (!s) return;
    const t = scr.querySelector('.cf-lt-s-title');
    const d = scr.querySelector('.cf-lt-s-desc');
    if (t) t.textContent = s.title;
    if (d) d.textContent = s.desc;
  });
}

/* Destaques (bullets) dos cards "O que fazemos pela sua empresa" */
function renderSvcPoints(){
  const pts = L().svcPoints || [];
  document.querySelectorAll('.emp-svc-card').forEach((card,i)=>{
    const body = card.querySelector('.emp-svc-body');
    if (!body) return;
    let ul = body.querySelector('.emp-svc-points');
    if (!ul){ ul = document.createElement('ul'); ul.className = 'emp-svc-points'; ul.dataset.svc = i; body.appendChild(ul); }
    const arr = pts[i] || [];
    ul.innerHTML = arr.map(t=>`<li><i class="ti ti-circle-check"></i><span>${t}</span></li>`).join('');
  });
}

/* ===================== FAQ ===================== */
function renderFaq(tab){
  const list = document.getElementById('faqList');
  if (!list) return;
  list.innerHTML = L().faq[tab].map((item, i) => `
    <div class="faq-item">
      <div class="faq-question" onclick="toggleFaq(this)">
        <span class="faq-q-text">${item.q}</span>
        <div class="faq-icon"><i class="ti ti-plus"></i></div>
      </div>
      <div class="faq-answer"><div class="faq-answer-inner">${item.a}</div></div>
    </div>
  `).join('');
}

function toggleFaq(el){
  const answer = el.nextElementSibling;
  const isOpen = el.classList.contains('open');
  document.querySelectorAll('#faqList .faq-question.open').forEach(q => {
    q.classList.remove('open');
    q.nextElementSibling.classList.remove('open');
  });
  if (!isOpen){
    el.classList.add('open');
    answer.classList.add('open');
  }
}

function switchTab(tab){
  const panels = { pf: 'panel-pf', emp: 'panel-emp' };
  Object.keys(panels).forEach(key => {
    const el = document.getElementById(panels[key]);
    if (el) el.classList.toggle('visible', key === tab);
  });
  applyAudience(tab);
  document.querySelectorAll('.review-card[data-audience]').forEach(c => c.classList.toggle('hidden-audience', c.dataset.audience !== tab));
  const formFloatBtn = document.getElementById('formFloatBtn');
  if (formFloatBtn) formFloatBtn.classList.toggle('show', tab === 'emp');
  markActiveAudienceBtn(tab);
  setTimeout(()=>{ if (typeof refreshInfArrows === 'function') refreshInfArrows(); window.dispatchEvent(new Event('scroll')); }, 60);
}
/* destaca o botão da aba ativa (mesma lógica dos botões de idioma) */
function markActiveAudienceBtn(tab){
  document.querySelectorAll('.hero-cta-choice[data-target-tab]').forEach(b => {
    b.classList.toggle('outline', b.getAttribute('data-target-tab') !== tab);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  markActiveAudienceBtn(currentTab);
  const formFloatBtn = document.getElementById('formFloatBtn');
  if (formFloatBtn) formFloatBtn.classList.toggle('show', currentTab === 'emp');
  document.querySelectorAll('.review-card[data-audience]').forEach(c => c.classList.toggle('hidden-audience', c.dataset.audience !== currentTab));
});

// Botão "Empresa" do Hero rola até o bloco Produtos. O de "Pessoa Física" é um link para o site de pessoa física (abre fora).
document.querySelectorAll('.hero-cta-choice[data-target-tab]').forEach(btn=>{
  btn.addEventListener('click', e=>{
    e.preventDefault();
    switchTab(btn.dataset.targetTab);
    document.getElementById('produtos').scrollIntoView({ behavior:'smooth', block:'start' });
  });
});

/* Carrossel "O que fazemos pela sua empresa" — coverflow 3D em vidro
   Card central à frente, vizinhos em perspectiva; clique no central expande. */
function initSvcCarousel(P){
  const car = document.getElementById(P.car);
  const stage = document.getElementById(P.stage);
  if (!car || !stage) return;
  const cards = Array.from(car.querySelectorAll('.emp-svc-card'));
  const n = cards.length;
  if (!n) return;
  const accents = P.accents;
  const $ = id => document.getElementById(id);
  const countEl = $(P.count), titleEl = $(P.title), thumb = $(P.thumb);
  const dotsEl = $(P.dots), prog = $(P.prog), ambient = $(P.ambient);
  const playBtn = stage.querySelector('[data-svc="play"]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 5500;
  let active = 0, open = false, playing = !reduce, hover = false, visible = false, t0 = performance.now(), elapsed = 0, raf = null;
  const pad = v => ('0' + v).slice(-2);

  cards.forEach((c, i) => {
    c.classList.remove('is-active');
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'svc-close'; x.setAttribute('aria-label', 'Fechar');
    x.innerHTML = '<i class="ti ti-x"></i>';
    x.addEventListener('click', ev => { ev.stopPropagation(); setOpen(false); });
    c.appendChild(x);
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'svc-dot'; d.setAttribute('aria-label', pad(i + 1));
    d.addEventListener('click', () => go(i));
    dotsEl.appendChild(d);
  });
  const dots = Array.from(dotsEl.children);

  function layout(){
    const w = car.clientWidth;
    const cw = cards[0].offsetWidth || 300;
    const gap = Math.min(cw * 0.62, w * 0.24);
    cards.forEach((c, i) => {
      let d = i - active;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const a = Math.abs(d);
      c.classList.toggle('is-active', d === 0);
      c.classList.toggle('is-side', a === 1);
      if (open && d !== 0){
        c.style.transform = `translate(-50%,-50%) translateX(${d * gap * 1.4}px) translateZ(-420px) rotateY(${-d * 30}deg) scale(.7)`;
        c.style.opacity = '0';
        c.style.pointerEvents = 'none';
        c.style.zIndex = 1;
        return;
      }
      const z = -a * 170, rot = Math.max(-40, Math.min(40, -d * 32)), sc = d === 0 ? 1 : 1 - a * 0.07;
      c.style.transform = d === 0 && open
        ? 'translate(-50%,-50%)'
        : `translate(-50%,-50%) translateX(${d * gap}px) translateZ(${z}px) rotateY(${rot}deg) scale(${sc})`;
      c.style.opacity = a > 2 ? '0' : '1';
      c.style.setProperty('--dim', a === 0 ? 0 : a === 1 ? .38 : .62);
      c.style.pointerEvents = a > 2 ? 'none' : 'auto';
      c.style.zIndex = 10 - a;
    });
    const t = cards[active].querySelector('.emp-svc-title');
    const ic = cards[active].querySelector('.emp-svc-icon i');
    titleEl.textContent = t ? t.textContent : '';
    if (ic) thumb.innerHTML = '<i class="' + ic.className + '"></i>';
    thumb.style.background = accents[active % accents.length];
    countEl.textContent = pad(active + 1) + ' / ' + pad(n);
    dots.forEach((d, i) => d.classList.toggle('on', i === active));
    ambient.style.setProperty('--svc-accent', accents[active % accents.length]);
  }

  function go(i){
    active = (i + n) % n;
    elapsed = 0; t0 = performance.now();
    layout();
  }
  function setOpen(v){
    open = v;
    car.classList.toggle('svc-open', v);
    stage.classList.toggle('svc-open', v);
    layout();
  }
  function setPlaying(v){
    playing = v;
    playBtn.innerHTML = v ? '<i class="ti ti-player-pause-filled"></i>' : '<i class="ti ti-player-play-filled"></i>';
    playBtn.setAttribute('aria-label', v ? 'Pausar' : 'Reproduzir');
    t0 = performance.now() - elapsed;
  }

  // relógio da reprodução automática (pausa com mouse em cima, card aberto ou fora da tela)
  function tick(now){
    raf = requestAnimationFrame(tick);
    const running = playing && !hover && !open && visible && !document.hidden;
    if (!running){ t0 = now - elapsed; return; }
    elapsed = now - t0;
    prog.style.transform = 'scaleX(' + Math.min(1, elapsed / DURATION) + ')';
    if (elapsed >= DURATION) go(active + 1);
  }
  raf = requestAnimationFrame(tick);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .35 }).observe(stage);

  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-svc]');
    if (!b) return;
    const a = b.dataset.svc;
    if (a === 'prev') go(active - 1);
    else if (a === 'next') go(active + 1);
    else if (a === 'play') setPlaying(!playing);
  });

  // cliques nos cards: lateral = navega; central = abre. Com o card aberto, o conteúdo
  // (inclusive o slot de vídeo) volta a responder normalmente.
  let dragMoved = false;
  cards.forEach((c, i) => {
    c.addEventListener('click', e => {
      if (e.target.closest('.svc-close')) return;
      if (open && i === active) return;
      e.preventDefault(); e.stopPropagation();
      if (dragMoved) return;
      if (i === active) setOpen(true); else go(i);
    }, true);
  });
  stage.addEventListener('click', e => {
    if (open && !e.target.closest('.emp-svc-card') && !e.target.closest('.svc-bar')) setOpen(false);
  });

  // arrastar / deslizar
  let sx = 0, sy = 0, down = false;
  car.addEventListener('pointerdown', e => { if (open) return; down = true; dragMoved = false; sx = e.clientX; sy = e.clientY; });
  window.addEventListener('pointermove', e => { if (down && Math.abs(e.clientX - sx) > 8 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) dragMoved = true; });
  window.addEventListener('pointerup', e => {
    if (!down) return; down = false;
    const dx = e.clientX - sx;
    if (dragMoved && Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
    setTimeout(() => { dragMoved = false; }, 0);
  });

  car.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight'){ go(active + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft'){ go(active - 1); e.preventDefault(); }
    else if (e.key === 'Enter' && !open){ setOpen(true); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; });

  window.addEventListener('resize', layout);
  (window.__svcLayouts = window.__svcLayouts || []).push(layout);
  window.refreshSvcCarousel = () => window.__svcLayouts.forEach(f => f()); // títulos mudam com o idioma / aba
  setPlaying(playing);
  layout();
  setTimeout(layout, 400);
}
initSvcCarousel({ car:'empSvcCarousel', stage:'empSvcStage', count:'empSvcCount', title:'svcBarTitle', thumb:'svcBarThumb', dots:'svcBarDots', prog:'svcBarProgress', ambient:'svcAmbient',
  accents:['#1f4fd4','#0e8a6b','#6b3fd4','#0d6ec9','#2a6fd6','#1aa06b'] });
initSvcCarousel({ car:'pfSvcCarousel', stage:'pfSvcStage', count:'pfSvcCount', title:'pfSvcBarTitle', thumb:'pfSvcBarThumb', dots:'pfSvcBarDots', prog:'pfSvcBarProgress', ambient:'pfSvcAmbient',
  accents:['#1f4fd4','#185FA5','#3b6fd6','#0d6ec9','#2a6fd6','#1f4fd4','#185FA5','#3b6fd6','#0d6ec9'] });
(function(){
  const orig = window.switchTab;
  if (typeof orig === 'function') window.switchTab = function(){ const r = orig.apply(this, arguments); requestAnimationFrame(() => window.refreshSvcCarousel && window.refreshSvcCarousel()); return r; };
})();

/* Influenciadores parceiros - lista + carrossel arrastável */
const influencers = [
  'Ferrugem','Jade Picon','Leo Picon','DJ Matt-D','@anahirodrighero','@laisbianchessi',
  'matuê','@oficialeddy','@euteto','Sofia Espanha','Vanessa Lopes','Whindersson Nunes',
  '@amandaferreira0','@hotwiu30','@thais',"Let's Gossip",'@marcosbaronii','@odanielpax',
  '@mcdaniell','@val.negra','@ninatercarolli','@jonathasgroscove','@francocaio',
  '@lucasmineiromma','@brunomagri','@lucaneta10'
];
const infPalette = ['#185FA5','#0d1f6e','#3b6fb0','#2b3650','#1e4e8c'];
function renderInfluencers(){
  const track = document.getElementById('infTrack');
  if (!track) return;
  track.innerHTML = influencers.map((n,i)=>{
    const id = 'inf-' + i;
    return `<div class="inf-card reveal visible"><image-slot id="${id}" class="inf-avatar-slot" shape="circle" fit="cover" placeholder="Foto" style="width:62px;height:62px"></image-slot><div class="inf-name">${n}</div></div>`;
  }).join('');
}
renderInfluencers();

let refreshInfArrows = ()=>{};
(function initInfCarousel(){
  const car = document.getElementById('infCarousel');
  if (!car) return;
  const arrows = document.querySelectorAll('.inf-nav .inf-arrow');
  function step(){ const card = car.querySelector('.inf-card'); return (card ? card.getBoundingClientRect().width + 12 : 128) * 3; }
  function updateArrows(){
    const maxScroll = car.scrollWidth - car.clientWidth - 2;
    arrows.forEach(a=>{
      const dir = parseInt(a.dataset.dir);
      if (dir < 0) a.disabled = car.scrollLeft <= 2;
      else a.disabled = car.scrollLeft >= maxScroll;
    });
  }
  refreshInfArrows = updateArrows;
  arrows.forEach(a=>{
    a.addEventListener('click', ()=>{ car.scrollBy({ left: parseInt(a.dataset.dir) * step(), behavior:'smooth' }); });
  });
  car.addEventListener('scroll', updateArrows, { passive:true });
  let down=false, startX=0, startScroll=0, moved=false;
  car.addEventListener('mousedown', e=>{ down=true; moved=false; startX=e.pageX; startScroll=car.scrollLeft; car.classList.add('dragging'); });
  window.addEventListener('mousemove', e=>{ if(!down) return; const dx=e.pageX-startX; if(Math.abs(dx)>4) moved=true; car.scrollLeft=startScroll-dx; });
  window.addEventListener('mouseup', ()=>{ if(down){ down=false; car.classList.remove('dragging'); } });
  car.addEventListener('click', e=>{ if(moved){ e.preventDefault(); e.stopPropagation(); } }, true);
  updateArrows();
  window.addEventListener('resize', updateArrows);
})();

// Scroll reveal
const observer = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if (entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, { threshold:0.12, rootMargin:'0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el,i)=>{
  el.style.transitionDelay = (i % 4) * 0.07 + 's';
  observer.observe(el);
});

/* ============================================================
   HERO - i18n, typewriter, contador e canvas
   ============================================================ */
function applyLang(lang){
  currentLang = lang;
  try { localStorage.setItem('aicare_lang', lang); } catch(e){}
  document.documentElement.lang = (lang === 'pt') ? 'pt-BR' : lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  const t = L().hero;
  { const sub = document.querySelector('[data-i18n="subtitle"]'); if (sub.textContent !== t.subtitle) sub.textContent = t.subtitle; }   // só troca se mudou: não repinta a primeira tela à toa
  document.querySelector('[data-i18n="ctaPf"]').lastChild.textContent = ' ' + t.ctaPf;
  document.querySelector('[data-i18n="ctaEmp"]').lastChild.textContent = ' ' + t.ctaEmp;
  document.querySelector('[data-i18n="stat1"]').textContent = t.stat1;
  document.querySelector('[data-i18n="stat2"]').textContent = t.stat2;
  document.querySelector('[data-i18n="stat3"]').textContent = t.stat3;
  applyStaticStrings();          // todo o texto estático do site
  renderSvcPoints();             // bullets dos cards de serviço
  applyAudience(currentTab);     // re-renderiza painéis/cf/faq no idioma atual
  if (typeof window.refreshSvcPhotoLabels === 'function') window.refreshSvcPhotoLabels();
  if (typeof window.refreshSvcCarousel === 'function') window.refreshSvcCarousel();
  typeTitle(t.title);
}
document.querySelectorAll('.lang-btn').forEach(btn=>{
  btn.addEventListener('click', () => applyLang(btn.dataset.lang));
});

const heroTitle = document.getElementById('heroTitle');
let twTimeout;
function typeTitle(titleObj){
  clearTimeout(twTimeout);
  const full = titleObj.pre + titleObj.highlight;
  const highlightStart = titleObj.pre.length;
  let i = 0;
  heroTitle.innerHTML = '<span class="tw-cursor"></span>';
  (function typeChar(){
    if (i <= full.length){
      const plain = full.slice(0, Math.min(i, highlightStart));
      const highlighted = i > highlightStart ? full.slice(highlightStart, i) : '';
      heroTitle.innerHTML = plain +
        (highlighted ? `<span class="highlight">${highlighted}</span>` : '') +
        '<span class="tw-cursor"></span>';
      i++;
      twTimeout = setTimeout(typeChar, 42);
    }
  })();
}

function countUp(el, target, suffix, duration=3200){
  const start = performance.now();
  function update(now){
    const progress = Math.min((now-start)/duration, 1);
    const eased = 1 - Math.pow(1-progress, 3);
    el.textContent = Math.round(eased*target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}
function initCounters(){
  const nums = document.querySelectorAll('.hero-stats .stat-num');
  nums.forEach(el => countUp(el, parseInt(el.dataset.target), el.dataset.suffix));
}

const menuBtn = document.getElementById('menuBtn');
const navPanel = document.getElementById('navPanel');
const navOverlay = document.getElementById('navOverlay');
const navClose = document.getElementById('navClose');
function openNav(){ navPanel.classList.add('open'); navOverlay.classList.add('open'); }
function closeNav(){ navPanel.classList.remove('open'); navOverlay.classList.remove('open'); }
menuBtn.addEventListener('click', openNav);
navClose.addEventListener('click', closeNav);
navOverlay.addEventListener('click', closeNav);
navPanel.querySelectorAll('a').forEach(a=>{
  a.addEventListener('click', e=>{
    e.preventDefault();
    closeNav();
    document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior:'smooth', block:'start' });
  });
});

const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W, H;
function resize(){ W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
window.addEventListener('resize', resize);

const DOT_COUNT = 170;
const dots = [];
const GOLDEN_ANGLE = 137.5 * Math.PI / 180;
for (let i = 0; i < DOT_COUNT; i++){
  const t = i / DOT_COUNT;
  const angle = i * GOLDEN_ANGLE;
  const radius = 0.22 + Math.sqrt(t) * 0.78;
  const x = 0.5 + Math.cos(angle) * radius * 0.56;
  const y = 0.5 + Math.sin(angle) * radius * 0.62;
  dots.push({ x: Math.min(Math.max(x,-0.04),1.04), y: Math.min(Math.max(y,-0.04),1.04), phase: Math.random()*Math.PI*2, speed: 0.6+Math.random()*0.8, r: 1.1+Math.random()*1.1 });
}

function makeRoute(){
  const a = dots[Math.floor(Math.random()*dots.length)];
  const b = dots[Math.floor(Math.random()*dots.length)];
  return { x1:a.x, y1:a.y, x2:b.x, y2:b.y, t:0, speed: 0.00032+Math.random()*0.00022, cooldown:0, curX:a.x, curY:a.y };
}
const ROUTE_COUNT = 12;
const routes = Array.from({length: ROUTE_COUNT}, makeRoute);

function bezier(p0,p1,p2,t){ return (1-t)*(1-t)*p0 + 2*(1-t)*t*p1 + t*t*p2; }

/* silhueta de avião (vista de cima) - formato jato estilizado, asas em delta, cauda pequena */
const PLANE_SCALE = 0.95;
const PLANE_POINTS = [
  [15,0],[1,-2],[-3,-11],[-7,-2.2],[-9,-4.5],[-12,-2],
  [-12,2],[-9,4.5],[-7,2.2],[-3,11],[1,2]
];
function drawPlane(ctx){
  ctx.beginPath();
  PLANE_POINTS.forEach(([x,y], i)=>{
    const px = x*PLANE_SCALE, py = y*PLANE_SCALE;
    i===0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py);
  });
  ctx.closePath();
  ctx.fill();
}

let mouseX = -1, mouseY = -1;
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
});
canvas.addEventListener('mouseleave', () => { mouseX = -1; mouseY = -1; });

const HOVER_RADIUS = 46;
function redirectRoute(r){
  const dx = r.curX - (mouseX / W);
  const dy = r.curY - (mouseY / H);
  const len = Math.sqrt(dx*dx + dy*dy) || 0.001;
  const dirX = dx/len, dirY = dy/len;
  const dist = 0.35 + Math.random()*0.4;
  let x2 = r.curX + dirX*dist + (Math.random()-0.5)*0.15;
  let y2 = r.curY + dirY*dist + (Math.random()-0.5)*0.15;
  x2 = Math.min(Math.max(x2,0.03),0.97);
  y2 = Math.min(Math.max(y2,0.03),0.97);
  r.x1 = r.curX; r.y1 = r.curY; r.x2 = x2; r.y2 = y2;
  r.t = 0; r.speed = 0.00034+Math.random()*0.0002; r.cooldown = 1.2;
}

let clock = 0;
function draw(){
  clock += 0.016;
  ctx.clearRect(0,0,W,H);
  for (let i=0;i<dots.length;i++){
    for (let j=i+1;j<dots.length;j++){
      const a=dots[i], b=dots[j];
      const dx=(a.x-b.x)*W, dy=(a.y-b.y)*H;
      const dist=Math.sqrt(dx*dx+dy*dy);
      if (dist<95){
        ctx.strokeStyle = `rgba(96,165,250,${(1-dist/95)*0.12})`;
        ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(a.x*W,a.y*H); ctx.lineTo(b.x*W,b.y*H); ctx.stroke();
      }
    }
  }
  dots.forEach(d=>{
    const pulse = 0.55 + Math.sin(clock*d.speed + d.phase)*0.35;
    ctx.fillStyle = `rgba(255,255,255,${0.25+pulse*0.35})`;
    ctx.beginPath(); ctx.arc(d.x*W,d.y*H,d.r,0,Math.PI*2); ctx.fill();
  });
  requestAnimationFrame(draw);
}
resize();
draw();
applyLang(currentLang);
// com a abertura da logo na tela, os contadores começam quando ela termina (js/intro.js)
if (!document.documentElement.classList.contains('intro-on')) initCounters();

/* faixa azul da aba Empresas: do topo do bloco até o fim do carrossel de serviços */
function updateEmpBand(){
  const b2 = document.getElementById('produtos'), st = document.getElementById('empSvcStage');
  if (!b2 || !st) return;
  const h = st.getBoundingClientRect().bottom - b2.getBoundingClientRect().top;
  b2.style.setProperty('--emp-band', Math.max(0, Math.round(h + 40)) + 'px');
}
window.addEventListener('resize', updateEmpBand, { passive:true });
window.addEventListener('load', updateEmpBand);
if ('ResizeObserver' in window){
  const ro = new ResizeObserver(updateEmpBand);
  const p = document.getElementById('panel-emp'); if (p) ro.observe(p);
}
updateEmpBand();

/* Como funciona (Empresas): balões entram em sequência ao chegar na tela */
(function(){
  const j = document.getElementById('cfJourney');
  if (!j) return;
  if (!('IntersectionObserver' in window)) { j.classList.add('in'); return; }
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting){ j.classList.add('in'); io.disconnect(); } }, { threshold:.25 });
  io.observe(j);
})();

/* Depoimentos: carrossel contínuo deslizando para a direita.
   A faixa é feita de duas metades iguais (a animação anda exatamente meia faixa e recomeça sem emenda).
   Cada metade tem cópias suficientes para cobrir telas de até 2560px, então o carrossel
   já abre com a tela cheia de comentários, sem espaço vazio entrando pela esquerda. */
(function(){
  const track = document.getElementById('reviewsTrack');
  if (!track) return;
  const tab = (typeof currentTab !== 'undefined' && currentTab) || 'emp';
  const originals = Array.from(track.children).filter(c => !c.dataset.audience || c.dataset.audience.split(' ').includes(tab));
  Array.from(track.children).forEach(c => { if (!originals.includes(c)) c.remove(); });
  if (!originals.length) return;
  originals.forEach(c => { c.classList.remove('reveal'); c.classList.add('visible'); });

  const PASSO = 336;                       // largura do card (320px) + espaço (16px)
  const LARGURA_MAX = 2560;
  const setsPorMetade = Math.max(1, Math.ceil(LARGURA_MAX / (originals.length * PASSO)));
  for (let k = 1; k < setsPorMetade * 2; k++){
    originals.forEach(c => {
      const n = c.cloneNode(true);
      n.setAttribute('aria-hidden', 'true');   // leitores de tela leem só os originais
      track.appendChild(n);
    });
  }
  // mesma velocidade qualquer que seja a quantidade de comentários (~60px por segundo)
  const metade = setsPorMetade * originals.length * PASSO;
  track.style.setProperty('--rv-dur', Math.round(metade / 60) + 's');
})();
