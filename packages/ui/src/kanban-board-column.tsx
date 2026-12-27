import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Icon } from './icon'
import { COLUMN_HEADING, type KanbanColumn } from './kanban-board-rules'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  const looks = useLooks(describeLooks)
  const { limit } = column

  let countText = String(cardCount)

  if (limit != null) {
    countText = `${cardCount}/${limit}`
  }

  return (
    <View
      style={[
        looks.column,
        { width },
        state == 'landing' && looks.landing,
        state == 'refusing' && looks.refusing,
      ]}
    >
      <View style={looks.heading}>
        <Text
          aria-level={3}
          numberOfLines={1}
          role="heading"
          style={looks.label}
        >
          {column.label}
        </Text>

        {state == 'refusing' && (
          <View style={looks.full}>
            <Icon color="mutedForeground" height={13} name="lock" width={13} />
            <Text style={looks.count}>{fullLabel}</Text>
          </View>
        )}

        <Text style={looks.count}>{countText}</Text>
      </View>

      {cardCount == 0 && emptyLabel != '' && (
        <Text style={looks.empty}>{emptyLabel}</Text>
      )}

      {children}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    column: {
      borderWidth: 1,
      borderColor: theme.transparent,
      borderRadius: theme.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: theme.secondary,
    },
    landing: {
      borderColor: theme.ring,
    },
    refusing: {
      borderColor: theme.border,
      backgroundColor: theme.accent,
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
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: -0.1,
    },
    full: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    count: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 1,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    empty: {
      paddingTop: 14,
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 1,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
