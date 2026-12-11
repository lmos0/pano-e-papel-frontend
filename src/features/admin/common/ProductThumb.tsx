import type { AdminProduct } from '../../../domain/adminProduct';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { Illustration } from '../../../ui/illustrations/Illustration';

const FALLBACK_TONE = '#EFE9DF';

type ThumbSource = Pick<AdminProduct, 'photos' | 'illustration' | 'tone'>;

interface ProductThumbProps {
  /** Undefined when an order references a product that no longer exists. */
  readonly product: ThumbSource | undefined;
  readonly isSmall?: boolean;
}

function ThumbMedia({ product }: { readonly product: ThumbSource | undefined }) {
  const cover = product?.photos[0];
  if (cover !== undefined) return <img src={cover} alt="" />;
  if (product !== undefined && product.illustration !== null)
    return <Illustration name={product.illustration} />;
  return (
    <span className="sem-foto">
      <Icon name="camera" />
    </span>
  );
}

export function ProductThumb({ product, isSmall = false }: ProductThumbProps) {
  return (
    <span
      className={classNames('thumb', isSmall && 'thumb-p')}
      style={{ '--tom': product?.tone ?? FALLBACK_TONE }}
    >
      <ThumbMedia product={product} />
    </span>
  );
}
