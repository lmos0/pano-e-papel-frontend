import { err, ok, type Result } from '../shared/result';
import type { IllustrationName } from './illustration';

/** How many posts the "no instagram" section of the home page shows. */
export const INSTAGRAM_SLOT_COUNT = 6;
/** Fits in three handwritten lines even on the narrowest polaroid of the home page. */
export const MAX_INSTAGRAM_CAPTION_LENGTH = 40;
/** Posts registered before the limit above was lowered keep their caption; the site clamps it. */
export const MAX_STORED_INSTAGRAM_CAPTION_LENGTH = 80;

const INSTAGRAM_HOSTS = ['instagram.com', 'www.instagram.com'];
const POST_PATH_PATTERN = /^\/(p|reel)\/([A-Za-z0-9_-]+)\/?$/;

/** A post registered by hand: there is no Instagram API integration (out of scope). */
export interface InstagramPost {
  readonly id: string;
  /** Normalized link to the public post. */
  readonly url: string;
  /** Square photo of the polaroid as a data URL; sample posts use artwork instead. */
  readonly photo: string | null;
  readonly illustration: IllustrationName | null;
  readonly tone: string;
  /** Handwritten on the polaroid; also the photo's alt text. */
  readonly caption: string;
  readonly createdAt: string;
  /** 1-based position on the site, or null when the post is not shown. */
  readonly position: number | null;
}

export type MoveDirection = -1 | 1;

export type InstagramUrlError = 'invalid_url';

/** Accepts links to posts and reels and normalizes them to https://www.instagram.com/p/<code>/. */
export function normalizeInstagramUrl(raw: string): Result<string, InstagramUrlError> {
  if (!URL.canParse(raw.trim())) return err('invalid_url');
  const url = new URL(raw.trim());
  const match = POST_PATH_PATTERN.exec(url.pathname);
  const shortcode = match?.[2];
  if (url.protocol !== 'https:' || !INSTAGRAM_HOSTS.includes(url.hostname) || shortcode === undefined) {
    return err('invalid_url');
  }
  return ok(new URL(`/p/${shortcode}/`, 'https://www.instagram.com').toString());
}

export function selectedPosts(posts: readonly InstagramPost[]): readonly InstagramPost[] {
  return posts
    .filter((post) => post.position !== null)
    .toSorted((first, second) => (first.position ?? 0) - (second.position ?? 0));
}

function renumber(
  posts: readonly InstagramPost[],
  selectedInOrder: readonly InstagramPost[],
): readonly InstagramPost[] {
  const positions = new Map(selectedInOrder.map((post, index) => [post.id, index + 1]));
  return posts.map((post) => ({ ...post, position: positions.get(post.id) ?? null }));
}

export function togglePostOnSite(
  posts: readonly InstagramPost[],
  postId: string,
): Result<readonly InstagramPost[], 'slots_full'> {
  const selected = selectedPosts(posts);
  const isOnSite = selected.some((post) => post.id === postId);
  if (isOnSite)
    return ok(
      renumber(
        posts,
        selected.filter((post) => post.id !== postId),
      ),
    );

  const post = posts.find((candidate) => candidate.id === postId);
  if (post === undefined) return ok(posts);
  if (selected.length >= INSTAGRAM_SLOT_COUNT) return err('slots_full');
  return ok(renumber(posts, [...selected, post]));
}

export function movePost(
  posts: readonly InstagramPost[],
  postId: string,
  direction: MoveDirection,
): readonly InstagramPost[] {
  const selected = selectedPosts(posts);
  const from = selected.findIndex((post) => post.id === postId);
  const to = from + direction;
  const moving = selected[from];
  const displaced = selected[to];
  if (from < 0 || moving === undefined || displaced === undefined) return posts;
  return renumber(posts, selected.with(from, displaced).with(to, moving));
}

export function addPost(
  posts: readonly InstagramPost[],
  post: InstagramPost,
): Result<readonly InstagramPost[], 'duplicate'> {
  if (posts.some((existing) => existing.url === post.url)) return err('duplicate');
  return ok([post, ...posts]);
}

/** Removing a post closes the gap it leaves on the site. */
export function removePost(posts: readonly InstagramPost[], postId: string): readonly InstagramPost[] {
  const remaining = posts.filter((post) => post.id !== postId);
  return renumber(remaining, selectedPosts(remaining));
}
