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
npm run dev        # http://localhost:5173 (loja) e /admin/ (painel)
```

| Script              | O que faz                                   |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | servidor de desenvolvimento (Vite)          |
| `npm run typecheck` | checagem de tipos (`tsc --noEmit`)          |
| `npm run lint`      | ESLint, zero avisos                         |
| `npm test`          | testes (Vitest + Testing Library)           |
| `npm run build`     | checa tipos e gera `dist/`                  |
| `npm run preview`   | serve o `dist/` gerado                      |

## Stack
React 19 + TypeScript (modo estrito) + Vite, Zod para validar dados que vêm do navegador.
Sem roteador nem gerenciador de estado: são três páginas (loja, login, painel) e o estado
fica em `useState`/`useReducer`. Os padrões de código estão em `AGENTS.md`.

## Estrutura
```
index.html, admin/index.html, admin/painel.html   páginas (pontos de entrada do Vite)

src/app/             montagem de cada página: serviços concretos, Error Boundary
src/domain/          regras puras: sacola, dinheiro em centavos, pedidos, mensagens,
                     vitrine do Instagram, reajuste de preços
src/features/store/       loja: vitrine, filtros, personalização, sacola
src/features/adminLogin/  login do painel
src/features/admin/       painel: visão geral, pedidos, produtos, instagram, mensagens
src/infrastructure/  localStorage/sessionStorage (validados com Zod), leitura de fotos,
                     logger, dados de exemplo (seed/)
src/ui/              componentes visuais reutilizáveis: ilustrações, ícones, logo, hooks
src/shared/          utilitários pequenos (Result, Brand, erros, texto)
src/styles/          CSS da identidade Etiqueta (loja e painel)
```

As camadas só dependem "para dentro" (o ESLint bloqueia, por exemplo, `domain/` importando React
ou `features/` importando `infrastructure/`). Os componentes falam com portas (`ports.ts`), e as
implementações reais são ligadas em `src/app/`.

## Painel /admin (protótipo visual)
Abra `/admin/`. Qualquer e-mail válido e qualquer senha entram. As alterações ficam salvas
no `localStorage` do navegador só para demonstração ("Restaurar dados de exemplo"
volta ao estado inicial). Os pontos que viram chamadas de API estão marcados com
`// API:` em `src/features/admin/`. Autenticação, permissões, upload de fotos e
integração com o Instagram serão definidos junto com o backend.

## Status
- Conteúdo provisório: ilustrações no lugar das fotos; textos, preços e prazos de exemplo.
- Checkout, formulário de encomenda e newsletter ainda simulados (não enviam nada).
