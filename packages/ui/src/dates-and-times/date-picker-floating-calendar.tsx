import type { ReactNode, RefObject } from 'react'
import { StyleSheet, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { FloatingPanel } from '../overlays/floating-panel'
import { readDayGridSize } from './calendar-day-grid'

interface FloatingCalendarProps {
  anchorRef: RefObject<ViewInstance | null>
  isOpen: boolean
  onClose: () => void
  children: ReactNode
}

export function FloatingCalendar({
  anchorRef,
  isOpen,
  onClose,
  children,
}: FloatingCalendarProps) {
  const styles = useStyles(createStyles)
  const { width: monthWidth } = readDayGridSize(0, useDesign())
  const panelWidth = monthWidth + ROOM_BESIDE_MONTH

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      isOpen={isOpen}
      keys="dialog"
      leastWidth={panelWidth}
      mostWidth={panelWidth}
      onClose={onClose}
      style={styles.card}
    >
      {children}
    </FloatingPanel>
  )
}

const ROOM_BESIDE_MONTH = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      alignItems: 'center',
      paddingVertical: design.buttonPaddingSmall,
    },
  })

  return styles
}

prepareStyles(createStyles)
