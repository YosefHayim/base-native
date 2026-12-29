import type { ReactNode, RefObject } from 'react'
import { StyleSheet, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { FloatingPanel } from '../overlays/floating-panel'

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

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      isOpen={isOpen}
      keys="dialog"
      leastWidth={CALENDAR_WIDTH}
      mostWidth={CALENDAR_WIDTH}
      onClose={onClose}
      style={looks.card}
    >
      {children}
    </FloatingPanel>
  )
}

const CALENDAR_WIDTH = 296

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
