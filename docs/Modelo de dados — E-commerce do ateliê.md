# Modelo de dados — E-commerce do ateliê

Dec 10, 2026 · @Luis Marcio

O pedido é o centro do modelo: uma máquina de oito estados, que na criação reserva estoque e uma vaga na fila de produção, expira em 30 minutos e só é cancelada ou devolvida com aprovação da dona da loja. Cada produto pode ter campos de personalização, obrigatórios ou não, sem alterar o preço. Banco: Postgres no Neon, acesso com `Bun.sql`, sem ORM.

## Máquina de estados

&#91;embedded content: máquina de estados do pedido · 8 estados\]

O caminho feliz desce pela esquerda. As setas tracejadas tratam o Pix pago depois que o pedido expirou, e as destacadas exigem aprovação da dona no admin.

## Transições

Os estados ficam na coluna `orders.status`, um enum do Postgres: `pending_payment`, `paid`, `in_production`, `expired`, `shipped`, `delivered`, `canceled` e `returned`. Toda transição grava uma linha em `order_events`. Depois que a produção começa, o cliente não pode mais pedir cancelamento, porque a peça já está sendo personalizada.

| De | Para | Gatilho | Estoque |
| --- | --- | --- | --- |
| (novo) | Aguardando pagamento | Checkout cria o pedido e a cobrança, se houver estoque e vaga na fila | Baixa a quantidade de cada item |
| Aguardando pagamento | Pago | Webhook `checkout.completed` ou job de conciliação | Sem mudança |
| Aguardando pagamento | Expirado | 30 minutos sem pagamento (expiração preguiçosa ou job) | Devolve |
| Expirado | Pago | Pagamento tardio, com estoque e vaga disponíveis | Baixa de novo |
| Expirado | Cancelado | Pagamento tardio, sem estoque ou sem vaga | Sem mudança; estorno pendente |
| Pago | Em produção | Dona inicia a produção no admin | Sem mudança |
| Pago | Cancelado | Solicitação de cancelamento aprovada pela dona | Devolve |
| Em produção | Enviado | Dona gera a etiqueta e informa o rastreio | Sem mudança |
| Enviado | Entregue | Dona marca como entregue | Sem mudança |
| Entregue | Devolvido | Solicitação de devolução aprovada e peça recebida | Devolve só se a dona marcar a peça como vendável |

## Diagrama das tabelas

Catálogo e pedidos se ligam por chaves estrangeiras. As tabelas de infraestrutura ficam sem FK de propósito: guardam a referência ao pedido no payload, para registrar um evento ou e-mail mesmo antes de o pedido ser encontrado.

