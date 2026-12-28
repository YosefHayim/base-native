import type { SyntheticEvent } from 'react'

// React hands a row the keys and presses of its part in the middle too, because
// the part still belongs to the row there. In the page it stands elsewhere.
export function happenedInside({
  currentTarget,
  target,
}: SyntheticEvent<HTMLElement>): boolean {
  return target instanceof Node && currentTarget.contains(target)
}
