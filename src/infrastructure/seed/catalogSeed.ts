// Provisional catalog: names, prices and lead times are examples until the studio sends the real ones.
import { toCategoryId, toProductId, type Catalog, type Category, type Product } from '../../domain/catalog';
import { toCents } from '../../domain/money';

const CATEGORIES: readonly Category[] = [
  { id: toCategoryId('toppers'), name: 'Toppers' },
  { id: toCategoryId('mesa'), name: 'Mesa posta' },
  { id: toCategoryId('tecido'), name: 'Tecido' },
  { id: toCategoryId('decoracao'), name: 'Decoração' },
];

const PRODUCTS: readonly Product[] = [
  {
    id: toProductId('topper-nome'),
    name: 'Topper com nome em arame',
    categoryId: toCategoryId('toppers'),
    priceCents: toCents(8900),
    illustration: 'topperNome',
    tone: '#ECEBE8',
    badge: 'Mais pedido',
    personalizationPrompt: 'Nome no topper',
    productionDays: 7,
    description:
      'Nome moldado à mão em arame prateado, com hastes firmes para o bolo. Cada letra é torcida uma a uma, sob encomenda.',
  },
  {
    id: toProductId('fadinhas'),
    name: 'Fadinhas de papel (kit com 4)',
    categoryId: toCategoryId('toppers'),
    priceCents: toCents(6800),
    illustration: 'fadas',
    tone: '#F2ECEA',
    badge: null,
    personalizationPrompt: 'Cores dos vestidos',
    productionDays: 5,
    description:
      'Fadinhas recortadas em papel com asas de arame. Ficam lindas no bolo, nos docinhos ou num vaso de flores.',
  },
  {
    id: toProductId('estrelas'),
    name: 'Marcadores de lugar Estrela (10 un.)',
    categoryId: toCategoryId('mesa'),
    priceCents: toCents(6500),
    illustration: 'estrela',
    tone: '#ECEEF1',
    badge: null,
    personalizationPrompt: 'Nomes dos convidados (separe por vírgula)',
    productionDays: 6,
    description:
      'Estrelas em papel azul-noite, bordadas com fio dourado, com o nome de cada convidado escrito à mão.',
  },
  {
    id: toProductId('plaquinhas'),
    name: 'Plaquinhas para doces (12 un.)',
    categoryId: toCategoryId('mesa'),
    priceCents: toCents(5400),
    illustration: 'plaquinhas',
    tone: '#F1EDE5',
    badge: null,
    personalizationPrompt: 'Palavras das plaquinhas',
    productionDays: 5,
    description:
      'Plaquinhas com borda ondulada e palito de madeira, pensadas para identificar doces e salgados com charme.',
  },
  {
    id: toProductId('peixinho'),
    name: 'Saquinho Peixinho listrado',
    categoryId: toCategoryId('tecido'),
    priceCents: toCents(4200),
    illustration: 'peixe',
    tone: '#ECEFF2',
    badge: 'Novo',
    personalizationPrompt: null,
    productionDays: 4,
    description:
      'Saquinho de algodão listrado em formato de peixe, com cordão. Lembrancinha que vira porta-brinquedo.',
  },
  {
    id: toProductId('tag'),
    name: 'Tags personalizadas (20 un.)',
    categoryId: toCategoryId('tecido'),
    priceCents: toCents(3800),
    illustration: 'tag',
    tone: '#F3EFE3',
    badge: null,
    personalizationPrompt: 'Nome e idade',
    productionDays: 4,
    description:
      'Tags ilustradas com cordão de algodão, para fechar saquinhos de lembrancinha com o tema da festa.',
  },
  {
    id: toProductId('coroa'),
    name: 'Coroa de aniversário personalizada',
    categoryId: toCategoryId('decoracao'),
    priceCents: toCents(5800),
    illustration: 'coroa',
    tone: '#EFEDE6',
    badge: null,
    personalizationPrompt: 'Nome na coroa',
    productionDays: 5,
    description:
      'Coroa em papel metalizado dourado, com o nome do aniversariante gravado. Ajustável na cabeça.',
  },
  {
    id: toProductId('flor'),
    name: 'Flores de papel (trio)',
    categoryId: toCategoryId('decoracao'),
    priceCents: toCents(7500),
    illustration: 'flor',
    tone: '#F3EEE6',
    badge: null,
    personalizationPrompt: null,
    productionDays: 6,
    description:
      'Flores em camadas de papel texturizado, em tons de areia. Para arranjos de mesa, painéis e lembranças.',
  },
  {
    id: toProductId('medalha'),
    name: 'Quadrinho em metal repuxado',
    categoryId: toCategoryId('decoracao'),
    priceCents: toCents(9600),
    illustration: 'medalha',
    tone: '#EFECEA',
    badge: 'Peça única',
    personalizationPrompt: null,
    productionDays: 10,
    description:
      'Desenho gravado à mão em folha de metal, com moldura de papel listrado. Pequena obra para guardar.',
  },
];

export const CATALOG: Catalog = { categories: CATEGORIES, products: PRODUCTS };
