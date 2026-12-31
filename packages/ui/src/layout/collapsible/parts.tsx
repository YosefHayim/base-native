// How a collapsible works. How it looks is in collapsible.tsx.
import { type ReactNode, useContext } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'

import { useOwnValue } from '../../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import { type CollapsibleOpen, SharedCollapsibleOpen } from './open'

export interface CollapsibleProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface CollapsibleTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface CollapsibleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CollapsibleButtonProps extends CollapsibleTriggerProps {
  buttonStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

export function CollapsibleBox({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance,
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useOwnValue(open, defaultOpen, onOpenChange)

  function changeOpen(nextOpen: boolean) {
    if (disabled) {
      return
    }

    setIsOpen(nextOpen)
  }

  const openFlags: CollapsibleOpen = {
    isOpen,
    isDisabled: disabled,
    changeOpen,
  }

  const { place, look } = splitPlace(style)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedCollapsibleOpen value={openFlags}>
        <View style={look}>{children}</View>
      </SharedCollapsibleOpen>
    </Entrance>
  )
}

export function CollapsibleButton({
  children,
  label,
  style,
  buttonStyle,
  disabledStyle,
  pressedStyle,
}: CollapsibleButtonProps) {
  const openFlags = useCollapsibleOpen()
  const restingLook = [
    buttonStyle,
    openFlags.isDisabled && disabledStyle,
    style,
  ]

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [restingLook, pressedStyle]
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
      aria-disabled={openFlags.isDisabled}
      aria-expanded={openFlags.isOpen}
      disabled={openFlags.isDisabled}
      onPress={handleTriggerPress}
      style={pickPressedLook}
    >
      {children}
    </Pressable>
  )
}

export function CollapsiblePanel({ children, style }: CollapsibleContentProps) {
  const openFlags = useCollapsibleOpen()

  if (openFlags.isOpen == false) {
    return null
  }

  if (style == null) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

function useCollapsibleOpen(): CollapsibleOpen {
  const openFlags = useContext(SharedCollapsibleOpen)

  if (openFlags == null) {
    throw new Error('Collapsible parts must sit inside Collapsible')
  }

  return openFlags
}
