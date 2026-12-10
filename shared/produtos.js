/* ==========================================================================
   Pano e Papel — catálogo de produtos + ilustrações placeholder (SVG)
   As ilustrações são provisórias: serão trocadas pelas fotos reais do ateliê.
   ========================================================================== */
(function () {
  let uid = 0;
  const C = {
    navy: '#2E3A55', kraft: '#C9A57A', terra: '#B5654A', blush: '#E4C3B8',
    sage: '#8FA08A', gold: '#C8A45A', goldDark: '#9C7D3A', silver: '#A3A8AE',
    cream: '#F7F1E6', brown: '#5E4134', wood: '#D9BC8C', red: '#9B3A33',
    skin: '#F0D5C2', ink: '#3B2B26'
  };

  const svg = (inner) =>
    `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;

  const starPts = (cx, cy, R, r) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const rad = i % 2 ? r : R;
      pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const fairy = (x, y, dress, hair, s) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <line x1="0" y1="44" x2="-4" y2="130" stroke="#7a7570" stroke-width="1.3"/>
      <ellipse cx="-17" cy="20" rx="17" ry="9" transform="rotate(-28 -17 20)" fill="none" stroke="${C.silver}" stroke-width="1.6"/>
      <ellipse cx="17" cy="20" rx="17" ry="9" transform="rotate(28 17 20)" fill="none" stroke="${C.silver}" stroke-width="1.6"/>
      <line x1="-13" y1="19" x2="13" y2="19" stroke="${C.skin}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M0 10 L-14 43 L14 43 Z" fill="${dress}"/>
      <line x1="-4" y1="43" x2="-6" y2="56" stroke="${C.skin}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="4" y1="43" x2="6" y2="56" stroke="${C.skin}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="9" fill="${C.skin}"/>
      <circle cx="-8" cy="-8" r="4.2" fill="${hair}"/>
      <circle cx="8" cy="-8" r="4.2" fill="${hair}"/>
      <path d="M-9.5 0 A9.5 9.5 0 0 1 9.5 0 Q0 -4 -9.5 0Z" fill="${hair}"/>
    </g>`;

  const label = (x, y, rot, word, color) => `
    <g transform="rotate(${rot} ${x} ${y})">
      <line x1="${x}" y1="${y + 14}" x2="${x}" y2="215" stroke="${C.wood}" stroke-width="3"/>
      <rect x="${x - 36}" y="${y - 15}" width="72" height="31" rx="4" fill="${color}"/>
      <rect x="${x - 30}" y="${y - 9}" width="60" height="19" fill="${C.cream}" stroke="${color}" stroke-dasharray="2 2"/>
      <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Caveat, 'Segoe Print', cursive" font-size="15" fill="${C.ink}">${word}</text>
    </g>`;

  const ilustracoes = {
    estrela() {
      return svg(`
        <polygon points="${starPts(156, 46, 20, 9)}" fill="${C.navy}" opacity=".3" transform="rotate(14 156 46)"/>
        <polygon points="${starPts(40, 160, 14, 6)}" fill="${C.navy}" opacity=".2" transform="rotate(-10 40 160)"/>
        <polygon points="${starPts(92, 100, 58, 25)}" fill="${C.navy}" transform="rotate(-8 92 100)"/>
        <polyline points="68,88 106,80 94,116 120,100 80,110 100,92" fill="none" stroke="${C.gold}" stroke-width="1.1"/>
        <circle cx="98" cy="98" r="3.2" fill="#d9dce0"/>
        <line x1="98" y1="98" x2="112" y2="122" stroke="${C.gold}" stroke-width="1"/>
        <g transform="rotate(-16 142 128)">
          <rect x="100" y="116" width="86" height="23" fill="#fff" stroke="#E3DACB"/>
          <text x="143" y="132" text-anchor="middle" font-family="'Jost', 'Helvetica Neue', sans-serif" font-weight="300" font-size="13" letter-spacing="1" fill="${C.navy}">Leila</text>
        </g>`);
    },

    topperNome() {
      return svg(`
        <line x1="68" y1="96" x2="60" y2="205" stroke="${C.silver}" stroke-width="2"/>
        <line x1="136" y1="92" x2="144" y2="205" stroke="${C.silver}" stroke-width="2"/>
        <g transform="translate(46 150)">
          ${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="0" x2="0" y2="-17" stroke="${C.silver}" stroke-width="1.6" transform="rotate(${i * 30})"/>`).join('')}
          <circle r="8" fill="#E6E8EA" stroke="${C.silver}"/>
        </g>
        <line x1="46" y1="158" x2="40" y2="205" stroke="${C.silver}" stroke-width="1.4"/>
        <text x="102" y="96" text-anchor="middle" font-family="'Pinyon Script', 'Snell Roundhand', 'Brush Script MT', cursive" font-size="66" fill="none" stroke="#8E949B" stroke-width="2.6" stroke-linejoin="round">Malu</text>`);
    },

    peixe() {
      const id = `pp-clip-${++uid}`;
      const corpo = 'M70 48 Q100 40 130 48 L134 138 Q100 150 66 138 Z M84 140 L100 152 L116 140 L130 180 L100 164 L70 180 Z';
      const listras = Array.from({ length: 9 }, (_, i) => `<rect x="55" y="${50 + i * 16}" width="90" height="8" fill="${C.navy}"/>`).join('');
      return svg(`
        <defs><clipPath id="${id}"><path d="${corpo}"/></clipPath></defs>
        <path d="M80 48 L100 12 L120 48" fill="none" stroke="#E4DCCD" stroke-width="2.6"/>
        <path d="${corpo}" fill="${C.cream}"/>
        <g clip-path="url(#${id})">${listras}</g>
        <path d="M131 82 q20 22 2 48" fill="#E2B85C"/>
        <circle cx="88" cy="74" r="10" fill="#fff"/>
        <circle cx="90" cy="75" r="5.5" fill="#1f1f1f"/>`);
    },

    coroa() {
      return svg(`
        <path d="M40 150 L40 76 L70 112 L100 54 L130 112 L160 76 L160 150 Z" fill="${C.gold}"/>
        <path d="M40 150 L40 76 L70 112 L70 150 Z" fill="${C.goldDark}" opacity=".22"/>
        <path d="M130 112 L160 76 L160 150 L130 150Z" fill="#fff" opacity=".12"/>
        <rect x="40" y="128" width="120" height="22" fill="${C.goldDark}" opacity=".3"/>
        <text x="100" y="144" text-anchor="middle" font-family="'Jost', 'Helvetica Neue', sans-serif" font-size="11" letter-spacing="4" fill="#4d3c1a">HECTOR</text>`);
    },

    flor() {
      const p1 = Array.from({ length: 10 }, (_, i) => `<ellipse cx="100" cy="66" rx="21" ry="38" transform="rotate(${i * 36} 100 102)" fill="#E9DCC8" stroke="#D2BEA1" stroke-width="1"/>`).join('');
      const p2 = Array.from({ length: 8 }, (_, i) => `<ellipse cx="100" cy="80" rx="15" ry="25" transform="rotate(${i * 45 + 22} 100 102)" fill="#F4ECDF" stroke="#DCCAAE" stroke-width="1"/>`).join('');
      const dots = Array.from({ length: 10 }, (_, i) => {
        const a = (i * 36 * Math.PI) / 180;
        return `<circle cx="${(100 + 7 * Math.cos(a)).toFixed(1)}" cy="${(102 + 7 * Math.sin(a)).toFixed(1)}" r="1.6" fill="${C.brown}" opacity=".45"/>`;
      }).join('');
      return svg(`${p1}${p2}<circle cx="100" cy="102" r="13" fill="${C.kraft}"/>${dots}`);
    },

    fadas() {
      return svg(fairy(70, 52, '#D7A9A6', C.brown, 1.1) + fairy(138, 92, '#A9C1D9', '#3a2a22', 0.92));
    },

    plaquinhas() {
      return svg(`
        <circle cx="156" cy="46" r="14" fill="#A63A32"/>
        <path d="M156 33 l-6 -7 M156 33 l6 -7 M156 33 l0 -8" stroke="#4F6B5C" stroke-width="2.4" stroke-linecap="round"/>
        ${label(66, 64, -10, 'sapori', '#4F6B5C')}
        ${label(128, 104, 8, 'pasta', C.red)}
        ${label(76, 146, -4, 'grazie', C.red)}`);
    },

    medalha() {
      const id = `pp-grad-${++uid}`;
      const furos = [];
      for (let i = 0; i < 5; i++) {
        furos.push(`<circle cx="${66 + i * 17}" cy="64" r="2.2"/>`, `<circle cx="${66 + i * 17}" cy="136" r="2.2"/>`);
      }
      return svg(`
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#F1F1F2"/><stop offset=".55" stop-color="#C9CBCF"/><stop offset="1" stop-color="#E6E7E9"/>
        </linearGradient></defs>
        <rect x="38" y="38" width="124" height="124" rx="3" fill="${C.red}"/>
        <rect x="45" y="45" width="110" height="110" fill="none" stroke="#E9C9A6" stroke-width="9" stroke-dasharray="2 5"/>
        <rect x="56" y="56" width="88" height="88" fill="url(#${id})"/>
        <g fill="#8a7b72" opacity=".5">${furos.join('')}</g>
        <g fill="none" stroke="#8E9298" stroke-width="2" stroke-linecap="round">
          <ellipse cx="100" cy="106" rx="19" ry="23"/>
          <line x1="100" y1="84" x2="100" y2="129"/>
          <circle cx="100" cy="78" r="7"/>
          <path d="M96 72 q-4 -8 -10 -8 M104 72 q4 -8 10 -8"/>
          <path d="M81 96 l-10 -5 M81 108 l-12 0 M83 120 l-10 6 M119 96 l10 -5 M119 108 l12 0 M117 120 l10 6"/>
        </g>
        <g fill="#B0463C"><circle cx="91" cy="98" r="3"/><circle cx="109" cy="98" r="3"/><circle cx="90" cy="114" r="3"/><circle cx="110" cy="114" r="3"/></g>`);
    },

    tag() {
      return svg(`
        <path d="M100 30 C 84 10, 60 22, 72 40 S 112 46, 104 66" fill="none" stroke="#EFE7D8" stroke-width="5" stroke-linecap="round"/>
        <g transform="rotate(-12 100 110)">
          <path d="M62 66 L100 46 L138 66 L138 170 L62 170 Z" fill="#EBCB72"/>
          <circle cx="100" cy="66" r="6" fill="#F7F1E6" stroke="#C9A847"/>
          <circle cx="86" cy="112" r="14" fill="none" stroke="#fff" stroke-width="1.5"/>
          <path d="M72 112 q14 -8 28 0 M72 112 q14 8 28 0" fill="none" stroke="#fff" stroke-width="1.2"/>
          <text x="124" y="160" transform="rotate(-90 124 160)" font-family="'Jost', 'Helvetica Neue', sans-serif" font-size="10" letter-spacing="3" fill="#6b5a2a">RAFA 2 ANOS</text>
        </g>`);
    }
  };

  const categorias = [
    { id: 'toppers', nome: 'Toppers' },
    { id: 'mesa', nome: 'Mesa posta' },
    { id: 'tecido', nome: 'Tecido' },
    { id: 'decoracao', nome: 'Decoração' }
  ];

  const produtos = [
    {
      id: 'topper-nome', nome: 'Topper com nome em arame', categoria: 'toppers', preco: 89,
      ilu: 'topperNome', tom: '#ECEBE8', selo: 'Mais pedido', personalizavel: 'Nome no topper',
      prazo: '7 dias úteis',
      desc: 'Nome moldado à mão em arame prateado, com hastes firmes para o bolo. Cada letra é torcida uma a uma, sob encomenda.'
    },
    {
      id: 'fadinhas', nome: 'Fadinhas de papel (kit com 4)', categoria: 'toppers', preco: 68,
      ilu: 'fadas', tom: '#F2ECEA', personalizavel: 'Cores dos vestidos',
      prazo: '5 dias úteis',
      desc: 'Fadinhas recortadas em papel com asas de arame. Ficam lindas no bolo, nos docinhos ou num vaso de flores.'
    },
    {
      id: 'estrelas', nome: 'Marcadores de lugar Estrela (10 un.)', categoria: 'mesa', preco: 65,
      ilu: 'estrela', tom: '#ECEEF1', personalizavel: 'Nomes dos convidados (separe por vírgula)',
      prazo: '6 dias úteis',
      desc: 'Estrelas em papel azul-noite, bordadas com fio dourado, com o nome de cada convidado escrito à mão.'
    },
    {
      id: 'plaquinhas', nome: 'Plaquinhas para doces (12 un.)', categoria: 'mesa', preco: 54,
      ilu: 'plaquinhas', tom: '#F1EDE5', personalizavel: 'Palavras das plaquinhas',
      prazo: '5 dias úteis',
      desc: 'Plaquinhas com borda ondulada e palito de madeira, pensadas para identificar doces e salgados com charme.'
    },
    {
      id: 'peixinho', nome: 'Saquinho Peixinho listrado', categoria: 'tecido', preco: 42,
      ilu: 'peixe', tom: '#ECEFF2', selo: 'Novo',
      prazo: '4 dias úteis',
      desc: 'Saquinho de algodão listrado em formato de peixe, com cordão. Lembrancinha que vira porta-brinquedo.'
    },
    {
      id: 'tag', nome: 'Tags personalizadas (20 un.)', categoria: 'tecido', preco: 38,
      ilu: 'tag', tom: '#F3EFE3', personalizavel: 'Nome e idade',
      prazo: '4 dias úteis',
      desc: 'Tags ilustradas com cordão de algodão, para fechar saquinhos de lembrancinha com o tema da festa.'
    },
    {
      id: 'coroa', nome: 'Coroa de aniversário personalizada', categoria: 'decoracao', preco: 58,
      ilu: 'coroa', tom: '#EFEDE6', personalizavel: 'Nome na coroa',
      prazo: '5 dias úteis',
      desc: 'Coroa em papel metalizado dourado, com o nome do aniversariante gravado. Ajustável na cabeça.'
    },
    {
      id: 'flor', nome: 'Flores de papel (trio)', categoria: 'decoracao', preco: 75,
      ilu: 'flor', tom: '#F3EEE6',
      prazo: '6 dias úteis',
      desc: 'Flores em camadas de papel texturizado, em tons de areia. Para arranjos de mesa, painéis e lembranças.'
    },
    {
      id: 'medalha', nome: 'Quadrinho em metal repuxado', categoria: 'decoracao', preco: 96,
      ilu: 'medalha', tom: '#EFECEA', selo: 'Peça única',
      prazo: '10 dias úteis',
      desc: 'Desenho gravado à mão em folha de metal, com moldura de papel listrado. Pequena obra para guardar.'
    }
  ];

  window.PP = {
    cores: C,
    categorias,
    produtos,
    ilustracao(nome) {
      const fn = ilustracoes[nome];
      return fn ? fn() : '';
    }
  };
})();
