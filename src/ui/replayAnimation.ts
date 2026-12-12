/** Removes and re-adds a CSS class so its animation plays again from the start. */
export function replayAnimation(element: HTMLElement, className: string): void {
  element.classList.remove(className);
  element.getBoundingClientRect(); // Forces a reflow so the browser sees the animation as new.
  element.classList.add(className);
}
