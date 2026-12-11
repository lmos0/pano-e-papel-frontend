import type { InstagramPost } from '../../../domain/instagram';
import { Illustration } from '../../../ui/illustrations/Illustration';

interface InstagramPhotoProps {
  readonly post: InstagramPost;
}

/** The uploaded photo, or the artwork of the sample posts. The caption already names it nearby. */
export function InstagramPhoto({ post }: InstagramPhotoProps) {
  if (post.photo !== null) return <img src={post.photo} alt="" />;
  if (post.illustration !== null) return <Illustration name={post.illustration} />;
  return null;
}
