import {
  addPost,
  INSTAGRAM_SLOT_COUNT,
  movePost,
  normalizeInstagramUrl,
  removePost,
  selectedPosts,
  togglePostOnSite,
  type InstagramPost,
} from './instagram';

function post(id: string, position: number | null): InstagramPost {
  return {
    id,
    url: `https://www.instagram.com/p/${id}/`,
    photo: null,
    illustration: 'flor',
    tone: '#F3EEE6',
    caption: id,
    createdAt: '2026-12-01T10:00:00',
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

  it('closes the gap on the site when a post is removed', () => {
    const posts = [post('a', 1), post('b', 2), post('c', 3)];

    expect(selectedPosts(removePost(posts, 'b')).map((item) => [item.id, item.position])).toEqual([
      ['a', 1],
      ['c', 2],
    ]);
  });

  it('refuses a post that is already registered', () => {
    expect(addPost([post('a', 1)], post('a', null))).toEqual({ ok: false, error: 'duplicate' });
  });
});

describe('instagram links', () => {
  it('normalizes links to posts and reels, dropping tracking parameters', () => {
    expect(normalizeInstagramUrl(' https://instagram.com/reel/Cx9_ab-1/?igsh=abc ')).toEqual({
      ok: true,
      value: 'https://www.instagram.com/p/Cx9_ab-1/',
    });
  });

  it.each([
    'javascript:alert(1)',
    'http://www.instagram.com/p/Cx9/',
    'https://www.instagram.com/ateliepanoepapel/',
    'https://instagram.com.golpe.example/p/Cx9/',
    'não é um link',
  ])('refuses %s', (link) => {
    expect(normalizeInstagramUrl(link)).toEqual({ ok: false, error: 'invalid_url' });
  });
});
