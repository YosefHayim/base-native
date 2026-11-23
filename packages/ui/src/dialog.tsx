import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { theme } from './theme'

const DIALOG_FADE_MILLISECONDS = 200
const dialogClosedScale = 0.95

interface DialogProps {
  isOpen: boolean
  title: string
  message: string
  onClose: () => void
  children: ReactNode
}

export function Dialog({
  isOpen,
  title,
  message,
  onClose,
  children,
}: DialogProps) {
  const fade = useRef(new Animated.Value(0)).current
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)
  const hasOpenedRef = useRef(false)

  isOpenRef.current = isOpen

  useEffect(
    function fadeDialog() {
      function finishClose({ finished }: { finished: boolean }) {
        const didFinish = finished

        if (didFinish == false) {
          return
        }

        const isStillOpen = isOpenRef.current

        if (isStillOpen) {
          return
        }

        setIsMounted(false)
      }

      const isOpening = isOpen

      if (isOpening) {
        hasOpenedRef.current = true
        setIsMounted(true)
        Animated.timing(fade, {
          toValue: 1,
          duration: DIALOG_FADE_MILLISECONDS,
          useNativeDriver: true,
        }).start()
        return
      }

      const hasNeverOpened = hasOpenedRef.current == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: DIALOG_FADE_MILLISECONDS,
        useNativeDriver: true,
      }).start(finishClose)
    },
    [isOpen, fade],
  )

  function handleRequestClose() {
    onClose()
  }

  function handleScrimPress() {
    onClose()
  }

  const cardScale = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [dialogClosedScale, 1],
  })

  return (
    <Modal
      animationType="none"
      transparent
      visible={isMounted}
      onRequestClose={handleRequestClose}
    >
      <View style={looks.fill}>
        <Animated.View style={[looks.scrim, { opacity: fade }]}>
          <Pressable style={looks.scrimPress} onPress={handleScrimPress} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            looks.card,
            { opacity: fade, transform: [{ scale: cardScale }] },
          ]}
        >
          <Text accessibilityRole="header" style={looks.title}>
            {title}
          </Text>
          <Text style={looks.message}>{message}</Text>
          <View style={looks.actions}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  )
}

const looks = StyleSheet.create({
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.dialogGap,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.scrim,
  },
  scrimPress: {
    flex: 1,
  },
  card: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  message: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.actionGap,
  },
})
