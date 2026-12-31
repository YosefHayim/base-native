import type { ReactNode, RefObject } from 'react'
import type { ViewInstance } from 'react-native'
import { useDesign } from '../../design/design-provider'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { readDayGridSize } from '../calendar/day-grid'
import { useDatePickerLooks } from './looks'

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
  const styles = useDatePickerLooks()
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
      style={styles.floatingCard}
    >
      {children}
    </FloatingPanel>
  )
}

const ROOM_BESIDE_MONTH = 44
