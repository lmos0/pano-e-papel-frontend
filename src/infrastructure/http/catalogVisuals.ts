import type { IllustrationName } from '../../domain/illustration';

interface ProductVisualFallback {
  readonly illustration: IllustrationName;
  readonly tone: string;
}

const SLUG_VISUALS: Readonly<Record<string, ProductVisualFallback>> = {
  'topper-nome': { illustration: 'topperNome', tone: '#ECEBE8' },
  fadinhas: { illustration: 'fadas', tone: '#F2ECEA' },
  estrelas: { illustration: 'estrela', tone: '#ECEEF1' },
  plaquinhas: { illustration: 'plaquinhas', tone: '#F1EDE5' },
  peixinho: { illustration: 'peixe', tone: '#ECEFF2' },
  tag: { illustration: 'tag', tone: '#F3EFE3' },
  coroa: { illustration: 'coroa', tone: '#EFEDE6' },
  flor: { illustration: 'flor', tone: '#F3EEE6' },
  medalha: { illustration: 'medalha', tone: '#EFECEA' },
};

const DEFAULT_VISUAL: ProductVisualFallback = {
  illustration: 'flor',
  tone: '#F1ECE3',
};

export function visualFallbackForSlug(slug: string): ProductVisualFallback {
  return SLUG_VISUALS[slug] ?? DEFAULT_VISUAL;
}
