import {
  INSTAGRAM_SLOT_COUNT,
  selectedPosts,
  type InstagramPost,
  type MoveDirection,
} from '../../../domain/instagram';
import { truncate } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';
import { InstagramPhoto } from './InstagramPhoto';
import { InstagramPostCard } from './InstagramPostCard';

const MAX_POLAROID_CAPTION_LENGTH = 24;
const SLOT_NUMBERS = Array.from({ length: INSTAGRAM_SLOT_COUNT }, (_, slotIndex) => slotIndex + 1);

interface InstagramViewProps {
  readonly posts: readonly InstagramPost[];
  readonly onToggle: (postId: string) => void;
  readonly onMove: (postId: string, direction: MoveDirection) => void;
  readonly onAdd: () => void;
  readonly onRemove: (post: InstagramPost) => void;
}

export function InstagramView({ posts, onToggle, onMove, onAdd, onRemove }: InstagramViewProps) {
  const selected = selectedPosts(posts);

  return (
    <>
      <section className="painel">
        <header className="painel-topo">
          <div>
            <h2>Como aparece no site</h2>
            <p className="ajuda">
              Seção “no instagram” da página inicial. Cada polaroide abre o post no Instagram. Use as setas
              para mudar a ordem.
            </p>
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
                    <InstagramPhoto post={post} />
                  </span>
                  <span className="mao">{truncate(post.caption, MAX_POLAROID_CAPTION_LENGTH)}</span>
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
            <h2>Posts cadastrados</h2>
            <p className="ajuda">
              Clique em um post para mostrar ou esconder no site. Para incluir um post novo, use “Adicionar
              post”, no alto da página, e cole o link dele.
            </p>
          </div>
        </header>
        {posts.length === 0 ? (
          <p className="vazio">
            Nenhum post cadastrado ainda.{' '}
            <button type="button" className="link" onClick={onAdd}>
              Cadastrar o primeiro
            </button>
          </p>
        ) : (
          <div className="posts">
            {posts.map((post) => (
              <InstagramPostCard key={post.id} post={post} onToggle={onToggle} onRemove={onRemove} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
