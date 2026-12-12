import { BRAZILIAN_UFS } from '../../domain/brazilianUf';
import type { CheckoutFormState } from './checkoutForm';

type AddressField = 'street' | 'number' | 'complement' | 'district' | 'city' | 'uf';

interface CheckoutAddressFieldsProps {
  readonly form: Pick<CheckoutFormState, AddressField>;
  /** What the CEP lookup did to these fields, announced to screen readers. */
  readonly notice: string | null;
  readonly onFieldChange: (field: AddressField, value: string) => void;
}

export function CheckoutAddressFields({ form, notice, onFieldChange }: CheckoutAddressFieldsProps) {
  return (
    <>
      <p className="sacola-nota checkout-cep-aviso" role="status">
        {notice}
      </p>
      <div className="checkout-grade">
        <label className="campo">
          <span>Rua</span>
          <input
            required
            name="street"
            value={form.street}
            onChange={(event) => {
              onFieldChange('street', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Número</span>
          <input
            required
            name="number"
            value={form.number}
            onChange={(event) => {
              onFieldChange('number', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Complemento</span>
          <input
            name="complement"
            value={form.complement}
            onChange={(event) => {
              onFieldChange('complement', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Bairro</span>
          <input
            required
            name="district"
            value={form.district}
            onChange={(event) => {
              onFieldChange('district', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>Cidade</span>
          <input
            required
            name="city"
            value={form.city}
            onChange={(event) => {
              onFieldChange('city', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>UF</span>
          <select
            name="uf"
            value={form.uf}
            onChange={(event) => {
              onFieldChange('uf', event.target.value);
            }}
          >
            {BRAZILIAN_UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
