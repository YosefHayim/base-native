import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import type { ReorderListItem } from './reorder-list-rules'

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
  const styles = useStyles(createStyles)

  return (
    <View style={styles.words}>
      <Text style={styles.label}>{item.label}</Text>
      {item.description != null && (
        <Text style={styles.description}>{item.description}</Text>
      )}
    </View>
  )
}

export const englishReorderListWords = {
  // Only heard, with a screen reader.
  moveUp: 'Move up',
  moveDown: 'Move down',
  keyboardHint:
    'Press it, then press its new place. With keys, Space picks it up, the arrows move it, Space puts it down, Escape brings it back',
  touchHint:
    'Press it, then press its new place. Or hold and drag, or use the actions',
  describeMove({ step, label, position, count }: ReorderMove) {
    switch (step) {
      case 'resting':
        return `${label}, ${position} of ${count}`

      case 'lifted':
        return `Picked up ${label}, ${position} of ${count}`

      case 'moved':
        return `Moved to ${position} of ${count}`

      case 'placed':
        return `Put down ${label}, ${position} of ${count}`

      case 'returned':
        return `${label} is back at ${position} of ${count}`
    }
  },
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    reorderList: typeof englishReorderListWords
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      gap: 2,
    },
    label: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
      letterSpacing: -0.2,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
  })

  return styles
}

prepareStyles(createStyles)
