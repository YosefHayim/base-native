import { design } from 'base-native/design'
import { Link, usePathname } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { pickComponentNeighbors } from './component-neighbors'
import { componentLinks, type DocsLink } from './docs-groups'

interface NeighborLinkProps {
  neighbor: DocsLink
  direction: 'previous' | 'next'
}

interface NeighborSlotProps {
  neighbor: DocsLink | null
  direction: 'previous' | 'next'
}

function hasNoNeighbor(previous: DocsLink | null, next: DocsLink | null) {
  const hasNoPrevious = previous == null

  if (hasNoPrevious) {
    return next == null
  }

  return false
}

function NeighborLink({ neighbor, direction }: NeighborLinkProps) {
  const isPrevious = direction == 'previous'
  const directionWord = isPrevious ? en.previousControl : en.nextControl
  const slotLook = isPrevious ? looks.previousSlot : looks.nextSlot
  const stackLook = isPrevious ? looks.previousStack : looks.nextStack
  const accessibleName = `${directionWord} ${neighbor.label}`

  return (
    <Link
      accessibilityLabel={accessibleName}
      href={neighbor.href}
      style={slotLook}
    >
      <View style={stackLook}>
        <Text style={looks.directionWord}>{directionWord}</Text>
        <Text style={looks.neighborName}>{neighbor.label}</Text>
      </View>
    </Link>
  )
}

function NeighborSlot({ neighbor, direction }: NeighborSlotProps) {
  const isMissing = neighbor == null

  if (isMissing) {
    return <View style={looks.emptySlot} />
  }

  return <NeighborLink direction={direction} neighbor={neighbor} />
}

export function ComponentNeighbors() {
  const pathname = usePathname()
  const pair = pickComponentNeighbors(componentLinks, pathname)
  const isAlone = hasNoNeighbor(pair.previous, pair.next)

  if (isAlone) {
    return null
  }

  return (
    <View style={looks.row}>
      <NeighborSlot direction="previous" neighbor={pair.previous} />
      <NeighborSlot direction="next" neighbor={pair.next} />
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  emptySlot: {
    flex: 1,
  },
  previousSlot: {
    flex: 1,
  },
  nextSlot: {
    flex: 1,
  },
  previousStack: {
    minHeight: 44,
    gap: 2,
    alignItems: 'flex-start',
  },
  nextStack: {
    width: '100%',
    minHeight: 44,
    gap: 2,
    alignItems: 'flex-end',
  },
  directionWord: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  neighborName: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '500',
  },
})
