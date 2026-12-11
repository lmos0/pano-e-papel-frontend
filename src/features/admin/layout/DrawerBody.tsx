import { OrderDrawerContent } from '../orders/OrderDrawerContent';
import { ProductEditor } from '../products/ProductEditor';
import type { DrawerContent } from '../useOverlays';
import type { PanelContext } from './panelContext';

interface DrawerBodyProps {
  readonly content: DrawerContent;
  readonly titleId: string;
  readonly context: PanelContext;
}

export function DrawerBody({ content, titleId, context }: DrawerBodyProps) {
  const { data, controller, overlays, services } = context;
  if (content.kind === 'order') {
    const order = data.orders.find((candidate) => candidate.id === content.orderId);
    if (order === undefined) return null;
    return (
      <OrderDrawerContent
        order={order}
        now={context.now}
        titleId={titleId}
        findProduct={context.findProduct}
        actions={controller.orders}
        onClose={overlays.closeDrawer}
        onNotice={context.notify}
      />
    );
  }
  const product =
    content.productId === null ? null : (data.products.find((item) => item.id === content.productId) ?? null);
  const defaultCategoryId = product?.categoryId ?? data.categories[0]?.id;
  if (defaultCategoryId === undefined) return null;
  return (
    <ProductEditor
      key={content.openCount}
      product={product}
      categories={data.categories}
      defaultCategoryId={defaultCategoryId}
      titleId={titleId}
      imageReader={services.imageReader}
      idGenerator={services.idGenerator}
      onSave={controller.products.save}
      onRemove={controller.products.requestRemoval}
      onClose={overlays.closeDrawer}
      onNotice={context.notify}
    />
  );
}
