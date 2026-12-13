import { Icon, type IconName } from '../../../ui/icons/Icon';
import { Logo } from '../../../ui/Logo';
import { ADMIN_VIEWS, VIEW_CONFIG, type AdminView } from '../adminViews';

const NAV_ICONS = {
  overview: 'home',
  orders: 'bag',
  products: 'label',
  categories: 'folder',
  instagram: 'camera',
  messages: 'letter',
  shipping: 'truck',
  settings: 'gear',
} as const satisfies Record<AdminView, IconName>;

interface SidebarProps {
  readonly currentView: AdminView;
  readonly badges: Readonly<Partial<Record<AdminView, number>>>;
  readonly userEmail: string;
  readonly storeUrl: string;
  readonly isRemoteMode?: boolean;
  readonly onNavigate: () => void;
  readonly onRestoreRequest: () => void;
  readonly onSignOut: () => void;
  /** Absent when the backend does not log in by password, so there is no password to change. */
  readonly onChangePasswordRequest?: (() => void) | undefined;
}

const DEFAULT_USER_EMAIL = 'admin@panoepapel.com.br';

export function Sidebar({
  currentView,
  badges,
  userEmail,
  storeUrl,
  isRemoteMode = false,
  onNavigate,
  onRestoreRequest,
  onSignOut,
  onChangePasswordRequest,
}: SidebarProps) {
  return (
    <aside className="lateral" id="lateral" aria-label="Menu do painel">
      <Logo href={VIEW_CONFIG.overview.hash} />
      <p className="lateral-sub mao">painel do ateliê</p>

      <nav className="lateral-nav">
        {ADMIN_VIEWS.map((view) => {
          const isCurrent = view === currentView;
          const badge = badges[view] ?? 0;
          return (
            <a
              key={view}
              href={VIEW_CONFIG[view].hash}
              className={isCurrent ? 'ativo' : undefined}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={onNavigate}
            >
              <span className="ico">
                <Icon name={NAV_ICONS[view]} />
              </span>
              {VIEW_CONFIG[view].title}
              {badge > 0 && <span className="badge">{badge}</span>}
            </a>
          );
        })}
      </nav>

      <div className="lateral-pe">
        <a className="lateral-link" href={storeUrl} target="_blank" rel="noopener noreferrer">
          <span className="ico">
            <Icon name="external" />
          </span>
          Ver a loja
        </a>
        <button type="button" className="lateral-link" onClick={onRestoreRequest}>
          <span className="ico">
            <Icon name="undo" />
          </span>
          {isRemoteMode ? 'Atualizar dados' : 'Restaurar dados de exemplo'}
        </button>
        {onChangePasswordRequest !== undefined && (
          <button type="button" className="lateral-link" onClick={onChangePasswordRequest}>
            <span className="ico">
              <Icon name="key" />
            </span>
            Alterar senha
          </button>
        )}
        <div className="usuaria">
          <span className="avatar" aria-hidden="true">
            PP
          </span>
          <span className="usuaria-dados">
            <strong>Ateliê</strong>
            <small>{userEmail === '' ? DEFAULT_USER_EMAIL : userEmail}</small>
          </span>
          <button type="button" className="sair" aria-label="Sair" onClick={onSignOut}>
            <span className="ico">
              <Icon name="signOut" />
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}
