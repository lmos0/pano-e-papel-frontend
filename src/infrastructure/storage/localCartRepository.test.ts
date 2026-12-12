import { toProductId } from '../../domain/catalog';
import { createKeyValueStore } from './browserStorage';
import { createLocalCartRepository } from './localCartRepository';

describe('local cart repository', () => {
  it('starts with an empty cart when the stored data is tampered with', () => {
    window.localStorage.setItem('pp-sacola-v2', JSON.stringify([{ productId: '<script>', quantity: -3 }]));
    const repository = createLocalCartRepository(createKeyValueStore(() => window.localStorage));

    expect(repository.load()).toEqual([]);
  });

  it('reads back what it saved', () => {
    const repository = createLocalCartRepository(createKeyValueStore(() => window.localStorage));
    const cart = repository.load();

    repository.save([...cart, { key: 'flor|', productId: toProductId('flor'), quantity: 2, note: '' }]);

    expect(repository.load()).toEqual([{ key: 'flor|', productId: 'flor', quantity: 2, note: '' }]);
  });
});
