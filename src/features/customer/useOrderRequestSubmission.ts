import { useRef, useState } from 'react';
import { userErrorMessage } from '../../shared/errors';
import { CUSTOMER_COPY } from './customerCopy';
import type { OrderRequestSubmission } from './ports';

export type RequestSubmissionState =
  | { readonly status: 'idle' }
  | { readonly status: 'submitting' }
  | { readonly status: 'sent' }
  | { readonly status: 'failed'; readonly message: string };

export interface RequestSubmissionController {
  readonly state: RequestSubmissionState;
  /** Resolves true when the request was registered. Repeated calls while one is pending are ignored. */
  readonly submit: (submission: OrderRequestSubmission) => Promise<boolean>;
}

export function useOrderRequestSubmission(
  sendRequest: (submission: OrderRequestSubmission) => Promise<void>,
): RequestSubmissionController {
  const [state, setState] = useState<RequestSubmissionState>({ status: 'idle' });
  // State updates land on the next render; the ref stops a second click that arrives before it.
  const isPendingRef = useRef(false);

  async function submit(submission: OrderRequestSubmission): Promise<boolean> {
    if (isPendingRef.current) return false;
    isPendingRef.current = true;
    setState({ status: 'submitting' });
    try {
      await sendRequest(submission);
      setState({ status: 'sent' });
      return true;
    } catch (error: unknown) {
      setState({ status: 'failed', message: userErrorMessage(error, CUSTOMER_COPY.requestFailed) });
      return false;
    } finally {
      isPendingRef.current = false;
    }
  }

  return { state, submit };
}
