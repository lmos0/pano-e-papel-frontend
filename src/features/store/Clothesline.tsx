import type { MouseEvent } from 'react';
import { toCategoryId, type CategoryId } from '../../domain/catalog';
import type { IllustrationName } from '../../domain/illustration';
import { Illustration } from '../../ui/illustrations/Illustration';
import { replayAnimation } from '../../ui/replayAnimation';

interface ClotheslineTag {
  readonly label: string;
  readonly categoryId: CategoryId;
  readonly illustration: IllustrationName;
  readonly tone: string;
  readonly left: string;
  readonly top: string;
  readonly rotation: string;
  readonly swayDelay: string;
}

const CLOTHESLINE_TAGS: readonly ClotheslineTag[] = [
  {
    label: 'toppers',
    categoryId: toCategoryId('toppers'),
    illustration: 'topperNome',
    tone: '#ECEBE8',
    left: '9%',
    top: '44px',
    rotation: '-4deg',
    swayDelay: '0s',
  },
  {
    label: 'mesa posta',
    categoryId: toCategoryId('mesa'),
    illustration: 'estrela',
    tone: '#ECEEF1',
    left: '28%',
    top: '84px',
    rotation: '3deg',
    swayDelay: '.4s',
  },
  {
    label: 'tecido',
    categoryId: toCategoryId('tecido'),
    illustration: 'peixe',
    tone: '#ECEFF2',
    left: '50%',
    top: '100px',
    rotation: '-2deg',
    swayDelay: '.8s',
  },
  {
    label: 'decoração',
    categoryId: toCategoryId('decoracao'),
    illustration: 'flor',
    tone: '#F3EEE6',
    left: '71%',
    top: '86px',
    rotation: '4deg',
    swayDelay: '.2s',
  },
  {
    label: 'coroas',
    categoryId: toCategoryId('decoracao'),
    illustration: 'coroa',
    tone: '#EFEDE6',
    left: '90%',
    top: '50px',
    rotation: '-3deg',
    swayDelay: '.6s',
  },
];

const SWAY_CLASS = 'balancou';

/** Restarts the CSS swing animation each time the pointer reaches a tag. */
function replaySway(event: MouseEvent<HTMLLIElement>) {
  replayAnimation(event.currentTarget, SWAY_CLASS);
}

interface ClotheslineProps {
  readonly onCategorySelect: (categoryId: CategoryId) => void;
}

export function Clothesline({ onCategorySelect }: ClotheslineProps) {
  return (
    <div className="varal" aria-label="Algumas peças do ateliê">
      <svg className="varal-corda" viewBox="0 0 1200 140" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-10 30 Q 600 190 1210 30" fill="none" stroke="#B89D76" strokeWidth="2" />
      </svg>
      <ul>
        {CLOTHESLINE_TAGS.map((tag) => (
          <li
            key={tag.label}
            style={{ '--x': tag.left, '--y': tag.top, '--r': tag.rotation, '--d': tag.swayDelay }}
            onMouseEnter={replaySway}
          >
            <span className="prendedor"></span>
            <a
              href="#loja"
              className="etiqueta"
              onClick={(event) => {
                event.preventDefault();
                onCategorySelect(tag.categoryId);
              }}
            >
              <span className="etiqueta-ilu" data-ilu={tag.illustration} style={{ '--tom': tag.tone }}>
                <Illustration name={tag.illustration} />
              </span>
              <span className="mao">{tag.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
