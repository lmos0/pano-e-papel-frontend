import type { AdminProduct } from '../../../domain/adminProduct';
import type { ProductId } from '../../../domain/catalog';
import { formatMoney, type Cents } from '../../../domain/money';
import type { PriceAdjustment, PriceChange } from '../../../domain/priceAdjustment';
import { pluralize } from '../../../shared/text';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

export interface AppliedAdjustment extends PriceAdjustment {
  readonly note: string;
  readonly changes: readonly PriceChange[];
}

export interface ProductController {
  readonly openEditor: (productId: ProductId | null) => void;
  readonly save: (product: AdminProduct, isNew: boolean) => void;
  readonly requestRemoval: (product: AdminProduct) => void;
  /** Returns false when the price is refused; only an accepted price plays the "saved" animation. */
  readonly commitPrice: (product: AdminProduct, priceCents: Cents | null) => boolean;
  readonly changeVisibility: (product: AdminProduct, isActive: boolean) => void;
  readonly openPriceAdjustment: () => void;
  readonly applyPriceAdjustment: (adjustment: AppliedAdjustment) => void;
  readonly openPriceHistory: () => void;
}

export function createProductController({
  data,
  dispatch,
  overlays,
  services,
  notify,
  confirm,
  nextOpenCount,
}: ControllerDependencies): ProductController {
  const { gateway } = services;

  return {
    openEditor: (productId) => {
      if (productId === null && data.categories.length === 0) {
        notify('Crie uma categoria antes de cadastrar produtos.');
        return;
      }
      overlays.openDrawer({ kind: 'productEditor', productId, openCount: nextOpenCount() });
    },

    save: (product, isNew) => {
      if (gateway !== undefined) {
        const request = isNew ? gateway.createProduct(product) : gateway.updateProduct(product);
        runGatewayAction(
          request,
          (saved) => {
            dispatch({ scope: 'products', type: 'productSaved', product: saved });
            overlays.closeDrawer();
            notify(isNew ? `“${saved.name}” foi criado.` : 'Produto salvo.');
          },
          notify,
          'Não foi possível salvar o produto.',
        );
        return;
      }
      dispatch({ scope: 'products', type: 'productSaved', product });
      overlays.closeDrawer();
      notify(isNew ? `“${product.name}” foi criado.` : 'Produto salvo.');
    },

    requestRemoval: (product) => {
      confirm({
        title: `Remover “${product.name}”?`,
        text: 'O produto sai da loja e do painel, mas os pedidos que o citam continuam com ele. Se quiser só tirar do ar por um tempo, desligue “Na loja”.',
        confirmLabel: 'Remover produto',
        onConfirm: () => {
          if (gateway !== undefined) {
            runGatewayAction(
              gateway.deleteProduct(product.id),
              () => {
                dispatch({ scope: 'products', type: 'productRemoved', productId: product.id });
                overlays.closeDrawer();
                notify('Produto removido.');
              },
              notify,
              'Não foi possível remover o produto.',
            );
            return;
          }
          dispatch({ scope: 'products', type: 'productRemoved', productId: product.id });
          overlays.closeDrawer();
          notify('Produto removido.');
        },
      });
    },

    commitPrice: (product, priceCents) => {
      if (priceCents === null) {
        notify('O preço precisa ser maior que zero.');
        return false;
      }
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.patchProduct(product.id, { priceCents }),
          (saved) => {
            dispatch({ scope: 'products', type: 'productSaved', product: saved });
            notify(`Preço de “${saved.name}” agora é ${formatMoney(saved.priceCents)}.`);
          },
          notify,
          'Não foi possível atualizar o preço.',
        );
        return true;
      }
      dispatch({ scope: 'products', type: 'productPriceChanged', productId: product.id, priceCents });
      notify(`Preço de “${product.name}” agora é ${formatMoney(priceCents)}.`);
      return true;
    },

    changeVisibility: (product, isActive) => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.patchProduct(product.id, { isActive }),
          (saved) => {
            dispatch({ scope: 'products', type: 'productSaved', product: saved });
            notify(
              saved.isActive
                ? `“${saved.name}” voltou para a loja.`
                : `“${saved.name}” foi escondido da loja.`,
            );
          },
          notify,
          'Não foi possível alterar a visibilidade do produto.',
        );
        return;
      }
      dispatch({ scope: 'products', type: 'productVisibilityChanged', productId: product.id, isActive });
      notify(isActive ? `“${product.name}” voltou para a loja.` : `“${product.name}” foi escondido da loja.`);
    },

    openPriceAdjustment: () => {
      overlays.openModal({ kind: 'priceAdjustment', openCount: nextOpenCount() });
    },

    applyPriceAdjustment: (adjustment) => {
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.applyPriceAdjustment(adjustment, adjustment.note),
          (record) => {
            dispatch({ scope: 'products', type: 'pricesAdjusted', record });
            overlays.closeModal();
            notify(`${pluralize(record.changes.length, 'preço atualizado', 'preços atualizados')}.`);
          },
          notify,
          'Não foi possível aplicar o reajuste de preços.',
        );
        return;
      }
      dispatch({
        scope: 'products',
        type: 'pricesAdjusted',
        record: {
          ...adjustment,
          id: `ajuste-${services.idGenerator.uniqueSuffix()}`,
          appliedAt: services.clock.now().toISOString(),
          note: adjustment.note.trim(),
        },
      });
      overlays.closeModal();
      notify(`${pluralize(adjustment.changes.length, 'preço atualizado', 'preços atualizados')}.`);
    },

    openPriceHistory: () => {
      overlays.openModal({ kind: 'priceHistory' });
    },
  };
}
