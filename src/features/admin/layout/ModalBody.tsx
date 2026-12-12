import { assertNever } from '../../../shared/assertNever';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { InstagramPostDialog } from '../instagram/InstagramPostDialog';
import { PriceAdjustmentDialog } from '../products/PriceAdjustmentDialog';
import { PriceHistoryDialog } from '../products/PriceHistoryDialog';
import type { ModalContent } from '../useOverlays';
import type { PanelContext } from './panelContext';

interface ModalBodyProps {
  readonly content: ModalContent;
  readonly titleId: string;
  readonly context: PanelContext;
}

export function ModalBody({ content, titleId, context }: ModalBodyProps) {
  const { data, controller, overlays } = context;
  switch (content.kind) {
    case 'confirm':
      return (
        <ConfirmDialog
          request={content.request}
          titleId={titleId}
          onCancel={overlays.closeModal}
          onConfirm={() => {
            controller.confirmAccepted(content.request);
          }}
        />
      );
    case 'priceAdjustment':
      return (
        <PriceAdjustmentDialog
          key={content.openCount}
          products={data.products}
          categories={data.categories}
          titleId={titleId}
          onCancel={overlays.closeModal}
          onApply={controller.products.applyPriceAdjustment}
        />
      );
    case 'priceHistory':
      return (
        <PriceHistoryDialog
          adjustments={data.priceAdjustments}
          categories={data.categories}
          now={context.now}
          titleId={titleId}
          onClose={overlays.closeModal}
        />
      );
    case 'instagramPost':
      return (
        <InstagramPostDialog
          key={content.openCount}
          titleId={titleId}
          imageReader={context.services.imageReader}
          onCancel={overlays.closeModal}
          onAdd={controller.instagram.add}
        />
      );
    default:
      return assertNever(content);
  }
}
