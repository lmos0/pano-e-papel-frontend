# Requisitos não funcionais — E-commerce do ateliê

Dec 11, 2026 · @Luis Marcio

Como a loja precisa se comportar: rápida mesmo com a API dormindo no free tier, sem perder pedido nem pagamento, segura para dados de clientes e fácil de manter por uma pessoa. São 64 requisitos em oito áreas; os marcados como (proposta) ainda não foram decididos e podem mudar.

## Desempenho

| ID | Requisito |
| --- | --- |
| RNF-01 | Home, listagem e páginas de produto são HTML pré-renderizado e arquivos estáticos servidos pela CDN; nenhuma visita a elas depende da API nem do banco. |
| RNF-02 | O carregamento de uma página de produto num celular em 4G leva até 2,5 s para o maior elemento visível (LCP) (proposta). |
| RNF-03 | Fotos são servidas em WebP, nas variantes miniatura e grande, com nomes versionados e cache imutável. |
| RNF-04 | A API responde ao `/health` sem acessar o banco e sobe sem esperar conexão com o Neon. |
| RNF-05 | O front pré-aquece a API ao carregar a página e ao adicionar itens à sacola, para o checkout não pagar o cold start na maioria das visitas. |
| RNF-06 | Com a API já acordada, criar um pedido leva até 2 s, sem contar a cotação de frete (proposta). |
| RNF-07 | Chamadas da loja à API usam timeout maior e retry com backoff para tolerar o cold start, com estado de carregamento visível. |

## Disponibilidade e resiliência

| ID | Requisito |
| --- | --- |
| RNF-08 | A loja continua navegável com a API ou o banco fora do ar; só checkout, acompanhamento de pedido, encomendas e admin dependem deles. |
| RNF-09 | Webhooks de pagamento são recebidos por um Worker que não dorme, gravados no R2 e respondidos com 200 antes de qualquer processamento. |
| RNF-10 | Todo processamento de eventos externos é idempotente: o mesmo evento aplicado duas vezes produz o mesmo resultado. |
| RNF-11 | Nenhum pedido pago depende só do webhook: o job de conciliação corrige o status consultando a AbacatePay. |
| RNF-12 | Efeitos externos (e-mails) passam pela outbox e nunca são chamados dentro de uma transação do banco. |
| RNF-13 | Falhas na cotação do Melhor Envio caem na tabela de frete própria em até 5 s (proposta). |
| RNF-14 | Um cron externo acorda a API periodicamente para rodar conciliação, expiração e outbox. |
| RNF-15 | Os logs da API são estruturados em JSON, com o número do pedido e o ID do evento quando houver (proposta). |

## Segurança

