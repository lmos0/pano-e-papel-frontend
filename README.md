# Pano e Papel — site e loja

Site institucional + e-commerce do ateliê **Pano e Papel**
([@ateliepanoepapel](https://www.instagram.com/ateliepanoepapel/)): peças feitas à mão
para festas — toppers, mesa posta, tecidos e decoração personalizados.

Identidade visual: **Etiqueta** (artesanal, etiquetas, fita washi, pesponto, letra de mão).
Os protótipos das outras direções estão guardados na branch [`opcoes-de-design`](../../tree/opcoes-de-design).

## Como rodar
Requer Node 20.19+ (ou 22.12+).

```sh
npm install
cp .env.example .env.local   # aponta para a API local (opcional, veja abaixo)
npm run dev                  # loja em http://localhost:5173 e painel em http://localhost:5173/admin/
```

A API é o projeto `panoepapel-backend`, que roda à parte (por padrão em `http://localhost:3000`).
Sem ela no ar, a loja e o painel abrem, mas tudo que depende do servidor falha (veja
[Com e sem backend](#com-e-sem-backend)).

Loja e painel são builds separados (RNF-17), então o `npm run dev` sobe dois servidores: a loja
na porta 5173 e o painel na 5174. Cada um redireciona as páginas do outro, como no site
publicado: `localhost:5173/admin/` abre o painel e o "Ver loja" do painel volta para a loja.
Se aparecer "Port 5173 (ou 5174) is already in use", feche o servidor antigo e rode de novo.

| Script              | O que faz                                                        |
| ------------------- | ---------------------------------------------------------------- |
| `npm run dev`       | loja e painel em desenvolvimento (Ctrl+C encerra os dois)         |
| `npm run dev:store` | só a loja (React Router)                                         |
| `npm run dev:admin` | só o painel (Vite)                                               |
| `npm run typecheck` | checagem de tipos (`tsc --noEmit`)                               |
| `npm run lint`      | ESLint, zero avisos                                              |
| `npm test`          | testes (Vitest + Testing Library)                                |
| `npm run build`     | checa tipos, pré-renderiza a loja e gera o painel em `dist/client/` |
| `npm run preview`   | serve o `dist/client/` gerado (loja em `/`, painel em `/admin/`) |

O que vai para a CDN é só `dist/client/`: HTML pré-renderizado, JS, CSS e o painel em `/admin/`.
As páginas da cliente (`/pedido/:id` e `/meus-pedidos`) não são pré-renderizadas, porque o
conteúdo é de cada cliente: o `public/_redirects` manda o Cloudflare Pages entregar o
`__spa-fallback.html` para elas, e o `npm run preview` faz o mesmo.

## Stack
React 19 + TypeScript (modo estrito) + Vite + React Router v7 (RNF-49).

- **Loja:** as páginas são pré-renderizadas em HTML no build (`ssr: false` + `prerender` em
  `react-router.config.ts`). Não há servidor em produção: a loja abre e navega mesmo com a API
  fora do ar. O que só existe no navegador (a sacola no `localStorage`) aparece depois da
  hidratação, para o HTML e o primeiro render do cliente serem iguais.
- **Painel:** build separado (`vite.admin.config.ts`, RNF-17); nenhum código dele entra no
  bundle da loja.
- **Dependências de runtime:** só `react`, `react-dom` e `react-router` (RNF-52). Respostas da API
  e dados guardados no navegador passam por decodificadores próprios
  (`src/infrastructure/storage/decoders.ts`) antes de chegar às telas.
- Estado em `useState`/`useReducer`, sem gerenciador de estado. Padrões de código em `AGENTS.md`;
  requisitos e modelo de dados em `docs/`.

## Estrutura
```
react-router.config.ts    loja: rotas pré-renderizadas
vite.config.ts            build da loja (plugin do React Router)
vite.admin.config.ts      build do painel
dev-servers.config.ts     portas e redirecionamentos dos servidores de desenvolvimento
scripts/dev.mjs           sobe os dois servidores de desenvolvimento juntos
admin/index.html, admin/painel.html   páginas do painel (pontos de entrada do Vite)
public/                   favicons da loja e do painel (public/admin/)

src/app/store/       loja: root.tsx (layout HTML), routes.ts, routes/, entradas cliente/servidor
src/app/admin/       login e painel: montagem das páginas, Error Boundary
src/domain/          regras puras: sacola, dinheiro em centavos, pedidos e suas transições,
                     categorias, personalização, mensagens, vitrine do Instagram,
                     reajuste de preços, capacidade da loja
src/features/store/       loja: vitrine, filtros, personalização, sacola
src/features/customer/    área da cliente: página do pedido e "meus pedidos"
src/features/adminLogin/  login do painel
src/features/admin/       painel: visão geral, pedidos, produtos, categorias, instagram,
                          mensagens, frete, configurações
src/infrastructure/  http/: cliente da API, gateways da loja e do painel, upload de fotos (R2),
                     busca de endereço pelo CEP (ViaCEP); storage/: localStorage e
                     sessionStorage validados na leitura; leitura de fotos, logger,
                     dados de exemplo (seed/)
src/ui/              componentes visuais reutilizáveis: ilustrações, ícones, logo, hooks
src/shared/          utilitários pequenos (Result, Brand, erros, texto)
src/styles/          CSS da identidade Etiqueta (loja e painel)
```

As camadas só dependem "para dentro" (o ESLint bloqueia, por exemplo, `domain/` importando React
ou `features/` importando `infrastructure/`). Os componentes falam com portas (`ports.ts`), e as
implementações reais são ligadas em `src/app/`.

## Com e sem backend
O endereço da API vem de `VITE_API_BASE_URL` (`.env.local`; modelo em `.env.example`). Em
desenvolvimento, sem a variável, o site usa `http://localhost:3000`. Num build de produção sem
a variável, o site fica em **modo demonstração**.

| | Com a API | Modo demonstração (sem API) |
|---|---|---|
| **Catálogo e Instagram** | vêm do backend; até ele responder, a loja mostra o catálogo embutido e não deixa comprar | catálogo embutido (`src/infrastructure/seed/`) |
| **Sacola** | `localStorage`; itens que saíram do catálogo são descartados | `localStorage` |
| **Checkout** | frete pelo backend, endereço preenchido pelo CEP (ViaCEP), pagamento na AbacatePay | só um aviso de protótipo |
| **Formulário de encomenda** | envia o pedido de orçamento ao backend | simulado |
| **Área da cliente** (`/pedido/:id`, `/meus-pedidos`) | status, rastreio, cancelamento e devolução; link de acesso por e-mail | aviso de que não está disponível |
| **Painel** | dados do backend, atualizados sozinhos a cada minuto e ao voltar para a aba; fotos enviadas para o R2 | dados de exemplo no `localStorage` ("Restaurar dados de exemplo" volta ao início) |

**Login do painel:** a tela de `/admin/` pergunta ao backend qual login usar
(`GET /auth/admin/mode`, variável `ADMIN_AUTH_MODE` do backend):

- **`password`:** e-mail e senha (`POST /auth/admin/login`). A sessão fica num cookie
  `HttpOnly` do backend, que vale 12 horas; "Sair" encerra a sessão no servidor
  (`POST /auth/admin/logout`). As contas são criadas pelo CLI do backend
  (`bun run admin:users set-password <e-mail>`); a própria pessoa troca a senha pelo painel, em
  "Alterar senha" no menu lateral (`PUT /admin/password`), o que encerra as sessões dela em
  outros aparelhos.
- **`cloudflare_access`** (padrão do backend) e modo demonstração: a tela do protótipo com
  código por e-mail (qualquer e-mail válido e qualquer código de 6 números entram). Em
  produção quem protege o painel é o Cloudflare Access; em desenvolvimento, o backend pode
  liberar o acesso com `DEV_AUTH_BYPASS_EMAIL`.

Com a API, qualquer resposta `401` do painel (sessão vencida, encerrada ou inexistente) volta
para o login com o aviso "Sua sessão terminou". O cookie só chega à API se o painel e a API
estiverem no mesmo site (por exemplo, `admin.` e `api.` do mesmo domínio), e no modo `password`
a API recusa requisições de qualquer origem que não seja `ADMIN_BASE_URL`.

**E-mails** (pedido recebido, pagamento confirmado, em produção, enviado com rastreio, avisos
ao ateliê) são enviados pelo backend, pelo Resend. Sem domínio verificado, o remetente de
teste do Resend só entrega para o e-mail dono da conta.

## Status
- Conteúdo provisório: ilustrações no lugar das fotos; textos, preços e prazos de exemplo.
- Fluxo de compra funcionando com o backend: sacola → frete → pagamento (AbacatePay) →
  painel (produção, envio com código de rastreio) → e-mails.
- Área da cliente: página do pedido (`/pedido/:id?key=…`, link do e-mail "pedido recebido") com
  status, previsão de envio, rastreio e pedido de cancelamento ou devolução; "meus pedidos"
  (`/meus-pedidos`) com link de acesso por e-mail ([issue #1](../../issues/1)).
- A volta do pagamento (`/pedido/:id?key=…&aguardando=1`, RF-72) abre a página do pedido, mas
  ainda não fica consultando o status até o pagamento ser confirmado.
- Preço promocional: aparece só no painel; a loja e o pedido usam o preço normal.
- Proteção anti-robô (Turnstile) do formulário de encomenda: o backend verifica quando
  `TURNSTILE_SECRET_KEY` está configurada, mas o site ainda não tem o widget. Não configure a
  chave antes disso, ou o formulário passa a recusar todos os envios.