```mermaid
erDiagram
  categories ||--o{ products : "agrupa"
  products ||--o{ product_images : "tem"
  products ||--o{ product_custom_fields : "personaliza com"
  products ||--o{ order_items : "vendido em"
  orders ||--|{ order_items : "contém"
  orders ||--o{ order_events : "registra"
  orders ||--o{ order_requests : "recebe"
  categories |o--o{ price_adjustments : "escopo"
  price_adjustments ||--|{ price_adjustment_items : "detalha"
  products ||--o{ price_adjustment_items : "reajustado em"
  categories {
    uuid id PK
    text slug UK
    text name
    int position
  }
  products {
    uuid id PK
    uuid category_id FK
    text slug UK
    text name
    text description
    text_array highlights
    text badge
    int price_cents
    int stock
    int production_days
    int weight_g
    int height_cm
    int width_cm
    int length_cm
    bool visible
    timestamptz deleted_at
    timestamptz created_at
    timestamptz updated_at
  }
  product_images {
    uuid id PK
    uuid product_id FK
    text r2_key
    int position
    text alt
  }
  product_custom_fields {
    uuid id PK
    uuid product_id FK
    text key
    text label
    text type
    bool required
    int max_length
    jsonb options
    text placeholder
    int position
  }
  orders {
    bigint id PK
    int number UK
    uuid public_id UK
    bytea access_key_hash
    order_status status
    timestamptz expires_at
    text customer_name
    text customer_email
    text customer_phone
    text ship_cep
    text ship_street
    text ship_number
    text ship_complement
    text ship_district
    text ship_city
    text ship_uf
    int subtotal_cents
    int shipping_cents
    int total_cents
    text shipping_service_id
    text shipping_service_name
    text shipping_quote_source
    date ship_by
    text abacate_checkout_id UK
    text me_shipment_id
    text tracking_code
    text refund_status
    timestamptz paid_at
    timestamptz production_started_at
    timestamptz expired_at
    timestamptz shipped_at
    timestamptz delivered_at
    timestamptz canceled_at
    timestamptz returned_at
    timestamptz created_at
    timestamptz updated_at
  }
  order_items {
    bigint id PK
    bigint order_id FK
    uuid product_id FK
    text product_name
    int unit_price_cents
    int quantity
    jsonb customization
  }
  order_events {
    bigint id PK
    bigint order_id FK
    order_status from_status
    order_status to_status
    text source
    jsonb detail
    timestamptz created_at
  }
  order_requests {
    uuid id PK
    bigint order_id FK
    text kind
    text reason
    text status
    bool restock
    text owner_note
    timestamptz created_at
    timestamptz decided_at
  }
  store_settings {
    bool id PK
    int open_orders_limit
    bool orders_paused
    text paused_message
    timestamptz updated_at
  }
  webhook_events {
    text id PK
    text type
    jsonb payload
    timestamptz received_at
    timestamptz processed_at
    text error
  }
  outbox {
    bigint id PK
    text kind
    text recipient
    jsonb payload
    text dedupe_key UK
    int attempts
    timestamptz next_attempt_at
    timestamptz sent_at
    text last_error
  }
  price_adjustments {
    uuid id PK
    numeric percent
    uuid category_id FK
    text rounding
    text note
    timestamptz applied_at
  }
  price_adjustment_items {
    uuid adjustment_id PK,FK
    uuid product_id PK,FK
    int old_price_cents
    int new_price_cents
  }
  instagram_posts {
    uuid id PK
    text url UK
    text shortcode UK
    text r2_key
    text caption
    bool visible
    int position
    timestamptz created_at
  }
  quote_requests {
    uuid id PK
    text name
    text contact
    text contact_type
    date party_date
    text theme
    text details
    text status
    text owner_notes
    timestamptz created_at
    timestamptz read_at
    timestamptz answered_at
  }
  magic_link_tokens {
    bytea token_hash PK
    text email
    timestamptz expires_at
    timestamptz used_at
    timestamptz created_at
  }
```

## Catálogo

O catálogo é a fonte do `products.json` e das páginas pré-renderizadas. Produtos têm estoque de várias unidades.

### products

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `category_id` | `uuid` | FK para `categories` |
| `slug` | `text` | Único entre produtos não excluídos (índice único parcial `WHERE deleted_at IS NULL`); usado na URL do produto |
| `name` | `text` | Obrigatório |
| `description` | `text` | Texto livre |
| `highlights` | `text[]` | Itens da lista com check na página do produto |
| `badge` | `text` | Selo opcional no card, como "Mais pedido" ou "Novo" |
| `price_cents` | `integer` | `> 0`, em centavos de real; a personalização não altera o preço |
| `stock` | `integer` | `>= 0` (constraint `CHECK`); unidades disponíveis já descontadas as reservas |
| `production_days` | `integer` | Dias úteis de produção depois do pagamento |
| `weight_g` | `integer` | Peso embalado, para o frete |
| `height_cm`, `width_cm`, `length_cm` | `integer` | Dimensões embaladas, para o frete |
| `visible` | `boolean` | Chave "Na loja" do admin; só produtos visíveis e não excluídos entram no `products.json` |
| `deleted_at` | `timestamptz` | Exclusão lógica: preenchido pelo botão de excluir. O produto some do admin e da loja, mas continua no banco para os pedidos que o referenciam |
| `created_at`, `updated_at` | `timestamptz` | Preenchidos pelo banco |

