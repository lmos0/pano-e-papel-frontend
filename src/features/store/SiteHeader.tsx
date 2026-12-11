import { pluralize } from '../../shared/text';
import { classNames } from '../../ui/classNames';
import { Logo } from '../../ui/Logo';

interface SiteHeaderProps {
  readonly itemCount: number;
  readonly additionCount: number;
  readonly isMenuOpen: boolean;
  readonly onMenuToggle: () => void;
  readonly onNavigate: () => void;
  readonly onCartOpen: () => void;
}

const NAV_LINKS = [
  { href: '#loja', label: 'Loja' },
  { href: '#sobre', label: 'O ateliê' },
  { href: '#encomendas', label: 'Encomendas' },
  { href: '#contato', label: 'Contato' },
] as const;

export function SiteHeader({
  itemCount,
  additionCount,
  isMenuOpen,
  onMenuToggle,
  onNavigate,
  onCartOpen,
}: SiteHeaderProps) {
  return (
    <header className="topo">
      <div className="topo-in">
        <Logo href="#topo" aria-label="Pano e Papel — início" />
        <nav className="nav" id="nav" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={onNavigate}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="topo-acoes">
          <button
            className="sacola-btn"
            type="button"
            aria-label={`Abrir sacola (${pluralize(itemCount, 'peça', 'peças')})`}
            onClick={onCartOpen}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M5 8h14l-1.2 12H6.2L5 8Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            {/* A new key on every addition remounts the badge, which replays the bounce animation. */}
            <span
              key={additionCount}
              className={classNames('contador', additionCount > 0 && 'pulou')}
              data-contador
              data-vazio={String(itemCount === 0)}
            >
              {itemCount}
            </span>
          </button>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="nav"
            aria-label="Menu"
            onClick={onMenuToggle}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
