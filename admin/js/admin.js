/* ==========================================================================
   Pano e Papel · Painel administrativo (protótipo visual)
   Navegação por hash (#visao, #pedidos, #produtos, #instagram, #mensagens).
   Os dados vêm de js/dados.js + catálogo da loja e ficam salvos no
   localStorage só para a demonstração. Na versão real, cada ação
   marcada com "API:" vira uma chamada ao backend.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  function quando(iso, comHora = true) {
    const d = new Date(iso);
    const hoje = new Date();
    const dias = Math.round((new Date(hoje.toDateString()) - new Date(d.toDateString())) / 864e5);
    const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (dias === 0) return comHora ? `hoje, ${hora}` : hora;
    if (dias === 1) return comHora ? `ontem, ${hora}` : 'ontem';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
  }
  function dataLonga(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
  }
  function diasAte(iso) {
    if (!iso) return '';
    const d = Math.round((new Date(`${iso}T12:00:00`) - new Date(new Date().toDateString() + ' 12:00')) / 864e5);
    if (d < 0) return 'já passou';
    if (d === 0) return 'é hoje!';
    return `em ${plural(d, 'dia', 'dias')}`;
  }

  /* ---------- ícones ---------- */
  const ICONES = {
    casa: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    sacola: '<path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    etiqueta: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    camera: '<rect x="3" y="6.5" width="18" height="13.5" rx="3"/><circle cx="12" cy="13" r="3.8"/><path d="M8.5 6.5 10 4h4l1.5 2.5"/>',
    carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    externo: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    desfazer: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/>',
    sair: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="m10 16 4-4-4-4"/><path d="M14 12H4"/>',
    lapis: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13 7 4 4"/>',
    lixo: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/>',
    busca: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    esq: '<path d="m15 6-6 6 6 6"/>',
    dir: '<path d="m9 6 6 6-6 6"/>',
    fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
    whats: '<path d="M4 20l1.4-4A8 8 0 1 1 8.3 18.6L4 20Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5Z"/>',
    imprimir: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>',
    sync: '<path d="M20 8a8 8 0 0 0-14.5-2.5L4 8"/><path d="M4 4v4h4"/><path d="M4 16a8 8 0 0 0 14.5 2.5L20 16"/><path d="M20 20v-4h-4"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    baixar: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'
  };
  const ico = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONES[n] || ''}</svg>`;

  /* ---------- estado ---------- */
  const CHAVE = 'pp-admin-v1';
  const MAX_INSTA = 6;
  const MAX_FOTOS = 8;
  const STATUS = { novo: 'Novo', producao: 'Em produção', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado' };
  const STATUS_MSG = { nova: 'Nova', respondida: 'Respondida', arquivada: 'Arquivada' };
  const CATS = Object.fromEntries(PP.categorias.map((c) => [c.id, c.nome]));
  const SELOS = ['', 'Novo', 'Mais pedido', 'Peça única', 'Promoção'];

  function inicial() {
    return {
      produtos: PP.produtos.map((p) => ({
        id: p.id, nome: p.nome, categoria: p.categoria, preco: p.preco, promo: null,
        ilu: p.ilu, tom: p.tom, desc: p.desc, prazo: parseInt(p.prazo, 10) || 5,
        personalizavel: p.personalizavel || '', selo: p.selo || '', ativo: true, fotos: []
      })),
      pedidos: clone(ADMIN_DADOS.pedidos),
      mensagens: clone(ADMIN_DADOS.mensagens),
      insta: clone(ADMIN_DADOS.insta),
      instaSync: null
    };
  }

  let E = null;
  try { E = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { E = null; }
  if (!E || !Array.isArray(E.produtos)) E = inicial();

  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(E)); return true; } catch (e) {
      toast('As fotos não cabem no armazenamento do navegador. No protótipo, elas somem ao recarregar.');
      return false;
    }
  }

  const ui = {
    view: 'visao',
    pedidos: { status: 'todos', busca: '' },
    produtos: { busca: '', cat: 'todas', vis: 'todos' },
    msgs: { filtro: 'todas', aberta: null },
    rascunho: null,
    aoConfirmar: null
  };

  /* ---------- auxiliares de domínio ---------- */
  const subtotal = (p) => p.itens.reduce((s, i) => s + i.qtd * i.preco, 0);
  const total = (p) => subtotal(p) + (p.frete || 0);
  const produto = (id) => E.produtos.find((p) => p.id === id);
  const chip = (st) => `<span class="chip chip-${st}">${STATUS[st]}</span>`;
  const chipMsg = (st) => `<span class="chip chip-msg-${st}">${STATUS_MSG[st]}</span>`;
  const porData = (a, b) => new Date(b.data) - new Date(a.data);
  const naoLidas = () => E.mensagens.filter((m) => !m.lida && m.status !== 'arquivada');

  function midia(p) {
    if (p && p.fotos && p.fotos.length) return `<img src="${p.fotos[0]}" alt="">`;
    if (p && p.ilu) return PP.ilustracao(p.ilu);
    return `<span class="sem-foto">${ico('camera')}</span>`;
  }
  const thumb = (p, extra = '') => `<span class="thumb ${extra}" style="--tom:${(p && p.tom) || '#EFE9DF'}">${midia(p)}</span>`;

  /* ======================================================================
     VISÃO GERAL
     ====================================================================== */
  function vVisao() {
    const novos = E.pedidos.filter((p) => p.status === 'novo');
    const producao = E.pedidos.filter((p) => p.status === 'producao');
    const ref = E.pedidos.length ? new Date(E.pedidos.slice().sort(porData)[0].data) : new Date();
    const doMes = E.pedidos.filter((p) => {
      const d = new Date(p.data);
      return p.status !== 'cancelado' && d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
    });
    const vendas = doMes.reduce((s, p) => s + total(p), 0);
    const mes = ref.toLocaleDateString('pt-BR', { month: 'long' });
    const h = new Date().getHours();
    const saudacao = h < 12 ? 'bom dia' : h < 18 ? 'boa tarde' : 'boa noite';
    const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

    const fila = [...novos, ...producao]
      .sort((a, b) => new Date(a.data) - new Date(b.data))
      .flatMap((p) => p.itens.map((i) => ({ i, p })));

    const msgs = E.mensagens.filter((m) => m.status !== 'arquivada').sort(porData).slice(0, 4);
    const recentes = E.pedidos.slice().sort(porData).slice(0, 5);

    const stat = (rot, valor, dica, href, cls = '') =>
      `<a class="stat ${cls}" href="${href}"><span class="stat-rot">${rot}</span><strong class="stat-valor">${valor}</strong><span class="stat-dica">${dica}</span></a>`;

    return `
      <section class="ola">
        <p class="mao">${saudacao}, ateliê ✿</p>
        <p class="ola-data">${hoje}</p>
      </section>

      <div class="stats">
        ${stat('Pedidos novos', novos.length, 'aguardando confirmação', '#pedidos', 'stat-destaque')}
        ${stat('Em produção', producao.length, `${plural(fila.length, 'peça', 'peças')} na mesa`, '#pedidos')}
        ${stat(`Vendas em ${mes}`, brl(vendas), plural(doMes.length, 'pedido', 'pedidos'), '#pedidos')}
        ${stat('Mensagens', naoLidas().length, 'não lidas', '#mensagens')}
      </div>

      <div class="duas-col">
        <section class="painel">
          <header class="painel-topo">
            <div><h2>Para produzir</h2><p class="ajuda">Peças de pedidos novos e em produção, do mais antigo ao mais recente.</p></div>
            <a class="link" href="#pedidos">ver pedidos</a>
          </header>
          ${fila.length ? `<ul class="fila">${fila.slice(0, 6).map(({ i, p }) => `
            <li>
              ${thumb(produto(i.id))}
              <div class="fila-txt">
                <p class="fila-nome">${i.qtd}× ${esc(i.nome)}</p>
                ${i.nota ? `<p class="nota mao">“${esc(i.nota)}”</p>` : ''}
                <p class="fila-meta"><button type="button" class="link" data-acao="abrir-pedido" data-id="${p.id}">${p.id}</button> · ${esc(p.cliente)} · ${chip(p.status)}</p>
              </div>
            </li>`).join('')}</ul>
            ${fila.length > 6 ? `<p class="mais-itens"><a class="link" href="#pedidos">+ ${fila.length - 6} peças</a></p>` : ''}`
            : '<p class="vazio">Nada na fila. Hora de um café ☕</p>'}
        </section>

        <section class="painel">
          <header class="painel-topo">
            <div><h2>Mensagens recentes</h2><p class="ajuda">Enviadas pelo formulário de encomenda do site.</p></div>
            <a class="link" href="#mensagens">ver todas</a>
          </header>
          <ul class="msgs-mini">${msgs.map((m) => `
            <li><button type="button" class="msg-mini ${m.lida ? '' : 'nao-lida'}" data-acao="ir-msg" data-id="${m.id}">
              <span class="msg-mini-topo"><strong>${esc(m.nome)}</strong><small>${quando(m.data, false)}</small></span>
              <span class="msg-mini-tema">${esc(m.tema)}</span>
              <span class="msg-mini-txt">${esc(m.msg)}</span>
            </button></li>`).join('')}</ul>
        </section>
      </div>

      <section class="painel painel-tabela">
        <header class="painel-topo"><h2>Pedidos recentes</h2><a class="link" href="#pedidos">ver todos</a></header>
        <div class="tabela-rolagem">
          <table class="tabela"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Itens</th><th class="num">Total</th><th>Status</th><th></th></tr></thead>
          <tbody>${recentes.map(linhaPedido).join('')}</tbody></table>
        </div>
      </section>`;
  }

  /* ======================================================================
     PEDIDOS
     ====================================================================== */
  function linhaPedido(p) {
    const qtd = p.itens.reduce((s, i) => s + i.qtd, 0);
    return `
      <tr class="linha-clicavel" data-acao="abrir-pedido" data-id="${p.id}" tabindex="0">
        <td><strong>${p.id}</strong></td>
        <td><span class="cel-2"><span>${esc(p.cliente)}</span><small>${esc(p.cidade)}</small></span></td>
        <td class="nowrap">${quando(p.data)}</td>
        <td><span class="pilha">${p.itens.slice(0, 3).map((i) => thumb(produto(i.id), 'thumb-p')).join('')}</span><small class="pilha-txt">${plural(qtd, 'peça', 'peças')}</small></td>
        <td class="num nowrap">${brl(total(p))}</td>
        <td>${chip(p.status)}</td>
        <td class="seta">${ico('dir')}</td>
      </tr>`;
  }

  function listaPedidos() {
    const { status, busca } = ui.pedidos;
    const q = norm(busca);
    const l = E.pedidos
      .filter((p) => status === 'todos' || p.status === status)
      .filter((p) => !q || norm(`${p.id} ${p.cliente} ${p.cidade}`).includes(q))
      .sort(porData);
    return l.length ? l.map(linhaPedido).join('') : '<tr><td colspan="7" class="vazio">Nenhum pedido encontrado.</td></tr>';
  }

  function vPedidos() {
    const abas = ['todos', 'novo', 'producao', 'enviado', 'entregue', 'cancelado'];
    const conta = (s) => (s === 'todos' ? E.pedidos.length : E.pedidos.filter((p) => p.status === s).length);
    return `
      <div class="barra">
        <div class="abas" role="group" aria-label="Filtrar por status">
          ${abas.map((s) => `<button type="button" class="aba" data-acao="filtro-pedidos" data-valor="${s}" aria-pressed="${ui.pedidos.status === s}">${s === 'todos' ? 'Todos' : STATUS[s]} <span>${conta(s)}</span></button>`).join('')}
        </div>
        <label class="busca">${ico('busca')}<span class="sr">Buscar pedidos</span><input type="search" data-busca="pedidos" placeholder="Buscar por nº, cliente ou cidade" value="${esc(ui.pedidos.busca)}"></label>
      </div>
      <section class="painel painel-tabela">
        <div class="tabela-rolagem">
          <table class="tabela"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Itens</th><th class="num">Total</th><th>Status</th><th></th></tr></thead>
          <tbody data-lista="pedidos">${listaPedidos()}</tbody></table>
        </div>
      </section>`;
  }

  function abrirPedido(id) {
    const p = E.pedidos.find((x) => x.id === id);
    if (!p) return;
    const etapas = ['novo', 'producao', 'enviado', 'entregue'];
    const idx = etapas.indexOf(p.status);
    const comRastreio = p.status === 'enviado' || p.status === 'entregue';
    gaveta(`
      <header class="gaveta-topo">
        <div>
          <p class="mao gaveta-sobre">pedido</p>
          <h2 id="gaveta-titulo">${p.id}</h2>
          <p class="gaveta-meta">${quando(p.data)} · ${chip(p.status)}</p>
        </div>
        <button type="button" class="btn-icone" data-acao="fechar" aria-label="Fechar">${ico('fechar')}</button>
      </header>
      <div class="gaveta-corpo">
        <section class="bloco">
          <h3>Itens</h3>
          <ul class="itens">${p.itens.map((i) => `
            <li>
              ${thumb(produto(i.id))}
              <div>
                <p class="item-nome">${esc(i.nome)}</p>
                ${i.nota ? `<p class="nota"><span>Personalização</span><span class="mao">${esc(i.nota)}</span></p>` : ''}
                <small>${i.qtd} × ${brl(i.preco)}</small>
              </div>
              <strong>${brl(i.qtd * i.preco)}</strong>
            </li>`).join('')}
          </ul>
          <dl class="resumo">
            <div><dt>Subtotal</dt><dd>${brl(subtotal(p))}</dd></div>
            <div><dt>Frete · ${esc(p.envio)}</dt><dd>${p.frete ? brl(p.frete) : 'grátis'}</dd></div>
            <div class="resumo-total"><dt>Total</dt><dd>${brl(total(p))}</dd></div>
          </dl>
        </section>

        ${p.obs ? `<section class="bloco recado"><h3>Recado da cliente</h3><p class="mao">${esc(p.obs)}</p></section>` : ''}

        <section class="bloco">
          <h3>Cliente e entrega</h3>
          <dl class="dados">
            <div><dt>Nome</dt><dd>${esc(p.cliente)}</dd></div>
            <div><dt>E-mail</dt><dd>${esc(p.email)}</dd></div>
            <div><dt>Telefone</dt><dd>${esc(p.telefone)}</dd></div>
            <div><dt>Pagamento</dt><dd>${esc(p.pagamento)}</dd></div>
            <div class="dados-largo"><dt>Endereço</dt><dd>${esc(p.endereco)}<br>${esc(p.cidade)}${p.cep ? ` · CEP ${esc(p.cep)}` : ''}</dd></div>
          </dl>
        </section>

        <section class="bloco">
          <h3>Andamento</h3>
          ${p.status === 'cancelado'
            ? '<p class="aviso-cancelado">Este pedido foi cancelado.</p>'
            : `<ol class="etapas">${etapas.map((s, i) => `<li class="${i <= idx ? 'feita' : ''} ${i === idx ? 'atual' : ''}"><span></span>${STATUS[s]}</li>`).join('')}</ol>`}
          <form class="form-status" data-form="pedido" data-id="${p.id}">
            <div class="grade-2">
              <label class="campo"><span>Alterar status</span>
                <select name="status" data-status-select>${Object.keys(STATUS).map((s) => `<option value="${s}" ${s === p.status ? 'selected' : ''}>${STATUS[s]}</option>`).join('')}</select>
              </label>
              <label class="campo" data-rastreio ${comRastreio ? '' : 'hidden'}><span>Código de rastreio</span>
                <input name="rastreio" value="${esc(p.rastreio || '')}" placeholder="Ex.: QB123456789BR">
              </label>
            </div>
            <label class="check"><input type="checkbox" name="avisar" checked><span>Avisar a cliente por e-mail</span></label>
            <button class="btn btn-primario" type="submit">Salvar alterações</button>
          </form>
        </section>
      </div>
      <footer class="gaveta-pe">
        <button type="button" class="btn btn-claro" data-acao="imprimir">${ico('imprimir')} Imprimir</button>
        <button type="button" class="btn btn-claro" data-acao="whats" data-nome="${esc(p.cliente)}">${ico('whats')} Chamar no WhatsApp</button>
      </footer>`);
  }

  /* ======================================================================
     PRODUTOS
     ====================================================================== */
  function linhaProduto(p) {
    const detalhes = [
      p.fotos.length ? plural(p.fotos.length, 'foto', 'fotos') : 'sem fotos',
      p.personalizavel ? 'personalizável' : '',
      p.selo
    ].filter(Boolean).join(' · ');
    return `
      <tr class="${p.ativo ? '' : 'inativo'}" data-linha="${p.id}">
        <td>
          <div class="prod-cel">
            ${thumb(p)}
            <div><button type="button" class="link-forte" data-acao="editar-produto" data-id="${p.id}">${esc(p.nome)}</button><small>${esc(detalhes)}</small></div>
          </div>
        </td>
        <td>${esc(CATS[p.categoria] || '—')}</td>
        <td>
          <label class="preco"><span>R$</span><input type="number" inputmode="decimal" min="0" step="0.01" value="${Number(p.preco).toFixed(2)}" data-preco="${p.id}" aria-label="Preço de ${esc(p.nome)}"></label>
          ${p.promo ? `<small class="promo">promo ${brl(p.promo)}</small>` : ''}
        </td>
        <td class="nowrap">${p.prazo} dias úteis</td>
        <td><label class="switch"><input type="checkbox" data-ativo="${p.id}" ${p.ativo ? 'checked' : ''}><span class="switch-trilho"></span><em>${p.ativo ? 'Visível' : 'Oculto'}</em></label></td>
        <td class="acoes">
          <button type="button" class="btn-icone" data-acao="editar-produto" data-id="${p.id}" aria-label="Editar ${esc(p.nome)}">${ico('lapis')}</button>
          <button type="button" class="btn-icone perigo" data-acao="remover-produto" data-id="${p.id}" aria-label="Remover ${esc(p.nome)}">${ico('lixo')}</button>
        </td>
      </tr>`;
  }

  function listaProdutos() {
    const { busca, cat, vis } = ui.produtos;
    const q = norm(busca);
    const l = E.produtos
      .filter((p) => cat === 'todas' || p.categoria === cat)
      .filter((p) => vis === 'todos' || (vis === 'ativos' ? p.ativo : !p.ativo))
      .filter((p) => !q || norm(p.nome).includes(q));
    return l.length ? l.map(linhaProduto).join('') : '<tr><td colspan="6" class="vazio">Nenhum produto encontrado.</td></tr>';
  }

  function vProdutos() {
    const vis = [['todos', 'Todos'], ['ativos', 'Visíveis'], ['ocultos', 'Ocultos']];
    return `
      <div class="barra">
        <label class="busca">${ico('busca')}<span class="sr">Buscar produtos</span><input type="search" data-busca="produtos" placeholder="Buscar produto" value="${esc(ui.produtos.busca)}"></label>
        <label class="select-rotulo"><span class="sr">Categoria</span>
          <select class="select" data-filtro-cat>
            <option value="todas">Todas as categorias</option>
            ${PP.categorias.map((c) => `<option value="${c.id}" ${ui.produtos.cat === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}
          </select>
        </label>
        <div class="abas abas-mini" role="group" aria-label="Visibilidade">
          ${vis.map(([v, r]) => `<button type="button" class="aba" data-acao="filtro-vis" data-valor="${v}" aria-pressed="${ui.produtos.vis === v}">${r}</button>`).join('')}
        </div>
        <span class="contagem-texto">${plural(E.produtos.length, 'produto', 'produtos')} · ${E.produtos.filter((p) => p.ativo).length} visíveis</span>
      </div>
      <section class="painel painel-tabela">
        <div class="tabela-rolagem">
          <table class="tabela tabela-produtos"><thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Produção</th><th>Na loja</th><th><span class="sr">Ações</span></th></tr></thead>
          <tbody data-lista="produtos">${listaProdutos()}</tbody></table>
        </div>
      </section>
      <p class="dica mao">dica: altere o preço direto na tabela, ele salva sozinho ✎</p>`;
  }

  function fotosHTML() {
    const r = ui.rascunho;
    const fotos = r.fotos.map((src, i) => `
      <figure class="foto">
        <img src="${src}" alt="Foto ${i + 1} do produto">
        ${i === 0 ? '<span class="foto-selo mao">capa</span>' : ''}
        <div class="foto-acoes">
          ${i > 0 ? `<button type="button" data-acao="foto-capa" data-i="${i}">Usar como capa</button>` : ''}
          <button type="button" class="foto-x" data-acao="foto-remover" data-i="${i}" aria-label="Remover foto ${i + 1}">${ico('fechar')}</button>
        </div>
      </figure>`).join('');
    const provisoria = !r.fotos.length && r.ilu
      ? `<figure class="foto foto-ilu" style="--tom:${r.tom}">${PP.ilustracao(r.ilu)}<span class="foto-selo mao">provisória</span></figure>`
      : '';
    const upload = r.fotos.length < MAX_FOTOS ? `
      <label class="upload" data-drop>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple data-upload hidden>
        ${ico('camera')}
        <strong>Adicionar fotos</strong>
        <span>arraste aqui ou clique</span>
      </label>` : '';
    return provisoria + fotos + upload;
  }

  function abrirEditor(id) {
    const p = id ? produto(id) : null;
    ui.rascunho = p ? clone(p) : {
      id: null, nome: '', categoria: PP.categorias[0].id, preco: '', promo: null, ilu: null, tom: '#F1ECE3',
      desc: '', prazo: 5, personalizavel: '', selo: '', ativo: true, fotos: []
    };
    const r = ui.rascunho;
    gaveta(`
      <form class="editor" data-form="produto" novalidate>
        <header class="gaveta-topo">
          <div>
            <p class="mao gaveta-sobre">${p ? 'editar produto' : 'novo produto'}</p>
            <h2 id="gaveta-titulo">${p ? esc(p.nome) : 'Uma peça nova ✂'}</h2>
          </div>
          <button type="button" class="btn-icone" data-acao="fechar" aria-label="Fechar">${ico('fechar')}</button>
        </header>
        <div class="gaveta-corpo">
          <section class="bloco">
            <h3>Fotos</h3>
            <p class="ajuda">A primeira foto é a capa na loja. Até ${MAX_FOTOS} fotos; prefira quadradas e com fundo claro.</p>
            <div class="fotos" data-fotos>${fotosHTML()}</div>
          </section>

          <section class="bloco">
            <h3>Informações</h3>
            <label class="campo"><span>Nome do produto</span><input name="nome" required value="${esc(r.nome)}" placeholder="Ex.: Topper com nome em arame"></label>
            <label class="campo"><span>Categoria</span>
              <select name="categoria">${PP.categorias.map((c) => `<option value="${c.id}" ${c.id === r.categoria ? 'selected' : ''}>${c.nome}</option>`).join('')}</select>
            </label>
            <label class="campo"><span>Descrição</span><textarea name="desc" rows="4" placeholder="Materiais, tamanho, como usar…">${esc(r.desc)}</textarea></label>
          </section>

          <section class="bloco">
            <h3>Preço e produção</h3>
            <div class="grade-2">
              <label class="campo"><span>Preço</span><span class="campo-prefixo"><em>R$</em><input name="preco" type="number" inputmode="decimal" min="0" step="0.01" required value="${r.preco === '' ? '' : Number(r.preco).toFixed(2)}" placeholder="0,00"></span></label>
              <label class="campo"><span>Preço promocional <small>(opcional)</small></span><span class="campo-prefixo"><em>R$</em><input name="promo" type="number" inputmode="decimal" min="0" step="0.01" value="${r.promo ? Number(r.promo).toFixed(2) : ''}" placeholder="—"></span></label>
              <label class="campo"><span>Prazo de produção</span><span class="campo-sufixo"><input name="prazo" type="number" min="1" max="60" value="${esc(r.prazo)}"><em>dias úteis</em></span></label>
              <label class="campo"><span>Selo na vitrine</span>
                <select name="selo">${SELOS.map((s) => `<option value="${s}" ${s === r.selo ? 'selected' : ''}>${s || 'Nenhum'}</option>`).join('')}</select>
              </label>
            </div>
          </section>

          <section class="bloco">
            <h3>Personalização</h3>
            <label class="switch"><input type="checkbox" name="temPers" data-toggle-pers ${r.personalizavel ? 'checked' : ''}><span class="switch-trilho"></span><em>A cliente escreve um texto ao comprar</em></label>
            <label class="campo campo-pers" data-pers ${r.personalizavel ? '' : 'hidden'}><span>O que pedir para a cliente?</span><input name="personalizavel" value="${esc(r.personalizavel)}" placeholder="Ex.: Nome no topper"></label>
          </section>

          <section class="bloco">
            <h3>Visibilidade</h3>
            <label class="switch"><input type="checkbox" name="ativo" ${r.ativo ? 'checked' : ''}><span class="switch-trilho"></span><em>Mostrar na loja</em></label>
          </section>
        </div>
        <footer class="gaveta-pe">
          ${p ? `<button type="button" class="btn btn-perigo" data-acao="remover-produto" data-id="${p.id}">${ico('lixo')} Remover</button>` : ''}
          <span class="flex"></span>
          <button type="button" class="btn btn-claro" data-acao="fechar">Cancelar</button>
          <button type="submit" class="btn btn-primario">${p ? 'Salvar produto' : 'Criar produto'}</button>
        </footer>
      </form>`);
  }

  function lerImagem(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const max = 900;
          const s = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * s);
          c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  async function adicionarFotos(files) {
    const r = ui.rascunho;
    if (!r) return;
    let lista = Array.from(files).filter((f) => /^image\//.test(f.type));
    if (!lista.length) return toast('Escolha arquivos de imagem (JPG, PNG ou WEBP).');
    const vagas = MAX_FOTOS - r.fotos.length;
    if (lista.length > vagas) { toast(`Cabem só mais ${vagas} fotos neste produto.`); lista = lista.slice(0, vagas); }
    const zona = $('[data-drop]');
    if (zona) zona.classList.add('enviando');
    let ok = 0;
    for (const f of lista) {
      try { r.fotos.push(await lerImagem(f)); ok++; } catch (e) { toast(`Não consegui ler “${f.name}”.`); }
    }
    // API: upload real das imagens (ex.: POST /produtos/:id/fotos)
    $('[data-fotos]').innerHTML = fotosHTML();
    if (ok) toast(`${plural(ok, 'foto adicionada', 'fotos adicionadas')}. Não esqueça de salvar.`);
  }

  function salvarProduto(form) {
    const r = ui.rascunho;
    const f = form.elements;
    const nome = f.nome.value.trim();
    const preco = parseFloat(f.preco.value);
    $$('.campo', form).forEach((c) => c.classList.remove('invalido'));
    const erros = [];
    if (!nome) erros.push(f.nome);
    if (!(preco > 0)) erros.push(f.preco);
    if (erros.length) {
      erros.forEach((el) => el.closest('.campo').classList.add('invalido'));
      erros[0].focus();
      return toast('Preencha o nome e um preço maior que zero.');
    }
    const promo = parseFloat(f.promo.value);
    Object.assign(r, {
      nome,
      categoria: f.categoria.value,
      desc: f.desc.value.trim(),
      preco: Math.round(preco * 100) / 100,
      promo: promo > 0 && promo < preco ? Math.round(promo * 100) / 100 : null,
      prazo: parseInt(f.prazo.value, 10) || 5,
      selo: f.selo.value,
      personalizavel: f.temPers.checked ? (f.personalizavel.value.trim() || 'Texto para personalizar') : '',
      ativo: f.ativo.checked
    });
    const novo = !r.id;
    if (novo) {
      r.id = `${norm(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30)}-${Date.now().toString(36)}`;
      E.produtos.unshift(r);
    } else {
      E.produtos = E.produtos.map((p) => (p.id === r.id ? r : p));
    }
    // API: POST /produtos (novo) ou PUT /produtos/:id
    salvar();
    ui.rascunho = null;
    fecharGaveta();
    render();
    toast(novo ? `“${nome}” foi criado.` : 'Produto salvo.');
  }

  function removerProduto(id) {
    const p = produto(id);
    if (!p) return;
    confirmar({
      titulo: `Remover “${p.nome}”?`,
      texto: 'O produto sai da loja e não pode ser recuperado. Se quiser só tirar do ar por um tempo, desligue “Na loja”.',
      botao: 'Remover produto',
      perigo: true,
      ok: () => {
        E.produtos = E.produtos.filter((x) => x.id !== id);
        // API: DELETE /produtos/:id
        salvar();
        fecharGaveta();
        render();
        toast('Produto removido.');
      }
    });
  }

  /* ---------- reajuste de preços ---------- */
  function abrirReajuste() {
    modal(`
      <form data-form="reajuste">
        <p class="mao gaveta-sobre">preços</p>
        <h2 id="modal-titulo">Reajustar vários preços</h2>
        <p class="ajuda">Aumente ou dê desconto em vários produtos de uma vez. Confira a prévia antes de aplicar.</p>
        <div class="grade-2">
          <label class="campo"><span>Aplicar em</span>
            <select name="escopo"><option value="todos">Todos os produtos</option>${PP.categorias.map((c) => `<option value="${c.id}">${c.nome}</option>`).join('')}</select>
          </label>
          <label class="campo"><span>Tipo</span>
            <select name="tipo"><option value="mais">Aumentar</option><option value="menos">Diminuir</option></select>
          </label>
          <label class="campo"><span>Percentual</span><span class="campo-sufixo"><input type="number" name="pct" value="10" min="0" max="90" step="1"><em>%</em></span></label>
          <label class="check check-campo"><input type="checkbox" name="arredondar" checked><span>Arredondar para ,90</span></label>
        </div>
        <div class="previa" data-previa></div>
        <div class="modal-acoes">
          <button type="button" class="btn btn-claro" data-acao="fechar-modal">Cancelar</button>
          <button type="submit" class="btn btn-primario">Aplicar reajuste</button>
        </div>
      </form>`);
    previaReajuste();
  }

  function calcReajuste(form) {
    const pct = Math.min(90, Math.max(0, parseFloat(form.pct.value) || 0));
    const fator = form.tipo.value === 'mais' ? 1 + pct / 100 : 1 - pct / 100;
    return E.produtos
      .filter((p) => form.escopo.value === 'todos' || p.categoria === form.escopo.value)
      .map((p) => {
        let novo = p.preco * fator;
        if (form.arredondar.checked) novo = Math.max(0.9, Math.round(novo) - 0.1);
        return { p, novo: Math.round(novo * 100) / 100 };
      });
  }

  function previaReajuste() {
    const form = $('[data-form="reajuste"]');
    if (!form) return;
    const l = calcReajuste(form);
    $('[data-previa]').innerHTML = l.length ? `
      <table class="tabela tabela-mini">
        <thead><tr><th>Produto</th><th class="num">Atual</th><th class="num">Novo</th></tr></thead>
        <tbody>${l.map(({ p, novo }) => `<tr><td>${esc(p.nome)}</td><td class="num">${brl(p.preco)}</td><td class="num ${novo > p.preco ? 'sobe' : novo < p.preco ? 'desce' : ''}">${brl(novo)}</td></tr>`).join('')}</tbody>
      </table>` : '<p class="vazio">Nenhum produto nessa categoria.</p>';
  }

  /* ======================================================================
     INSTAGRAM
     ====================================================================== */
  const selecionadosInsta = () => E.insta.filter((p) => p.ordem).sort((a, b) => a.ordem - b.ordem);

  function vInstagram() {
    const sel = selecionadosInsta();
    const slots = Array.from({ length: MAX_INSTA }, (_, i) => sel[i]);
    const curta = (s) => (s.length > 24 ? `${s.slice(0, 22).trim()}…` : s);
    return `
      <section class="painel insta-conta">
        <span class="insta-avatar"><span class="logo-tag"></span></span>
        <div class="insta-conta-txt">
          <strong>@ateliepanoepapel</strong>
          <small>Conta conectada · última sincronização: ${E.instaSync ? quando(E.instaSync) : 'hoje, 09:12'}</small>
        </div>
        <button type="button" class="btn btn-claro" data-acao="sincronizar">${ico('sync')} Buscar posts novos</button>
      </section>

      <section class="painel">
        <header class="painel-topo">
          <div><h2>Como aparece no site</h2><p class="ajuda">Seção “no instagram” da página inicial. Use as setas para mudar a ordem.</p></div>
          <span class="contagem mao">${sel.length} de ${MAX_INSTA}</span>
        </header>
        <ol class="vitrine">${slots.map((p, i) => (p ? `
          <li class="vit-item">
            <div class="polaroid" style="--tom:${p.tom}"><span class="polaroid-img">${PP.ilustracao(p.ilu)}</span><span class="mao">${esc(curta(p.legenda))}</span></div>
            <div class="vit-acoes">
              <button type="button" class="btn-icone" data-acao="insta-mover" data-id="${p.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Mover para a esquerda">${ico('esq')}</button>
              <button type="button" class="btn-icone" data-acao="insta-toggle" data-id="${p.id}" aria-label="Tirar do site">${ico('fechar')}</button>
              <button type="button" class="btn-icone" data-acao="insta-mover" data-id="${p.id}" data-dir="1" ${i === sel.length - 1 ? 'disabled' : ''} aria-label="Mover para a direita">${ico('dir')}</button>
            </div>
          </li>` : `<li class="vit-item vit-vazio"><span class="mao">espaço ${i + 1}</span></li>`)).join('')}
        </ol>
      </section>

      <section class="painel">
        <header class="painel-topo">
          <div><h2>Posts do Instagram</h2><p class="ajuda">Clique em um post para mostrar ou esconder no site.</p></div>
        </header>
        <div class="posts">${E.insta.map((p) => `
          <button type="button" class="post ${p.ordem ? 'no-site' : ''}" data-acao="insta-toggle" data-id="${p.id}" aria-pressed="${!!p.ordem}">
            <span class="post-img" style="--tom:${p.tom}">${PP.ilustracao(p.ilu)}</span>
            <span class="post-marca">${p.ordem ? `<b>${p.ordem}</b>` : ico('mais')}</span>
            <span class="post-info">
              <span class="post-leg">${esc(p.legenda)}</span>
              <small>${dataLonga(p.data)} · ♥ ${p.curtidas}</small>
            </span>
          </button>`).join('')}
        </div>
      </section>`;
  }

  function instaToggle(id) {
    const p = E.insta.find((x) => x.id === id);
    if (!p) return;
    if (p.ordem) {
      p.ordem = null;
      selecionadosInsta().forEach((x, i) => (x.ordem = i + 1));
    } else {
      const n = selecionadosInsta().length;
      if (n >= MAX_INSTA) return toast(`O site mostra até ${MAX_INSTA} posts. Tire um para incluir outro.`);
      p.ordem = n + 1;
    }
    // API: PUT /instagram/selecao
    salvar();
    render();
  }

  function instaMover(id, dir) {
    const sel = selecionadosInsta();
    const i = sel.findIndex((x) => x.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= sel.length) return;
    [sel[i].ordem, sel[j].ordem] = [sel[j].ordem, sel[i].ordem];
    salvar();
    render();
  }

  /* ======================================================================
     MENSAGENS
     ====================================================================== */
  function msgsFiltradas() {
    const f = ui.msgs.filtro;
    return E.mensagens.filter((m) => {
      if (f === 'naolidas') return !m.lida && m.status !== 'arquivada';
      if (f === 'respondidas') return m.status === 'respondida';
      if (f === 'arquivadas') return m.status === 'arquivada';
      return m.status !== 'arquivada';
    }).sort(porData);
  }

  function detalheMsg() {
    const m = E.mensagens.find((x) => x.id === ui.msgs.aberta);
    if (!m) {
      return `<div class="inbox-vazio">${PP.ilustracao('tag')}<p class="mao">escolha uma mensagem para ler</p></div>`;
    }
    const email = m.contato.includes('@');
    return `
      <button type="button" class="voltar-lista" data-acao="fechar-msg">${ico('esq')} Mensagens</button>
      <header class="msg-cab">
        <div>
          <h2>${esc(m.nome)}</h2>
          <p class="gaveta-meta">recebida ${quando(m.data)} · formulário “Conte sua ideia”</p>
        </div>
        ${chipMsg(m.status)}
      </header>
      <div class="ficha">
        <span class="ficha-furo" aria-hidden="true"></span>
        <dl>
          <div><dt>Contato</dt><dd>${esc(m.contato)}</dd></div>
          <div><dt>Data da festa</dt><dd>${dataLonga(m.dataFesta)}${m.dataFesta ? ` <small>(${diasAte(m.dataFesta)})</small>` : ''}</dd></div>
          <div><dt>Tema</dt><dd>${esc(m.tema || '—')}</dd></div>
        </dl>
      </div>
      <div class="carta"><p>${esc(m.msg)}</p></div>
      <div class="msg-acoes">
        <button type="button" class="btn btn-primario" data-acao="responder" data-id="${m.id}">${ico(email ? 'carta' : 'whats')} Responder por ${email ? 'e-mail' : 'WhatsApp'}</button>
        ${m.status === 'respondida'
          ? `<button type="button" class="btn btn-claro" data-acao="msg-status" data-id="${m.id}" data-valor="nova">Reabrir</button>`
          : `<button type="button" class="btn btn-claro" data-acao="msg-status" data-id="${m.id}" data-valor="respondida">${ico('check')} Marcar como respondida</button>`}
        ${m.status === 'arquivada'
          ? `<button type="button" class="btn btn-claro" data-acao="msg-status" data-id="${m.id}" data-valor="nova">Desarquivar</button>`
          : `<button type="button" class="btn btn-claro" data-acao="msg-status" data-id="${m.id}" data-valor="arquivada">Arquivar</button>`}
        <button type="button" class="btn-texto" data-acao="msg-naolida" data-id="${m.id}">Marcar como não lida</button>
      </div>
      <label class="campo notas">
        <span>Notas internas <small>(só você vê)</small></span>
        <textarea rows="3" data-notas="${m.id}" placeholder="Ex.: orçamento enviado, aguardando resposta…">${esc(m.notas)}</textarea>
      </label>`;
  }

  function vMensagens() {
    const filtros = [['todas', 'Todas'], ['naolidas', 'Não lidas'], ['respondidas', 'Respondidas'], ['arquivadas', 'Arquivadas']];
    const lista = msgsFiltradas();
    const nl = naoLidas().length;
    return `
      <div class="inbox ${ui.msgs.aberta ? 'com-detalhe' : ''}">
        <section class="painel inbox-lista">
          <div class="abas abas-mini" role="group" aria-label="Filtrar mensagens">
            ${filtros.map(([v, r]) => `<button type="button" class="aba" data-acao="filtro-msgs" data-valor="${v}" aria-pressed="${ui.msgs.filtro === v}">${r}${v === 'naolidas' && nl ? ` <span>${nl}</span>` : ''}</button>`).join('')}
          </div>
          <ul>${lista.length ? lista.map((m) => `
            <li><button type="button" class="msg-item ${m.lida ? '' : 'nao-lida'} ${ui.msgs.aberta === m.id ? 'ativa' : ''}" data-acao="abrir-msg" data-id="${m.id}">
              <span class="msg-item-topo"><strong>${esc(m.nome)}</strong><small>${quando(m.data, false)}</small></span>
              <span class="msg-item-tema">${esc(m.tema || 'Sem tema')}</span>
              <span class="msg-item-txt">${esc(m.msg)}</span>
            </button></li>`).join('') : '<li class="vazio">Nada por aqui.</li>'}
          </ul>
        </section>
        <article class="painel inbox-detalhe">${detalheMsg()}</article>
      </div>`;
  }

  function abrirMsg(id) {
    const m = E.mensagens.find((x) => x.id === id);
    if (!m) return;
    ui.msgs.aberta = id;
    if (!m.lida) { m.lida = true; salvar(); } // API: PATCH /mensagens/:id { lida: true }
  }

  /* ======================================================================
     ESTRUTURA: rotas, gaveta, modal, toast
     ====================================================================== */
  const VIEWS = {
    visao: { titulo: 'Visão geral', render: vVisao, acoes: () => `<a class="btn btn-claro" href="../index.html" target="_blank" rel="noopener">${ico('externo')} Ver loja</a>` },
    pedidos: { titulo: 'Pedidos', render: vPedidos, acoes: () => `<button type="button" class="btn btn-claro" data-acao="exportar">${ico('baixar')} Exportar planilha</button>` },
    produtos: {
      titulo: 'Produtos', render: vProdutos,
      acoes: () => `<button type="button" class="btn btn-claro" data-acao="reajuste">${ico('percent')} Reajustar preços</button><button type="button" class="btn btn-primario" data-acao="novo-produto">${ico('mais')} Novo produto</button>`
    },
    instagram: { titulo: 'Instagram', render: vInstagram },
    mensagens: { titulo: 'Mensagens', render: vMensagens }
  };

  function badges() {
    const n = E.pedidos.filter((p) => p.status === 'novo').length;
    const m = naoLidas().length;
    const b1 = $('[data-badge="pedidos"]');
    const b2 = $('[data-badge="mensagens"]');
    b1.textContent = n || ''; b1.hidden = !n;
    b2.textContent = m || ''; b2.hidden = !m;
  }

  function render() {
    const v = VIEWS[ui.view];
    $('[data-titulo]').textContent = v.titulo;
    $('[data-topo-acoes]').innerHTML = v.acoes ? v.acoes() : '';
    $('[data-view-conteudo]').innerHTML = v.render();
    $$('.lateral-nav a').forEach((a) => {
      const ativo = a.dataset.view === ui.view;
      a.classList.toggle('ativo', ativo);
      if (ativo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = `${v.titulo} · Painel Pano e Papel`;
    badges();
  }

  function rota() {
    const h = location.hash.slice(1);
    const nova = VIEWS[h] ? h : 'visao';
    const mudou = nova !== ui.view;
    ui.view = nova;
    fecharModal();
    fecharGaveta();
    menu(false);
    render();
    if (mudou) { window.scrollTo(0, 0); $('[data-view-conteudo]').focus({ preventScroll: true }); }
  }

  let ultimoFoco = null;
  function gaveta(html) {
    const g = $('.gaveta');
    if (g.getAttribute('aria-hidden') === 'true') ultimoFoco = document.activeElement;
    g.innerHTML = html;
    g.scrollTop = 0;
    g.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gaveta-aberta');
    setTimeout(() => g.focus({ preventScroll: true }), 60);
  }
  function fecharGaveta() {
    const g = $('.gaveta');
    if (g.getAttribute('aria-hidden') === 'true') return;
    g.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gaveta-aberta');
    ui.rascunho = null;
    if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus({ preventScroll: true });
  }

  let focoAntesModal = null;
  function modal(html) {
    focoAntesModal = document.activeElement;
    const m = $('.modal');
    $('.modal-caixa', m).innerHTML = html;
    m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-aberto');
    setTimeout(() => { const f = $('input, select, button', m); if (f) f.focus(); }, 60);
  }
  function fecharModal() {
    const m = $('.modal');
    if (m.getAttribute('aria-hidden') === 'true') return;
    m.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-aberto');
    ui.aoConfirmar = null;
    if (focoAntesModal && document.contains(focoAntesModal)) focoAntesModal.focus({ preventScroll: true });
  }
  function confirmar({ titulo, texto, botao, perigo, ok }) {
    ui.aoConfirmar = ok;
    modal(`
      <div class="confirmar">
        <h2 id="modal-titulo">${esc(titulo)}</h2>
        <p>${esc(texto)}</p>
        <div class="modal-acoes">
          <button type="button" class="btn btn-claro" data-acao="fechar-modal">Cancelar</button>
          <button type="button" class="btn ${perigo ? 'btn-perigo-cheio' : 'btn-primario'}" data-acao="confirmar">${esc(botao)}</button>
        </div>
      </div>`);
  }

  function menu(abrir) {
    document.body.classList.toggle('menu-aberto', abrir);
    $('[data-acao="menu"]').setAttribute('aria-expanded', abrir);
  }

  let toastTimer;
  function toast(txt) {
    const t = $('.toast');
    t.textContent = txt;
    t.classList.add('visivel');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('visivel'), 3400);
  }

  /* ======================================================================
     EVENTOS
     ====================================================================== */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-acao]');
    if (e.target.classList.contains('modal')) return fecharModal();
    if (!t) return;
    const { acao, id, valor } = t.dataset;

    switch (acao) {
      case 'menu': return menu(!document.body.classList.contains('menu-aberto'));
      case 'fechar': fecharGaveta(); menu(false); return;
      case 'fechar-modal': return fecharModal();
      case 'confirmar': { const fn = ui.aoConfirmar; fecharModal(); if (fn) fn(); return; }

      case 'sair':
        try { sessionStorage.removeItem('pp-admin-sessao'); } catch (err) { /* */ }
        return; // segue o link para a página de login

      case 'restaurar':
        e.preventDefault();
        return confirmar({
          titulo: 'Restaurar os dados de exemplo?',
          texto: 'Tudo o que você mudou neste protótipo (produtos, fotos, status, mensagens) volta ao estado inicial.',
          botao: 'Restaurar',
          perigo: true,
          ok: () => {
            try { localStorage.removeItem(CHAVE); } catch (err) { /* */ }
            E = inicial();
            ui.msgs.aberta = null;
            menu(false);
            render();
            toast('Dados de exemplo restaurados.');
          }
        });

      /* pedidos */
      case 'filtro-pedidos': ui.pedidos.status = valor; return render();
      case 'abrir-pedido': return abrirPedido(id);
      case 'imprimir': return toast('Protótipo: abriria a versão para impressão do pedido.');
      case 'whats': return toast(`Protótipo: abriria uma conversa no WhatsApp com ${t.dataset.nome}.`);
      case 'exportar': return toast('Protótipo: baixaria a planilha dos pedidos filtrados.');

      /* produtos */
      case 'filtro-vis': ui.produtos.vis = valor; return render();
      case 'novo-produto': return abrirEditor(null);
      case 'editar-produto': return abrirEditor(id);
      case 'remover-produto': return removerProduto(id);
      case 'reajuste': return abrirReajuste();
      case 'foto-remover':
        ui.rascunho.fotos.splice(+t.dataset.i, 1);
        $('[data-fotos]').innerHTML = fotosHTML();
        return;
      case 'foto-capa': {
        const [f] = ui.rascunho.fotos.splice(+t.dataset.i, 1);
        ui.rascunho.fotos.unshift(f);
        $('[data-fotos]').innerHTML = fotosHTML();
        return;
      }

      /* instagram */
      case 'insta-toggle': return instaToggle(id);
      case 'insta-mover': return instaMover(id, +t.dataset.dir);
      case 'sincronizar':
        t.disabled = true;
        t.classList.add('girando');
        // API: GET /instagram/posts (Instagram Graph API)
        return setTimeout(() => {
          E.instaSync = new Date().toISOString();
          salvar();
          render();
          toast('Tudo certo: nenhum post novo desde a última busca.');
        }, 1200);

      /* mensagens */
      case 'filtro-msgs': ui.msgs.filtro = valor; return render();
      case 'abrir-msg': abrirMsg(id); return render();
      case 'fechar-msg': ui.msgs.aberta = null; return render();
      case 'ir-msg':
        abrirMsg(id);
        ui.msgs.filtro = 'todas';
        if (location.hash === '#mensagens') return render();
        location.hash = '#mensagens';
        return;
      case 'responder': {
        const m = E.mensagens.find((x) => x.id === id);
        return toast(m.contato.includes('@')
          ? `Protótipo: abriria seu e-mail com a resposta para ${m.nome}.`
          : `Protótipo: abriria o WhatsApp com ${m.nome}.`);
      }
      case 'msg-status': {
        const m = E.mensagens.find((x) => x.id === id);
        m.status = valor;
        // API: PATCH /mensagens/:id { status }
        salvar();
        if (valor === 'arquivada') { ui.msgs.aberta = null; toast('Mensagem arquivada.'); }
        else if (valor === 'respondida') toast('Marcada como respondida.');
        return render();
      }
      case 'msg-naolida': {
        const m = E.mensagens.find((x) => x.id === id);
        m.lida = false;
        ui.msgs.aberta = null;
        salvar();
        return render();
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.body.classList.contains('modal-aberto')) return fecharModal();
      if (document.body.classList.contains('gaveta-aberta')) return fecharGaveta();
      if (document.body.classList.contains('menu-aberto')) return menu(false);
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-acao="abrir-pedido"]')) {
      e.preventDefault();
      abrirPedido(e.target.dataset.id);
    }
  });

  let notasTimer;
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-busca="pedidos"]')) { ui.pedidos.busca = t.value; $('[data-lista="pedidos"]').innerHTML = listaPedidos(); }
    else if (t.matches('[data-busca="produtos"]')) { ui.produtos.busca = t.value; $('[data-lista="produtos"]').innerHTML = listaProdutos(); }
    else if (t.closest('[data-form="reajuste"]')) previaReajuste();
    else if (t.matches('[data-notas]')) {
      const m = E.mensagens.find((x) => x.id === t.dataset.notas);
      m.notas = t.value;
      clearTimeout(notasTimer);
      notasTimer = setTimeout(salvar, 400);
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-preco]')) {
      const p = produto(t.dataset.preco);
      const v = Math.round(parseFloat(t.value) * 100) / 100;
      if (!(v > 0)) { t.value = p.preco.toFixed(2); return toast('O preço precisa ser maior que zero.'); }
      p.preco = v;
      t.value = v.toFixed(2);
      // API: PATCH /produtos/:id { preco }
      salvar();
      t.closest('.preco').classList.remove('salvo'); void t.offsetWidth; t.closest('.preco').classList.add('salvo');
      return toast(`Preço de “${p.nome}” agora é ${brl(v)}.`);
    }
    if (t.matches('[data-ativo]')) {
      const p = produto(t.dataset.ativo);
      p.ativo = t.checked;
      salvar();
      const linha = t.closest('tr');
      linha.classList.toggle('inativo', !p.ativo);
      $('em', t.closest('.switch')).textContent = p.ativo ? 'Visível' : 'Oculto';
      return toast(p.ativo ? `“${p.nome}” voltou para a loja.` : `“${p.nome}” foi escondido da loja.`);
    }
    if (t.matches('[data-filtro-cat]')) { ui.produtos.cat = t.value; $('[data-lista="produtos"]').innerHTML = listaProdutos(); return; }
    if (t.matches('[data-upload]')) { adicionarFotos(t.files); t.value = ''; return; }
    if (t.matches('[data-toggle-pers]')) {
      const campo = $('[data-pers]');
      campo.hidden = !t.checked;
      if (t.checked) $('input', campo).focus();
      return;
    }
    if (t.matches('[data-status-select]')) {
      const r = $('[data-rastreio]');
      r.hidden = !(t.value === 'enviado' || t.value === 'entregue');
      return;
    }
    if (t.closest('[data-form="reajuste"]')) previaReajuste();
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    const tipo = f.dataset.form;
    if (!tipo) return;
    e.preventDefault();
    if (tipo === 'produto') return salvarProduto(f);
    if (tipo === 'pedido') {
      const p = E.pedidos.find((x) => x.id === f.dataset.id);
      const antes = p.status;
      p.status = f.status.value;
      if (f.rastreio && !f.rastreio.closest('[hidden]')) p.rastreio = f.rastreio.value.trim();
      // API: PATCH /pedidos/:id { status, rastreio, avisarCliente }
      salvar();
      render();
      abrirPedido(p.id);
      const aviso = f.avisar.checked && antes !== p.status ? ` ${p.cliente.split(' ')[0]} será avisada por e-mail.` : '';
      return toast(`Pedido ${p.id}: ${STATUS[p.status]}.${aviso}`);
    }
    if (tipo === 'reajuste') {
      const l = calcReajuste(f);
      l.forEach(({ p, novo }) => (p.preco = novo));
      // API: PATCH /produtos/precos (em lote)
      salvar();
      fecharModal();
      render();
      return toast(`${plural(l.length, 'preço atualizado', 'preços atualizados')}.`);
    }
  });

  /* arrastar e soltar fotos */
  document.addEventListener('dragover', (e) => {
    const zona = e.target.closest && e.target.closest('[data-drop]');
    if (!zona) return;
    e.preventDefault();
    zona.classList.add('arrastando');
  });
  document.addEventListener('dragleave', (e) => {
    const zona = e.target.closest && e.target.closest('[data-drop]');
    if (zona && !zona.contains(e.relatedTarget)) zona.classList.remove('arrastando');
  });
  document.addEventListener('drop', (e) => {
    const zona = e.target.closest && e.target.closest('[data-drop]');
    if (!zona) return;
    e.preventDefault();
    zona.classList.remove('arrastando');
    adicionarFotos(e.dataTransfer.files);
  });

  /* ---------- início ---------- */
  $$('[data-ico]').forEach((el) => (el.innerHTML = ico(el.dataset.ico)));
  try {
    const email = sessionStorage.getItem('pp-admin-sessao');
    if (email) $('[data-usuaria]').textContent = email;
  } catch (e) { /* */ }
  window.addEventListener('hashchange', rota);
  rota();
})();
