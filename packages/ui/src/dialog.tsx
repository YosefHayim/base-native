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
  closeLabel: string
  onOpenChange: (nextIsOpen: boolean) => void
  showCloseButton?: boolean
  children: ReactNode
}

interface CloseButtonProps {
  isShown: boolean
  label: string
  onPress: () => void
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
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  title: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  closeButton: {
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.captionGap,
  },
  closeLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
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

function shouldMountNow(isOpen: boolean, isMounted: boolean) {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  const isAlreadyMounted = isMounted

  if (isAlreadyMounted) {
    return false
  }

  return true
}

function CloseButton({ isShown, label, onPress }: CloseButtonProps) {
  const isCloseHidden = isShown == false

  if (isCloseHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.closeButton}
      onPress={onPress}
    >
      <Text style={looks.closeLabel}>{label}</Text>
    </Pressable>
  )
}

export function Dialog({
  isOpen,
  title,
  message,
  closeLabel,
  onOpenChange,
  showCloseButton = true,
  children,
}: DialogProps) {
  function createFade() {
    return new Animated.Value(0)
  }

  const [fade] = useState(createFade)
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)
  const isReadyToMount = shouldMountNow(isOpen, isMounted)

  if (isReadyToMount) {
    setIsMounted(true)
  }

  useEffect(
    function fadeDialog() {
      isOpenRef.current = isOpen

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
        Animated.timing(fade, {
          toValue: 1,
          duration: DIALOG_FADE_MILLISECONDS,
          useNativeDriver: true,
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: DIALOG_FADE_MILLISECONDS,
        useNativeDriver: true,
      }).start(finishClose)
    },
    [isOpen, isMounted, fade],
  )

  function handleRequestClose() {
    onOpenChange(false)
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
          <Pressable style={looks.scrimPress} onPress={handleRequestClose} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            looks.card,
            { opacity: fade, transform: [{ scale: cardScale }] },
          ]}
        >
          <View style={looks.heading}>
            <Text accessibilityRole="header" style={looks.title}>
              {title}
            </Text>
            <CloseButton
              isShown={showCloseButton}
              label={closeLabel}
              onPress={handleRequestClose}
            />
          </View>
          <Text style={looks.message}>{message}</Text>
          <View style={looks.actions}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  )
}
