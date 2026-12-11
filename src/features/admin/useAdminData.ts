import { useEffect, useReducer, type Dispatch } from 'react';
import type { AdminData } from './adminData';
import { adminReducer, type AdminAction } from './adminReducer';
import type { AdminRepository } from './ports';

export interface AdminDataController {
  readonly data: AdminData;
  readonly dispatch: Dispatch<AdminAction>;
}

/** Holds the panel's data and keeps the repository in sync after every change. */
export function useAdminData(repository: AdminRepository, onStorageFull: () => void): AdminDataController {
  const [data, dispatch] = useReducer(adminReducer, repository, (initialRepository) =>
    initialRepository.load(),
  );

  useEffect(() => {
    const result = repository.save(data);
    if (!result.ok) onStorageFull();
  }, [repository, data, onStorageFull]);

  return { data, dispatch };
}
