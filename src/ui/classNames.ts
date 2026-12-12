/** Joins the class names whose condition is true: classNames('card', isActive && 'ativo'). */
export function classNames(...names: readonly (string | false | null | undefined)[]): string {
  return names.filter((name): name is string => typeof name === 'string' && name !== '').join(' ');
}
