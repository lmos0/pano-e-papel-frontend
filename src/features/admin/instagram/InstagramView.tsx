import { useEffect, useState } from 'react';
import { formatLongDate, formatRelativeDateTime } from '../../../domain/dates';
import {
  INSTAGRAM_SLOT_COUNT,
  selectedPosts,
  type InstagramPost,
  type MoveDirection,
} from '../../../domain/instagram';
import { truncate } from '../../../shared/text';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { Illustration } from '../../../ui/illustrations/Illustration';

const SYNC_DURATION_MS = 1_200;
const MAX_CAPTION_LENGTH = 24;
// Shown until the first real sync; the Instagram API will provide the actual time.
const PLACEHOLDER_SYNC_LABEL = 'hoje, 09:12';
const SLOT_NUMBERS = Array.from({ length: INSTAGRAM_SLOT_COUNT }, (_, slotIndex) => slotIndex + 1);

interface InstagramViewProps {
  readonly posts: readonly InstagramPost[];
  readonly syncedAt: string | null;
  readonly now: Date;
  readonly onToggle: (postId: string) => void;
  readonly onMove: (postId: string, direction: MoveDirection) => void;
  readonly onSynced: () => void;
}

export function InstagramView({ posts, syncedAt, now, onToggle, onMove, onSynced }: InstagramViewProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const selected = selectedPosts(posts);

  useEffect(() => {
    if (!isSyncing) return undefined;
    // API: GET /instagram/posts (Instagram Graph API). The delay imitates the request.
    const timer = window.setTimeout(() => {
      setIsSyncing(false);
      onSynced();
    }, SYNC_DURATION_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isSyncing, onSynced]);

  return (
    <>
      <section className="painel insta-conta">
        <span className="insta-avatar">
          <span className="logo-tag"></span>
        </span>
        <div className="insta-conta-txt">
          <strong>@ateliepanoepapel</strong>
          <small>
            Conta conectada · última sincronização:{' '}
            {syncedAt === null ? PLACEHOLDER_SYNC_LABEL : formatRelativeDateTime(syncedAt, now)}
          </small>
        </div>
        <button
          type="button"
          className={classNames('btn btn-claro', isSyncing && 'girando')}
          disabled={isSyncing}
          onClick={() => {
            setIsSyncing(true);
          }}
        >
          <Icon name="sync" /> Buscar posts novos
        </button>
      </section>

      <section className="painel">
        <header className="painel-topo">
          <div>
            <h2>Como aparece no site</h2>
            <p className="ajuda">Seção “no instagram” da página inicial. Use as setas para mudar a ordem.</p>
          </div>
          <span className="contagem mao">
            {selected.length} de {INSTAGRAM_SLOT_COUNT}
          </span>
        </header>
        <ol className="vitrine">
          {SLOT_NUMBERS.map((slotNumber) => {
            const post = selected[slotNumber - 1];
            if (post === undefined) {
              return (
                <li key={`slot-${slotNumber}`} className="vit-item vit-vazio">
                  <span className="mao">espaço {slotNumber}</span>
                </li>
              );
            }
            return (
              <li key={post.id} className="vit-item">
                <div className="polaroid" style={{ '--tom': post.tone }}>
                  <span className="polaroid-img">
                    <Illustration name={post.illustration} />
                  </span>
                  <span className="mao">{truncate(post.caption, MAX_CAPTION_LENGTH)}</span>
                </div>
                <div className="vit-acoes">
                  <button
                    type="button"
                    className="btn-icone"
                    disabled={slotNumber === 1}
                    aria-label="Mover para a esquerda"
                    onClick={() => {
                      onMove(post.id, -1);
                    }}
                  >
                    <Icon name="chevronLeft" />
                  </button>
                  <button
                    type="button"
                    className="btn-icone"
                    aria-label="Tirar do site"
                    onClick={() => {
                      onToggle(post.id);
                    }}
                  >
                    <Icon name="close" />
                  </button>
                  <button
                    type="button"
                    className="btn-icone"
                    disabled={slotNumber === selected.length}
                    aria-label="Mover para a direita"
                    onClick={() => {
                      onMove(post.id, 1);
                    }}
                  >
                    <Icon name="chevronRight" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="painel">
        <header className="painel-topo">
          <div>
            <h2>Posts do Instagram</h2>
            <p className="ajuda">Clique em um post para mostrar ou esconder no site.</p>
          </div>
        </header>
        <div className="posts">
          {posts.map((post) => (
            <button
              key={post.id}
              type="button"
              className={classNames('post', post.position !== null && 'no-site')}
              aria-pressed={post.position !== null}
              onClick={() => {
                onToggle(post.id);
              }}
            >
              <span className="post-img" style={{ '--tom': post.tone }}>
                <Illustration name={post.illustration} />
              </span>
              <span className="post-marca">
                {post.position === null ? <Icon name="plus" /> : <b>{post.position}</b>}
              </span>
              <span className="post-info">
                <span className="post-leg">{post.caption}</span>
                <small>
                  {formatLongDate(post.postedOn)} · ♥ {post.likes}
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
