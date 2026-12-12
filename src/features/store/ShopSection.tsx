import type { Ref } from 'react';
import { findCategoryName, type Catalog, type CategoryId, type Product } from '../../domain/catalog';
import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';
import { SectionHeader } from '../../ui/SectionHeader';
import { ProductCard } from './ProductCard';
import { STORE_COPY } from './storeCopy';

export type CategoryFilter = CategoryId | 'all';

interface ShopSectionProps {
  readonly ref: Ref<HTMLElement>;
  readonly catalog: Catalog;
  readonly categoryFilter: CategoryFilter;
  readonly onCategoryFilterChange: (filter: CategoryFilter) => void;
  readonly onProductOpen: (product: Product) => void;
  readonly onAddRequest: (product: Product) => void;
}

export function ShopSection({
  ref,
  catalog,
  categoryFilter,
  onCategoryFilterChange,
  onProductOpen,
  onAddRequest,
}: ShopSectionProps) {
  const reveal = useReveal<HTMLDivElement>();
  const visibleProducts = catalog.products.filter(
    (product) => categoryFilter === 'all' || product.categoryId === categoryFilter,
  );
  const filters = [{ id: 'all', name: STORE_COPY.allCategories } as const, ...catalog.categories];

  return (
    <section ref={ref} className="secao loja" id="loja">
      <SectionHeader eyebrow="a lojinha">Escolha, personalize e leve para a festa</SectionHeader>
      <div ref={reveal.ref} className={classNames('loja-barra', reveal.isRevealed && 'visivel')} data-revelar>
        <div className="filtros" role="group" aria-label="Filtrar por categoria">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className="filtro"
              aria-pressed={categoryFilter === filter.id}
              onClick={() => {
                onCategoryFilterChange(filter.id);
              }}
            >
              {filter.name}
            </button>
          ))}
        </div>
        <span className="loja-total mao">{STORE_COPY.pieceCount(visibleProducts.length)}</span>
      </div>
      <div className="grade">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            categoryName={findCategoryName(catalog.categories, product.categoryId)}
            onOpen={onProductOpen}
            onAddRequest={onAddRequest}
          />
        ))}
      </div>
    </section>
  );
}
