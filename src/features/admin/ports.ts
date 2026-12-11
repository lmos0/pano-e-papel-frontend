import type { Category } from '../../domain/catalog';
import type { Clock } from '../../shared/clock';
import type { Result } from '../../shared/result';
import type { AdminData } from './adminData';

export interface AdminRepository {
  load(): AdminData;
  save(data: AdminData): Result<void, 'storage_full'>;
  /** Forgets every change and returns the sample data. */
  reset(): AdminData;
}

export interface AdminSession {
  currentEmail(): string | null;
  signOut(): void;
}

export interface ImageReader {
  /** Resizes the picture and returns it as a JPEG data URL. */
  read(file: File): Promise<string>;
}

export interface IdGenerator {
  uniqueSuffix(): string;
}

export interface AdminServices {
  readonly categories: readonly Category[];
  readonly repository: AdminRepository;
  readonly session: AdminSession;
  readonly imageReader: ImageReader;
  readonly idGenerator: IdGenerator;
  readonly clock: Clock;
  /** Where the "Ver a loja" links point. */
  readonly storeUrl: string;
  readonly loginUrl: string;
}
