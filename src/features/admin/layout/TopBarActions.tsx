import { Icon } from '../../../ui/icons/Icon';
import type { AdminView } from '../adminViews';

interface TopBarActionsProps {
  readonly view: AdminView;
  readonly storeUrl: string;
  readonly onExport: () => void;
  readonly onPriceAdjustment: () => void;
  readonly onPriceHistory: () => void;
  readonly onNewProduct: () => void;
  readonly onNewInstagramPost: () => void;
  readonly onNewShippingMethod: () => void;
}

export function TopBarActions({
  view,
  storeUrl,
  onExport,
  onPriceAdjustment,
  onPriceHistory,
  onNewProduct,
  onNewInstagramPost,
  onNewShippingMethod,
}: TopBarActionsProps) {
  if (view === 'overview') {
    return (
      <a className="btn btn-claro" href={storeUrl} target="_blank" rel="noopener noreferrer">
        <Icon name="external" /> Ver loja
      </a>
    );
  }
  if (view === 'orders') {
    return (
      <button type="button" className="btn btn-claro" onClick={onExport}>
        <Icon name="download" /> Exportar planilha
      </button>
    );
  }
  if (view === 'products') {
    return (
      <>
        <button type="button" className="btn btn-claro" onClick={onPriceHistory}>
          <Icon name="history" /> Histórico de preços
        </button>
        <button type="button" className="btn btn-claro" onClick={onPriceAdjustment}>
          <Icon name="percent" /> Reajustar preços
        </button>
        <button type="button" className="btn btn-primario" onClick={onNewProduct}>
          <Icon name="plus" /> Novo produto
        </button>
      </>
    );
  }
  if (view === 'instagram') {
    return (
      <button type="button" className="btn btn-primario" onClick={onNewInstagramPost}>
        <Icon name="plus" /> Adicionar post
      </button>
    );
  }
  if (view === 'shipping') {
    return (
      <button type="button" className="btn btn-primario" onClick={onNewShippingMethod}>
        <Icon name="plus" /> Nova modalidade
      </button>
    );
  }
  return null;
}