### product\_images

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `product_id` | `uuid` | FK para `products`, `ON DELETE CASCADE` |
| `r2_key` | `text` | Chave do objeto no R2, com hash do conteúdo no nome |
| `position` | `integer` | Ordem de exibição; a posição 0 é a capa |
| `alt` | `text` | Texto alternativo, obrigatório |

### categories

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `slug` | `text` | Único, por exemplo `toppers` ou `mesa-posta` |
| `name` | `text` | Nome exibido no card |
| `position` | `integer` | Ordem no menu da loja |
| `created_at`, `updated_at` | `timestamptz` | Preenchidos pelo banco |

As categorias têm tela própria no admin. A FK de `products` usa `ON DELETE RESTRICT`: uma categoria com produtos, mesmo excluídos, só sai depois que eles forem movidos para outra.

### product\_custom\_fields

Os campos de personalização de cada produto. Um produto sem campos não é personalizável. O valor preenchido vale para toda a quantidade do item: um kit de 10 marcadores com o nome "Leila" gera 10 peças com "Leila".

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `product_id` | `uuid` | FK para `products`, `ON DELETE CASCADE` |
| `key` | `text` | Único por produto, por exemplo `name`; chave no `customization` do item |
| `label` | `text` | Rótulo do campo no formulário |
| `type` | `text` | `text`, `textarea` ou `select` |
| `required` | `boolean` | Campo obrigatório para adicionar à sacola |
| `max_length` | `integer` | Limite de caracteres em `text` e `textarea` |
| `options` | `jsonb` | Opções de um `select`, por exemplo cores |
| `placeholder` | `text` | Texto de exemplo no campo |
| `position` | `integer` | Ordem no formulário |

Os campos entram no `products.json`, para o front montar o formulário. A API monta a validação zod do item a partir das mesmas linhas, sem confiar no que o front enviou.

### store\_settings

Uma linha só, com as regras de capacidade da loja, editadas no admin.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `boolean` | Chave primária, sempre `true` (`CHECK`), para existir uma única linha |
| `open_orders_limit` | `integer` | Máximo de pedidos em aberto (aguardando pagamento, pago ou em produção); nulo = sem limite |
| `orders_paused` | `boolean` | Fecha a loja para novos pedidos, por exemplo em férias |
| `paused_message` | `text` | Aviso exibido na loja enquanto ela está fechada ou lotada |
| `updated_at` | `timestamptz` | Preenchido pelo banco |

### price\_adjustments

Cada uso do botão "Reajustar preços" vira uma linha, com o detalhe por produto em `price_adjustment_items`. Os pedidos não são afetados, porque guardam o preço em snapshot.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `percent` | `numeric(6,2)` | Variação aplicada, por exemplo `10.00` (+10%) ou `-5.00` (−5%); diferente de zero |
| `category_id` | `uuid` | FK para `categories`; nulo = todos os produtos |
| `rounding` | `text` | Regra de arredondamento do novo preço; as opções saem da tela de reajuste |
| `note` | `text` | Motivo informado pela dona, opcional |
| `applied_at` | `timestamptz` | Preenchido pelo banco |

### price\_adjustment\_items

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `adjustment_id` | `uuid` | FK para `price_adjustments` |
| `product_id` | `uuid` | FK para `products` |
| `old_price_cents` | `integer` | Preço antes do reajuste |
| `new_price_cents` | `integer` | Preço depois do reajuste |

Chave primária composta: (`adjustment_id`, `product_id`). O reajuste roda numa única transação: grava as linhas de histórico, atualiza os preços e marca o `products.json` como desatualizado.

## Instagram

A home mostra os posts como polaroides: a dona sobe a foto, escreve a legenda e cola o link do post público, e cada polaroide leva ao post no Instagram. Não há integração com a API, token nem script de terceiros.

