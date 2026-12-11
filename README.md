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
npm run dev    # loja em http://localhost:5173 e painel em http://localhost:5173/admin/
```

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

## Stack
React 19 + TypeScript (modo estrito) + Vite + React Router v7 (RNF-49).

- **Loja:** as páginas são pré-renderizadas em HTML no build (`ssr: false` + `prerender` em
  `react-router.config.ts`). Não há servidor em produção: a loja abre e navega mesmo com a API
  fora do ar. O que só existe no navegador (a sacola no `localStorage`) aparece depois da
  hidratação, para o HTML e o primeiro render do cliente serem iguais.
- **Painel:** build separado (`vite.admin.config.ts`, RNF-17); nenhum código dele entra no
  bundle da loja.
- **Dependências de runtime:** só `react`, `react-dom` e `react-router` (RNF-52). Dados que vêm
  do navegador passam por decodificadores próprios (`src/infrastructure/storage/decoders.ts`).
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

src/app/store/       loja: root.tsx (layout HTML), routes.ts, routes/, entradas cliente/servidor
src/app/admin/       login e painel: montagem das páginas, Error Boundary
src/domain/          regras puras: sacola, dinheiro em centavos, pedidos e suas transições,
                     categorias, personalização, mensagens, vitrine do Instagram,
                     reajuste de preços, capacidade da loja
src/features/store/       loja: vitrine, filtros, personalização, sacola
src/features/adminLogin/  login do painel
src/features/admin/       painel: visão geral, pedidos, produtos, categorias, instagram,
                          mensagens, configurações
src/infrastructure/  localStorage/sessionStorage (validados na leitura), leitura de fotos,
                     logger, dados de exemplo (seed/)
src/ui/              componentes visuais reutilizáveis: ilustrações, ícones, logo, hooks
src/shared/          utilitários pequenos (Result, Brand, erros, texto)
src/styles/          CSS da identidade Etiqueta (loja e painel)
```

As camadas só dependem "para dentro" (o ESLint bloqueia, por exemplo, `domain/` importando React
ou `features/` importando `infrastructure/`). Os componentes falam com portas (`ports.ts`), e as
implementações reais são ligadas em `src/app/`.

## Painel /admin (protótipo visual)
Abra `/admin/`. O login imita o código por e-mail do Cloudflare Access: qualquer e-mail
válido e qualquer código de 6 números entram. As alterações ficam salvas no `localStorage`
do navegador só para demonstração ("Restaurar dados de exemplo" volta ao estado inicial).
Os pontos que viram chamadas de API estão marcados com `// API:` em `src/features/admin/`;
ações que dependem de serviços externos (envio no Melhor Envio, planilha, impressão) só
mostram um aviso de protótipo. Autenticação, permissões e upload de fotos serão definidos
junto com o backend.

## Status
- Conteúdo provisório: ilustrações no lugar das fotos; textos, preços e prazos de exemplo.
- Checkout, formulário de encomenda e newsletter ainda simulados (não enviam nada).
