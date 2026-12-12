import { createCategoryId, type Category } from '../../../domain/catalog';
import {
  countProductsInCategory,
  moveCategory,
  validateCategoryName,
  type CategoryMoveDirection,
  type CategoryNameError,
} from '../../../domain/categories';
import { normalizeForSearch } from '../../../shared/text';
import { runGatewayAction, type ControllerDependencies } from './controllerDependencies';

export interface CategoryController {
  /** Returns false when the name is refused, so the field keeps what was typed. */
  readonly add: (name: string) => boolean;
  readonly rename: (category: Category, name: string) => boolean;
  readonly move: (category: Category, direction: CategoryMoveDirection) => void;
  readonly requestRemoval: (category: Category) => void;
}

const NAME_ERROR_MESSAGES = {
  empty: 'Dê um nome para a categoria.',
  too_long: 'Use um nome mais curto, de até 40 letras.',
  duplicate: 'Já existe uma categoria com esse nome.',
} as const satisfies Record<CategoryNameError, string>;

export function createCategoryController({
  data,
  dispatch,
  services,
  notify,
  confirm,
}: ControllerDependencies): CategoryController {
  const { gateway } = services;

  return {
    add: (name) => {
      const validated = validateCategoryName(data.categories, name, null);
      if (!validated.ok) {
        notify(NAME_ERROR_MESSAGES[validated.error]);
        return false;
      }
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.createCategory(validated.value),
          (category) => {
            dispatch({ scope: 'categories', type: 'categoryAdded', category });
            notify(
              `Categoria “${category.name}” criada. Ela aparece na loja quando tiver produtos visíveis.`,
            );
          },
          notify,
          'Não foi possível criar a categoria.',
        );
        return true;
      }
      const id = createCategoryId(normalizeForSearch(validated.value), services.idGenerator.uniqueSuffix());
      dispatch({ scope: 'categories', type: 'categoryAdded', category: { id, name: validated.value } });
      notify(`Categoria “${validated.value}” criada. Ela aparece na loja quando tiver produtos visíveis.`);
      return true;
    },

    rename: (category, name) => {
      const validated = validateCategoryName(data.categories, name, category.id);
      if (!validated.ok) {
        notify(NAME_ERROR_MESSAGES[validated.error]);
        return false;
      }
      if (validated.value === category.name) return true;
      if (gateway !== undefined) {
        runGatewayAction(
          gateway.renameCategory(category.id, validated.value),
          (updated) => {
            dispatch({
              scope: 'categories',
              type: 'categoryRenamed',
              categoryId: updated.id,
              name: updated.name,
            });
            notify(`Categoria renomeada para “${updated.name}”.`);
          },
          notify,
          'Não foi possível renomear a categoria.',
        );
        return true;
      }
      dispatch({
        scope: 'categories',
        type: 'categoryRenamed',
        categoryId: category.id,
        name: validated.value,
      });
      notify(`Categoria renomeada para “${validated.value}”.`);
      return true;
    },

    move: (category, direction) => {
      if (gateway !== undefined) {
        const reordered = moveCategory(data.categories, category.id, direction);
        runGatewayAction(
          gateway.reorderCategories(reordered.map((item) => item.id)),
          (categories) => {
            dispatch({ scope: 'categories', type: 'categoriesReplaced', categories });
          },
          notify,
          'Não foi possível reordenar as categorias.',
        );
        return;
      }
      dispatch({ scope: 'categories', type: 'categoryMoved', categoryId: category.id, direction });
    },

    requestRemoval: (category) => {
      const productCount = countProductsInCategory(data.products, category.id);
      if (productCount > 0) {
        const products = productCount === 1 ? 'o produto' : `os ${productCount} produtos`;
        notify(`Mova ${products} de “${category.name}” para outra categoria antes de remover.`);
        return;
      }
      confirm({
        title: `Remover “${category.name}”?`,
        text: 'A categoria sai do menu da loja e do painel.',
        confirmLabel: 'Remover categoria',
        onConfirm: () => {
          if (gateway !== undefined) {
            runGatewayAction(
              gateway.deleteCategory(category.id),
              () => {
                dispatch({ scope: 'categories', type: 'categoryRemoved', categoryId: category.id });
                notify('Categoria removida.');
              },
              notify,
              'Não foi possível remover a categoria.',
            );
            return;
          }
          dispatch({ scope: 'categories', type: 'categoryRemoved', categoryId: category.id });
          notify('Categoria removida.');
        },
      });
    },
  };
}
