import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface CollapsibleOpen {
  isOpen: boolean
  isDisabled: boolean
  changeOpen: (nextOpen: boolean) => void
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

interface CollapsibleTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface CollapsibleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance,
}: CollapsibleProps) {
  const looks = useLooks(describeLooks)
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

export function CollapsibleTrigger({
  children,
  label,
  style,
}: CollapsibleTriggerProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useCollapsibleOpen()
  const restingLook = pickTriggerLook(openFlags.isDisabled, style, looks)

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [restingLook, looks.pressed]
    }

    return restingLook
  }

  function handleTriggerPress() {
    const nextOpen = openFlags.isOpen == false

    openFlags.changeOpen(nextOpen)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{
        disabled: openFlags.isDisabled,
        expanded: openFlags.isOpen,
      }}
      aria-expanded={openFlags.isOpen}
      disabled={openFlags.isDisabled}
      onPress={handleTriggerPress}
      style={pickPressedLook}
    >
      {children}
    </Pressable>
  )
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

const PRESSED_OPACITY = 0.6

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'stretch',
      gap: design.captionGap,
    },
    trigger: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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
  looks: Looks,
) {
  const isPressBlocked = isDisabled

  if (isPressBlocked) {
    return [looks.trigger, looks.disabled, style]
  }

  return [looks.trigger, style]
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedCollapsibleOpen = createContext<CollapsibleOpen | null>(null)

prepareLooks(describeLooks)
