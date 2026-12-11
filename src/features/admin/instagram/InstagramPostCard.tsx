import { formatLongDate } from '../../../domain/dates';
import type { InstagramPost } from '../../../domain/instagram';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { InstagramPhoto } from './InstagramPhoto';

interface InstagramPostCardProps {
  readonly post: InstagramPost;
  readonly onToggle: (postId: string) => void;
  readonly onRemove: (post: InstagramPost) => void;
}

export function InstagramPostCard({ post, onToggle, onRemove }: InstagramPostCardProps) {
  const isOnSite = post.position !== null;
  return (
    <div className={classNames('post', isOnSite && 'no-site')}>
      <button
        type="button"
        className="post-alternar"
        aria-pressed={isOnSite}
        onClick={() => {
          onToggle(post.id);
        }}
      >
        <span className="post-img" style={{ '--tom': post.tone }}>
          <InstagramPhoto post={post} />
        </span>
        <span className="post-marca">
          {post.position === null ? <Icon name="plus" /> : <b>{post.position}</b>}
        </span>
        <span className="post-info">
          <span className="post-leg">{post.caption}</span>
          <small>cadastrado em {formatLongDate(post.createdAt.slice(0, 10))}</small>
        </span>
      </button>
      <div className="post-links">
        <a className="link" href={post.url} target="_blank" rel="noopener noreferrer">
          abrir no Instagram
        </a>
        <button
          type="button"
          className="btn-icone perigo"
          aria-label={`Remover o post “${post.caption}”`}
          onClick={() => {
            onRemove(post);
          }}
        >
          <Icon name="trash" />
        </button>
      </div>
    </div>
  );
}
