import { type ComponentGroup, componentGroups } from './component-groups'

const MOST_SIMILAR = 4

// Its sample is open from the start, and floats over the stage above.
const FLOATING_SAMPLE = '/components/hover-card'

// The next components of the same group, and from its start after the last one.
export function pickSimilarComponents(
  pathname: string,
  groups: readonly ComponentGroup[] = componentGroups,
) {
  const group = groups.find(function holdsComponent({ hrefs }) {
    return hrefs.some(function leadsThere(href) {
      return href == pathname
    })
  })

  if (group == null) {
    return []
  }

  const place = group.hrefs.findIndex(function leadsThere(href) {
    return href == pathname
  })

  const othersInOrder = [
    ...group.hrefs.slice(place + 1),
    ...group.hrefs.slice(0, place),
  ]

  const othersInACard = othersInOrder.filter(function staysInACard(href) {
    return href != FLOATING_SAMPLE
  })

  return othersInACard.slice(0, MOST_SIMILAR)
}
