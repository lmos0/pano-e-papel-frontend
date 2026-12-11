import type { Ref } from 'react';
import { MAX_HIGHLIGHTS } from '../../../domain/adminProduct';
import { findCategoryId, type Category } from '../../../domain/catalog';
import { classNames } from '../../../ui/classNames';
import type { UpdateProductField } from './productFieldProps';
import type { ProductFormValues } from './productForm';

interface ProductInfoSectionProps {
  readonly values: ProductFormValues;
  readonly categories: readonly Category[];
  readonly isNameInvalid: boolean;
  readonly nameRef: Ref<HTMLInputElement>;
  readonly onChange: UpdateProductField;
}

export function ProductInfoSection({
  values,
  categories,
  isNameInvalid,
  nameRef,
  onChange,
}: ProductInfoSectionProps) {
  return (
    <section className="bloco">
      <h3>Informações</h3>
      <label className={classNames('campo', isNameInvalid && 'invalido')}>
        <span>Nome do produto</span>
        <input
          ref={nameRef}
          name="name"
          required
          placeholder="Ex.: Topper com nome em arame"
          value={values.name}
          aria-invalid={isNameInvalid}
          onChange={(event) => {
            onChange('name', event.target.value);
          }}
        />
      </label>
      <label className="campo">
        <span>Categoria</span>
        <select
          name="categoryId"
          value={values.categoryId}
          onChange={(event) => {
            const categoryId = findCategoryId(categories, event.target.value);
            if (categoryId !== null) onChange('categoryId', categoryId);
          }}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="campo">
        <span>Descrição</span>
        <textarea
          name="description"
          rows={4}
          placeholder="Materiais, tamanho, como usar…"
          value={values.description}
          onChange={(event) => {
            onChange('description', event.target.value);
          }}
        ></textarea>
      </label>
      <label className="campo">
        <span>
          Destaques <small>(um por linha, até {MAX_HIGHLIGHTS})</small>
        </span>
        <textarea
          name="highlights"
          rows={3}
          placeholder={'Feito à mão, letra por letra\nHastes firmes para o bolo'}
          value={values.highlights}
          onChange={(event) => {
            onChange('highlights', event.target.value);
          }}
        ></textarea>
      </label>
    </section>
  );
}
