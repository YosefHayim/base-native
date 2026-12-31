// How a popover works. How it looks is in popover.tsx.
import {
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { FloatingPanel } from '../floating-panel/floating-panel'
import {
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
} from '../floating-panel/rules'
import { type PopoverShared, SharedPopover } from './share'

export interface PopoverProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface PopoverTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface PopoverContentProps {
  children: ReactNode
  align?: PanelAlign
  // What a screen reader calls the panel. Without it, its title or its button.
  label?: string
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export interface PopoverWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function PopoverState({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: Omit<PopoverProps, 'style'>) {
  const anchorRef = useRef<ViewInstance | null>(null)
  const triggerRef = useRef<ViewInstance | null>(null)
  const titleId = useId()
  const triggerId = useId()
  const [hasTitle, setHasTitle] = useState(false)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance}>
      <SharedPopover
        value={{
          isOpen,
          changeOpen,
          anchorRef,
          triggerRef,
          titleId,
          triggerId,
          hasTitle,
          tellHasTitle: setHasTitle,
        }}
      >
        {children}
      </SharedPopover>
    </Entrance>
  )
}

export function PopoverOpener({ children, label, style }: PopoverTriggerProps) {
  const { isOpen, changeOpen, triggerRef, triggerId } = usePopover()

  function togglePopover() {
    changeOpen(isOpen == false)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
      aria-haspopup={pickDialogPopup()}
      nativeID={triggerId}
      onPress={togglePopover}
      ref={triggerRef}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function PopoverAnchor({
  children,
  style,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const { anchorRef } = usePopover()

  return (
    <View collapsable={false} ref={anchorRef} style={style}>
      {children}
    </View>
  )
}

export function PopoverPanel({
  children,
  align = 'center',
  label,
  side = 'bottom',
  sideOffset = PANEL_GAP,
  style,
}: PopoverContentProps) {
  const { isOpen, changeOpen, anchorRef, triggerRef, ...popover } = usePopover()

  function findNameId() {
    if (label != null) {
      return undefined
    }

    if (popover.hasTitle) {
      return popover.titleId
    }

    return popover.triggerId
  }

  function closePopover() {
    changeOpen(false)
  }

  return (
    <FloatingPanel
      align={align}
      anchorRef={anchorRef}
      gap={sideOffset}
      isOpen={isOpen}
      keys="dialog"
      label={label}
      labelledBy={findNameId()}
      onClose={closePopover}
      openerRef={triggerRef}
      side={side}
      style={style}
    >
      {children}
    </FloatingPanel>
  )
}

// The title, which also names the panel for a screen reader.
export function PopoverHeading({ children, style }: PopoverWordsProps) {
  const { titleId, tellHasTitle } = usePopover()

  useLayoutEffect(
    function tellPanel() {
      tellHasTitle(true)

      return function forgetTitle() {
        tellHasTitle(false)
      }
    },
    [tellHasTitle],
  )

  return (
    <Text nativeID={titleId} style={style}>
      {children}
    </Text>
  )
}

function pickDialogPopup() {
  if (Platform.OS == 'web') {
    return 'dialog'
  }

  return undefined
}

function usePopover(): PopoverShared {
  const popover = useContext(SharedPopover)

  if (popover == null) {
    throw new Error('Popover parts must sit inside Popover')
  }

  return popover
}
