import { createContext, use, type ReactNode } from 'react';
import { UnexpectedStateError } from '../../shared/errors';
import type { AdminServices } from './ports';

const AdminServicesContext = createContext<AdminServices | null>(null);

interface AdminServicesProviderProps {
  readonly services: AdminServices;
  readonly children: ReactNode;
}

export function AdminServicesProvider({ services, children }: AdminServicesProviderProps) {
  return <AdminServicesContext value={services}>{children}</AdminServicesContext>;
}

export function useAdminServices(): AdminServices {
  const services = use(AdminServicesContext);
  if (services === null) throw new UnexpectedStateError('AdminServicesProvider is missing.');
  return services;
}
