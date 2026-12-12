import type { UpdateProductField } from './productFieldProps';
import type { ProductFormValues } from './productForm';

interface ProductVisibilitySectionProps {
  readonly values: ProductFormValues;
  readonly onChange: UpdateProductField;
}

export function ProductVisibilitySection({ values, onChange }: ProductVisibilitySectionProps) {
  return (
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
  );
}
