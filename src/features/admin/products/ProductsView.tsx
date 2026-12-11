import { useState } from 'react';
import type { AdminProduct } from '../../../domain/adminProduct';
import { CATEGORY_IDS, findCategoryName, type Category, type CategoryId } from '../../../domain/catalog';
import type { Cents } from '../../../domain/money';
import { normalizeForSearch, pluralize } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';

import { ProductRow } from './ProductRow';

type VisibilityFilter = 'all' | 'active' | 'hidden';
type CategoryFilter = CategoryId | 'all';

const VISIBILITY_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Visíveis' },
  { value: 'hidden', label: 'Ocultos' },
] as const satisfies readonly { value: VisibilityFilter; label: string }[];

const VISIBILITY_PREDICATES = {
  all: () => true,
  active: (product) => product.isActive,
  hidden: (product) => !product.isActive,
} as const satisfies Record<VisibilityFilter, (product: AdminProduct) => boolean>;

const COLUMN_COUNT = 6;

function isCategoryFilter(value: string): value is CategoryFilter {
  return value === 'all' || CATEGORY_IDS.some((categoryId) => categoryId === value);
}

interface ProductsViewProps {
  readonly products: readonly AdminProduct[];
  readonly categories: readonly Category[];
  readonly onEdit: (product: AdminProduct) => void;
  readonly onRemove: (product: AdminProduct) => void;
  readonly onPriceCommit: (product: AdminProduct, priceCents: Cents | null) => boolean;
  readonly onVisibilityChange: (product: AdminProduct, isActive: boolean) => void;
}

export function ProductsView({
  products,
  categories,
  onEdit,
  onRemove,
  onPriceCommit,
  onVisibilityChange,
}: ProductsViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [visibility, setVisibility] = useState<VisibilityFilter>('all');

  const normalizedQuery = normalizeForSearch(query.trim());
  const visibleProducts = products
    .filter((product) => categoryFilter === 'all' || product.categoryId === categoryFilter)
    .filter(VISIBILITY_PREDICATES[visibility])
    .filter((product) => normalizeForSearch(product.name).includes(normalizedQuery));
  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <>
      <div className="barra">
        <label className="busca">
          <Icon name="search" />
          <span className="sr">Buscar produtos</span>
          <input
            type="search"
            placeholder="Buscar produto"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </label>
        <label className="select-rotulo">
          <span className="sr">Categoria</span>
          <select
            className="select"
            value={categoryFilter}
            onChange={(event) => {
              if (isCategoryFilter(event.target.value)) setCategoryFilter(event.target.value);
            }}
          >
            <option value="all">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <div className="abas abas-mini" role="group" aria-label="Visibilidade">
          {VISIBILITY_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className="aba"
              aria-pressed={visibility === filter.value}
              onClick={() => {
                setVisibility(filter.value);
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <span className="contagem-texto">
          {pluralize(products.length, 'produto', 'produtos')} · {activeCount} visíveis
        </span>
      </div>
      <section className="painel painel-tabela">
        <div className="tabela-rolagem">
          <table className="tabela tabela-produtos">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Produção</th>
                <th>Na loja</th>
                <th>
                  <span className="sr">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.length === 0 && (
                <tr>
                  <td colSpan={COLUMN_COUNT} className="vazio">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
              {visibleProducts.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  categoryName={findCategoryName(categories, product.categoryId)}
                  onEdit={onEdit}
                  onRemove={onRemove}
                  onPriceCommit={onPriceCommit}
                  onVisibilityChange={onVisibilityChange}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="dica mao">dica: altere o preço direto na tabela, ele salva sozinho ✎</p>
    </>
  );
}
