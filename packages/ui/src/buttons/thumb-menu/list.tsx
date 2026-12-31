import { useEffect, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { ActionIcon, type ThumbMenuAction } from './disc'

export const LIST_WIDTH = 208
export const LIST_ROW_HEIGHT = 44
export const LIST_PADDING = 6

interface ActionListProps {
  actions: ThumbMenuAction[]
  label: string
  onPick: (id: string) => void
}

// The plain menu for a keyboard or a screen reader.
export function ActionList({ actions, label, onPick }: ActionListProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const rows = useRef(new Map<string, ViewInstance>())
  const focusedIndex = useRef(0)
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const firstId = actions[0]?.id

  useEffect(
    function focusFirstRow() {
      if (firstId != null) {
        rows.current.get(firstId)?.focus()
      }
    },
    [firstId],
  )

  function focusRow(index: number) {
    const wrappedIndex = (index + actions.length) % actions.length
    const action = actions[wrappedIndex]

    if (action == null) {
      return
    }

    rows.current.get(action.id)?.focus()
  }

  function walk(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    const targets = new Map([
      ['ArrowDown', focusedIndex.current + 1],
      ['ArrowUp', focusedIndex.current - 1],
      ['Home', 0],
      ['End', actions.length - 1],
    ])
    const target = targets.get(key)

    if (target == null) {
      return
    }

    event.preventDefault()
    focusRow(target)
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="menu"
      onKeyDown={walk}
      style={styles.card}
    >
      {actions.map(function showRow(action, index) {
        let color = design.foreground

        if (action.destructive) {
          color = design.destructiveInk
        }

        return (
          <Pressable
            accessibilityRole="menuitem"
            key={action.id}
            onFocus={function rememberFocus() {
              focusedIndex.current = index
              setFocusedId(action.id)
            }}
            onPress={function pickRow() {
              onPick(action.id)
            }}
            ref={function rememberRow(row: ViewInstance | null) {
              if (row != null) {
                rows.current.set(action.id, row)
              }
            }}
            style={[styles.row, action.id == focusedId && styles.focusedRow]}
          >
            <ActionIcon action={action} color={color} />

            <Text numberOfLines={1} style={[styles.words, { color }]}>
              {action.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      width: LIST_WIDTH,
      padding: LIST_PADDING,
      borderRadius: design.radiusPanel,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    row: {
      height: LIST_ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 10,
      borderRadius: design.radiusMedium,
    },
    focusedRow: {
      backgroundColor: design.secondary,
    },
    words: {
      flex: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
