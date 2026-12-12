import { useEffect, useRef, useState } from 'react';
import { isAbortError } from '../../shared/errors';
import type { AddressLookup, AddressSuggestion } from './ports';

const ADDRESS_FILLED_NOTICE = 'Preenchemos o endereço pelo CEP. Confira os dados e informe o número.';
const CEP_NOT_FOUND_NOTICE = 'Não encontramos esse CEP. Preencha o endereço abaixo.';

export interface CepAddressLookupController {
  /** Announced to the customer; null when there is nothing to say. */
  readonly notice: string | null;
  /** Handles its own failures: without the lookup the customer just types the address. */
  readonly lookUp: (cepDigits: string) => void;
}

export function useCepAddressLookup(
  addressLookup: AddressLookup | undefined,
  onFound: (suggestion: AddressSuggestion) => void,
): CepAddressLookupController {
  const [notice, setNotice] = useState<string | null>(null);
  const lookedUpCepRef = useRef<string | null>(null);
  const pendingRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      pendingRef.current?.abort();
    },
    [],
  );

  function lookUp(cepDigits: string) {
    // The same CEP again would overwrite corrections the customer made to the filled-in address.
    if (addressLookup === undefined || cepDigits === lookedUpCepRef.current) return;
    lookedUpCepRef.current = cepDigits;
    pendingRef.current?.abort();
    const controller = new AbortController();
    pendingRef.current = controller;
    setNotice(null);

    void addressLookup
      .findByCep(cepDigits, controller.signal)
      .then((suggestion) => {
        if (suggestion === null) {
          setNotice(CEP_NOT_FOUND_NOTICE);
          return;
        }
        onFound(suggestion);
        setNotice(ADDRESS_FILLED_NOTICE);
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return; // A newer CEP replaced this lookup, or the form closed.
        // Optional integration: the address fields stay as they are, and the next click retries.
        lookedUpCepRef.current = null;
      });
  }

  return { notice, lookUp };
}
