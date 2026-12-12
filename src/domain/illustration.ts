/** Placeholder artwork shown until the studio's real photos replace it. */
export const ILLUSTRATION_NAMES = [
  'estrela',
  'topperNome',
  'peixe',
  'coroa',
  'flor',
  'fadas',
  'plaquinhas',
  'medalha',
  'tag',
] as const;

export type IllustrationName = (typeof ILLUSTRATION_NAMES)[number];

export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
