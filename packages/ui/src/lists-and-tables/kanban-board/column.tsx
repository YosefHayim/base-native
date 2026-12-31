import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { LockIcon } from '../../icons/single/lock-glyph'
import { Text } from '../../words-and-labels/text/text'
import { COLUMN_HEADING, type KanbanColumn } from './rules'

interface KanbanColumnPlateProps {
  column: KanbanColumn
  cardCount: number
  width: number
  // A card hangs over it, or it has no room for the card that is carried.
  state: 'resting' | 'landing' | 'refusing'
  fullLabel: string
  emptyLabel: string
  // Its cards in a plain stack, until every card has a place of its own.
  children: ReactNode
}

export function KanbanColumnPlate({
  column,
  cardCount,
  width,
  state,
  fullLabel,
  emptyLabel,
  children,
}: KanbanColumnPlateProps) {
  const styles = useStyles(createStyles)
  const { limit } = column

  let countText = String(cardCount)

  if (limit != null) {
    countText = `${cardCount}/${limit}`
  }

  return (
    <View
      style={[
        styles.column,
        { width },
        state == 'landing' && styles.landing,
        state == 'refusing' && styles.refusing,
      ]}
    >
      <View style={styles.heading}>
        <Text
          aria-level={3}
          numberOfLines={1}
          role="heading"
          style={styles.label}
        >
          {column.label}
        </Text>

        {state == 'refusing' && (
          <View style={styles.full}>
            <LockIcon color="mutedForeground" height={13} width={13} />
            <Text style={styles.count}>{fullLabel}</Text>
          </View>
        )}

        <Text style={styles.count}>{countText}</Text>
      </View>

      {cardCount == 0 && emptyLabel != '' && (
        <Text style={styles.empty}>{emptyLabel}</Text>
      )}

      {children}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    column: {
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    landing: {
      borderColor: design.ring,
    },
    refusing: {
      borderColor: design.border,
      backgroundColor: design.accent,
    },
    // Together with the border on top the first card starts right below it.
    heading: {
      height: COLUMN_HEADING - 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
    },
    label: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      letterSpacing: -0.1,
    },
    full: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    empty: {
      paddingTop: 14,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