### instagram\_posts

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `url` | `text` | Link normalizado do post (`https://www.instagram.com/p/<shortcode>/`); único |
| `shortcode` | `text` | Extraído do link pela API; único |
| `r2_key` | `text` | Foto da polaroide no R2, quadrada, com hash do conteúdo no nome |
| `caption` | `text` | Legenda escrita à mão na polaroide; até 80 caracteres; também serve de texto alternativo da foto |
| `visible` | `boolean` | Mostrar ou esconder na home |
| `position` | `integer` | Ordem na seção "no instagram"; no máximo 6 posts visíveis |
| `created_at` | `timestamptz` | Preenchido pelo banco |

A foto sobe direto para o R2 por presigned URL, com a variante quadrada gerada no navegador, como as fotos de produto. A lista de posts visíveis vai para um `instagram.json` no R2, gerado como o `products.json`.

## Pedidos

O pedido guarda um snapshot de tudo que pode mudar depois: endereço, nome e preço dos produtos, valor e serviço de frete.

### orders

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `bigint` identity | Chave interna, nunca exposta |
| `number` | `integer` | Único, de uma sequence que começa em 1001; o "#1048" do admin, dos e-mails e da página do pedido |
| `public_id` | `uuid` | Único; usado nas URLs e no `externalId` da AbacatePay |
| `access_key_hash` | `bytea` | SHA-256 da `access_key` do link do pedido |
| `status` | enum `order_status` | Ver Transições |
| `expires_at` | `timestamptz` | `created_at` + 30 minutos |
| `customer_name` | `text` | Obrigatório |
| `customer_email` | `text` | Normalizado em minúsculas; indexado |
| `customer_phone` | `text` | Opcional |
| `ship_cep`, `ship_street`, `ship_number`, `ship_complement`, `ship_district`, `ship_city`, `ship_uf` | `text` | Snapshot do endereço de entrega |
| `subtotal_cents`, `shipping_cents`, `total_cents` | `integer` | `total = subtotal + shipping` (constraint `CHECK`) |
| `shipping_service_id`, `shipping_service_name` | `text` | Serviço escolhido na cotação do Melhor Envio |
| `shipping_quote_source` | `text` | `melhor_envio` ou `fallback_table` |
| `ship_by` | `date` | Previsão de envio: data do pagamento + o maior `production_days` entre os itens, em dias úteis |
| `abacate_checkout_id` | `text` | Único; ID da cobrança na AbacatePay |
| `me_shipment_id`, `tracking_code` | `text` | Preenchidos no envio |
| `refund_status` | `text` | `none`, `pending` ou `done` |
| `paid_at`, `production_started_at`, `expired_at`, `shipped_at`, `delivered_at`, `canceled_at`, `returned_at` | `timestamptz` | Um por transição |
| `created_at`, `updated_at` | `timestamptz` | Preenchidos pelo banco |

### order\_items

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `bigint` identity | Chave primária; o mesmo produto pode aparecer em várias linhas com personalizações diferentes |
| `order_id` | `bigint` | FK para `orders`; indexado |
| `product_id` | `uuid` | FK para `products` |
| `product_name` | `text` | Snapshot do nome |
| `unit_price_cents` | `integer` | Snapshot do preço |
| `quantity` | `integer` | `> 0` |
| `customization` | `jsonb` | Snapshot de cada campo preenchido: `key`, `label` e `value`; vazio quando o produto não tem campos |

### order\_events

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `bigint` identity | Chave primária |
| `order_id` | `bigint` | FK para `orders` |
| `from_status`, `to_status` | enum `order_status` | `from_status` nulo na criação |
| `source` | `text` | `checkout`, `webhook`, `reconciliation`, `expiration` ou `admin` |
| `detail` | `jsonb` | Contexto, como o ID do evento do webhook |
| `created_at` | `timestamptz` | Preenchido pelo banco |

### order\_requests

Cancelamentos e devoluções pedidos pelo cliente. Nenhum muda o pedido até a dona aprovar.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `order_id` | `bigint` | FK para `orders` |
| `kind` | `text` | `cancel` (pedido pago, antes de entrar em produção) ou `return` (pedido entregue) |
| `reason` | `text` | Motivo informado pelo cliente |
| `status` | `text` | `requested`, `approved` ou `rejected` |
| `restock` | `boolean` | Só em devoluções: a peça volta ao estoque |
| `owner_note` | `text` | Observação da dona, enviada ao cliente |
| `created_at`, `decided_at` | `timestamptz` | Pedido e decisão |

