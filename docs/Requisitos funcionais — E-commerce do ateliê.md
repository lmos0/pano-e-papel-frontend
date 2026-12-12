# Requisitos funcionais — E-commerce do ateliê

Dec 11, 2026 · @Luis Marcio

O que a loja e o painel do ateliê precisam fazer, conforme as decisões dos ADRs e do modelo de dados. São 72 requisitos em oito áreas, cada um com um identificador para ser citado em issues, testes e commits.

## Loja

| ID | Requisito |
| --- | --- |
| RF-01 | A home mostra os produtos visíveis em cards com foto de capa, categoria, nome, preço e selo opcional (por exemplo, "Mais pedido"). |
| RF-02 | O cliente filtra os produtos por categoria. |
| RF-03 | A página do produto mostra fotos, categoria, nome, preço, descrição, lista de destaques e prazo de produção em dias úteis. |
| RF-04 | Produtos sem estoque aparecem como esgotados e não podem ir para a sacola. |
| RF-05 | A página do produto mostra os campos de personalização configurados para ele (texto curto, texto longo ou lista de opções), com rótulo, exemplo e limite de caracteres. |
| RF-06 | Campos de personalização obrigatórios impedem adicionar o item à sacola enquanto estiverem vazios. |
| RF-07 | A personalização vale para toda a quantidade do item e não altera o preço. |
| RF-08 | A home mostra até 6 polaroides do Instagram, na ordem definida no admin; cada uma abre o post no Instagram. |
| RF-09 | Quando a loja está pausada ou no limite de pedidos, a loja exibe o aviso configurado e não permite finalizar compras. |

## Sacola e checkout

| ID | Requisito |
| --- | --- |
| RF-10 | A sacola fica salva no navegador e sobrevive ao fechamento da página. |
| RF-11 | O mesmo produto pode estar na sacola mais de uma vez, com personalizações diferentes, cada um como um item separado. |
| RF-12 | O cliente altera a quantidade ou remove itens; a quantidade fica limitada ao estoque conhecido. |
| RF-13 | O checkout não exige cadastro nem senha; pede nome, e-mail, telefone opcional e endereço de entrega. |
| RF-14 | O CEP de destino é obrigatório e é a base da cotação de frete. |
| RF-15 | O checkout cota o frete pelo Melhor Envio com o peso e as dimensões dos itens e mostra as opções com preço e prazo. |
| RF-16 | Se a cotação falhar ou demorar, o checkout usa a tabela de frete própria, para nunca ficar sem opção de entrega. |
| RF-17 | Ao confirmar, o servidor revalida preço, estoque e personalização de cada item, sem confiar nos valores enviados pelo navegador. |
| RF-18 | O pedido só é criado se houver estoque para todos os itens e vaga na fila de produção; caso contrário, o cliente vê qual item esgotou ou o aviso de loja lotada. |
| RF-19 | Criado o pedido, o estoque fica reservado por 30 minutos e o cliente é levado ao checkout da AbacatePay. |
| RF-20 | Pedidos não pagos em 30 minutos expiram e devolvem estoque e vaga. |
| RF-21 | O checkout mostra um estado de carregamento enquanto a API responde, sem perder os dados preenchidos. |
| RF-70 | Se o preço de um item mudou desde que entrou na sacola, o checkout avisa o cliente e mostra o novo valor antes de criar o pedido. |
| RF-71 | Cada opção de frete mostra a previsão de entrega: o maior prazo de produção entre os itens da sacola mais o prazo de transporte, em dias úteis. |
| RF-72 | Depois do pagamento, o cliente volta para uma página com o número do pedido que consulta o status até a confirmação do pagamento e então mostra o pedido confirmado; se a confirmação demorar, informa que um e-mail será enviado. |

## Acompanhamento do pedido

| ID | Requisito |
| --- | --- |
| RF-22 | O cliente recebe por e-mail um link exclusivo do pedido, que mostra número, itens com personalização, endereço, valores, status, previsão de envio e rastreio. |
| RF-23 | O cliente pode pedir um link de acesso (magic link) informando o e-mail e ver todos os pedidos feitos com ele. |
| RF-24 | O magic link expira em 15 minutos, vale uma vez e só é consumido ao clicar em "Ver meus pedidos". |
| RF-25 | Ao pedir o magic link, o sistema responde sempre a mesma mensagem, sem revelar se o e-mail tem pedidos, e limita a quantidade de pedidos por e-mail e por IP. |
| RF-26 | Com o pedido pago e antes de entrar em produção, o cliente pode solicitar o cancelamento, informando o motivo. |
| RF-27 | Com o pedido entregue, o cliente pode solicitar a devolução, informando o motivo. |
| RF-28 | Solicitações de cancelamento e devolução só mudam o pedido depois da aprovação da dona; o cliente é avisado por e-mail da decisão. |
| RF-29 | Um pedido só pode ter uma solicitação aberta por vez. |

## Encomendas

| ID | Requisito |
| --- | --- |
| RF-30 | A página de encomendas explica as etapas (conversa, rascunho, produção, entrega) e oferece o formulário "Conte sua ideia". |
| RF-31 | O formulário pede nome, e-mail ou WhatsApp, data da festa, tema e um texto livre; nome e contato são obrigatórios. |
| RF-32 | O sistema identifica se o contato é e-mail ou WhatsApp e rejeita datas de festa no passado. |
| RF-33 | O formulário guarda o rascunho no navegador até a confirmação do envio, para o texto não se perder se a API demorar. |
| RF-34 | O formulário tem proteção contra spam (campo honeypot e limite de envios por IP). |
| RF-35 | Cada pedido de orçamento gera um aviso por e-mail para a dona. |

