import { useRef } from 'react'
import { Platform, Pressable, StyleSheet } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import { messagesWords } from './messages-data'

interface RecordButtonProps {
  // A tap records until somebody stops it.
  onTap: () => void
  // Held down, it records like a radio: until the finger lifts.
  onHeldChange: (isHeld: boolean) => void
}

const HOLD_MILLISECONDS = 250

export function RecordButton({ onTap, onHeldChange }: RecordButtonProps) {
  const design = useDesign()
  const isHeld = useRef(false)

  function letGo() {
    if (isHeld.current) {
      isHeld.current = false
      onHeldChange(false)
    }
  }

  return (
    <Pressable
      accessibilityLabel={messagesWords.record}
      accessibilityRole="button"
      delayLongPress={HOLD_MILLISECONDS}
      style={styles.button}
      onLongPress={function startHolding() {
        isHeld.current = true
        onHeldChange(true)

        // The recorder takes the place of this button and moves the messages.
        // In a browser that ends the press while the finger is still down.
        if (Platform.OS == 'web') {
          window.addEventListener('pointerup', letGo, { once: true })
          window.addEventListener('pointercancel', letGo, { once: true })
        }
      }}
      onPress={onTap}
      onPressOut={function letGoOnAPhone() {
        if (Platform.OS != 'web') {
          letGo()
        }
      }}
    >
      <Icon
        color={design.mutedForeground}
        height={22}
        name="sound-wave"
        width={22}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
  },
})
