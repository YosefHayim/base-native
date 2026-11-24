import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface CollapsibleOpen {
  isOpen: boolean
  isDisabled: boolean
  changeOpen: (nextOpen: boolean) => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedCollapsibleOpen = createContext<CollapsibleOpen | null>(null)

const looks = StyleSheet.create({
  root: {
    alignItems: 'stretch',
    gap: theme.captionGap,
  },
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
})

function readOpenFlag(passedOpen: boolean | undefined, storedOpen: boolean) {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function useCollapsibleOpen(): CollapsibleOpen {
  const openFlags = useContext(sharedCollapsibleOpen)

  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Collapsible parts must sit inside Collapsible')
  }

  return openFlags
}

function pickTriggerLook(
  isDisabled: boolean,
  style: StyleProp<ViewStyle> | undefined,
) {
  const isPressBlocked = isDisabled

  if (isPressBlocked) {
    return [looks.trigger, looks.disabled, style]
  }

  return [looks.trigger, style]
}

interface CollapsibleProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance = 'rise',
}: CollapsibleProps) {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const isOpen = readOpenFlag(open, storedOpen)

  function changeOpen(nextOpen: boolean) {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

  const openFlags: CollapsibleOpen = {
    isOpen,
    isDisabled: disabled,
    changeOpen,
  }

  return (
    <Entrance preset={entrance}>
      <sharedCollapsibleOpen.Provider value={openFlags}>
        <View style={[looks.root, style]}>{children}</View>
      </sharedCollapsibleOpen.Provider>
    </Entrance>
  )
}

interface CollapsibleTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CollapsibleTrigger({
  children,
  style,
}: CollapsibleTriggerProps) {
  const openFlags = useCollapsibleOpen()
  const triggerLook = pickTriggerLook(openFlags.isDisabled, style)

  function handleTriggerPress() {
    const nextOpen = openFlags.isOpen == false

    openFlags.changeOpen(nextOpen)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        disabled: openFlags.isDisabled,
        expanded: openFlags.isOpen,
      }}
      aria-expanded={openFlags.isOpen}
      disabled={openFlags.isDisabled}
      onPress={handleTriggerPress}
      style={triggerLook}
    >
      {children}
    </Pressable>
  )
}

interface CollapsibleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CollapsibleContent({
  children,
  style,
}: CollapsibleContentProps) {
  const openFlags = useCollapsibleOpen()
  const isClosed = openFlags.isOpen == false

  if (isClosed) {
    return null
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}
