import { MAX_PACKAGE_SIDE_CM, MAX_PACKAGE_WEIGHT_GRAMS } from '../../../domain/adminProduct';
import type { UpdateProductField } from './productFieldProps';
import type { ProductFormValues } from './productForm';

type PackageField = 'weightGrams' | 'heightCm' | 'widthCm' | 'lengthCm';

interface PackageInput {
  readonly field: PackageField;
  readonly label: string;
  readonly unit: string;
  readonly max: number;
}

const PACKAGE_INPUTS: readonly PackageInput[] = [
  { field: 'weightGrams', label: 'Peso', unit: 'g', max: MAX_PACKAGE_WEIGHT_GRAMS },
  { field: 'heightCm', label: 'Altura', unit: 'cm', max: MAX_PACKAGE_SIDE_CM },
  { field: 'widthCm', label: 'Largura', unit: 'cm', max: MAX_PACKAGE_SIDE_CM },
  { field: 'lengthCm', label: 'Comprimento', unit: 'cm', max: MAX_PACKAGE_SIDE_CM },
];

interface ProductPackageSectionProps {
  readonly values: ProductFormValues;
  readonly onChange: UpdateProductField;
}

/** Packed weight and size: the checkout quotes shipping in Melhor Envio with them (RF-15). */
export function ProductPackageSection({ values, onChange }: ProductPackageSectionProps) {
  return (
    <section className="bloco">
      <h3>Embalagem para o frete</h3>
      <p className="ajuda">Meça a peça já embalada, como ela vai para os Correios.</p>
      <div className="grade-2">
        {PACKAGE_INPUTS.map((input) => (
          <label key={input.field} className="campo">
            <span>{input.label}</span>
            <span className="campo-sufixo">
              <input
                name={input.field}
                type="number"
                min="1"
                max={input.max}
                value={values[input.field]}
                onChange={(event) => {
                  onChange(input.field, event.target.value);
                }}
              />
              <em>{input.unit}</em>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
