import type { DocsLink } from '@/docs/shell/docs-groups'

export interface ComponentNeighborPair {
  previous: DocsLink | null
  next: DocsLink | null
}

function readNeighborAt(
  links: readonly DocsLink[],
  neighborIndex: number,
): DocsLink | null {
  if (neighborIndex < 0) {
    return null
  }

  if (neighborIndex >= links.length) {
    return null
  }

  const neighbor = links[neighborIndex]

  if (neighbor == null) {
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

  if (foundIndex == -1) {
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
