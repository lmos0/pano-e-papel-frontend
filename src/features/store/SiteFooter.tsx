import type { Category, CategoryId } from '../../domain/catalog';
import { Logo } from '../../ui/Logo';
import { INSTAGRAM_PROFILE_URL, WHATSAPP_DISPLAY_NUMBER, WHATSAPP_URL } from './storeCopy';

interface SiteFooterProps {
  readonly categories: readonly Category[];
  readonly year: number;
  readonly onCategorySelect: (categoryId: CategoryId) => void;
}

export function SiteFooter({ categories, year, onCategorySelect }: SiteFooterProps) {
  return (
    <footer className="rodape">
      <div className="rodape-in">
        <div className="rodape-marca">
          <Logo href="#topo" />
          <p>Ateliê de peças feitas à mão para festas e celebrações.</p>
        </div>
        <div>
          <h3>Loja</h3>
          {categories.map((category) => (
            <a
              key={category.id}
              href="#loja"
              onClick={(event) => {
                event.preventDefault();
                onCategorySelect(category.id);
              }}
            >
              {category.name}
            </a>
          ))}
        </div>
        <div>
          <h3>Ateliê</h3>
          <a href="#sobre">Nossa história</a>
          <a href="#encomendas">Encomendas</a>
          {/* Placeholder until the shipping policy page exists. */}
          <a href="#encomendas">Prazos e envio</a>
        </div>
        <div>
          <h3>Fale com a gente</h3>
          <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            WhatsApp: {WHATSAPP_DISPLAY_NUMBER}
          </a>
          <a href="mailto:contato@panoepapel.com.br">contato@panoepapel.com.br</a>
        </div>
      </div>
      <p className="rodape-fim">© {year} Pano e Papel · costurado com carinho</p>
    </footer>
  );
}
