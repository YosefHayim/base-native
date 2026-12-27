import { Platform, StyleSheet, View } from 'react-native'
import type { ReorderListItem } from './reorder-list-rules'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export interface ReorderMove {
  step: 'resting' | 'lifted' | 'moved' | 'placed' | 'returned'
  label: string
  position: number
  count: number
}

interface ItemWordsProps {
  item: ReorderListItem
}

export function ItemWords({ item }: ItemWordsProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.words}>
      <Text style={looks.label}>{item.label}</Text>
      {item.description != null && (
        <Text style={looks.description}>{item.description}</Text>
      )}
    </View>
  )
}

export function describeMoveInEnglish({
  step,
  label,
  position,
  count,
}: ReorderMove) {
  const place = `${position} of ${count}`

  switch (step) {
    case 'resting':
      return `${label}, ${place}`

    case 'lifted':
      return `Picked up ${label}, ${place}`

    case 'moved':
      return `Moved to ${place}`

    case 'placed':
      return `Put down ${label}, ${place}`

    case 'returned':
      return `${label} is back at ${place}`
  }
}

export function readDefaultHint(): string {
  if (Platform.OS == 'web') {
    return 'Space picks it up, the arrows move it, Space puts it down, Escape brings it back'
  }

  return 'Hold and drag, or use the actions to move it'
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    words: {
      gap: 2,
    },
    label: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '500',
      letterSpacing: -0.2,
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: theme.labelSize + 6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
