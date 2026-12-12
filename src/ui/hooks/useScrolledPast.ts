import { useEffect, useState } from 'react';

export function useScrolledPast(thresholdPx: number): boolean {
  const [isScrolledPast, setIsScrolledPast] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsScrolledPast(window.scrollY > thresholdPx);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [thresholdPx]);

  return isScrolledPast;
}
