import { useEffect, useRef, useState, type RefObject } from 'react';

const REVEAL_THRESHOLD = 0.12;
const REVEAL_ROOT_MARGIN = '0px 0px -40px 0px';

export interface Reveal<T extends Element> {
  readonly ref: RefObject<T | null>;
  readonly isRevealed: boolean;
}

/** Fades an element in the first time it scrolls into view (pairs with the [data-revelar] CSS). */
export function useReveal<T extends Element>(): Reveal<T> {
  const ref = useRef<T>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    if (!('IntersectionObserver' in window)) {
      setIsRevealed(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setIsRevealed(true);
        observer.disconnect();
      },
      { threshold: REVEAL_THRESHOLD, rootMargin: REVEAL_ROOT_MARGIN },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return { ref, isRevealed };
}
