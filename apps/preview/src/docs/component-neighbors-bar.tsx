import { theme } from 'base-native/theme'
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
  const wordLook = isPrevious ? looks.previousWord : looks.nextWord
  const nameLook = isPrevious ? looks.previousName : looks.nextName

  return (
    <Link href={neighbor.href} style={slotLook}>
      <Text style={wordLook}>{directionWord}</Text>
      <Text style={nameLook}>{neighbor.label}</Text>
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
    gap: 2,
    alignItems: 'flex-start',
  },
  nextSlot: {
    flex: 1,
    gap: 2,
    alignItems: 'flex-end',
  },
  previousWord: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  nextWord: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'right',
  },
  previousName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
  },
  nextName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
    textAlign: 'right',
  },
})
