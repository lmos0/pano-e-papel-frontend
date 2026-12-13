import { assertNever } from '../../../shared/assertNever';
import { OrderDrawerContent } from '../orders/OrderDrawerContent';
import { ProductEditor } from '../products/ProductEditor';
import { CustomShippingMethodEditor } from '../shipping/CustomShippingMethodEditor';
import type { DrawerContent } from '../useOverlays';
import type { PanelContext } from './panelContext';

interface DrawerBodyProps {
  readonly content: DrawerContent;
  readonly titleId: string;
  readonly context: PanelContext;
}

function renderProductEditor(
  content: Extract<DrawerContent, { readonly kind: 'productEditor' }>,
  titleId: string,
  context: PanelContext,
) {
  const { data, controller, overlays, services } = context;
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

function renderShippingMethodEditor(
  content: Extract<DrawerContent, { readonly kind: 'shippingMethodEditor' }>,
  titleId: string,
  context: PanelContext,
) {
  const { data, controller, overlays } = context;
  const method =
    content.methodId === null
      ? null
      : (data.shipping.customMethods.find((item) => item.id === content.methodId) ?? null);
  return (
    <CustomShippingMethodEditor
      key={content.openCount}
      method={method}
      titleId={titleId}
      onSave={controller.shipping.saveMethod}
      onRemove={controller.shipping.requestMethodRemoval}
      onClose={overlays.closeDrawer}
    />
  );
}

export function DrawerBody({ content, titleId, context }: DrawerBodyProps) {
  const { data, controller, overlays } = context;
  switch (content.kind) {
    case 'order': {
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
    case 'productEditor':
      return renderProductEditor(content, titleId, context);
    case 'shippingMethodEditor':
      return renderShippingMethodEditor(content, titleId, context);
    default:
      return assertNever(content);
  }
}
