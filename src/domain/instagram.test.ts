import {
  INSTAGRAM_SLOT_COUNT,
  movePost,
  selectedPosts,
  togglePostOnSite,
  type InstagramPost,
} from './instagram';

function post(id: string, position: number | null): InstagramPost {
  return {
    id,
    illustration: 'flor',
    tone: '#F3EEE6',
    caption: id,
    postedOn: '2026-12-01',
    likes: 1,
    position,
  };
}

describe('instagram showcase', () => {
  it('removes a post from the site and closes the gap in the order', () => {
    const posts = [post('a', 1), post('b', 2), post('c', 3)];

    const result = togglePostOnSite(posts, 'a');

    expect(result.ok && selectedPosts(result.value).map((item) => [item.id, item.position])).toEqual([
      ['b', 1],
      ['c', 2],
    ]);
  });

  it('adds a post at the end of the showcase', () => {
    const result = togglePostOnSite([post('a', 1), post('b', null)], 'b');

    expect(result.ok && result.value.find((item) => item.id === 'b')?.position).toBe(2);
  });

  it('refuses a new post when every slot is taken', () => {
    const full = Array.from({ length: INSTAGRAM_SLOT_COUNT }, (_, index) => post(`p${index}`, index + 1));

    expect(togglePostOnSite([...full, post('extra', null)], 'extra')).toEqual({
      ok: false,
      error: 'slots_full',
    });
  });

  it('swaps a post with its neighbour and ignores moves past the edges', () => {
    const posts = [post('a', 1), post('b', 2)];

    expect(selectedPosts(movePost(posts, 'a', 1)).map((item) => item.id)).toEqual(['b', 'a']);
    expect(movePost(posts, 'a', -1)).toBe(posts);
  });
});
