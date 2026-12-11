import { err, ok, type Result } from '../shared/result';
import type { IllustrationName } from './illustration';

/** How many posts the "no instagram" section of the home page shows. */
export const INSTAGRAM_SLOT_COUNT = 6;

export interface InstagramPost {
  readonly id: string;
  readonly illustration: IllustrationName;
  readonly tone: string;
  readonly caption: string;
  readonly postedOn: string;
  readonly likes: number;
  /** 1-based position on the site, or null when the post is not shown. */
  readonly position: number | null;
}

export type MoveDirection = -1 | 1;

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
