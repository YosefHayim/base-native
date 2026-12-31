import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { CardWords } from './kanban-board-card'
import { KanbanBoardFrame, type KanbanBoardProps } from './kanban-board-parts'
import { COLUMN_GAP, type KanbanCard } from './kanban-board-rules'

export type { KanbanCard, KanbanColumn, KanbanMove } from './kanban-board-rules'

export function KanbanBoard<Card extends KanbanCard>({
  renderCard = showCardWords,
  columnWidth = COLUMN_WIDTH,
  style,
  ...settings
}: KanbanBoardProps<Card>) {
  const styles = useStyles(createStyles)

  return (
    <KanbanBoardFrame
      {...settings}
      boardStyle={styles.board}
      columnWidth={columnWidth}
      disabledStyle={styles.disabled}
      renderCard={renderCard}
      style={[styles.outside, style]}
    />
  )
}

// What one card says. Your own renderCard draws in its place.
function showCardWords(card: KanbanCard) {
  return <CardWords card={card} />
}

// Columns share more width than this, and get narrower only on a small screen.
const COLUMN_WIDTH = 248

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    board: {
      flexDirection: 'row',
      gap: COLUMN_GAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
