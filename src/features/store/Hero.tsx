import type { CategoryId } from '../../domain/catalog';
import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';
import { Clothesline } from './Clothesline';

interface HeroProps {
  readonly onCategorySelect: (categoryId: CategoryId) => void;
}

export function Hero({ onCategorySelect }: HeroProps) {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <section className="hero">
      <div ref={reveal.ref} className={classNames('hero-texto', reveal.isRevealed && 'visivel')} data-revelar>
        <p className="mao hero-ola">olá! que bom ter você por aqui ♡</p>
        <h1>
          Feito à mão, com <span className="marca">pano</span> e <span className="marca marca-2">papel</span>.
        </h1>
        <p className="hero-lead">
          Peças únicas para festas cheias de afeto: toppers, mesa posta, saquinhos de tecido e lembranças
          personalizadas, recortadas e costuradas uma a uma.
        </p>
        <div className="hero-acoes">
          <a className="btn btn-primario" href="#loja">
            Ver a lojinha
          </a>
          <a className="btn btn-claro" href="#encomendas">
            Quero uma festa personalizada
          </a>
        </div>
      </div>
      <Clothesline onCategorySelect={onCategorySelect} />
    </section>
  );
}
