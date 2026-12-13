import { countOpenOrders } from '../../../domain/storeSettings';
import { assertNever } from '../../../shared/assertNever';
import type { AdminView } from '../adminViews';
import { CategoriesView } from '../categories/CategoriesView';
import { InstagramView } from '../instagram/InstagramView';
import { MessagesView } from '../messages/MessagesView';
import { OrdersView } from '../orders/OrdersView';
import { OverviewView } from '../overview/OverviewView';
import { ProductsView } from '../products/ProductsView';
import { SettingsView } from '../settings/SettingsView';
import { ShippingView } from '../shipping/ShippingView';
import type { PanelContext } from './panelContext';

interface CurrentViewProps {
  readonly view: AdminView;
  readonly context: PanelContext;
}

export function CurrentView({ view, context }: CurrentViewProps) {
  const { data, now, controller, findProduct } = context;
  switch (view) {
    case 'overview':
      return (
        <OverviewView
          data={data}
          now={now}
          findProduct={findProduct}
          onOrderOpen={controller.orders.open}
          onMessageOpen={controller.messages.goTo}
        />
      );
    case 'orders':
      return (
        <OrdersView
          orders={data.orders}
          now={now}
          findProduct={findProduct}
          onOrderOpen={controller.orders.open}
        />
      );
    case 'products':
      return (
        <ProductsView
          products={data.products}
          categories={data.categories}
          onEdit={(product) => {
            controller.products.openEditor(product.id);
          }}
          onRemove={controller.products.requestRemoval}
          onPriceCommit={controller.products.commitPrice}
          onVisibilityChange={controller.products.changeVisibility}
        />
      );
    case 'categories':
      return (
        <CategoriesView
          categories={data.categories}
          products={data.products}
          actions={controller.categories}
        />
      );
    case 'instagram':
      return (
        <InstagramView
          posts={data.instagramPosts}
          onToggle={controller.instagram.toggle}
          onMove={controller.instagram.move}
          onAdd={controller.instagram.openAddForm}
          onRemove={controller.instagram.requestRemoval}
        />
      );
    case 'messages':
      return (
        <MessagesView
          messages={data.messages}
          filter={controller.messages.filter}
          openMessageId={controller.messages.openMessageId}
          now={now}
          onFilterChange={controller.messages.setFilter}
          onOpen={controller.messages.open}
          onClose={controller.messages.close}
          onStatusChange={controller.messages.changeStatus}
          onMarkUnread={controller.messages.markUnread}
          onNotesChange={controller.messages.changeNotes}
        />
      );
    case 'shipping':
      return <ShippingView shipping={data.shipping} actions={controller.shipping} />;
    case 'settings':
      return (
        <SettingsView
          // A restore of the sample data replaces the settings: start the form again from them.
          key={JSON.stringify(data.settings)}
          settings={data.settings}
          openOrderCount={countOpenOrders(data.orders)}
          onSave={controller.settings.save}
        />
      );
    default:
      return assertNever(view);
  }
}
