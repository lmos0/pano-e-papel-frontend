import { createContext, use, type ReactNode } from 'react';
import { UnexpectedStateError } from '../../shared/errors';
import type { StoreServices } from './ports';

const StoreServicesContext = createContext<StoreServices | null>(null);

interface StoreServicesProviderProps {
  readonly services: StoreServices;
  readonly children: ReactNode;
}

export function StoreServicesProvider({ services, children }: StoreServicesProviderProps) {
  return <StoreServicesContext value={services}>{children}</StoreServicesContext>;
}

export function useStoreServices(): StoreServices {
  const services = use(StoreServicesContext);
  if (services === null) throw new UnexpectedStateError('StoreServicesProvider is missing.');
  return services;
}
