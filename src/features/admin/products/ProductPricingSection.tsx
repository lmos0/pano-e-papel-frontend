import type { Ref } from 'react';
import { MAX_PRODUCTION_DAYS, MAX_STOCK_UNITS, MIN_PRODUCTION_DAYS } from '../../../domain/adminProduct';
import { PRODUCT_BADGES } from '../../../domain/catalog';
import { classNames } from '../../../ui/classNames';
import { isOneOf, type UpdateProductField } from './productFieldProps';
import type { ProductFormValues } from './productForm';

interface ProductPricingSectionProps {
  readonly values: ProductFormValues;
  readonly isPriceInvalid: boolean;
  readonly priceRef: Ref<HTMLInputElement>;
  readonly onChange: UpdateProductField;
}

export function ProductPricingSection({
  values,
  isPriceInvalid,
  priceRef,
  onChange,
}: ProductPricingSectionProps) {
  return (
    <section className="bloco">
      <h3>Preço, estoque e produção</h3>
      <div className="grade-2">
        <label className={classNames('campo', isPriceInvalid && 'invalido')}>
          <span>Preço</span>
          <span className="campo-prefixo">
            <em>R$</em>
            <input
              ref={priceRef}
              aria-label="Preço"
              name="price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              required
              placeholder="0,00"
              value={values.price}
              aria-invalid={isPriceInvalid}
              onChange={(event) => {
                onChange('price', event.target.value);
              }}
            />
          </span>
        </label>
        <label className="campo">
          <span>
            Preço promocional <small>(opcional)</small>
          </span>
          <span className="campo-prefixo">
            <em>R$</em>
            <input
              aria-label="Preço promocional"
              name="promoPrice"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="—"
              value={values.promoPrice}
              onChange={(event) => {
                onChange('promoPrice', event.target.value);
              }}
            />
          </span>
        </label>
        <label className="campo">
          <span>Estoque</span>
          <span className="campo-sufixo">
            <input
              name="stockUnits"
              type="number"
              min="0"
              max={MAX_STOCK_UNITS}
              value={values.stockUnits}
              onChange={(event) => {
                onChange('stockUnits', event.target.value);
              }}
            />
            <em>unidades</em>
          </span>
        </label>
        <label className="campo">
          <span>Prazo de produção</span>
          <span className="campo-sufixo">
            <input
              name="productionDays"
              type="number"
              min={MIN_PRODUCTION_DAYS}
              max={MAX_PRODUCTION_DAYS}
              value={values.productionDays}
              onChange={(event) => {
                onChange('productionDays', event.target.value);
              }}
            />
            <em>dias úteis</em>
          </span>
        </label>
        <label className="campo">
          <span>Selo na vitrine</span>
          <select
            name="badge"
            value={values.badge}
            onChange={(event) => {
              const badge = event.target.value;
              onChange('badge', isOneOf(PRODUCT_BADGES, badge) ? badge : '');
            }}
          >
            <option value="">Nenhum</option>
            {PRODUCT_BADGES.map((badge) => (
              <option key={badge} value={badge}>
                {badge}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
