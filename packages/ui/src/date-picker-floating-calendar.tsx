import type { ReactNode, RefObject } from 'react'
import {
  type KeyDownEvent,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'

import { FloatingPanel } from './floating-panel'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface FloatingCalendarProps {
  anchorRef: RefObject<ViewInstance | null>
  onClose: () => void
  children: ReactNode
}

export function FloatingCalendar({
  anchorRef,
  onClose,
  children,
}: FloatingCalendarProps) {
  const looks = useLooks(describeLooks)

  function closeOnEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Escape') {
      onClose()
    }
  }

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      leastWidth={CALENDAR_WIDTH}
      mostWidth={CALENDAR_WIDTH}
      onClose={onClose}
    >
      <View onKeyDown={closeOnEscape} style={looks.card}>
        {children}
      </View>
    </FloatingPanel>
  )
}

const CALENDAR_WIDTH = 296

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    card: {
      alignItems: 'center',
      paddingVertical: theme.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