Um índice único parcial em (`order_id`) `WHERE status = 'requested'` impede duas solicitações abertas para o mesmo pedido.

## Encomendas

Pedidos sob orçamento chegam por um formulário de contato e são lidos pela dona no admin. Não geram pedido, pagamento nem reserva de estoque; a conversa e o orçamento acontecem pelo WhatsApp, e no admin ela só marca o pedido como respondido ou arquivado.

### quote\_requests

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `uuid` | Chave primária |
| `name` | `text` | Obrigatório |
| `contact` | `text` | E-mail ou WhatsApp, como digitado |
| `contact_type` | `text` | `email` ou `whatsapp`, detectado pela API; o WhatsApp é normalizado para só dígitos com DDD |
| `party_date` | `date` | Opcional; se preenchida, não pode estar no passado |
| `theme` | `text` | Opcional |
| `details` | `text` | Texto livre, com limite de caracteres |
| `status` | `text` | `new`, `read`, `answered` ou `archived` |
| `owner_notes` | `text` | Anotações internas da dona, como o valor orçado |
| `created_at`, `read_at`, `answered_at` | `timestamptz` | Criação e mudanças de status |

- Cada novo pedido de orçamento grava na `outbox` um e-mail de aviso para a dona, na mesma transação.
- Proteção contra spam: campo honeypot escondido e rate limit por IP. Se não bastar, Cloudflare Turnstile, validado pela API com `fetch`.
- O formulário guarda o rascunho no `localStorage` e só apaga depois da confirmação da API. Se a API estiver acordando, o texto não se perde.

## Infraestrutura

Tabelas que garantem idempotência e entrega, sem regra de negócio própria.

### webhook\_events

Os eventos chegam primeiro à inbox no R2 (ver ADR-013). A API importa cada arquivo para esta tabela e só depois o aplica.

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `text` | Chave primária = ID do evento na AbacatePay; um evento repetido falha no `INSERT` e é ignorado |
| `type` | `text` | Por exemplo, `checkout.completed` |
| `payload` | `jsonb` | Corpo bruto do webhook |
| `received_at` | `timestamptz` | Momento em que o Worker gravou no R2 |
| `processed_at` | `timestamptz` | Nulo até o evento ser aplicado |
| `error` | `text` | Último erro de processamento, se houver |

### outbox

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | `bigint` identity | Chave primária |
| `kind` | `text` | Modelo do e-mail, por exemplo `order_paid` |
| `recipient` | `text` | E-mail do destinatário |
| `payload` | `jsonb` | Dados para o modelo |
| `dedupe_key` | `text` | Único, por exemplo `order_paid:<public_id>`; impede envio duplicado |
| `attempts` | `integer` | Começa em 0 |
| `next_attempt_at` | `timestamptz` | Backoff entre tentativas |
| `sent_at` | `timestamptz` | Nulo até o envio |
| `last_error` | `text` | Último erro do Resend |

### magic\_link\_tokens

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `token_hash` | `bytea` | Chave primária = SHA-256 do token |
| `email` | `text` | Normalizado em minúsculas |
| `expires_at` | `timestamptz` | Criação + 15 minutos |
| `used_at` | `timestamptz` | Preenchido no POST que consome o token |
| `created_at` | `timestamptz` | Usado no rate limit por e-mail |

A sessão do cliente não tem tabela: é um cookie assinado com HMAC que carrega o e-mail e a expiração.

### schema\_migrations

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `version` | `text` | Chave primária = prefixo numérico do arquivo `.sql` |
| `applied_at` | `timestamptz` | Preenchido pelo runner |

## Regras de consistência

Cada regra abaixo roda numa única transação com a mudança de estado que a dispara.

