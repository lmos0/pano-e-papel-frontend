import { useEffect } from 'react';

/** For styles that must live on <body>, such as locking the page scroll behind a dialog. */
export function useBodyClass(className: string, isActive: boolean): void {
  useEffect(() => {
    if (!isActive) return undefined;
    document.body.classList.add(className);
    return () => {
      document.body.classList.remove(className);
    };
  }, [className, isActive]);
}
