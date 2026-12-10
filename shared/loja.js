/* ==========================================================================
   Pano e Papel — lógica compartilhada da loja (protótipo)
   Vitrine com filtros/ordenação, detalhes do produto com personalização,
   sacola persistida em localStorage, toast, menu mobile e animações.
   Cada opção de design chama PanoEPapel.iniciar({...}) com seus textos.
   ========================================================================== */
(function () {
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function iniciar(cfg) {
    const opts = Object.assign({ chave: 'pp-sacola', cardClass: '', opcao: '', textos: {} }, cfg);
    const T = Object.assign({
      adicionar: 'Adicionar',
      personalizar: 'Personalizar',
      sacola: 'Sua sacola',
      vazia: 'Sua sacola está vazia por enquanto.',
      finalizar: 'Finalizar pedido',
      todos: 'Todos',
      adicionado: 'adicionado à sacola',
      produtos: (n) => `${n} ${n === 1 ? 'peça' : 'peças'}`
    }, opts.textos);

    const porId = Object.fromEntries(PP.produtos.map((p) => [p.id, p]));
    const nomeCat = (id) => (PP.categorias.find((c) => c.id === id) || {}).nome || '';

    /* ---------- ilustrações declarativas: <div data-ilu="flor"></div> ---------- */
    $$('[data-ilu]').forEach((el) => el.insertAdjacentHTML('afterbegin', PP.ilustracao(el.dataset.ilu)));

    /* ---------- interface injetada: sacola, modal, toast, voltar ---------- */
    document.body.insertAdjacentHTML('beforeend', `
      <div class="pp-overlay" data-fechar></div>
      <aside class="sacola" aria-label="${esc(T.sacola)}" aria-hidden="true" tabindex="-1">
        <header class="sacola-topo">
          <h2>${esc(T.sacola)}</h2>
          <button type="button" class="pp-fechar" data-fechar aria-label="Fechar">&times;</button>
        </header>
        <div class="sacola-itens" data-sacola-itens></div>
        <footer class="sacola-rodape">
          <div class="sacola-linha"><span>Subtotal</span><strong data-subtotal>R$ 0,00</strong></div>
          <p class="sacola-nota">Frete e prazo calculados no checkout. Peças personalizadas entram em produção após a confirmação do pedido.</p>
          <button type="button" class="btn btn-primario btn-bloco" data-finalizar>${esc(T.finalizar)}</button>
          <button type="button" class="btn-texto" data-fechar>Continuar comprando</button>
        </footer>
      </aside>
      <div class="pp-modal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="pp-modal-nome">
        <div class="pp-modal-caixa">
          <button type="button" class="pp-fechar" data-fechar aria-label="Fechar">&times;</button>
          <div data-modal-conteudo></div>
        </div>
      </div>
      <div class="pp-toast" role="status" aria-live="polite"></div>
      ${opts.opcao ? `<a class="pp-voltar" href="../index.html">&larr; Opções &middot; <strong>${esc(opts.opcao)}</strong></a>` : ''}
    `);

    const sacolaEl = $('.sacola');
    const modalEl = $('.pp-modal');
    const toastEl = $('.pp-toast');
    let ultimoFoco = null;

    /* ---------- estado da sacola ---------- */
    let itens = [];
    try { itens = JSON.parse(localStorage.getItem(opts.chave)) || []; } catch (e) { itens = []; }
    itens = itens.filter((i) => porId[i.id]);

    const salvar = () => {
      try { localStorage.setItem(opts.chave, JSON.stringify(itens)); } catch (e) { /* modo privado */ }
      renderSacola();
    };

    function adicionar(id, qtd = 1, nota = '') {
      const chave = `${id}|${nota}`;
      const ex = itens.find((i) => i.chave === chave);
      if (ex) ex.qtd += qtd; else itens.push({ chave, id, qtd, nota });
      salvar();
      toast(`<strong>${esc(porId[id].nome)}</strong> ${T.adicionado}`, true);
      $$('[data-contador]').forEach((el) => { el.classList.remove('pulou'); void el.offsetWidth; el.classList.add('pulou'); });
    }

    function renderSacola() {
      const qtdTotal = itens.reduce((s, i) => s + i.qtd, 0);
      const subtotal = itens.reduce((s, i) => s + i.qtd * porId[i.id].preco, 0);
      $$('[data-contador]').forEach((el) => { el.textContent = qtdTotal; el.dataset.vazio = qtdTotal === 0; });
      $('[data-subtotal]').textContent = brl(subtotal);
      $('[data-finalizar]').disabled = qtdTotal === 0;

      const lista = $('[data-sacola-itens]');
      if (!itens.length) {
        lista.innerHTML = `<div class="sacola-vazia">${PP.ilustracao('flor')}<p>${esc(T.vazia)}</p></div>`;
        return;
      }
      lista.innerHTML = itens.map((i) => {
        const p = porId[i.id];
        return `
          <div class="sacola-item">
            <div class="sacola-thumb" style="--tom:${p.tom}">${PP.ilustracao(p.ilu)}</div>
            <div class="sacola-dados">
              <p class="sacola-nome">${esc(p.nome)}</p>
              ${i.nota ? `<p class="sacola-pers">“${esc(i.nota)}”</p>` : ''}
              <div class="qtd qtd-mini">
                <button type="button" data-item-qtd="-1" data-chave="${esc(i.chave)}" aria-label="Diminuir">&minus;</button>
                <span>${i.qtd}</span>
                <button type="button" data-item-qtd="1" data-chave="${esc(i.chave)}" aria-label="Aumentar">+</button>
              </div>
            </div>
            <div class="sacola-dir">
              <p class="sacola-preco">${brl(p.preco * i.qtd)}</p>
              <button type="button" class="btn-texto" data-remover="${esc(i.chave)}">Remover</button>
            </div>
          </div>`;
      }).join('');
    }

    /* ---------- vitrine ---------- */
    const grid = $('[data-grid]');
    let filtro = 'todos';
    let ordem = 'relevancia';

    function card(p) {
      const acao = p.personalizavel ? T.personalizar : T.adicionar;
      return `
        <article class="card ${opts.cardClass}" style="--tom:${p.tom}">
          <button type="button" class="card-media" data-abrir="${p.id}" aria-label="Ver detalhes: ${esc(p.nome)}">
            ${PP.ilustracao(p.ilu)}
            ${p.selo ? `<span class="card-selo">${esc(p.selo)}</span>` : ''}
          </button>
          <div class="card-info">
            <p class="card-cat">${esc(nomeCat(p.categoria))}</p>
            <h3 class="card-nome"><button type="button" data-abrir="${p.id}">${esc(p.nome)}</button></h3>
            <p class="card-preco">${brl(p.preco)}</p>
          </div>
          <button type="button" class="card-add" data-add="${p.id}" aria-label="${esc(acao)}: ${esc(p.nome)}">
            <span>${esc(acao)}</span>
          </button>
        </article>`;
    }

    function renderGrid() {
      if (!grid) return;
      let lista = PP.produtos.filter((p) => filtro === 'todos' || p.categoria === filtro);
      if (ordem === 'menor') lista = [...lista].sort((a, b) => a.preco - b.preco);
      if (ordem === 'maior') lista = [...lista].sort((a, b) => b.preco - a.preco);
      grid.innerHTML = lista.map(card).join('');
      $$('[data-grid-total]').forEach((el) => (el.textContent = T.produtos(lista.length)));
      $$('[data-filtro]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === filtro));
    }

    $$('[data-filtros]').forEach((box) => {
      box.innerHTML = [{ id: 'todos', nome: T.todos }, ...PP.categorias]
        .map((c) => `<button type="button" class="filtro" data-filtro="${c.id}" aria-pressed="false">${esc(c.nome)}</button>`)
        .join('');
    });

    const ordemEl = $('[data-ordem]');
    if (ordemEl) ordemEl.addEventListener('change', () => { ordem = ordemEl.value; renderGrid(); });

    /* ---------- modal de produto ---------- */
    function abrirProduto(id) {
      const p = porId[id];
      if (!p) return;
      $('[data-modal-conteudo]').innerHTML = `
        <div class="pp-modal-grid">
          <div class="pp-modal-media" style="--tom:${p.tom}">${PP.ilustracao(p.ilu)}</div>
          <form class="pp-modal-info" data-form-produto="${p.id}">
            <p class="card-cat">${esc(nomeCat(p.categoria))}</p>
            <h2 id="pp-modal-nome" class="pp-modal-nome">${esc(p.nome)}</h2>
            <p class="pp-modal-preco">${brl(p.preco)}</p>
            <p class="pp-modal-desc">${esc(p.desc)}</p>
            <ul class="pp-modal-lista">
              <li>Feito à mão no ateliê</li>
              <li>Produção em até ${esc(p.prazo)}</li>
              ${p.personalizavel ? '<li>Personalizado para a sua festa</li>' : '<li>Pronta entrega a confirmar</li>'}
            </ul>
            ${p.personalizavel ? `
              <label class="campo">
                <span>${esc(p.personalizavel)}</span>
                <input name="nota" required maxlength="120" autocomplete="off" placeholder="Escreva aqui">
              </label>` : ''}
            <div class="pp-modal-acoes">
              <div class="qtd">
                <button type="button" data-qtd="-1" aria-label="Diminuir">&minus;</button>
                <input name="qtd" value="1" inputmode="numeric" aria-label="Quantidade" readonly>
                <button type="button" data-qtd="1" aria-label="Aumentar">+</button>
              </div>
              <button type="submit" class="btn btn-primario">Adicionar à sacola</button>
            </div>
          </form>
        </div>`;
      abrir(modalEl);
      const campo = $('input[name="nota"]', modalEl);
      (campo || $('[type="submit"]', modalEl)).focus();
    }

    /* ---------- abrir / fechar painéis ---------- */
    function abrir(el) {
      ultimoFoco = document.activeElement;
      fechar(true);
      el.setAttribute('aria-hidden', 'false');
      document.body.classList.add('pp-travado', el === sacolaEl ? 'pp-sacola-aberta' : 'pp-modal-aberto');
      if (el === sacolaEl) sacolaEl.focus();
    }
    function fechar(silencioso) {
      [sacolaEl, modalEl].forEach((el) => el.setAttribute('aria-hidden', 'true'));
      document.body.classList.remove('pp-travado', 'pp-sacola-aberta', 'pp-modal-aberto');
      if (!silencioso && ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    }

    let toastTimer;
    function toast(html, comAcao) {
      toastEl.innerHTML = `<span>${html}</span>${comAcao ? '<button type="button" data-abrir-sacola>Ver sacola</button>' : ''}`;
      toastEl.classList.add('visivel');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('visivel'), 3200);
    }

    /* ---------- delegação de eventos ---------- */
    document.addEventListener('click', (e) => {
      if (e.target === modalEl) return fechar();
      const t = e.target.closest('button, a, .pp-overlay');
      if (!t) return;

      if (t.closest('.nav') && !t.matches('[data-menu]') && document.body.classList.contains('menu-aberto')) {
        document.body.classList.remove('menu-aberto');
        $$('[data-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      }

      if (t.matches('[data-abrir]')) return abrirProduto(t.dataset.abrir);
      if (t.matches('[data-add]')) {
        const p = porId[t.dataset.add];
        return p.personalizavel ? abrirProduto(p.id) : adicionar(p.id);
      }
      if (t.matches('[data-filtro]')) { filtro = t.dataset.filtro; return renderGrid(); }
      if (t.matches('[data-ir-categoria]')) {
        e.preventDefault();
        filtro = t.dataset.irCategoria;
        renderGrid();
        const loja = $('#loja');
        if (loja) loja.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (t.matches('[data-abrir-sacola]')) { e.preventDefault(); toastEl.classList.remove('visivel'); return abrir(sacolaEl); }
      if (t.matches('[data-fechar]')) return fechar();
      if (t.matches('[data-qtd]')) {
        const inp = $('input[name="qtd"]', modalEl);
        inp.value = Math.max(1, Math.min(50, +inp.value + +t.dataset.qtd));
        return;
      }
      if (t.matches('[data-item-qtd]')) {
        const it = itens.find((i) => i.chave === t.dataset.chave);
        if (it) { it.qtd += +t.dataset.itemQtd; if (it.qtd < 1) itens = itens.filter((i) => i !== it); salvar(); }
        return;
      }
      if (t.matches('[data-remover]')) { itens = itens.filter((i) => i.chave !== t.dataset.remover); return salvar(); }
      if (t.matches('[data-finalizar]')) {
        return toast('Protótipo: aqui entra o checkout (frete, pagamento e confirmação).');
      }
      if (t.matches('[data-menu]')) {
        const aberto = document.body.classList.toggle('menu-aberto');
        t.setAttribute('aria-expanded', aberto);
      }
    });

    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.matches('[data-form-produto]')) {
        e.preventDefault();
        const dados = new FormData(form);
        adicionar(form.dataset.formProduto, +dados.get('qtd') || 1, (dados.get('nota') || '').trim());
        fechar();
      } else if (form.matches('[data-news]')) {
        e.preventDefault();
        form.reset();
        toast('Obrigada! Você vai receber as novidades do ateliê.');
      } else if (form.matches('[data-contato]')) {
        e.preventDefault();
        form.reset();
        toast('Mensagem enviada! O ateliê responde em até 2 dias úteis.');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('pp-travado')) fechar();
    });

    /* ---------- cabeçalho, revelar ao rolar, ano ---------- */
    const aoRolar = () => document.body.classList.toggle('rolou', window.scrollY > 12);
    window.addEventListener('scroll', aoRolar, { passive: true });
    aoRolar();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entradas) => {
        entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visivel'); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      $$('[data-revelar]').forEach((el) => io.observe(el));
    } else {
      $$('[data-revelar]').forEach((el) => el.classList.add('visivel'));
    }

    $$('[data-ano]').forEach((el) => (el.textContent = new Date().getFullYear()));

    renderGrid();
    renderSacola();
  }

  window.PanoEPapel = { iniciar, brl };
})();