| ID | Requisito |
| --- | --- |
| RNF-16 | O admin fica atrás do Cloudflare Access, e toda rota `/admin/*` da API valida o JWT do Access (assinatura, audiência e e-mail permitido). |
| RNF-17 | O código do admin é um build separado e nunca entra no bundle da loja. |
| RNF-18 | Webhooks só são aceitos com o secret da URL e a assinatura HMAC-SHA256 válidos, calculada sobre o corpo bruto. |
| RNF-19 | Tokens de magic link e chaves de acesso a pedidos são gerados com 32 bytes aleatórios e guardados só como hash SHA-256. |
| RNF-20 | A sessão do cliente usa cookie `HttpOnly`, `Secure` e `SameSite`, assinado com HMAC e de curta duração. |
| RNF-21 | O cliente acessa um pedido só pelo \`public\_id\` (UUID) com a chave de acesso; o número sequencial serve apenas para exibição e nunca dá acesso a nada. |
| RNF-22 | Toda entrada externa é validada com zod na API; preço, estoque e personalização vêm sempre do banco, nunca do navegador. |
| RNF-23 | SQL usa sempre parâmetros (tagged templates do `Bun.sql`); escape de HTML fica a cargo do React; criptografia usa Web Crypto, sem implementações próprias. |
| RNF-24 | Rotas públicas que enviam e-mail ou gravam dados (magic link, encomendas, checkout) têm rate limit por IP e, quando couber, por e-mail. |
| RNF-25 | Segredos ficam em variáveis de ambiente das plataformas, nunca no repositório; a credencial do backup só tem permissão de escrita no bucket. |
| RNF-26 | Uploads usam presigned URLs de curta validade, restritas ao tipo de imagem e a um tamanho máximo. |

## Privacidade e LGPD

| ID | Requisito |
| --- | --- |
| RNF-27 | A loja coleta só os dados necessários para entregar e falar com o cliente: nome, e-mail, telefone opcional e endereço; o formulário de encomendas coleta nome e contato. |
| RNF-28 | Dados de cartão e de Pix nunca passam pela loja; o pagamento acontece no checkout hospedado da AbacatePay. |
| RNF-29 | A loja publica uma política de privacidade que lista os dados coletados, a finalidade e os serviços que os recebem (AbacatePay, Melhor Envio, Resend). |
| RNF-30 | Pedidos de orçamento arquivados têm prazo de retenção definido, depois do qual nome e contato são apagados; o prazo ainda será decidido. |
| RNF-31 | Os backups são criptografados antes de sair do runner, porque contêm dados pessoais. |
| RNF-32 | Logs não registram endereço, telefone, tokens nem corpos completos de requisição. |
| RNF-33 | A loja não carrega scripts de terceiros que rastreiem o visitante (proposta). |

## Dados e recuperação

| ID | Requisito |
| --- | --- |
| RNF-34 | Reserva de estoque, vaga na fila, mudança de estado e gravação na outbox acontecem na mesma transação. |
| RNF-35 | Transições de estado filtram pelo estado de origem, para eventos concorrentes não aplicarem a mesma mudança duas vezes. |
| RNF-36 | Atualizações de estoque rodam em ordem fixa de `product_id`, para evitar deadlocks. |
| RNF-37 | Constraints do banco garantem as regras básicas: estoque nunca negativo, total igual a subtotal mais frete, uma única linha de configuração. |
| RNF-38 | Pedidos guardam snapshot de preço, nome, personalização e endereço; mudanças posteriores no catálogo não alteram pedidos feitos. |
| RNF-39 | Produtos referenciados por pedidos nunca são apagados fisicamente (exclusão lógica). |
| RNF-40 | O backup roda uma vez por dia; no pior caso, a perda é de até um dia de dados, e os pagamentos desse intervalo podem ser reconstruídos pela AbacatePay. |
| RNF-41 | Cada backup é restaurado automaticamente num Postgres temporário para conferência; uma falha gera aviso. |
| RNF-42 | O bucket de backup tem versionamento e retenção definida por regra de ciclo de vida. |
| RNF-43 | Migrações de banco são arquivos SQL versionados, aplicados em transação e protegidos contra execução simultânea. |

## Custo e hospedagem

| ID | Requisito |
| --- | --- |
| RNF-44 | A operação roda nos planos gratuitos de Cloudflare (Pages, R2, Workers, Access), Render, Neon e Resend; os custos fixos são o domínio `.com.br` e o armazenamento do backup no S3. |
| RNF-45 | O uso de cada free tier é acompanhado (horas de instância do Render, compute do Neon, envios do Resend, armazenamento do R2). |
| RNF-46 | O keep-alive da API não toca o banco, para não consumir as horas de compute do Neon. |
| RNF-47 | Se a loja crescer além dos free tiers, o primeiro upgrade previsto é a instância paga do Render, que elimina o cold start sem mudar a arquitetura. |

## Manutenibilidade

| ID | Requisito |
| --- | --- |
| RNF-48 | Backend em Bun + Hono + TypeScript no runtime nativo do Render, com `BUN_VERSION` fixado igual ao do ambiente local. |
| RNF-49 | Frontend em React + TypeScript + Vite + React Router v7, com pré-renderização das páginas de produto. |
| RNF-50 | Dois repositórios: `loja-web` (loja e admin) e `loja-api` (API, Worker, migrações e backup). |
| RNF-51 | O contrato entre front e API é OpenAPI 3.1, gerado dos schemas zod da API; o front gera os tipos a partir de uma versão fixada, e mudanças que quebram o contrato exigem versão major. |
| RNF-52 | Dependências de runtime limitadas a `hono`, `zod` e `@hono/zod-openapi` na API e `react`, `react-dom` e `react-router` no front; qualquer dependência nova exige um ADR. |
| RNF-53 | Acesso a dados sem ORM, com SQL escrito à mão e resultados validados por zod. |
| RNF-54 | Arquitetura hexagonal: domínio e casos de uso não dependem do Bun nem de HTTP; APIs específicas do runtime ficam nos adapters. |
| RNF-55 | Integrações externas (AbacatePay, Resend, Melhor Envio) são adapters via `fetch`, atrás de portas testáveis. |
| RNF-56 | Regras de domínio (transições de estado, reserva, capacidade, validação de personalização) têm testes automatizados com `bun test`. |
| RNF-57 | Decisões de arquitetura ficam registradas como ADRs; o repositório tem README, runbook e AGENTS.md. |

## Usabilidade e compatibilidade

| ID | Requisito |
| --- | --- |
| RNF-58 | Loja e admin são responsivos e usáveis em celular, que deve ser o principal dispositivo dos clientes e da dona (proposta). |
| RNF-59 | A interface segue WCAG 2.1 nível AA: contraste, navegação por teclado, rótulos em formulários e texto alternativo nas fotos (proposta). |
| RNF-60 | Funciona nas duas últimas versões de Chrome, Safari, Firefox e Edge, incluindo Safari no iOS (proposta). |
| RNF-61 | Textos em português do Brasil, valores em reais (R$ 1.234,56), datas no formato dd/mm/aaaa e horários em `America/Sao_Paulo`. |
| RNF-62 | Dias úteis de produção desconsideram sábados, domingos e feriados nacionais (proposta). |
| RNF-63 | Erros mostram ao cliente o que fazer em seguida (por exemplo, item esgotado ou loja lotada), sem mensagens técnicas. |
| RNF-64 | Formulários longos (checkout e encomendas) não perdem o que foi digitado se a API demorar ou falhar. |
