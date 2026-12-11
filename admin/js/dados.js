/* ==========================================================================
   Pano e Papel · Admin — dados de exemplo (mock)
   Tudo aqui é fictício e será substituído pela API do backend.
   ========================================================================== */
window.ADMIN_DADOS = {
  pedidos: [
    {
      id: '#1048', cliente: 'Ana Ribeiro', email: 'ana.ribeiro@exemplo.com.br', telefone: '(31) 99876-1234',
      endereco: 'Rua das Acácias, 120, ap. 301 · Santo Antônio', cidade: 'Belo Horizonte, MG', cep: '30350-000',
      data: '2026-12-10T14:32:00', status: 'novo', pagamento: 'Pix', envio: 'Correios PAC', frete: 18.9,
      obs: 'Festa no dia 20/12, se possível enviar até dia 17.',
      itens: [
        { id: 'topper-nome', nome: 'Topper com nome em arame', qtd: 1, preco: 89, nota: 'Malu' },
        { id: 'estrelas', nome: 'Marcadores de lugar Estrela (10 un.)', qtd: 1, preco: 65, nota: 'Leila, Israel, Flávio, Bárbara, Rubia, Ariana, Lorena, Tamara, Ari, Malu' }
      ]
    },
    {
      id: '#1047', cliente: 'Carla Mendes', email: 'carla.mendes@exemplo.com.br', telefone: '(11) 98123-4567',
      endereco: 'Av. Pompeia, 1450 · Pompeia', cidade: 'São Paulo, SP', cep: '05023-000',
      data: '2026-12-10T09:15:00', status: 'novo', pagamento: 'Cartão de crédito (3x)', envio: 'Correios SEDEX', frete: 24.5,
      obs: '',
      itens: [
        { id: 'coroa', nome: 'Coroa de aniversário personalizada', qtd: 1, preco: 58, nota: 'Hector' },
        { id: 'peixinho', nome: 'Saquinho Peixinho listrado', qtd: 6, preco: 42, nota: '' }
      ]
    },
    {
      id: '#1046', cliente: 'Juliana Prado', email: 'ju.prado@exemplo.com.br', telefone: '(21) 99555-8877',
      endereco: 'Rua Visconde de Pirajá, 300 · Ipanema', cidade: 'Rio de Janeiro, RJ', cep: '22410-000',
      data: '2026-12-09T18:02:00', status: 'producao', pagamento: 'Pix', envio: 'Correios PAC', frete: 21,
      obs: 'Vestidos das fadinhas em rosa e azul-claro.',
      itens: [
        { id: 'fadinhas', nome: 'Fadinhas de papel (kit com 4)', qtd: 1, preco: 68, nota: 'Rosa e azul-claro' },
        { id: 'flor', nome: 'Flores de papel (trio)', qtd: 2, preco: 75, nota: '' }
      ]
    },
    {
      id: '#1045', cliente: 'Beatriz Souza', email: 'bia.souza@exemplo.com.br', telefone: '(41) 99701-2233',
      endereco: 'Rua Mateus Leme, 820 · São Francisco', cidade: 'Curitiba, PR', cep: '80510-190',
      data: '2026-12-08T11:47:00', status: 'producao', pagamento: 'Pix', envio: 'Correios PAC', frete: 26.4,
      obs: 'Tema: cantina italiana.',
      itens: [
        { id: 'plaquinhas', nome: 'Plaquinhas para doces (12 un.)', qtd: 2, preco: 54, nota: 'sapori, pasta, grazie, colori, amici, allegria, amore' },
        { id: 'tag', nome: 'Tags personalizadas (20 un.)', qtd: 1, preco: 38, nota: 'Pipo · 2 anos' }
      ]
    },
    {
      id: '#1044', cliente: 'Fernanda Lima', email: 'fe.lima@exemplo.com.br', telefone: '(31) 98444-1020',
      endereco: 'Retirada no ateliê', cidade: 'Belo Horizonte, MG', cep: '',
      data: '2026-12-07T16:20:00', status: 'producao', pagamento: 'Pix', envio: 'Retirada no ateliê', frete: 0,
      obs: 'Vai retirar no sábado pela manhã.',
      itens: [
        { id: 'topper-nome', nome: 'Topper com nome em arame', qtd: 1, preco: 89, nota: 'Lia' },
        { id: 'fadinhas', nome: 'Fadinhas de papel (kit com 4)', qtd: 1, preco: 68, nota: 'Tons de bege' }
      ]
    },
    {
      id: '#1043', cliente: 'Marina Costa', email: 'marina.costa@exemplo.com.br', telefone: '(51) 99620-4411',
      endereco: 'Rua Padre Chagas, 77 · Moinhos de Vento', cidade: 'Porto Alegre, RS', cep: '90570-080',
      data: '2026-12-05T10:05:00', status: 'enviado', pagamento: 'Cartão de crédito', envio: 'Correios SEDEX', frete: 32.8,
      rastreio: 'QB123456789BR', obs: '',
      itens: [
        { id: 'medalha', nome: 'Quadrinho em metal repuxado', qtd: 1, preco: 96, nota: '' },
        { id: 'flor', nome: 'Flores de papel (trio)', qtd: 1, preco: 75, nota: '' }
      ]
    },
    {
      id: '#1042', cliente: 'Patrícia Alves', email: 'pati.alves@exemplo.com.br', telefone: '(19) 99211-7788',
      endereco: 'Rua Coronel Quirino, 1500 · Cambuí', cidade: 'Campinas, SP', cep: '13025-002',
      data: '2026-12-04T13:40:00', status: 'enviado', pagamento: 'Pix', envio: 'Correios PAC', frete: 22.6,
      rastreio: 'QB987654321BR', obs: '',
      itens: [
        { id: 'peixinho', nome: 'Saquinho Peixinho listrado', qtd: 10, preco: 42, nota: '' },
        { id: 'tag', nome: 'Tags personalizadas (20 un.)', qtd: 1, preco: 38, nota: 'Rafa · 2 anos' }
      ]
    },
    {
      id: '#1041', cliente: 'Luiza Martins', email: 'lu.martins@exemplo.com.br', telefone: '(21) 98777-3311',
      endereco: 'Rua Gavião Peixoto, 210 · Icaraí', cidade: 'Niterói, RJ', cep: '24230-100',
      data: '2026-12-01T09:30:00', status: 'entregue', pagamento: 'Pix', envio: 'Correios PAC', frete: 20.2, obs: '',
      itens: [{ id: 'estrelas', nome: 'Marcadores de lugar Estrela (10 un.)', qtd: 2, preco: 65, nota: '20 nomes enviados por e-mail' }]
    },
    {
      id: '#1040', cliente: 'Renata Gomes', email: 'renata.g@exemplo.com.br', telefone: '(31) 99333-5566',
      endereco: 'Rua Pernambuco, 1000 · Savassi', cidade: 'Belo Horizonte, MG', cep: '30130-151',
      data: '2026-11-29T15:10:00', status: 'entregue', pagamento: 'Cartão de crédito', envio: 'Motoboy', frete: 15, obs: '',
      itens: [
        { id: 'coroa', nome: 'Coroa de aniversário personalizada', qtd: 1, preco: 58, nota: 'Otto' },
        { id: 'topper-nome', nome: 'Topper com nome em arame', qtd: 1, preco: 89, nota: 'Otto' }
      ]
    },
    {
      id: '#1039', cliente: 'Camila Rocha', email: 'camila.rocha@exemplo.com.br', telefone: '(71) 99123-0099',
      endereco: 'Rua Marquês de Leão, 50 · Barra', cidade: 'Salvador, BA', cep: '40140-230',
      data: '2026-11-27T20:45:00', status: 'entregue', pagamento: 'Boleto', envio: 'Correios PAC', frete: 34.1, obs: '',
      itens: [{ id: 'flor', nome: 'Flores de papel (trio)', qtd: 1, preco: 75, nota: '' }]
    },
    {
      id: '#1038', cliente: 'Débora Nunes', email: 'debora.n@exemplo.com.br', telefone: '(81) 99888-1212',
      endereco: 'Rua da Aurora, 300 · Boa Vista', cidade: 'Recife, PE', cep: '50050-000',
      data: '2026-11-25T08:12:00', status: 'cancelado', pagamento: 'Boleto (não pago)', envio: 'Correios PAC', frete: 36, obs: 'Boleto venceu sem pagamento.',
      itens: [{ id: 'fadinhas', nome: 'Fadinhas de papel (kit com 4)', qtd: 1, preco: 68, nota: '' }]
    },
    {
      id: '#1037', cliente: 'Helena Duarte', email: 'helena.d@exemplo.com.br', telefone: '(48) 99654-7070',
      endereco: 'Rua Bocaiúva, 2000 · Centro', cidade: 'Florianópolis, SC', cep: '88015-530',
      data: '2026-11-22T17:25:00', status: 'entregue', pagamento: 'Pix', envio: 'Correios PAC', frete: 29.9, obs: '',
      itens: [{ id: 'plaquinhas', nome: 'Plaquinhas para doces (12 un.)', qtd: 1, preco: 54, nota: 'brigadeiro, beijinho, cajuzinho' }]
    }
  ],

  mensagens: [
    {
      id: 'm7', nome: 'Paula Teixeira', contato: 'paula.t@exemplo.com.br', data: '2026-12-10T11:20:00',
      dataFesta: '2027-01-18', tema: 'Fundo do mar', lida: false, status: 'nova', notas: '',
      msg: 'Oi! Vou fazer o aniversário de 4 anos do Theo com tema fundo do mar, para umas 30 crianças. Queria saber se vocês fazem um kit completo: topper, saquinhos de peixinho para lembrança e plaquinhas para os doces. Qual seria o valor e o prazo?'
    },
    {
      id: 'm6', nome: 'Roberto Antunes', contato: '(31) 98765-4321', data: '2026-12-09T19:03:00',
      dataFesta: '2027-02-07', tema: 'Batizado', lida: false, status: 'nova', notas: '',
      msg: 'Boa noite. Gostaria de um orçamento para o batizado da minha filha Alice: marcadores de lugar para 40 convidados e algumas flores de papel brancas para a mesa.'
    },
    {
      id: 'm5', nome: 'Sofia Carvalho', contato: 'sofia.carvalho@exemplo.com.br', data: '2026-12-09T08:41:00',
      dataFesta: '2027-03-14', tema: 'Circo', lida: false, status: 'nova', notas: '',
      msg: 'Amei os palhacinhos que vi no Instagram! Vocês fariam toppers de circo para cupcakes? Seriam uns 50.'
    },
    {
      id: 'm4', nome: 'Gabriela Freitas', contato: '(21) 99111-2233', data: '2026-12-07T14:15:00',
      dataFesta: '2026-12-28', tema: 'Fadas', lida: true, status: 'respondida', notas: 'Orçamento enviado no WhatsApp em 07/12. Aguardando resposta.',
      msg: 'Olá! Preciso de fadinhas para decorar o bolo e a mesa, festa de 5 anos da Clara. Dá tempo para o dia 28?'
    },
    {
      id: 'm3', nome: 'Tatiane Moura', contato: 'tati.moura@exemplo.com.br', data: '2026-12-05T10:50:00',
      dataFesta: '2027-01-09', tema: 'Montanhas de Minas', lida: true, status: 'respondida', notas: 'Mandar proposta com montanhas em kraft e nome em arame até sexta.',
      msg: 'Vi a festa do Otto com as montanhas de Minas e me apaixonei. Queria algo parecido para o meu filho, com o nome Bento.'
    },
    {
      id: 'm2', nome: 'Igor Santana', contato: 'igor@lojinha-exemplo.com.br', data: '2026-12-02T16:30:00',
      dataFesta: '', tema: 'Parceria / revenda', lida: true, status: 'arquivada', notas: '',
      msg: 'Olá, tenho uma loja de artigos infantis e gostaria de saber se vocês trabalham com revenda dos saquinhos de peixinho.'
    },
    {
      id: 'm1', nome: 'Larissa Pinto', contato: '(11) 97000-4545', data: '2026-11-30T12:00:00',
      dataFesta: '2026-12-20', tema: 'Chá de bebê · estrelas', lida: true, status: 'respondida', notas: 'Fechou! Ver pedido no WhatsApp.',
      msg: 'Oi, queria estrelas azul-marinho com o nome dos convidados para o chá de bebê, umas 25.'
    }
  ],

  insta: [
    { id: 'p12', ilu: 'estrela', tom: '#ECEEF1', legenda: 'Marcadores de lugar com o nome de cada convidado ✨', data: '2026-12-09', curtidas: 214, ordem: 1 },
    { id: 'p11', ilu: 'fadas', tom: '#F2ECEA', legenda: 'Fadinhas de papel para a festa da Lia', data: '2026-12-06', curtidas: 187, ordem: 2 },
    { id: 'p10', ilu: 'peixe', tom: '#ECEFF2', legenda: 'Peixinhos listrados prontos para nadar até a festa', data: '2026-12-03', curtidas: 301, ordem: 3 },
    { id: 'p9', ilu: 'topperNome', tom: '#ECEBE8', legenda: 'Malu em arame, letra por letra', data: '2026-11-29', curtidas: 156, ordem: 4 },
    { id: 'p8', ilu: 'plaquinhas', tom: '#F1EDE5', legenda: 'Pipo, 2 anos · cantina italiana', data: '2026-11-25', curtidas: 243, ordem: 5 },
    { id: 'p7', ilu: 'coroa', tom: '#EFEDE6', legenda: 'Uma coroa para o Hector', data: '2026-11-21', curtidas: 132, ordem: 6 },
    { id: 'p6', ilu: 'medalha', tom: '#EFECEA', legenda: 'Metal repuxado: a joaninha', data: '2026-11-17', curtidas: 98, ordem: null },
    { id: 'p5', ilu: 'flor', tom: '#F3EEE6', legenda: 'Flores de papel em tons de areia', data: '2026-11-12', curtidas: 176, ordem: null },
    { id: 'p4', ilu: 'tag', tom: '#F3EFE3', legenda: 'Rafa, 2 anos · tags de lembrancinha', data: '2026-11-08', curtidas: 121, ordem: null },
    { id: 'p3', ilu: 'estrela', tom: '#E9ECF2', legenda: 'Bastidores: bordando as estrelas', data: '2026-11-03', curtidas: 88, ordem: null },
    { id: 'p2', ilu: 'fadas', tom: '#EFE9E6', legenda: 'Fadas e flores no vaso', data: '2026-10-29', curtidas: 143, ordem: null },
    { id: 'p1', ilu: 'peixe', tom: '#E8EDF1', legenda: 'Saquinhos para a turma toda', data: '2026-10-24', curtidas: 110, ordem: null }
  ]
};
