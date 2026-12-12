import { useState, type SubmitEvent } from 'react';
import type { CartLine } from '../../domain/cart';
import type { Product, ProductId } from '../../domain/catalog';
import { addCents, formatMoney, ZERO_CENTS, type Cents } from '../../domain/money';
import { userErrorMessage } from '../../shared/errors';
import { CheckoutAddressFields } from './CheckoutAddressFields';
import {
  applyAddressSuggestion,
  buildCheckoutItems,
  buildCheckoutSubmission,
  INITIAL_CHECKOUT_FORM,
  type CheckoutFormState,
} from './checkoutForm';
import type {
  AddressLookup,
  CheckoutResult,
  ShippingOption,
  ShippingQuoteResult,
  StoreGateway,
} from './ports';
import { useCepAddressLookup } from './useCepAddressLookup';

interface CheckoutFormContentProps {
  readonly titleId: string;
  readonly lines: readonly CartLine[];
  readonly subtotal: Cents;
  readonly gateway: StoreGateway;
  readonly addressLookup?: AddressLookup | undefined;
  readonly findProduct: (productId: ProductId) => Product | undefined;
  readonly onCreated: (result: CheckoutResult) => void;
}

interface ShippingOptionsListProps {
  readonly quote: ShippingQuoteResult;
  readonly selectedServiceId: string;
  readonly onSelect: (serviceId: string) => void;
}

function ShippingOptionsList({ quote, selectedServiceId, onSelect }: ShippingOptionsListProps) {
  return (
    <fieldset className="checkout-frete-lista">
      <legend>Opções de envio (produção de até {quote.productionDays} dias úteis incluída)</legend>
      {quote.options.map((option: ShippingOption) => (
        <label key={option.serviceId} className="checkout-frete-opcao">
          <input
            type="radio"
            name="shippingServiceId"
            value={option.serviceId}
            checked={selectedServiceId === option.serviceId}
            onChange={() => {
              onSelect(option.serviceId);
            }}
          />
          <span className="checkout-frete-info">
            <strong>
              {option.companyName} · {option.serviceName}
            </strong>
            <small>
              Entrega estimada até {option.estimatedDeliveryDate} ({option.totalBusinessDays} dias úteis)
            </small>
          </span>
          <strong>{formatMoney(option.priceCents)}</strong>
        </label>
      ))}
    </fieldset>
  );
}

export function CheckoutFormContent({
  titleId,
  lines,
  subtotal,
  gateway,
  addressLookup,
  findProduct,
  onCreated,
}: CheckoutFormContentProps) {
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_CHECKOUT_FORM);
  const [quote, setQuote] = useState<ShippingQuoteResult | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [isQuoting, setIsQuoting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cepLookup = useCepAddressLookup(addressLookup, (suggestion) => {
    setForm((current) => applyAddressSuggestion(current, suggestion));
  });

  const selectedOption = quote?.options.find((option) => option.serviceId === selectedServiceId) ?? null;
  const total = addCents(subtotal, selectedOption?.priceCents ?? ZERO_CENTS);

  function updateField<K extends keyof CheckoutFormState>(field: K, value: CheckoutFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrorMessage(null);
  }

  async function handleQuoteShipping() {
    const cepDigits = form.cep.replace(/\D/g, '');
    if (cepDigits.length !== 8) {
      setErrorMessage('Informe um CEP válido com 8 dígitos para calcular o frete.');
      return;
    }

    setIsQuoting(true);
    setErrorMessage(null);
    cepLookup.lookUp(cepDigits);
    try {
      const result = await gateway.quoteShipping({
        destinationCep: cepDigits,
        items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
      });
      setQuote(result);
      setSelectedServiceId(result.options[0]?.serviceId ?? '');
    } catch (error: unknown) {
      setErrorMessage(userErrorMessage(error, 'Não foi possível calcular o frete agora.'));
    } finally {
      setIsQuoting(false);
    }
  }

  async function submitCheckout() {
    if (selectedServiceId === '') {
      setErrorMessage('Calcule e escolha uma opção de frete antes de finalizar.');
      return;
    }
    const items = buildCheckoutItems(lines, findProduct);
    if (items.length === 0) {
      setErrorMessage('Sua sacola está vazia.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await gateway.createCheckout(buildCheckoutSubmission(form, selectedServiceId, items));
      onCreated(result);
    } catch (error: unknown) {
      setErrorMessage(userErrorMessage(error, 'Não foi possível criar o pedido agora.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    void submitCheckout();
  }

  return (
    <form className="checkout-corpo" onSubmit={handleSubmit}>
      <p className="card-cat">checkout</p>
      <h2 id={titleId} className="pp-modal-nome">
        Finalizar pedido
      </h2>

      <div className="checkout-grade">
        <label className="campo">
          <span>Nome completo</span>
          <input
            required
            name="customerName"
            value={form.customerName}
            onChange={(event) => {
              updateField('customerName', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>E-mail</span>
          <input
            required
            type="email"
            name="customerEmail"
            value={form.customerEmail}
            onChange={(event) => {
              updateField('customerEmail', event.target.value);
            }}
          />
        </label>
        <label className="campo">
          <span>WhatsApp (opcional)</span>
          <input
            name="customerPhone"
            placeholder="(31) 99999-9999"
            value={form.customerPhone}
            onChange={(event) => {
              updateField('customerPhone', event.target.value);
            }}
          />
        </label>
        <div className="campo checkout-cep">
          <label htmlFor="checkout-cep-input">CEP de entrega</label>
          <div className="checkout-cep-linha">
            <input
              id="checkout-cep-input"
              required
              name="cep"
              placeholder="30130-151"
              value={form.cep}
              onChange={(event) => {
                updateField('cep', event.target.value);
              }}
            />
            <button
              type="button"
              className="btn btn-claro"
              disabled={isQuoting}
              onClick={() => {
                void handleQuoteShipping();
              }}
            >
              {isQuoting ? 'Calculando…' : 'Calcular frete'}
            </button>
          </div>
        </div>
      </div>

      {quote !== null && (
        <ShippingOptionsList
          quote={quote}
          selectedServiceId={selectedServiceId}
          onSelect={setSelectedServiceId}
        />
      )}

      <CheckoutAddressFields form={form} notice={cepLookup.notice} onFieldChange={updateField} />

      <div className="checkout-resumo">
        <div className="sacola-linha">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>
        <div className="sacola-linha">
          <span>Frete</span>
          <span>{selectedOption === null ? 'A calcular' : formatMoney(selectedOption.priceCents)}</span>
        </div>
        <div className="sacola-linha checkout-total">
          <span>Total</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      </div>

      {errorMessage !== null && (
        <p className="campo-erro" role="alert">
          {errorMessage}
        </p>
      )}

      <button type="submit" className="btn btn-primario btn-bloco" disabled={isSubmitting}>
        {isSubmitting ? 'Criando pedido…' : 'Confirmar e ir para o pagamento'}
      </button>
    </form>
  );
}
