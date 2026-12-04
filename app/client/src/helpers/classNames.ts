// Joins the class names that are set: classNames("button", isLarge && "button--large") gives "button button--large" or "button".
export function classNames(
  ...names: (string | false | null | undefined)[]
): string {
  return names.filter(Boolean).join(" ");
}
