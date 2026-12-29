import type { ReactNode, RefObject } from 'react'
import { StyleSheet, type ViewInstance } from 'react-native'
import { readDayGridSize } from './calendar-day-grid'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { FloatingPanel } from './floating-panel'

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
  const looks = useLooks(describeLooks)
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
      style={looks.card}
    >
      {children}
    </FloatingPanel>
  )
}

const ROOM_BESIDE_MONTH = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      alignItems: 'center',
      paddingVertical: design.buttonPaddingSmall,
    },
  })

  return looks
}

prepareLooks(describeLooks)