1. **Reserva na criação do pedido.** Para cada item, um `UPDATE` condicional baixa o estoque. Se alguma linha não for afetada, o produto esgotou e a transação inteira faz rollback.
2. **Ordem fixa dos locks.** Os `UPDATE`s de estoque rodam sempre ordenados por `product_id`, para dois checkouts com os mesmos produtos não entrarem em deadlock. Itens do mesmo produto com personalizações diferentes somam a quantidade num único `UPDATE`.
3. **Vaga na fila de produção.** Antes da reserva, o checkout trava a linha de `store_settings` (`SELECT … FOR UPDATE`), confere `orders_paused` e conta os pedidos em aberto. Se a loja estiver pausada ou no limite, o pedido é recusado com o `paused_message`. O lock serializa os checkouts, o que é aceitável no volume da loja.
4. **Expiração preguiçosa.** Antes de contar vagas e reservar estoque, o checkout expira os pedidos vencidos e devolve o estoque deles. Assim estoque e vagas não ficam presos enquanto a API dorme. O job periódico faz a mesma limpeza quando a API está acordada.
5. **Personalização validada no servidor.** A API carrega os `product_custom_fields` de cada item, monta o schema zod (obrigatoriedade, tipo, `max_length`, opções) e grava em `customization` o snapshot com rótulo e valor.
6. **Transições guardadas.** Toda mudança de estado filtra pelo estado de origem. Quando webhook e conciliação chegam juntos, só um afeta a linha, e o outro vira no-op.
7. **Pagamento tardio.** Um pagamento para um pedido `expired` tenta reservar estoque e vaga de novo. Se conseguir, o pedido vai para `paid`; se não, vai para `canceled` com `refund_status = 'pending'`.
8. **Efeitos colaterais pela outbox.** E-mails entram na `outbox` na mesma transação da transição. Nenhuma chamada externa acontece dentro da transação.
9. **Catálogo atualizado.** Mudanças de produto, preço, estoque e capacidade marcam o `products.json` como desatualizado. Um job agrupa as mudanças e regera o arquivo no R2 no máximo uma vez por minuto, com um campo que indica se a loja está aceitando pedidos.

```sql
-- 3. vaga na fila (dentro da transação do checkout)
SELECT open_orders_limit, orders_paused, paused_message
FROM store_settings WHERE id FOR UPDATE;

SELECT count(*) FROM orders
WHERE status IN ('pending_payment', 'paid', 'in_production');

-- 1. reserva (um por produto, ordenado por product_id)
UPDATE products SET stock = stock - $2, updated_at = now()
WHERE id = $1 AND visible AND deleted_at IS NULL AND stock >= $2;

-- 4. expiração preguiçosa
UPDATE orders SET status = 'expired', expired_at = now()
WHERE status = 'pending_payment' AND expires_at < now()
RETURNING id;

-- 6. transição guardada
UPDATE orders SET status = 'paid', paid_at = now()
WHERE public_id = $1 AND status = 'pending_payment';
```

**Métricas do painel.** Calculadas por consulta, sem coluna própria:

- **Pedidos novos:** pedidos em `paid`.
- **Em produção:** pedidos em `in_production`; "peças na mesa" soma o `quantity` dos itens desses pedidos.
- **Vendas do mês:** soma de `subtotal_cents` (sem frete) dos pedidos com `paid_at` no mês e status `paid`, `in_production`, `shipped` ou `delivered`.
- **Mensagens:** pedidos de orçamento com status `new`.

## Em aberto

- [ ] **Variantes com estoque próprio.** Os campos `select` cobrem escolhas como cor, mas compartilham o estoque do produto. Se alguma opção tiver estoque separado, o estoque passa para uma tabela `product_variants`. Decidir antes da primeira migração.
- [ ] **Validade da cobrança na AbacatePay.** Confirmar se a cobrança aceita expiração de 30 minutos. Se aceitar, o pagamento tardio vira raridade.
- [ ] **Estorno pela API.** Confirmar se a AbacatePay estorna Pix pela API. Se não estornar, a dona estorna pelo painel e marca `refund_status = 'done'` no admin.
- [ ] **Retenção de pedidos de orçamento.** Definir por quanto tempo os pedidos arquivados guardam nome e contato (LGPD).
