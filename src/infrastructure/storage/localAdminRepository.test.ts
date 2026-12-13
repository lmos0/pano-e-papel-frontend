import { CATALOG } from '../seed/catalogSeed';
import { createKeyValueStore } from './browserStorage';
import { createLocalAdminRepository, createSampleAdminData } from './localAdminRepository';

const ADMIN_STORAGE_KEY = 'pp-admin-v4';

function createRepository() {
  return createLocalAdminRepository(
    createKeyValueStore(() => window.localStorage),
    CATALOG,
  );
}

describe('local admin repository', () => {
  it('reads back everything the panel saved', () => {
    const repository = createRepository();
    const sample = createSampleAdminData(CATALOG);
    const edited = { ...sample, settings: { openOrdersLimit: 12, isPaused: true, pausedMessage: 'Férias!' } };

    repository.save(edited);

    expect(repository.load()).toEqual(edited);
  });

  it('falls back to the sample data when a stored order has an unknown status', () => {
    const sample = createSampleAdminData(CATALOG);
    const [firstOrder, ...otherOrders] = sample.orders;
    const tampered = { ...sample, orders: [{ ...firstOrder, status: 'refunded' }, ...otherOrders] };
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(tampered));

    expect(createRepository().load()).toEqual(sample);
  });

  it('refuses product photos that are not images', () => {
    const sample = createSampleAdminData(CATALOG);
    const [firstProduct, ...otherProducts] = sample.products;
    const tampered = {
      ...sample,
      products: [{ ...firstProduct, photos: ['javascript:alert(1)'] }, ...otherProducts],
    };
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(tampered));

    expect(createRepository().load()).toEqual(sample);
  });

  it('refuses an Instagram link that does not point to a post', () => {
    const sample = createSampleAdminData(CATALOG);
    const [firstPost, ...otherPosts] = sample.instagramPosts;
    const tampered = {
      ...sample,
      instagramPosts: [{ ...firstPost, url: 'javascript:alert(1)' }, ...otherPosts],
    };
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(tampered));

    expect(createRepository().load()).toEqual(sample);
  });

  it('falls back to sample data when stored shipping configuration has an invalid region', () => {
    const sample = createSampleAdminData(CATALOG);
    const tampered = {
      ...sample,
      shipping: {
        ...sample.shipping,
        fallbackTable: {
          ...sample.shipping.fallbackTable,
          regions: [{ ...sample.shipping.fallbackTable.regions[0], region: 'exterior' }],
        },
      },
    };
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(tampered));

    expect(createRepository().load()).toEqual(sample);
  });
});
