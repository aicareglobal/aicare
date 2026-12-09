// <video-slot> — espaço de vídeo preenchível pelo usuário (arrastar-e-soltar).
// Mesmo espírito do <image-slot>, mas guarda o arquivo de vídeo localmente no
// navegador (IndexedDB) — vídeos são grandes demais para o sidecar JSON.
// O vídeo toca em loop, mudo e sem controles (autoplay). Persiste por `id`.
//
// Atributos:
//   id           Chave de persistência (obrigatória para lembrar o vídeo).
//   placeholder  Texto do estado vazio.
//   poster       (opcional) imagem exibida enquanto vazio/carregando.
//   src          (opcional) URL de vídeo inicial/fallback.
(() => {
  const DB = 'aicareVideoSlots', STORE = 'v';
  const ACCEPT = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'];

  function openDB() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function idbGet(k) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
      t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error);
    });
  }
  async function idbSet(k, v) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k);
      t.onsuccess = () => res(); t.onerror = () => rej(t.error);
    });
  }
  async function idbDel(k) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const t = db.transaction(STORE, 'readwrite').objectStore(STORE).delete(k);
      t.onsuccess = () => res(); t.onerror = () => rej(t.error);
    });
  }

  // Baixa o vídeo só quando ele chega perto da tela e pausa quando sai (economiza dados no celular).
  function lazyVideo(v, carregar) {
    let carregado = false;
    const tocar = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (!('IntersectionObserver' in window)) { carregar(); tocar(); return; }
    new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (it.isIntersecting) { if (!carregado) { carregado = true; carregar(); } tocar(); }
        else if (carregado) v.pause();
      });
    }, { rootMargin: '300px 200px' }).observe(v);
  }
  window.aicareLazyVideo = lazyVideo;

  // Carrossel de serviços: antes, os 6 vídeos baixavam juntos e disputavam a conexão.
  // Agora baixa primeiro o do card da frente, depois os vizinhos, um de cada vez.
  const filas = new WeakMap();
  function filaCarrossel(track, slot, v, src) {
    let f = filas.get(track);
    if (!f) {
      f = { itens: [], perto: false, visivel: false, baixando: null };
      filas.set(track, f);
      const tocar = (x) => { const p = x.play(); if (p && p.catch) p.catch(() => {}); };
      const ordem = () => {
        const cards = Array.from(track.querySelectorAll('.emp-svc-card'));
        const n = cards.length, a = Math.max(0, cards.findIndex(c => c.classList.contains('is-active')));
        const dist = (it) => { const i = cards.indexOf(it.slot.closest('.emp-svc-card')); const d = Math.abs(i - a); return Math.min(d, n - d); };
        return f.itens.filter(it => !it.pedido).sort((x, y) => dist(x) - dist(y));
      };
      f.proximo = () => {
        if (!f.perto || f.baixando) return;
        const it = ordem()[0];
        if (!it) return;
        it.pedido = true; f.baixando = it;
        let feito = false;
        const fim = () => { if (feito) return; feito = true; f.baixando = null; if (f.visivel) tocar(it.v); f.proximo(); };
        it.v.preload = 'auto';
        it.v.addEventListener('canplaythrough', fim, { once: true });
        it.v.addEventListener('error', fim, { once: true });
        setTimeout(fim, 6000); // conexão muito lenta: não trava a fila
        it.v.src = it.src;
        if (f.visivel) tocar(it.v);
      };
      const ok = 'IntersectionObserver' in window;
      if (ok) {
        // começa a baixar um pouco antes de a seção aparecer
        new IntersectionObserver((e) => { if (e[0].isIntersecting && !f.perto) { f.perto = true; f.proximo(); } }, { rootMargin: '600px 0px' }).observe(track);
        // toca só com a seção na tela; pausa fora dela
        new IntersectionObserver((e) => {
          f.visivel = e[0].isIntersecting;
          f.itens.forEach(it => { if (!it.pedido) return; f.visivel ? tocar(it.v) : it.v.pause(); });
        }).observe(track);
        // se a pessoa pula para um card que ainda não baixou, ele passa na frente
        new MutationObserver(() => {
          const ativo = track.querySelector('.emp-svc-card.is-active');
          const it = ativo && f.itens.find(x => x.slot.closest('.emp-svc-card') === ativo);
          if (it && !it.pedido && f.perto) { it.pedido = true; it.v.preload = 'auto'; it.v.src = it.src; if (f.visivel) tocar(it.v); }
        }).observe(track, { attributes: true, subtree: true, attributeFilter: ['class'] });
      } else { f.perto = f.visivel = true; }
    }
    f.itens.push({ slot, v, src });
    if (f.perto) f.proximo();
  }

  class VideoSlot extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      this.style.display = this.style.display || 'block';
      this.style.overflow = 'hidden';
      // No site publicado (locked): só o vídeo, sem campo de arquivo nem clique,
      // e o arquivo só baixa quando o cartão chega perto da tela.
      if (this.hasAttribute('locked') && this.getAttribute('src')) return this._buildLocked();
      this.style.cursor = 'pointer';

      this._video = document.createElement('video');
      Object.assign(this._video, { muted: true, loop: true, autoplay: true, playsInline: true });
      this._video.setAttribute('muted', ''); this._video.setAttribute('playsinline', '');
      Object.assign(this._video.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%',
        objectFit: 'cover', display: 'none', background: '#0a1024'
      });
      this.appendChild(this._video);

      this._ph = document.createElement('div');
      Object.assign(this._ph.style, {
        position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '8px', textAlign: 'center',
        padding: '14px', color: 'rgba(255,255,255,.75)', font: "600 12px/1.4 'Inter',sans-serif",
        border: '1.5px dashed rgba(255,255,255,.35)', borderRadius: 'inherit',
        background: this.getAttribute('poster') ? `center/cover no-repeat url("${this.getAttribute('poster')}")` : 'transparent',
        transition: 'border-color .2s, background .2s'
      });
      const cap = this.getAttribute('placeholder') || 'Arraste um vídeo';
      this._ph.innerHTML = `<i class="ti ti-movie" style="font-size:26px;opacity:.85"></i><span>${cap}</span><span style="font-size:10px;opacity:.6;font-weight:500">clique ou solte um vídeo (mp4/webm)</span>`;
      this.appendChild(this._ph);

      // botão trocar/remover (aparece quando preenchido, no hover)
      this._tools = document.createElement('div');
      Object.assign(this._tools.style, {
        position: 'absolute', right: '8px', bottom: '8px', display: 'none', gap: '6px', zIndex: '7'
      });
      this._tools.innerHTML = `
        <button data-act="swap" title="Trocar vídeo" style="all:unset;cursor:pointer;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(10,16,36,.7);color:#fff;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.2)"><i class="ti ti-refresh" style="font-size:15px"></i></button>
        <button data-act="del" title="Remover" style="all:unset;cursor:pointer;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(10,16,36,.7);color:#fff;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.2)"><i class="ti ti-trash" style="font-size:15px"></i></button>`;
      this.appendChild(this._tools);

      this._input = document.createElement('input');
      this._input.type = 'file'; this._input.accept = 'video/*'; this._input.style.display = 'none';
      this.appendChild(this._input);

      // eventos
      this.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-act]');
        if (btn) { e.stopPropagation();
          if (btn.dataset.act === 'del') return this._clear();
          return this._input.click();
        }
        this._input.click();
      });
      this._input.addEventListener('change', () => {
        const f = this._input.files && this._input.files[0];
        if (f) this._accept(f);
        this._input.value = '';
      });
      ['dragenter', 'dragover'].forEach(ev => this.addEventListener(ev, (e) => {
        e.preventDefault(); this._ph.style.borderColor = '#4F7CFF';
      }));
      ['dragleave', 'drop'].forEach(ev => this.addEventListener(ev, (e) => {
        e.preventDefault(); this._ph.style.borderColor = 'rgba(255,255,255,.35)';
      }));
      this.addEventListener('drop', (e) => {
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this._accept(f);
      });
      this.addEventListener('mouseenter', () => { if (this._filled && !this.hasAttribute('locked')) this._tools.style.display = 'flex'; });
      this.addEventListener('mouseleave', () => { this._tools.style.display = 'none'; });

      // carregar do IndexedDB ou src inicial
      this._load();
    }

    _buildLocked() {
      const v = this._video = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      Object.assign(v.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', background: '#0a1024' });
      // capa (primeiro quadro do vídeo): aparece na hora, no lugar da caixa escura
      if (this.getAttribute('poster')) v.poster = this.getAttribute('poster');
      this.appendChild(v);
      const src = this.getAttribute('src');
      // vídeos do carrossel de serviços: entram na fila (um de cada vez, o da frente primeiro)
      const track = this.closest('.emp-svc-track');
      if (track) return filaCarrossel(track, this, v, src);
      lazyVideo(v, () => { v.src = src; });
    }

    async _load() {
      if (this.id) {
        try {
          const blob = await idbGet(this.id);
          if (blob) return this._show(URL.createObjectURL(blob));
        } catch (_) {}
      }
      const src = this.getAttribute('src');
      if (src) this._show(src);
    }

    _accept(file) {
      if (!file.type.startsWith('video/') && !ACCEPT.includes(file.type)) {
        alert('Envie um arquivo de vídeo (mp4, webm, mov).');
        return;
      }
      if (this.id) idbSet(this.id, file).catch(() => {});
      this._show(URL.createObjectURL(file));
    }

    _show(url) {
      this._video.src = url;
      this._video.style.display = 'block';
      this._ph.style.display = 'none';
      this._filled = true;
      const p = this._video.play(); if (p && p.catch) p.catch(() => {});
    }

    _clear() {
      if (this.id) idbDel(this.id).catch(() => {});
      this._video.removeAttribute('src'); this._video.load();
      this._video.style.display = 'none';
      this._ph.style.display = 'flex';
      this._tools.style.display = 'none';
      this._filled = false;
    }
  }
  if (!customElements.get('video-slot')) customElements.define('video-slot', VideoSlot);
})();
