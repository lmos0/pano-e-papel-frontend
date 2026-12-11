import { useRef } from 'react';
import type { UpdateProductField } from './productFieldProps';
import type { ProductFormValues } from './productForm';

interface ProductOptionsSectionsProps {
  readonly values: ProductFormValues;
  readonly onChange: UpdateProductField;
}

/** Personalization and store visibility: the two on/off choices of a product. */
export function ProductOptionsSections({ values, onChange }: ProductOptionsSectionsProps) {
  const promptRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <section className="bloco">
        <h3>Personalização</h3>
        <label className="switch">
          <input
            type="checkbox"
            name="isCustomizable"
            checked={values.isCustomizable}
            onChange={(event) => {
              onChange('isCustomizable', event.target.checked);
              // The field only becomes visible after this render.
              if (event.target.checked) requestAnimationFrame(() => promptRef.current?.focus());
            }}
          />
          <span className="switch-trilho"></span>
          <em>A cliente escreve um texto ao comprar</em>
        </label>
        <label className="campo campo-pers" hidden={!values.isCustomizable}>
          <span>O que pedir para a cliente?</span>
          <input
            ref={promptRef}
            name="personalizationPrompt"
            placeholder="Ex.: Nome no topper"
            value={values.personalizationPrompt}
            onChange={(event) => {
              onChange('personalizationPrompt', event.target.value);
            }}
          />
        </label>
      </section>

      <section className="bloco">
        <h3>Visibilidade</h3>
        <label className="switch">
          <input
            type="checkbox"
            name="isActive"
            checked={values.isActive}
            onChange={(event) => {
              onChange('isActive', event.target.checked);
            }}
          />
          <span className="switch-trilho"></span>
          <em>Mostrar na loja</em>
        </label>
      </section>
    </>
  );
}
