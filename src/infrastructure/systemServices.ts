import type { IdGenerator } from '../features/admin/ports';
import type { Clock } from '../shared/clock';

const SUFFIX_LENGTH = 6;

export const systemClock: Clock = {
  now: () => new Date(),
};

export const randomIdGenerator: IdGenerator = {
  uniqueSuffix: () => crypto.randomUUID().replaceAll('-', '').slice(0, SUFFIX_LENGTH),
};
