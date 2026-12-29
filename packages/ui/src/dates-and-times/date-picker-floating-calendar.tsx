import type { ReactNode, RefObject } from 'react'
import { StyleSheet, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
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
