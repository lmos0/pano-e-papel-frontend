import { useId, type MouseEvent } from 'react';
import type { Product } from '../../domain/catalog';
import { Illustration } from '../../ui/illustrations/Illustration';
import { ProductForm } from './ProductForm';

interface ProductModalProps {
  readonly isOpen: boolean;
  readonly product: Product | null;
  readonly categoryName: string;
  /** Changes on every opening, so the form starts empty each time. */
  readonly formKey: number;
  readonly onClose: () => void;
  readonly onSubmit: (
    product: Product,
    quantity: number,
    note: string,
    customization?: Readonly<Record<string, string>>,
  ) => void;
}

export function ProductModal({
  isOpen,
  product,
  categoryName,
  formKey,
  onClose,
  onSubmit,
}: ProductModalProps) {
  const titleId = useId();
  const photoUrl = product?.photoUrl ?? '';
  const hasPhoto = photoUrl !== '';

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    // The backdrop click is a mouse shortcut; keyboard users have Escape and the close button.
    <div
      className="pp-modal"
      role="presentation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      onClick={handleBackdropClick}
    >
      <div className="pp-modal-caixa" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="pp-fechar" aria-label="Fechar" onClick={onClose}>
          ×
        </button>
        {product !== null && (
          <div className="pp-modal-grid">
            <div className="pp-modal-media" style={{ '--tom': product.tone }}>
              {hasPhoto ? (
                <img src={photoUrl} alt={product.name} className="pp-modal-foto" />
              ) : (
                <Illustration name={product.illustration} />
              )}
            </div>
            <ProductForm
              key={formKey}
              product={product}
              categoryName={categoryName}
              titleId={titleId}
              onSubmit={onSubmit}
            />
          </div>
        )}
      </div>
    </div>
  );
}
