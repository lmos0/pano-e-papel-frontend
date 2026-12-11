import { useLoaderData, type MetaFunction } from 'react-router';
import { StorePage } from '../../../features/store/StorePage';
import { systemClock } from '../../../infrastructure/systemServices';
import { storeServices } from '../storeServices';

const PAGE_TITLE = 'Pano e Papel · Ateliê de peças feitas à mão';
const PAGE_DESCRIPTION =
  'Pano e Papel: ateliê de peças feitas à mão para festas e celebrações. Toppers, mesa posta, tecidos e decoração personalizados.';

interface HomeData {
  readonly copyrightYear: number;
}

export const meta: MetaFunction = () => [
  { title: PAGE_TITLE },
  { name: 'description', content: PAGE_DESCRIPTION },
];

// Runs at build time: the pre-rendered HTML and its hydration read the same year.
export function loader(): HomeData {
  return { copyrightYear: systemClock.now().getFullYear() };
}

export default function Home() {
  const { copyrightYear } = useLoaderData<typeof loader>();
  return <StorePage services={storeServices} copyrightYear={copyrightYear} />;
}
