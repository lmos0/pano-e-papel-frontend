import { useState, type SubmitEvent } from 'react';
import type { AdminProduct } from '../../../domain/adminProduct';
import type { Category } from '../../../domain/catalog';
import { countProductsInCategory, MAX_CATEGORY_NAME_LENGTH } from '../../../domain/categories';
import { pluralize } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';
import type { CategoryController } from '../controllers/categoryController';
import { CategoryNameInput } from './CategoryNameInput';

const COLUMN_COUNT = 4;

interface CategoriesViewProps {
  readonly categories: readonly Category[];
  readonly products: readonly AdminProduct[];
  readonly actions: CategoryController;
}

export function CategoriesView({ categories, products, actions }: CategoriesViewProps) {
  const [newName, setNewName] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actions.add(newName)) setNewName('');
  }

  return (
    <>
      <form className="barra" noValidate onSubmit={handleSubmit}>
        <label className="busca">
          <Icon name="folder" />
          <span className="sr">Nome da nova categoria</span>
          <input
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            placeholder="Nome da nova categoria"
            value={newName}
            onChange={(event) => {
              setNewName(event.target.value);
            }}
          />
        </label>
        <button type="submit" className="btn btn-primario">
          <Icon name="plus" /> Adicionar categoria
        </button>
      </form>
      <section className="painel painel-tabela">
        <header className="painel-topo">
          <div>
            <h2>Categorias da loja</h2>
            <p className="ajuda">
              A ordem daqui é a ordem do menu da loja. Clique no nome para renomear. Só dá para remover uma
              categoria vazia.
            </p>
          </div>
        </header>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Ordem</th>
                <th>Nome</th>
                <th>Produtos</th>
                <th>
                  <span className="sr">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr>
                  <td colSpan={COLUMN_COUNT} className="vazio">
                    Nenhuma categoria. Crie a primeira para cadastrar produtos.
                  </td>
                </tr>
              )}
              {categories.map((category, index) => {
                const productCount = countProductsInCategory(products, category.id);
                return (
                  <tr key={category.id}>
                    <td className="acoes">
                      <button
                        type="button"
                        className="btn-icone"
                        disabled={index === 0}
                        aria-label={`Subir ${category.name}`}
                        onClick={() => {
                          actions.move(category, -1);
                        }}
                      >
                        <Icon name="arrowUp" />
                      </button>
                      <button
                        type="button"
                        className="btn-icone"
                        disabled={index === categories.length - 1}
                        aria-label={`Descer ${category.name}`}
                        onClick={() => {
                          actions.move(category, 1);
                        }}
                      >
                        <Icon name="arrowDown" />
                      </button>
                    </td>
                    <td>
                      <CategoryNameInput
                        name={category.name}
                        onCommit={(name) => actions.rename(category, name)}
                      />
                    </td>
                    <td className="nowrap">{pluralize(productCount, 'produto', 'produtos')}</td>
                    <td className="acoes">
                      <button
                        type="button"
                        className="btn-icone perigo"
                        aria-label={`Remover ${category.name}`}
                        onClick={() => {
                          actions.requestRemoval(category);
                        }}
                      >
                        <Icon name="trash" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
