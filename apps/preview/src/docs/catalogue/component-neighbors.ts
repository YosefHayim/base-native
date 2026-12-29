import type { DocsLink } from '@/docs/shell/docs-groups'

export interface ComponentNeighborPair {
  previous: DocsLink | null
  next: DocsLink | null
}

function readNeighborAt(
  links: readonly DocsLink[],
  neighborIndex: number,
): DocsLink | null {
  const isBeforeTheList = neighborIndex < 0

  if (isBeforeTheList) {
    return null
  }

  const isPastTheList = neighborIndex >= links.length

  if (isPastTheList) {
    return null
  }

  const neighbor = links[neighborIndex]
  const isMissing = neighbor == null

  if (isMissing) {
    return null
  }

  return neighbor
}

export function pickComponentNeighbors(
  links: readonly DocsLink[],
  pathname: string,
): ComponentNeighborPair {
  function hasPath(link: DocsLink) {
    return link.href == pathname
  }

  const foundIndex = links.findIndex(hasPath)
  const isMissing = foundIndex == -1

  if (isMissing) {
    return {
      previous: null,
      next: null,
    }
  }

  const previous = readNeighborAt(links, foundIndex - 1)
  const next = readNeighborAt(links, foundIndex + 1)

  return {
    previous,
    next,
  }
}
