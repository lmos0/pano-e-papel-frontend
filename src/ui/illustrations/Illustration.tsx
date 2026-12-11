import type { ComponentType } from 'react';
import type { IllustrationName } from '../../domain/illustration';
import { CrownArtwork } from './artwork/CrownArtwork';
import { FairiesArtwork } from './artwork/FairiesArtwork';
import { FishArtwork } from './artwork/FishArtwork';
import { FlowerArtwork } from './artwork/FlowerArtwork';
import { MedalArtwork } from './artwork/MedalArtwork';
import { NameTopperArtwork } from './artwork/NameTopperArtwork';
import { SignsArtwork } from './artwork/SignsArtwork';
import { StarArtwork } from './artwork/StarArtwork';
import { TagArtwork } from './artwork/TagArtwork';

const ARTWORK = {
  estrela: StarArtwork,
  topperNome: NameTopperArtwork,
  peixe: FishArtwork,
  coroa: CrownArtwork,
  flor: FlowerArtwork,
  fadas: FairiesArtwork,
  plaquinhas: SignsArtwork,
  medalha: MedalArtwork,
  tag: TagArtwork,
} as const satisfies Record<IllustrationName, ComponentType>;

interface IllustrationProps {
  readonly name: IllustrationName;
}

/** Provisional drawings that stand in for the studio's real photos. */
export function Illustration({ name }: IllustrationProps) {
  const Artwork = ARTWORK[name];
  return <Artwork />;
}