## Admin: acesso, visão geral e pedidos

| ID | Requisito |
| --- | --- |
| RF-36 | O admin só é acessível por e-mails autorizados, com login por código enviado ao e-mail (Cloudflare Access); o botão de sair encerra essa sessão. |
| RF-37 | A visão geral mostra pedidos novos, pedidos em produção com o total de peças, vendas do mês sem frete com a quantidade de pedidos, e mensagens não lidas. |
| RF-38 | A visão geral lista as peças a produzir (pedidos novos e em produção), do pedido mais antigo ao mais recente, com quantidade, personalização, número do pedido, cliente e status. |
| RF-39 | A lista de pedidos mostra número, cliente, cidade, data, itens, total e status, com abas por status (novo, em produção, enviado, entregue, cancelado, devolvido) e busca por número, cliente ou cidade. |
| RF-40 | A lista de pedidos pode ser exportada como planilha. |
| RF-41 | O detalhe do pedido mostra cliente, contato, endereço, itens com personalização, valores, previsão de envio e histórico de status. |
| RF-42 | A dona inicia a produção de um pedido pago. |
| RF-43 | A dona cria o envio no Melhor Envio a partir do pedido, informa o rastreio e marca o pedido como enviado; depois, marca como entregue. |
| RF-44 | A dona aprova ou recusa solicitações de cancelamento e devolução, com uma observação para o cliente; na devolução, decide se a peça volta ao estoque. |
| RF-45 | A dona marca o estorno de um pedido cancelado ou devolvido como concluído. |

## Admin: produtos, categorias e preços

| ID | Requisito |
| --- | --- |
| RF-46 | A lista de produtos mostra foto, nome, categoria, preço, prazo de produção e visibilidade, com busca, filtro por categoria e abas Todos, Visíveis e Ocultos. |
| RF-47 | A dona cria e edita produtos com nome, categoria, descrição, destaques, selo, preço, estoque, prazo de produção, peso e dimensões embalados. |
| RF-48 | Cada produto aceita até 8 fotos; a primeira é a capa. As fotos são reduzidas no navegador e enviadas direto ao armazenamento. |
| RF-49 | A dona configura os campos de personalização de cada produto: rótulo, tipo, obrigatoriedade, limite de caracteres, opções e exemplo. |
| RF-50 | A dona mostra ou esconde um produto na loja, e altera o preço direto na lista. |
| RF-51 | Excluir um produto o remove do admin e da loja, mas mantém o registro para os pedidos que o citam. |
| RF-52 | A dona reajusta preços em massa por percentual, para todos os produtos ou uma categoria, com regra de arredondamento e motivo opcional. |
| RF-53 | Cada reajuste fica no histórico, com o preço antigo e o novo de cada produto; pedidos já feitos não mudam. |
| RF-54 | A dona cria, renomeia, ordena e remove categorias; uma categoria com produtos só é removida depois que eles forem movidos. |

## Admin: mensagens, Instagram e configurações

| ID | Requisito |
| --- | --- |
| RF-55 | A tela de mensagens lista os pedidos de orçamento com abas Todas, Não lidas, Respondidas e Arquivadas; abrir uma mensagem a marca como lida. |
| RF-56 | A dona marca uma mensagem como respondida ou arquivada e registra anotações internas, como o valor orçado. |
| RF-57 | Quando o contato é WhatsApp, a mensagem tem um botão que abre a conversa no WhatsApp. |
| RF-58 | A dona adiciona um post do Instagram colando o link, subindo a foto e escrevendo a legenda (até 80 caracteres). |
| RF-59 | A dona mostra ou esconde cada post na home e muda a ordem; no máximo 6 ficam visíveis. |
| RF-60 | A dona define o limite de pedidos em aberto (aguardando pagamento, pagos e em produção) ou deixa sem limite. |
| RF-61 | A dona pausa e reativa a loja para novos pedidos, com um aviso exibido aos clientes. |

## Processos automáticos

| ID | Requisito |
| --- | --- |
| RF-62 | O sistema envia e-mails ao cliente quando o pedido é recebido, pago, entra em produção, é enviado (com rastreio) e quando uma solicitação é decidida. |
| RF-63 | Nenhum e-mail é enviado duas vezes para o mesmo evento, e falhas de envio são tentadas de novo. |
| RF-64 | A confirmação de pagamento da AbacatePay é recebida mesmo com a API dormindo, validada pela assinatura e aplicada uma única vez. |
| RF-65 | Um job confere na AbacatePay os pedidos aguardando pagamento e corrige o status mesmo sem webhook. |
| RF-66 | Um pagamento que chega depois da expiração confirma o pedido se ainda houver estoque e vaga; se não houver, cancela o pedido e marca o estorno como pendente. |
| RF-67 | O catálogo publicado (`products.json`) e a seção do Instagram (`instagram.json`) são atualizados em até um minuto após mudanças de produto, preço, estoque, capacidade ou posts. |
| RF-68 | Mudanças de produto disparam um novo build da loja, para as páginas pré-renderizadas refletirem o catálogo. |
| RF-69 | O banco tem backup diário criptografado fora da Cloudflare e do Neon, com teste automático de restauração e aviso em caso de falha. |

## Fora do escopo

- Contas de cliente com senha ou login social.
- Resposta às mensagens de encomenda pelo admin; a conversa acontece pelo WhatsApp.
- Integração com a API do Instagram; os posts são cadastrados à mão.
- Preço diferente por personalização.
- Estorno automático pela API da AbacatePay, até confirmar que ela oferece isso.
