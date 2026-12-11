import type { IllustrationName } from '../../domain/illustration';
import { Illustration } from '../../ui/illustrations/Illustration';
import { SectionHeader } from '../../ui/SectionHeader';
import type { StoreInstagramPost } from './ports';
import { INSTAGRAM_PROFILE_URL } from './storeCopy';

interface InstagramTile {
  readonly caption: string;
  readonly illustration: IllustrationName;
  readonly tone: string;
}

const FALLBACK_INSTAGRAM_TILES: readonly InstagramTile[] = [
  { caption: 'pipo, 2 anos', illustration: 'plaquinhas', tone: '#F1EDE5' },
  { caption: 'estrelas', illustration: 'estrela', tone: '#ECEEF1' },
  { caption: 'rafa, 2 anos', illustration: 'tag', tone: '#F3EFE3' },
  { caption: 'peixinhos', illustration: 'peixe', tone: '#ECEFF2' },
  { caption: 'malu', illustration: 'topperNome', tone: '#ECEBE8' },
  { caption: 'hector', illustration: 'coroa', tone: '#EFEDE6' },
];

interface InstagramSectionProps {
  readonly posts?: readonly StoreInstagramPost[];
}

export function InstagramSection({ posts = [] }: InstagramSectionProps) {
  return (
    <section className="secao insta">
      <SectionHeader eyebrow="no instagram">
        <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer">
          @ateliepanoepapel
        </a>
      </SectionHeader>
      <div className="insta-grade">
        {posts.length > 0
          ? posts.map((post) => (
              <a
                key={post.id}
                className="polaroid"
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Post no Instagram: ${post.caption}`}
              >
                <img src={post.imageUrl} alt={post.caption} className="polaroid-foto" />
                <span className="mao">{post.caption}</span>
              </a>
            ))
          : FALLBACK_INSTAGRAM_TILES.map((tile) => (
              <a
                key={tile.caption}
                className="polaroid"
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-ilu={tile.illustration}
                style={{ '--tom': tile.tone }}
                aria-label={`Post no Instagram: ${tile.caption}`}
              >
                <Illustration name={tile.illustration} />
                <span className="mao">{tile.caption}</span>
              </a>
            ))}
      </div>
    </section>
  );
}
